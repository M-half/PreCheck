import "server-only";
import { withApi, ok } from "@/server/lib/api";

/**
 * GET /api/auth/me
 * Returns current authenticated user session data
 */
export const GET = withApi(
  {
    roles: "any",
  },
  async ({ user }) => {
    return ok({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }
);
