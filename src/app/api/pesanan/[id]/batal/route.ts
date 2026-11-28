import { withApi, ok } from "@/server/lib/api";
import { pesananService } from "@/server/pesanan/pesanan.service";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pesanan tidak valid"),
});

/**
 * POST /api/pesanan/:id/batal
 * Role: Pembeli, Mitra
 * Action: Batalkan pesanan sebelum dibayar & pulihkan status produk ke TERSEDIA
 */
export const POST = withApi(
  {
    roles: ["Pembeli", "Mitra", "AdminQC", "AdminKeuangan"],
    schema: { params: paramsSchema },
  },
  async ({ user, params }) => {
    const result = await pesananService.batalkanPesanan(
      params.id,
      user.id,
      user.role,
      "Dibatalkan atas permintaan pengguna"
    );
    return ok(result);
  }
);
