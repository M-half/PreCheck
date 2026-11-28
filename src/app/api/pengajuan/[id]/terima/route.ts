import { withApi, ok } from "@/server/lib/api";
import { qcService } from "@/server/qc/qc.service";
import { terimaPaketSchema } from "@/features/qc/schemas/qc.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * POST /api/pengajuan/:id/terima
 * Role: AdminQC
 * Request Body: TerimaPaketInput (kondisi_kemasan)
 * Action: Transition DIKIRIM -> DITERIMA
 */
export const POST = withApi(
  {
    roles: ["AdminQC"],
    schema: {
      params: paramsSchema,
      body: terimaPaketSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await qcService.terimaPaket(params.id, user.id, body);
    return ok(result);
  }
);
