import { withApi, ok } from "@/server/lib/api";
import { qcService } from "@/server/qc/qc.service";
import { keputusanQcSchema } from "@/features/qc/schemas/qc.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * POST /api/pengajuan/:id/qc/keputusan
 * Role: AdminQC
 * Request Body: KeputusanQcInput (keputusan: LAYAK/PERLU_DITINJAU/DITOLAK, alasan)
 * Action: Transition DIPERIKSA -> LAYAK/PERLU_DITINJAU/DITOLAK
 */
export const POST = withApi(
  {
    roles: ["AdminQC"],
    schema: {
      params: paramsSchema,
      body: keputusanQcSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await qcService.putuskanQc(params.id, user.id, body);
    return ok(result);
  }
);
