import { withApi, ok } from "@/server/lib/api";
import { komplainService } from "@/server/komplain/komplain.service";
import { kirimUlasanSchema } from "@/features/komplain/schemas/komplain.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pesanan tidak valid"),
});

/**
 * POST /api/pesanan/:id/ulasan
 * Role: Pembeli, Mitra
 * Action: Berikan rating bintang 1-5 dan ulasan pesanan yang SELESAI
 */
export const POST = withApi(
  {
    roles: ["Pembeli", "Mitra"],
    schema: {
      params: paramsSchema,
      body: kirimUlasanSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await komplainService.kirimUlasan(params.id, user.id, body);
    return ok(result);
  }
);
