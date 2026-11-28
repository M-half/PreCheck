import { withApi, ok } from "@/server/lib/api";
import { komplainService } from "@/server/komplain/komplain.service";
import { keputusanKomplainSchema } from "@/features/komplain/schemas/komplain.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID komplain tidak valid"),
});

/**
 * POST /api/komplain/:id/keputusan
 * Role: AdminKatalog
 * Action: Putuskan hasil investigasi komplain (DISETUJUI / DITOLAK)
 */
export const POST = withApi(
  {
    roles: ["AdminKatalog"],
    schema: {
      params: paramsSchema,
      body: keputusanKomplainSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await komplainService.putuskanKomplain(params.id, user.id, body);
    return ok(result);
  }
);
