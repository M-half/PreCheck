import { withApi, ok } from "@/server/lib/api";
import { qcService } from "@/server/qc/qc.service";
import { verifikasiDokumenSchema } from "@/features/qc/schemas/qc.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * POST /api/pengajuan/:id/verifikasi-data
 * Role: AdminQC
 * Request Body: VerifikasiDokumenInput (status, catatan)
 * Action: Transition DITERIMA -> DIPERIKSA / PERLU_DILENGKAPI
 */
export const POST = withApi(
  {
    roles: ["AdminQC"],
    schema: {
      params: paramsSchema,
      body: verifikasiDokumenSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await qcService.verifikasiDokumen(params.id, user.id, body);
    return ok(result);
  }
);
