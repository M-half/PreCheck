import "server-only";
import { db } from "@/server/db";
import {
  pengajuan,
  pesanan,
  pesananItem,
  produk,
  komplain,
  auditLogs,
} from "@/server/db/schema";
import { eq, and, isNull, lte, inArray } from "drizzle-orm";

export const cronRepository = {
  /**
   * Find Pengajuan with status 'DIAJUKAN' and no resi older than cutoff
   */
  async findExpiredPengajuan(cutoffDate: Date) {
    return await db
      .select({
        id: pengajuan.id,
        nomorPengajuan: pengajuan.nomorPengajuan,
        mitraId: pengajuan.mitraId,
        status: pengajuan.status,
        createdAt: pengajuan.createdAt,
      })
      .from(pengajuan)
      .where(
        and(
          eq(pengajuan.status, "DIAJUKAN"),
          isNull(pengajuan.nomorResi),
          lte(pengajuan.createdAt, cutoffDate)
        )
      );
  },

  /**
   * Mark pengajuan as KEDALUWARSA and record audit log
   */
  async expirePengajuan(id: string) {
    return await db.transaction(async (tx) => {
      await tx
        .update(pengajuan)
        .set({
          status: "KEDALUWARSA",
          updatedAt: new Date(),
        })
        .where(eq(pengajuan.id, id));

      await tx.insert(auditLogs).values({
        actorRole: "SystemCron",
        entityType: "pengajuan",
        entityId: id,
        action: "CRON_EXPIRE_PENGAJUAN",
        fromStatus: "DIAJUKAN",
        toStatus: "KEDALUWARSA",
        reason: "Batas waktu pengiriman 7 hari terlampaui tanpa input nomor resi",
      });
    });
  },

  /**
   * Find Pesanan with status 'MENUNGGU_PEMBAYARAN' whose deadlineBayar <= now
   */
  async findExpiredPesanan(now: Date) {
    return await db
      .select({
        id: pesanan.id,
        nomorPesanan: pesanan.nomorPesanan,
        status: pesanan.status,
        deadlineBayar: pesanan.deadlineBayar,
      })
      .from(pesanan)
      .where(
        and(
          eq(pesanan.status, "MENUNGGU_PEMBAYARAN"),
          lte(pesanan.deadlineBayar, now)
        )
      );
  },

  /**
   * Cancel expired pesanan and release reserved products (DIPESAN -> TERSEDIA)
   */
  async cancelPesananAndReleaseProducts(pesananId: string) {
    return await db.transaction(async (tx) => {
      // 1. Update pesanan status to DIBATALKAN
      await tx
        .update(pesanan)
        .set({
          status: "DIBATALKAN",
          updatedAt: new Date(),
        })
        .where(eq(pesanan.id, pesananId));

      // 2. Find items
      const items = await tx
        .select({ produkId: pesananItem.produkId })
        .from(pesananItem)
        .where(eq(pesananItem.pesananId, pesananId));

      // 3. Revert each product back to TERSEDIA
      for (const item of items) {
        await tx
          .update(produk)
          .set({
            status: "TERSEDIA",
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(produk.id, item.produkId),
              eq(produk.status, "DIPESAN")
            )
          );
      }

      // 4. Audit Log
      await tx.insert(auditLogs).values({
        actorRole: "SystemCron",
        entityType: "pesanan",
        entityId: pesananId,
        action: "CRON_CANCEL_EXPIRED_ORDER",
        fromStatus: "MENUNGGU_PEMBAYARAN",
        toStatus: "DIBATALKAN",
        reason: "Batas waktu pembayaran 24 jam terlampaui, stok produk dikembalikan ke TERSEDIA",
      });
    });
  },

  /**
   * Find Pesanan with status 'DIKIRIM' older than cutoff
   */
  async findShippedPesanan(cutoffDate: Date) {
    return await db
      .select({
        id: pesanan.id,
        nomorPesanan: pesanan.nomorPesanan,
        status: pesanan.status,
        updatedAt: pesanan.updatedAt,
      })
      .from(pesanan)
      .where(
        and(
          eq(pesanan.status, "DIKIRIM"),
          lte(pesanan.updatedAt, cutoffDate)
        )
      );
  },

  /**
   * Check if pesanan has active complaints (DIAJUKAN or DITINJAU)
   */
  async hasActiveKomplain(pesananId: string) {
    const active = await db
      .select({ id: komplain.id })
      .from(komplain)
      .where(
        and(
          eq(komplain.pesananId, pesananId),
          inArray(komplain.status, ["DIAJUKAN", "DITINJAU"])
        )
      )
      .limit(1);

    return active.length > 0;
  },

  /**
   * Complete pesanan automatically after 48h delivered without complaint
   */
  async autoCompletePesanan(pesananId: string) {
    return await db.transaction(async (tx) => {
      await tx
        .update(pesanan)
        .set({
          status: "SELESAI",
          updatedAt: new Date(),
        })
        .where(eq(pesanan.id, pesananId));

      await tx.insert(auditLogs).values({
        actorRole: "SystemCron",
        entityType: "pesanan",
        entityId: pesananId,
        action: "CRON_AUTO_COMPLETE_ORDER",
        fromStatus: "DIKIRIM",
        toStatus: "SELESAI",
        reason: "Batas waktu penerimaan & komplain 2x24 jam terlampaui tanpa sengketa",
      });
    });
  },
};
