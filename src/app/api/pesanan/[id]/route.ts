import { withApi, ok } from "@/server/lib/api";
import { pesananRepository } from "@/server/pesanan/pesanan.repository";
import { NotFoundError, ForbiddenError } from "@/server/lib/errors";
import { z } from "zod";

const paramsSchema = z.object({
  id: z.string().uuid("ID pesanan tidak valid"),
});

/**
 * GET /api/pesanan/:id
 * Role: Pembeli, Mitra, AdminQC, AdminKatalog, AdminKeuangan
 */
export const GET = withApi(
  {
    roles: ["Pembeli", "Mitra", "AdminQC", "AdminKatalog", "AdminKeuangan"],
    schema: { params: paramsSchema },
  },
  async ({ user, params }) => {
    const item = await pesananRepository.findById(params.id);
    if (!item) throw new NotFoundError("Pesanan tidak ditemukan");

    // Scope check: Pembeli / Mitra can only view their own orders
    if ((user.role === "Pembeli" || user.role === "Mitra") && item.pembeliId !== user.id) {
      throw new ForbiddenError("Anda tidak memiliki akses ke pesanan ini");
    }

    return ok(item);
  }
);
