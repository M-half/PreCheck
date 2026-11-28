import { withApi, ok } from "@/server/lib/api";
import { pesananService } from "@/server/pesanan/pesanan.service";
import { pesananRepository } from "@/server/pesanan/pesanan.repository";
import { checkoutSchema } from "@/features/pesanan/schemas/pesanan.schema";
import { z } from "zod";

const querySchema = z.object({
  status: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

/**
 * GET /api/pesanan
 * Role: Pembeli, Mitra, AdminQC, AdminKatalog, AdminKeuangan
 */
export const GET = withApi(
  {
    roles: ["Pembeli", "Mitra", "AdminQC", "AdminKatalog", "AdminKeuangan"],
    schema: { query: querySchema },
  },
  async ({ user, query }) => {
    const filter = {
      pembeliId: user.role === "Pembeli" || user.role === "Mitra" ? user.id : undefined,
      status: query.status,
      page: query.page,
      limit: query.limit,
    };
    const result = await pesananRepository.list(filter);
    return ok(result.items, result.meta);
  }
);

/**
 * POST /api/pesanan
 * Role: Pembeli, Mitra
 * Action: Checkout atomik dengan penguncian status DIPESAN selama 24 jam
 */
export const POST = withApi(
  {
    roles: ["Pembeli", "Mitra", "AdminQC", "AdminKatalog", "AdminKeuangan"],
    schema: { body: checkoutSchema },
  },
  async ({ user, body }) => {
    const result = await pesananService.checkout(user.id, body);
    return ok(result);
  }
);
