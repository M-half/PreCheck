import { withApi, ok } from "@/server/lib/api";
import { komplainRepository } from "@/server/komplain/komplain.repository";

/**
 * GET /api/komplain
 * Role: AdminKatalog, AdminKeuangan
 * Response: Antrean sengketa komplain pembeli
 */
export const GET = withApi(
  {
    roles: ["AdminKatalog", "AdminKeuangan"],
  },
  async () => {
    const items = await komplainRepository.list();
    return ok(items);
  }
);
