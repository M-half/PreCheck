import { withApi, ok } from "@/server/lib/api";
import { produkService } from "@/server/produk/produk.service";
import { z } from "zod";

const querySchema = z.object({
  status: z.enum(["TERSEDIA", "DIPESAN", "TERJUAL", "DITURUNKAN"]).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

/**
 * GET /api/produk
 * Role: public (semua pengunjung)
 * Query: status, page, limit
 */
export const GET = withApi(
  {
    roles: "public",
    schema: { query: querySchema },
  },
  async ({ query }) => {
    const result = await produkService.listKatalog(query);
    return ok(result.items, result.meta);
  }
);
