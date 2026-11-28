import { withApi, ok } from "@/server/lib/api";
import { pesananService } from "@/server/pesanan/pesanan.service";
import { uploadBuktiBayarSchema } from "@/features/pesanan/schemas/pesanan.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pesanan tidak valid"),
});

/**
 * POST /api/pesanan/:id/pembayaran
 * Role: Pembeli, Mitra
 * Action: Upload bukti pembayaran simulasi (MENUNGGU_PEMBAYARAN -> MENUNGGU_VERIFIKASI)
 */
export const POST = withApi(
  {
    roles: ["Pembeli", "Mitra"],
    schema: {
      params: paramsSchema,
      body: uploadBuktiBayarSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await pesananService.uploadBuktiBayar(params.id, user.id, body);
    return ok(result);
  }
);
