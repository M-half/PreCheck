import { withApi, ok } from "@/server/lib/api";
import { pesananService } from "@/server/pesanan/pesanan.service";
import { kirimPesananSchema } from "@/features/pesanan/schemas/pesanan.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pesanan tidak valid"),
});

/**
 * POST /api/pesanan/:id/kirim
 * Role: AdminQC
 * Request Body: KirimPesananInput (nomor_resi, kurir)
 * Action: Input nomor resi pengiriman ke pembeli (DIKEMAS -> DIKIRIM)
 */
export const POST = withApi(
  {
    roles: ["AdminQC"],
    schema: {
      params: paramsSchema,
      body: kirimPesananSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await pesananService.kirimPesanan(params.id, user.id, body);
    return ok(result);
  }
);
