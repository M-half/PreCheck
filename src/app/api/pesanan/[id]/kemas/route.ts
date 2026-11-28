import { withApi, ok } from "@/server/lib/api";
import { pesananService } from "@/server/pesanan/pesanan.service";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pesanan tidak valid"),
});

/**
 * POST /api/pesanan/:id/kemas
 * Role: AdminQC
 * Action: Konfirmasi pakaian telah dikemas dengan standar gudang PreCheck (DIBAYAR -> DIKEMAS)
 */
export const POST = withApi(
  {
    roles: ["AdminQC"],
    schema: { params: paramsSchema },
  },
  async ({ user, params }) => {
    const result = await pesananService.kemasPesanan(params.id, user.id);
    return ok(result);
  }
);
