import { withApi, ok } from "@/server/lib/api";
import { keranjangService } from "@/server/keranjang/keranjang.service";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID produk tidak valid"),
});

/**
 * DELETE /api/keranjang/items/:id
 * Role: Pembeli, Mitra
 */
export const DELETE = withApi(
  {
    roles: ["Pembeli", "Mitra", "AdminQC", "AdminKatalog", "AdminKeuangan"],
    schema: { params: paramsSchema },
  },
  async ({ user, params }) => {
    const result = await keranjangService.hapusDariKeranjang(user.id, params.id);
    return ok(result);
  }
);
