import { withApi, ok } from "@/server/lib/api";
import { komplainService } from "@/server/komplain/komplain.service";
import { eksekusiRefundSchema } from "@/features/komplain/schemas/komplain.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID komplain tidak valid"),
});

/**
 * POST /api/komplain/:id/refund
 * Role: AdminKeuangan
 * Action: Eksekusi transfer refund dana ke pembeli (SoD: AdminKeuangan != AdminKatalog)
 */
export const POST = withApi(
  {
    roles: ["AdminKeuangan"],
    schema: {
      params: paramsSchema,
      body: eksekusiRefundSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await komplainService.eksekusiRefund(params.id, user.id, body);
    return ok(result);
  }
);
