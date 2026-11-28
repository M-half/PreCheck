import "server-only";
import { db } from "@/server/db";
import { produkRepository } from "./produk.repository";
import { pengajuanRepository } from "@/server/pengajuan/pengajuan.repository";
import { qcRepository } from "@/server/qc/qc.repository";
import { produk, produkFoto, pengajuan, auditLogs } from "@/server/db/schema";
import { TetapkanHargaInput } from "@/features/katalog/schemas/katalog.schema";
import {
  NotFoundError,
  ConflictError,
  ValidationError,
  ForbiddenError,
} from "@/server/lib/errors";
import { assertSeparationOfDuties } from "@/server/lib/guard";
import { eq } from "drizzle-orm";

export const produkService = {
  async listKatalog(query: { status?: "TERSEDIA" | "DIPESAN" | "TERJUAL" | "DITURUNKAN"; page?: number; limit?: number }) {
    return await produkRepository.list(query);
  },

  async getDetailProduk(idOrSlug: string) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idOrSlug);
    const item = isUuid
      ? await produkRepository.findById(idOrSlug)
      : await produkRepository.findBySlug(idOrSlug);

    if (!item) throw new NotFoundError("Produk tidak ditemukan di katalog");
    return item;
  },

  async tetapkanHargaDanPublikasi(
    pengajuanId: string,
    adminKatalogId: string,
    input: TetapkanHargaInput
  ) {
    const currentPengajuan = await pengajuanRepository.findById(pengajuanId);
    if (!currentPengajuan) throw new NotFoundError("Pengajuan tidak ditemukan");

    if (currentPengajuan.status !== "LAYAK") {
      throw new ConflictError(
        `Pakaian harus berstatus 'LAYAK' untuk dapat ditetapkan harga dan dipublikasikan (status saat ini: ${currentPengajuan.status})`
      );
    }

    // 1. Separation of Duties (SoD) Check
    const pemeriksaan = await qcRepository.findPemeriksaanByPengajuanId(pengajuanId);
    if (pemeriksaan) {
      assertSeparationOfDuties(
        adminKatalogId,
        pemeriksaan.adminQcId,
        "pemeriksaan QC"
      );
    }

    // 2. Kalkulasi Komisi Platform 20% & Nilai Konsinyasi Bersih Mitra
    const hargaJual = Math.round(input.harga_jual);
    const komisiPersen = 20;
    const komisiNominal = Math.round((hargaJual * komisiPersen) / 100);
    const nilaiKonsinyasi = hargaJual - komisiNominal;

    if (nilaiKonsinyasi <= 0 || komisiNominal <= 0) {
      throw new ValidationError("Perhitungan komisi atau nilai konsinyasi tidak valid");
    }

    // 3. Generate Slug Unik
    const baseSlug = input.judul
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    const randomSuffix = Math.random().toString(36).substring(2, 7);
    const slug = `${baseSlug}-${randomSuffix}`;

    // 4. Atomic Transaction: Pengajuan -> DITAYANGKAN, Insert Produk & Copy Fotos
    const createdProduk = await db.transaction(async (tx) => {
      // Update Pengajuan status
      await tx
        .update(pengajuan)
        .set({
          status: "DITAYANGKAN",
          updatedAt: new Date(),
        })
        .where(eq(pengajuan.id, pengajuanId));

      // Insert Produk
      const [newProduk] = await tx
        .insert(produk)
        .values({
          pengajuanId,
          adminKatalogId,
          slug,
          judul: input.judul.trim(),
          deskripsi: input.deskripsi.trim(),
          hargaJual,
          komisiPersen,
          komisiNominal,
          nilaiKonsinyasi,
          status: "TERSEDIA",
        })
        .returning();

      // Copy Fotos from Pengajuan to Produk Foto
      if (currentPengajuan.fotos && currentPengajuan.fotos.length > 0) {
        await tx.insert(produkFoto).values(
          currentPengajuan.fotos.map((f, idx) => ({
            produkId: newProduk.id,
            url: f.url,
            altText: f.altText,
            isPrimary: idx === 0,
            urutan: idx,
          }))
        );
      }

      // Audit Log
      await tx.insert(auditLogs).values({
        actorId: adminKatalogId,
        actorRole: "AdminKatalog",
        entityType: "produk",
        entityId: newProduk.id,
        action: "PUBLIKASI_PRODUK_KATALOG",
        toStatus: "TERSEDIA",
        reason: `Harga ditetapkan Rp ${hargaJual.toLocaleString("id-ID")}, Komisi Rp ${komisiNominal.toLocaleString("id-ID")}, Konsinyasi Rp ${nilaiKonsinyasi.toLocaleString("id-ID")}`,
      });

      return newProduk;
    });

    return await produkRepository.findById(createdProduk.id);
  },

  async takedownProduk(produkId: string, adminKatalogId: string, alasan: string) {
    const current = await produkRepository.findById(produkId);
    if (!current) throw new NotFoundError("Produk tidak ditemukan");

    if (current.status !== "TERSEDIA") {
      throw new ConflictError(`Produk dengan status '${current.status}' tidak dapat ditakedown`);
    }

    const updated = await produkRepository.updateStatus(produkId, "DITURUNKAN");

    await db.insert(auditLogs).values({
      actorId: adminKatalogId,
      actorRole: "AdminKatalog",
      entityType: "produk",
      entityId: produkId,
      action: "TAKEDOWN_PRODUK",
      fromStatus: "TERSEDIA",
      toStatus: "DITURUNKAN",
      reason: alasan,
    });

    return updated;
  },
};
