import { withApi, ok } from "@/server/lib/api";
import { pesananService } from "@/server/pesanan/pesanan.service";
import { verifikasiPembayaranSchema } from "@/features/pesanan/schemas/pesanan.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pesanan tidak valid"),
});

/**
 * POST /api/pembayaran/:id/verifikasi
 * Role: AdminKeuangan
 * Request Body: VerifikasiPembayaranInput (status: DISETUJUI | DITOLAK, alasan_penolakan)
 * Action: Transisi pesanan ke DIBAYAR (produk TERJUAL) atau tolak pembayaran
 */
export const POST = withApi(
  {
    roles: ["AdminKeuangan"],
    schema: {
      params: paramsSchema,
      body: verifikasiPembayaranSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await pesananService.verifikasiPembayaran(params.id, user.id, body);
    return ok(result);
  }
);
