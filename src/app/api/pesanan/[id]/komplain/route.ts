import { withApi, ok } from "@/server/lib/api";
import { komplainService } from "@/server/komplain/komplain.service";
import { komplainRepository } from "@/server/komplain/komplain.repository";
import { ajukanKomplainSchema } from "@/features/komplain/schemas/komplain.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pesanan tidak valid"),
});

/**
 * POST /api/pesanan/:id/komplain
 * Role: Pembeli, Mitra
 * Action: Ajukan komplain dalam batas waktu 2x24 jam
 */
export const POST = withApi(
  {
    roles: ["Pembeli", "Mitra"],
    schema: {
      params: paramsSchema,
      body: ajukanKomplainSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await komplainService.ajukanKomplain(params.id, user.id, body);
    return ok(result);
  }
);

/**
 * GET /api/pesanan/:id/komplain
 * Role: Pembeli, Mitra, AdminKatalog, AdminKeuangan
 */
export const GET = withApi(
  {
    roles: ["Pembeli", "Mitra", "AdminKatalog", "AdminKeuangan"],
    schema: { params: paramsSchema },
  },
  async ({ params }) => {
    const item = await komplainRepository.findByPesananId(params.id);
    return ok(item);
  }
);
