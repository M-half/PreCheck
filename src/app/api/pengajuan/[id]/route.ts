import { withApi, ok } from "@/server/lib/api";
import { pengajuanService } from "@/server/pengajuan/pengajuan.service";
import { updatePengajuanSchema } from "@/features/pengajuan/schemas/pengajuan.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * GET /api/pengajuan/:id
 * Role: Mitra, AdminQC, AdminKatalog, AdminKeuangan
 * Params: id (uuid)
 * Response: Detail Pengajuan beserta daftar foto
 * Errors: 401 Unauthorized, 403 Forbidden, 404 Not Found
 */
export const GET = withApi(
  {
    roles: ["Mitra", "AdminQC", "AdminKatalog", "AdminKeuangan"],
    schema: { params: paramsSchema },
  },
  async ({ user, params }) => {
    const item = await pengajuanService.getPengajuanById(params.id, user);
    return ok(item);
  }
);

/**
 * PATCH /api/pengajuan/:id
 * Role: Mitra
 * Params: id (uuid)
 * Request Body: UpdatePengajuanInput
 * Response: Updated Pengajuan
 * Errors: 400 Validation, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict
 */
export const PATCH = withApi(
  {
    roles: ["Mitra"],
    schema: {
      params: paramsSchema,
      body: updatePengajuanSchema,
    },
  },
  async ({ user, params, body }) => {
    const updated = await pengajuanService.updatePengajuan(params.id, user.id, body);
    return ok(updated);
  }
);
