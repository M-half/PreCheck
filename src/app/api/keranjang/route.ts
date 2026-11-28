import { withApi, ok } from "@/server/lib/api";
import { keranjangService } from "@/server/keranjang/keranjang.service";
import { tambahKeranjangSchema } from "@/features/keranjang/schemas/keranjang.schema";

/**
 * GET /api/keranjang
 * Role: Pembeli, Mitra
 * Response: { items, subtotal, totalItems }
 */
export const GET = withApi(
  {
    roles: ["Pembeli", "Mitra", "AdminQC", "AdminKatalog", "AdminKeuangan"],
  },
  async ({ user }) => {
    const result = await keranjangService.getKeranjang(user.id);
    return ok(result);
  }
);

/**
 * POST /api/keranjang
 * Role: Pembeli, Mitra
 * Body: { produk_id }
 */
export const POST = withApi(
  {
    roles: ["Pembeli", "Mitra", "AdminQC", "AdminKatalog", "AdminKeuangan"],
    schema: { body: tambahKeranjangSchema },
  },
  async ({ user, body }) => {
    const result = await keranjangService.tambahKeKeranjang(user.id, body.produk_id);
    return ok(result);
  }
);
