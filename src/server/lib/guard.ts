import { ForbiddenError, UnauthorizedError } from "./errors";

export type Role = "Mitra" | "Pembeli" | "AdminQC" | "AdminKatalog" | "AdminKeuangan";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export function assertAuthenticated(user?: SessionUser | null): asserts user is SessionUser {
  if (!user || !user.id) {
    throw new UnauthorizedError("Autentikasi diperlukan");
  }
}

export function assertHasRole(user: SessionUser, allowedRoles: Role[]) {
  if (!allowedRoles.includes(user.role)) {
    throw new ForbiddenError(
      `Akses ditolak: role '${user.role}' tidak memiliki izin untuk tindakan ini`
    );
  }
}

export function assertSeparationOfDuties(
  actorId: string,
  restrictedActorId: string | null | undefined,
  dutyName: string
) {
  if (restrictedActorId && actorId === restrictedActorId) {
    throw new ForbiddenError(
      `Separation of duties violation: pengguna yang melakukan ${dutyName} tidak boleh mengeksekusi langkah lanjutan ini`
    );
  }
}
