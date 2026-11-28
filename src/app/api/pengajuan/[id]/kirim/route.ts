import { withApi, ok } from "@/server/lib/api";
import { pengajuanService } from "@/server/pengajuan/pengajuan.service";
import { kirimResiSchema } from "@/features/pengajuan/schemas/pengajuan.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * POST /api/pengajuan/:id/kirim
 * Role: Mitra
 * Params: id (uuid)
 * Request Body: KirimResiInput (nomor_resi, kurir_pengirim)
 * Action: Transition DIAJUKAN -> DIKIRIM
 * Errors: 400 Validation, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict
 */
export const POST = withApi(
  {
    roles: ["Mitra"],
    schema: {
      params: paramsSchema,
      body: kirimResiSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await pengajuanService.kirimPakaian(params.id, user.id, body);
    return ok(result);
  }
);
