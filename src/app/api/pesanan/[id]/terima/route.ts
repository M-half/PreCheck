import { withApi, ok } from "@/server/lib/api";
import { komplainService } from "@/server/komplain/komplain.service";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pesanan tidak valid"),
});

/**
 * POST /api/pesanan/:id/terima
 * Role: Pembeli, Mitra
 * Action: Konfirmasi barang diterima dengan baik (DIKIRIM -> SELESAI)
 */
export const POST = withApi(
  {
    roles: ["Pembeli", "Mitra"],
    schema: { params: paramsSchema },
  },
  async ({ user, params }) => {
    const result = await komplainService.konfirmasiTerimaSesuai(params.id, user.id);
    return ok(result);
  }
);
