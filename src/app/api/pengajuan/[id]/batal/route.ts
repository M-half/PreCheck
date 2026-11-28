import { withApi, ok } from "@/server/lib/api";
import { pengajuanService } from "@/server/pengajuan/pengajuan.service";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * POST /api/pengajuan/:id/batal
 * Role: Mitra
 * Params: id (uuid)
 * Action: Transition DRAFT/DIAJUKAN -> DIBATALKAN
 * Errors: 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict
 */
export const POST = withApi(
  {
    roles: ["Mitra"],
    schema: { params: paramsSchema },
  },
  async ({ user, params }) => {
    const result = await pengajuanService.batalkanPengajuan(params.id, user.id);
    return ok(result);
  }
);
