import { withApi, ok } from "@/server/lib/api";
import { katalogPublikService } from "@/server/katalog/katalog-publik.service";
import { z } from "zod";

const paramsSchema = z.object({
  slug: z.string().min(1, "Slug wajib diisi"),
});

/**
 * GET /api/katalog/:slug
 * Role: public
 * Response: Detail Produk, Fotos, Spesifikasi Pakaian, dan QC Report publik (tanpa data pribadi mitra)
 */
export const GET = withApi(
  {
    roles: "public",
    schema: { params: paramsSchema },
  },
  async ({ params }) => {
    const item = await katalogPublikService.getDetailProdukBySlug(params.slug);
    return ok(item);
  }
);
