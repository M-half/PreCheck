import { withApi, ok } from "@/server/lib/api";
import { qcService } from "@/server/qc/qc.service";
import { returPakaianSchema } from "@/features/qc/schemas/qc.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * POST /api/pengajuan/:id/pengembalian
 * Role: AdminQC
 * Request Body: ReturPakaianInput (kurir, nomor_resi_retur, alasan)
 * Action: Transition DITOLAK -> DIKEMBALIKAN & catat resi retur
 */
export const POST = withApi(
  {
    roles: ["AdminQC"],
    schema: {
      params: paramsSchema,
      body: returPakaianSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await qcService.returPakaian(params.id, user.id, body);
    return ok(result);
  }
);
