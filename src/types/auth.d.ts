import { DefaultSession } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

export type Role = "Mitra" | "Pembeli" | "AdminQC" | "AdminKatalog" | "AdminKeuangan";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    role: Role;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    role: Role;
  }
}
