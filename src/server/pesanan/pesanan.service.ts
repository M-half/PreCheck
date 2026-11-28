import "server-only";
import { db } from "@/server/db";
import { pesananRepository } from "./pesanan.repository";
import { keranjangRepository } from "@/server/keranjang/keranjang.repository";
import {
  pesanan,
  pesananItem,
  pembayaran,
  pengiriman,
  produk,
  keranjangItem,
  auditLogs,
} from "@/server/db/schema";
import {
  CheckoutInput,
  UploadBuktiBayarInput,
  VerifikasiPembayaranInput,
  KirimPesananInput,
} from "@/features/pesanan/schemas/pesanan.schema";
import {
  NotFoundError,
  ConflictError,
  ValidationError,
  ForbiddenError,
} from "@/server/lib/errors";
import { assertValidTransition } from "@/server/lib/state-machine";
import { eq, and } from "drizzle-orm";

export const pesananService = {
  async checkout(pembeliId: string, input: CheckoutInput) {
    // 1. Dapatkan daftar produk yang akan dicheckout
    let targetProdukIds: string[] = input.produk_ids || [];
    if (targetProdukIds.length === 0) {
      const cartItems = await keranjangRepository.listByUser(pembeliId);
      targetProdukIds = cartItems
        .filter((it) => it.status === "TERSEDIA")
        .map((it) => it.produkId);
    }

    if (targetProdukIds.length === 0) {
      throw new ValidationError("Tidak ada pakaian yang tersedia untuk dicheckout");
    }

    const nomorPesanan = `ORD-${Date.now().toString().slice(-8)}-${Math.floor(100 + Math.random() * 900)}`;
    const deadlineBayar = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 Jam
    const ongkosKirim = 15000; // Flat-rate simulasi

    // 2. ATOMIC TRANSACTION: Kunci status produk -> DIPESAN
    const createdPesanan = await db.transaction(async (tx) => {
      let totalHargaBarang = 0;
      const verifiedProducts = [];

      for (const prodId of targetProdukIds) {
        // Guarded Update: hanya sukses jika produk masih 'TERSEDIA'
        const [lockedProd] = await tx
          .update(produk)
          .set({ status: "DIPESAN", updatedAt: new Date() })
          .where(and(eq(produk.id, prodId), eq(produk.status, "TERSEDIA")))
          .returning();

        if (!lockedProd) {
          throw new ConflictError(
            `Salah satu pakaian dalam pesanan Anda sudah tidak tersedia atau telah dipesan oleh pembeli lain.`
          );
        }

        totalHargaBarang += lockedProd.hargaJual;
        verifiedProducts.push(lockedProd);
      }

      const totalBayar = totalHargaBarang + ongkosKirim;

      // Insert Pesanan
      const [newOrder] = await tx
        .insert(pesanan)
        .values({
          nomorPesanan,
          pembeliId,
          totalHargaBarang,
          ongkosKirim,
          totalBayar,
          status: "MENUNGGU_PEMBAYARAN",
          namaPenerima: input.nama_penerima.trim(),
          teleponPenerima: input.telepon_penerima.trim(),
          alamatLengkap: input.alamat_lengkap.trim(),
          kota: input.kota.trim(),
          kodePos: input.kode_pos.trim(),
          kurir: input.kurir,
          deadlineBayar,
        })
        .returning();

      // Insert Pesanan Items
      for (const p of verifiedProducts) {
        await tx.insert(pesananItem).values({
          pesananId: newOrder.id,
          produkId: p.id,
          hargaSaatBeli: p.hargaJual,
          nilaiKonsinyasi: p.nilaiKonsinyasi,
          komisiNominal: p.komisiNominal,
        });

        // Hapus dari keranjang jika ada
        await tx
          .delete(keranjangItem)
          .where(and(eq(keranjangItem.userId, pembeliId), eq(keranjangItem.produkId, p.id)));
      }

      // Audit Log
      await tx.insert(auditLogs).values({
        actorId: pembeliId,
        actorRole: "Pembeli",
        entityType: "pesanan",
        entityId: newOrder.id,
        action: "CHECKOUT_PESANAN",
        toStatus: "MENUNGGU_PEMBAYARAN",
        reason: `Checkout ${verifiedProducts.length} pakaian. Total: Rp ${totalBayar.toLocaleString("id-ID")}`,
      });

      return newOrder;
    });

    return await pesananRepository.findById(createdPesanan.id);
  },

  async uploadBuktiBayar(pesananId: string, pembeliId: string, input: UploadBuktiBayarInput) {
    const ord = await pesananRepository.findById(pesananId);
    if (!ord) throw new NotFoundError("Pesanan tidak ditemukan");

    if (ord.pembeliId !== pembeliId) {
      throw new ForbiddenError("Akses ditolak");
    }

    if (ord.status !== "MENUNGGU_PEMBAYARAN") {
      throw new ConflictError(
        `Bukti bayar hanya dapat diunggah saat status MENUNGGU_PEMBAYARAN (status saat ini: ${ord.status})`
      );
    }

    await db.transaction(async (tx) => {
      // Upsert Pembayaran
      const existingPay = await tx
        .select()
        .from(pembayaran)
        .where(eq(pembayaran.pesananId, pesananId))
        .limit(1);

      if (existingPay.length > 0) {
        await tx
          .update(pembayaran)
          .set({
            bankTujuan: input.bank_tujuan,
            buktiBayarUrl: input.bukti_bayar_url,
            catatanPembeli: input.catatan || null,
            statusVerifikasi: "MENUNGGU",
            waktuBayar: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(pembayaran.id, existingPay[0].id));
      } else {
        await tx.insert(pembayaran).values({
          pesananId,
          bankTujuan: input.bank_tujuan,
          buktiBayarUrl: input.bukti_bayar_url,
          catatanPembeli: input.catatan || null,
          statusVerifikasi: "MENUNGGU",
          waktuBayar: new Date(),
        });
      }

      // Update Pesanan Status -> MENUNGGU_VERIFIKASI
      await tx
        .update(pesanan)
        .set({ status: "MENUNGGU_VERIFIKASI", updatedAt: new Date() })
        .where(eq(pesanan.id, pesananId));

      await tx.insert(auditLogs).values({
        actorId: pembeliId,
        actorRole: "Pembeli",
        entityType: "pesanan",
        entityId: pesananId,
        action: "UPLOAD_BUKTI_BAYAR",
        fromStatus: "MENUNGGU_PEMBAYARAN",
        toStatus: "MENUNGGU_VERIFIKASI",
        reason: `Pembeli mengunggah bukti bayar via ${input.bank_tujuan}`,
      });
    });

    return await pesananRepository.findById(pesananId);
  },

  async verifikasiPembayaran(
    pesananId: string,
    adminKeuanganId: string,
    input: VerifikasiPembayaranInput
  ) {
    const ord = await pesananRepository.findById(pesananId);
    if (!ord) throw new NotFoundError("Pesanan tidak ditemukan");

    if (ord.status !== "MENUNGGU_VERIFIKASI") {
      throw new ConflictError(
        `Pembayaran hanya dapat diverifikasi saat status MENUNGGU_VERIFIKASI (status saat ini: ${ord.status})`
      );
    }

    if (input.status === "DISETUJUI") {
      await db.transaction(async (tx) => {
        // Update Pembayaran
        await tx
          .update(pembayaran)
          .set({
            adminKeuanganId,
            statusVerifikasi: "DISETUJUI",
            waktuVerifikasi: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(pembayaran.pesananId, pesananId));

        // Update Pesanan -> DIBAYAR
        await tx
          .update(pesanan)
          .set({ status: "DIBAYAR", updatedAt: new Date() })
          .where(eq(pesanan.id, pesananId));

        // Update Produk -> TERJUAL
        for (const item of ord.items) {
          await tx
            .update(produk)
            .set({ status: "TERJUAL", updatedAt: new Date() })
            .where(eq(produk.id, item.produkId));
        }

        // Inisialisasi Pengiriman Gudang
        const existingShip = await tx
          .select()
          .from(pengiriman)
          .where(eq(pengiriman.pesananId, pesananId))
          .limit(1);

        if (existingShip.length === 0) {
          await tx.insert(pengiriman).values({
            pesananId,
            kurir: ord.kurir,
            status: "DIKEMAS",
          });
        }

        await tx.insert(auditLogs).values({
          actorId: adminKeuanganId,
          actorRole: "AdminKeuangan",
          entityType: "pesanan",
          entityId: pesananId,
          action: "VERIFIKASI_PEMBAYARAN_SETUJU",
          fromStatus: "MENUNGGU_VERIFIKASI",
          toStatus: "DIBAYAR",
          reason: "Admin Keuangan menyetujui bukti pembayaran",
        });
      });
    } else {
      // Ditolak
      if (!input.alasan_penolakan) {
        throw new ValidationError("Alasan penolakan pembayaran wajib diisi");
      }

      await db.transaction(async (tx) => {
        await tx
          .update(pembayaran)
          .set({
            adminKeuanganId,
            statusVerifikasi: "DITOLAK",
            alasanPenolakan: input.alasan_penolakan,
            waktuVerifikasi: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(pembayaran.pesananId, pesananId));

        // Kembalikan ke MENUNGGU_PEMBAYARAN agar pembeli dapat upload ulang
        await tx
          .update(pesanan)
          .set({ status: "MENUNGGU_PEMBAYARAN", updatedAt: new Date() })
          .where(eq(pesanan.id, pesananId));

        await tx.insert(auditLogs).values({
          actorId: adminKeuanganId,
          actorRole: "AdminKeuangan",
          entityType: "pesanan",
          entityId: pesananId,
          action: "VERIFIKASI_PEMBAYARAN_TOLAK",
          fromStatus: "MENUNGGU_VERIFIKASI",
          toStatus: "MENUNGGU_PEMBAYARAN",
          reason: input.alasan_penolakan,
        });
      });
    }

    return await pesananRepository.findById(pesananId);
  },

  async kemasPesanan(pesananId: string, adminQcId: string) {
    const ord = await pesananRepository.findById(pesananId);
    if (!ord) throw new NotFoundError("Pesanan tidak ditemukan");

    if (ord.status !== "DIBAYAR") {
      throw new ConflictError("Pesanan hanya dapat dikemas setelah status DIBAYAR");
    }

    await db.transaction(async (tx) => {
      await tx
        .update(pesanan)
        .set({ status: "DIKEMAS", updatedAt: new Date() })
        .where(eq(pesanan.id, pesananId));

      await tx
        .update(pengiriman)
        .set({
          adminQcId,
          status: "DIKEMAS",
          waktuKemas: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(pengiriman.pesananId, pesananId));

      await tx.insert(auditLogs).values({
        actorId: adminQcId,
        actorRole: "AdminQC",
        entityType: "pesanan",
        entityId: pesananId,
        action: "KEMAS_PESANAN_GUDANG",
        fromStatus: "DIBAYAR",
        toStatus: "DIKEMAS",
        reason: "Admin QC telah mengemas pakaian dengan standar kemasan PreCheck",
      });
    });

    return await pesananRepository.findById(pesananId);
  },

  async kirimPesanan(pesananId: string, adminQcId: string, input: KirimPesananInput) {
    const ord = await pesananRepository.findById(pesananId);
    if (!ord) throw new NotFoundError("Pesanan tidak ditemukan");

    if (ord.status !== "DIKEMAS" && ord.status !== "DIBAYAR") {
      throw new ConflictError("Pesanan belum siap dikirim");
    }

    await db.transaction(async (tx) => {
      await tx
        .update(pesanan)
        .set({ status: "DIKIRIM", updatedAt: new Date() })
        .where(eq(pesanan.id, pesananId));

      await tx
        .update(pengiriman)
        .set({
          adminQcId,
          nomorResi: input.nomor_resi.trim(),
          kurir: input.kurir || ord.kurir,
          status: "DIKIRIM",
          waktuKirim: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(pengiriman.pesananId, pesananId));

      await tx.insert(auditLogs).values({
        actorId: adminQcId,
        actorRole: "AdminQC",
        entityType: "pesanan",
        entityId: pesananId,
        action: "KIRIM_PESANAN_KE_PEMBELI",
        fromStatus: ord.status,
        toStatus: "DIKIRIM",
        reason: `Pesanan dikirim via ${input.kurir || ord.kurir} (Resi: ${input.nomor_resi})`,
      });
    });

    return await pesananRepository.findById(pesananId);
  },

  async batalkanPesanan(pesananId: string, actorId: string, actorRole: string, alasan: string) {
    const ord = await pesananRepository.findById(pesananId);
    if (!ord) throw new NotFoundError("Pesanan tidak ditemukan");

    if (ord.status !== "MENUNGGU_PEMBAYARAN" && ord.status !== "MENUNGGU_VERIFIKASI") {
      throw new ConflictError("Pesanan yang sudah dibayar atau dikirim tidak dapat dibatalkan langsung");
    }

    await db.transaction(async (tx) => {
      // Revert status produk -> TERSEDIA
      for (const it of ord.items) {
        await tx
          .update(produk)
          .set({ status: "TERSEDIA", updatedAt: new Date() })
          .where(eq(produk.id, it.produkId));
      }

      await tx
        .update(pesanan)
        .set({ status: "DIBATALKAN", updatedAt: new Date() })
        .where(eq(pesanan.id, pesananId));

      await tx.insert(auditLogs).values({
        actorId,
        actorRole,
        entityType: "pesanan",
        entityId: pesananId,
        action: "BATALKAN_PESANAN",
        fromStatus: ord.status,
        toStatus: "DIBATALKAN",
        reason: alasan,
      });
    });

    return await pesananRepository.findById(pesananId);
  },
};
