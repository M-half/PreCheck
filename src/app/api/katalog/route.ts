import { withApi, ok } from "@/server/lib/api";
import { katalogPublikService } from "@/server/katalog/katalog-publik.service";
import { katalogFilterQuerySchema } from "@/features/katalog/schemas/katalog-query.schema";

/**
 * GET /api/katalog
 * Role: public
 * Query: q, jenis, ukuran, min_harga, max_harga, sort, page, limit
 */
export const GET = withApi(
  {
    roles: "public",
    schema: { query: katalogFilterQuerySchema },
  },
  async ({ query }) => {
    const result = await katalogPublikService.listKatalog(query);
    return ok(result.items, result.meta);
  }
);
