import "server-only";
import { withApi, ok } from "@/server/lib/api";
import { registerSchema } from "@/features/auth/schemas/auth.schema";
import db from "@/server/db";
import { users } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { ConflictError } from "@/server/lib/errors";

/**
 * POST /api/auth/register
 * Public registration endpoint for Pembeli or Mitra
 */
export const POST = withApi(
  {
    roles: "public",
    schema: {
      body: registerSchema,
    },
  },
  async ({ body }) => {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, body.email.toLowerCase().trim()))
      .limit(1);

    if (existing.length > 0) {
      throw new ConflictError("Email ini sudah terdaftar di sistem");
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const [newUser] = await db
      .insert(users)
      .values({
        name: body.name.trim(),
        email: body.email.toLowerCase().trim(),
        passwordHash,
        role: body.role,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      });

    return ok(newUser);
  }
);
