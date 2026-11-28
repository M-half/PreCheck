import { withApi, ok } from "@/server/lib/api";
import { pesananRepository } from "@/server/pesanan/pesanan.repository";

/**
 * GET /api/pembayaran
 * Role: AdminKeuangan
 * Response: Antrean pembayaran pesanan yang menunggu verifikasi
 */
export const GET = withApi(
  {
    roles: ["AdminKeuangan"],
  },
  async () => {
    const list = await pesananRepository.listPembayaranMenungguVerifikasi();
    return ok(list);
  }
);
