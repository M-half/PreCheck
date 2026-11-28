import { withApi, ok } from "@/server/lib/api";
import { produkService } from "@/server/produk/produk.service";
import { tetapkanHargaSchema } from "@/features/katalog/schemas/katalog.schema";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pengajuan tidak valid"),
});

/**
 * POST /api/pengajuan/:id/harga
 * Role: AdminKatalog
 * Action: Kurasi harga konsinyasi, kalkulasi komisi 20%, verifikasi SoD, publikasi produk
 */
export const POST = withApi(
  {
    roles: ["AdminKatalog"],
    schema: {
      params: paramsSchema,
      body: tetapkanHargaSchema,
    },
  },
  async ({ user, params, body }) => {
    const result = await produkService.tetapkanHargaDanPublikasi(
      params.id,
      user.id,
      body
    );
    return ok(result);
  }
);
