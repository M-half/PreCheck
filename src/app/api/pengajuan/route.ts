import { NextRequest } from "next/server";
import { withApi, ok } from "@/server/lib/api";
import { pengajuanService } from "@/server/pengajuan/pengajuan.service";
import { createPengajuanSchema } from "@/features/pengajuan/schemas/pengajuan.schema";
import { z } from "zod";

const querySchema = z.object({
  status: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
});

/**
 * GET /api/pengajuan
 * Role: Mitra, AdminQC, AdminKatalog, AdminKeuangan
 * Query: status, page, limit
 * Response: PengajuanItem[] with pagination meta
 * Errors: 401 Unauthorized, 403 Forbidden
 */
export const GET = withApi(
  {
    roles: ["Mitra", "AdminQC", "AdminKatalog", "AdminKeuangan"],
    schema: { query: querySchema },
  },
  async ({ user, query }) => {
    const result = await pengajuanService.listPengajuan(user, query);
    return ok(result.items, result.meta);
  }
);

/**
 * POST /api/pengajuan
 * Role: Mitra
 * Request Body: CreatePengajuanInput (draft pengajuan pakaian)
 * Response: Created Pengajuan
 * Errors: 400 Validation, 401 Unauthorized, 403 Forbidden
 */
export const POST = withApi(
  {
    roles: ["Mitra"],
    schema: { body: createPengajuanSchema },
  },
  async ({ user, body }) => {
    const created = await pengajuanService.createDraft(user.id, body);
    return ok(created);
  }
);
