import "server-only";
import { db } from "@/server/db";
import { komplainRepository } from "./komplain.repository";
import { pesananRepository } from "@/server/pesanan/pesanan.repository";
import { komplain, ulasan, pesanan, auditLogs } from "@/server/db/schema";
import {
  AjukanKomplainInput,
  KeputusanKomplainInput,
  EksekusiRefundInput,
  KirimUlasanInput,
} from "@/features/komplain/schemas/komplain.schema";
import {
  NotFoundError,
  ConflictError,
  ValidationError,
  ForbiddenError,
} from "@/server/lib/errors";
import { assertSeparationOfDuties } from "@/server/lib/guard";
import { eq } from "drizzle-orm";

export const komplainService = {
  async konfirmasiTerimaSesuai(pesananId: string, pembeliId: string) {
    const ord = await pesananRepository.findById(pesananId);
    if (!ord) throw new NotFoundError("Pesanan tidak ditemukan");

    if (ord.pembeliId !== pembeliId) throw new ForbiddenError("Akses ditolak");

    if (ord.status !== "DIKIRIM") {
      throw new ConflictError("Hanya pesanan yang sedang dikirim yang dapat dikonfirmasi diterima");
    }

    await db.transaction(async (tx) => {
      await tx
        .update(pesanan)
        .set({ status: "SELESAI", updatedAt: new Date() })
        .where(eq(pesanan.id, pesananId));

      await tx.insert(auditLogs).values({
        actorId: pembeliId,
        actorRole: "Pembeli",
        entityType: "pesanan",
        entityId: pesananId,
        action: "KONFIRMASI_TERIMA_SESUAI",
        fromStatus: "DIKIRIM",
        toStatus: "SELESAI",
        reason: "Pembeli mengonfirmasi pesanan diterima dengan baik dan sesuai",
      });
    });

    return await pesananRepository.findById(pesananId);
  },

  async ajukanKomplain(pesananId: string, pembeliId: string, input: AjukanKomplainInput) {
    const ord = await pesananRepository.findById(pesananId);
    if (!ord) throw new NotFoundError("Pesanan tidak ditemukan");

    if (ord.pembeliId !== pembeliId) throw new ForbiddenError("Akses ditolak");

    if (ord.status !== "DIKIRIM" && ord.status !== "SELESAI") {
      throw new ConflictError("Komplain hanya dapat diajukan untuk pesanan yang telah dikirim");
    }

    // Validasi batas waktu 2x24 jam (48 jam)
    const orderAgeHours = (Date.now() - new Date(ord.updatedAt).getTime()) / (1000 * 60 * 60);
    if (orderAgeHours > 48) {
      throw new ValidationError(
        "Batas waktu pengajuan komplain (2x24 jam sejak pengiriman) telah berakhir"
      );
    }

    const existing = await komplainRepository.findByPesananId(pesananId);
    if (existing) {
      throw new ConflictError("Komplain untuk pesanan ini sudah pernah diajukan");
    }

    const [created] = await db
      .insert(komplain)
      .values({
        pesananId,
        pembeliId,
        alasan: input.alasan,
        deskripsiMasalah: input.deskripsi_masalah.trim(),
        buktiFotoUrl: input.bukti_foto_url,
        rekeningPengembalian: input.rekening_pengembalian.trim(),
        status: "DIAJUKAN",
      })
      .returning();

    await db.insert(auditLogs).values({
      actorId: pembeliId,
      actorRole: "Pembeli",
      entityType: "komplain",
      entityId: created.id,
      action: "AJUKAN_KOMPLAIN",
      toStatus: "DIAJUKAN",
      reason: input.alasan,
    });

    return created;
  },

  async putuskanKomplain(
    komplainId: string,
    adminKatalogId: string,
    input: KeputusanKomplainInput
  ) {
    const k = await komplainRepository.findById(komplainId);
    if (!k) throw new NotFoundError("Komplain tidak ditemukan");

    if (k.status !== "DIAJUKAN" && k.status !== "DITINJAU") {
      throw new ConflictError(`Komplain dalam status '${k.status}' tidak dapat diinvestigasi lagi`);
    }

    const updated = await db
      .update(komplain)
      .set({
        adminKatalogId,
        status: input.status,
        solusi: input.solusi,
        catatanInvestigasi: input.catatan.trim(),
        nominalRefund: input.nominal_refund || k.pesanan?.totalBayar || 0,
        updatedAt: new Date(),
      })
      .where(eq(komplain.id, komplainId))
      .returning();

    await db.insert(auditLogs).values({
      actorId: adminKatalogId,
      actorRole: "AdminKatalog",
      entityType: "komplain",
      entityId: komplainId,
      action: `KEPUTUSAN_KOMPLAIN_${input.status}`,
      fromStatus: k.status,
      toStatus: input.status,
      reason: input.catatan,
    });

    return updated[0];
  },

  async eksekusiRefund(
    komplainId: string,
    adminKeuanganId: string,
    input: EksekusiRefundInput
  ) {
    const k = await komplainRepository.findById(komplainId);
    if (!k) throw new NotFoundError("Komplain tidak ditemukan");

    if (k.status !== "DISETUJUI") {
      throw new ConflictError("Hanya komplain yang disetujui yang dapat dieksekusi refund");
    }

    // Separation of Duties (SoD): AdminKeuangan yang transfer refund dilarang sama dengan AdminKatalog yang memutuskan
    assertSeparationOfDuties(
      adminKeuanganId,
      k.adminKatalogId,
      "investigasi komplain"
    );

    await db.transaction(async (tx) => {
      await tx
        .update(komplain)
        .set({
          adminKeuanganId,
          status: "SELESAI",
          buktiRefundUrl: input.bukti_refund_url,
          waktuSelesai: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(komplain.id, komplainId));

      await tx
        .update(pesanan)
        .set({ status: "DIBATALKAN", updatedAt: new Date() })
        .where(eq(pesanan.id, k.pesananId));

      await tx.insert(auditLogs).values({
        actorId: adminKeuanganId,
        actorRole: "AdminKeuangan",
        entityType: "komplain",
        entityId: komplainId,
        action: "EKSEKUSI_REFUND_SELESAI",
        fromStatus: "DISETUJUI",
        toStatus: "SELESAI",
        reason: `Pengembalian dana sebesar Rp ${(k.nominalRefund || 0).toLocaleString("id-ID")} berhasil ditransfer ke rekening pembeli`,
      });
    });

    return await komplainRepository.findById(komplainId);
  },

  async kirimUlasan(pesananId: string, pembeliId: string, input: KirimUlasanInput) {
    const ord = await pesananRepository.findById(pesananId);
    if (!ord) throw new NotFoundError("Pesanan tidak ditemukan");

    if (ord.pembeliId !== pembeliId) throw new ForbiddenError("Akses ditolak");

    if (ord.status !== "SELESAI") {
      throw new ConflictError("Ulasan hanya dapat diberikan untuk pesanan yang telah SELESAI");
    }

    const existing = await komplainRepository.findUlasanByPesananId(pesananId);
    if (existing) {
      throw new ConflictError("Anda sudah memberikan ulasan untuk pesanan ini");
    }

    const [created] = await db
      .insert(ulasan)
      .values({
        pesananId,
        pembeliId,
        rating: input.rating,
        komentar: input.komentar.trim(),
      })
      .returning();

    return created;
  },
};
