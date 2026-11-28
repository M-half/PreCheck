import { withApi, ok } from "@/server/lib/api";
import { pengajuanService } from "@/server/pengajuan/pengajuan.service";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * POST /api/pengajuan/:id/submit
 * Role: Mitra
 * Params: id (uuid)
 * Action: Transition DRAFT -> DIAJUKAN
 * Errors: 400 Validation (foto belum lengkap), 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict
 */
export const POST = withApi(
  {
    roles: ["Mitra"],
    schema: { params: paramsSchema },
  },
  async ({ user, params }) => {
    const result = await pengajuanService.submitPengajuan(params.id, user.id);
    return ok(result);
  }
);
