import { withApi, ok } from "@/server/lib/api";
import { produkService } from "@/server/produk/produk.service";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string(),
});

/**
 * GET /api/produk/:id
 * Role: public (bisa diakses via UUID atau slug)
 */
export const GET = withApi(
  {
    roles: "public",
    schema: { params: paramsSchema },
  },
  async ({ params }) => {
    const item = await produkService.getDetailProduk(params.id);
    return ok(item);
  }
);
