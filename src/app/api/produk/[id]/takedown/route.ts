import { withApi, ok } from "@/server/lib/api";
import { produkService } from "@/server/produk/produk.service";
import { takedownProdukSchema } from "@/features/katalog/schemas/katalog.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID produk tidak valid"),
});

/**
 * POST /api/produk/:id/takedown
 * Role: AdminKatalog
 * Action: Takedown produk dari katalog (TERSEDIA -> DITURUNKAN)
 */
export const POST = withApi(
  {
    roles: ["AdminKatalog"],
    schema: {
      params: paramsSchema,
      body: takedownProdukSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await produkService.takedownProduk(params.id, user.id, body.alasan);
    return ok(result);
  }
);
