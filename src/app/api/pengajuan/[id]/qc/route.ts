import { withApi, ok } from "@/server/lib/api";
import { qcService } from "@/server/qc/qc.service";
import { simpanQcSchema } from "@/features/qc/schemas/qc.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * GET /api/pengajuan/:id/qc
 * Role: AdminQC, AdminKatalog, AdminKeuangan
 * Response: Detail Pengajuan, Pemeriksaan, Checklist, Verifikasi Ganda, Pengembalian
 */
export const GET = withApi(
  {
    roles: ["AdminQC", "AdminKatalog", "AdminKeuangan"],
    schema: { params: paramsSchema },
  },
  async ({ params }) => {
    const data = await qcService.getDetailQc(params.id);
    return ok(data);
  }
);

/**
 * PUT /api/pengajuan/:id/qc
 * Role: AdminQC
 * Request Body: SimpanQcInput (checklist 8 item & verifikasi ganda 7 item)
 * Action: Upsert checklist & verifikasi ganda records
 */
export const PUT = withApi(
  {
    roles: ["AdminQC"],
    schema: {
      params: paramsSchema,
      body: simpanQcSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await qcService.simpanInspeksi(params.id, user.id, body);
    return ok(result);
  }
);
