import "server-only";
import { cronRepository } from "./cron.repository";
import { logger } from "@/server/lib/logger";

export interface CronExecutionResult {
  timestamp: string;
  pengajuanExpiredCount: number;
  pesananExpiredCount: number;
  pesananCompletedCount: number;
  details: {
    expiredPengajuanIds: string[];
    cancelledPesananIds: string[];
    completedPesananIds: string[];
  };
}

export const cronService = {
  /**
   * Process all scheduled auto-expiry and auto-completion jobs idempotently
   */
  async processAllScheduledJobs(): Promise<CronExecutionResult> {
    const now = new Date();
    logger.info("Memulai eksekusi Vercel Cron precheck...", { timestamp: now.toISOString() });

    // 1. Pengajuan Kedaluwarsa (> 7 hari tanpa resi kirim)
    // 7 hari = 7 * 24 * 60 * 60 * 1000 ms
    const cutoffPengajuan = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const expiredPengajuanList = await cronRepository.findExpiredPengajuan(cutoffPengajuan);
    const expiredPengajuanIds: string[] = [];

    for (const item of expiredPengajuanList) {
      try {
        await cronRepository.expirePengajuan(item.id);
        expiredPengajuanIds.push(item.id);
      } catch (err) {
        logger.error(`Gagal memproses kedaluwarsa pengajuan ${item.id}`, { error: String(err) });
      }
    }

    // 2. Pesanan Kedaluwarsa (MENUNGGU_PEMBAYARAN > 24 jam / deadlineBayar <= now)
    const expiredPesananList = await cronRepository.findExpiredPesanan(now);
    const cancelledPesananIds: string[] = [];

    for (const ord of expiredPesananList) {
      try {
        await cronRepository.cancelPesananAndReleaseProducts(ord.id);
        cancelledPesananIds.push(ord.id);
      } catch (err) {
        logger.error(`Gagal membatalkan pesanan kedaluwarsa ${ord.id}`, { error: String(err) });
      }
    }

    // 3. Pesanan Selesai Otomatis (DIKIRIM > 48 jam tanpa komplain aktif)
    // 48 jam = 48 * 60 * 60 * 1000 ms
    const cutoffDelivered = new Date(now.getTime() - 48 * 60 * 60 * 1000);
    const shippedPesananList = await cronRepository.findShippedPesanan(cutoffDelivered);
    const completedPesananIds: string[] = [];

    for (const ord of shippedPesananList) {
      try {
        const hasComplaint = await cronRepository.hasActiveKomplain(ord.id);
        if (!hasComplaint) {
          await cronRepository.autoCompletePesanan(ord.id);
          completedPesananIds.push(ord.id);
        }
      } catch (err) {
        logger.error(`Gagal menyelesaikan otomatis pesanan ${ord.id}`, { error: String(err) });
      }
    }

    const result: CronExecutionResult = {
      timestamp: now.toISOString(),
      pengajuanExpiredCount: expiredPengajuanIds.length,
      pesananExpiredCount: cancelledPesananIds.length,
      pesananCompletedCount: completedPesananIds.length,
      details: {
        expiredPengajuanIds,
        cancelledPesananIds,
        completedPesananIds,
      },
    };

    logger.info("Eksekusi cron selesai sukses.", {
      timestamp: result.timestamp,
      pengajuanExpiredCount: result.pengajuanExpiredCount,
      pesananExpiredCount: result.pesananExpiredCount,
      pesananCompletedCount: result.pesananCompletedCount,
    });
    return result;
  },
};
