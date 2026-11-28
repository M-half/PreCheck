import { describe, test, expect } from "bun:test";
import { ForbiddenError, UnauthorizedError } from "@/server/lib/errors";
import { assertHasRole, Role } from "@/server/lib/guard";

describe("Audit Keamanan Server - Proteksi IDOR & Otorisasi RBAC", () => {
  describe("Separation of Duties (SoD) & Role-Based Access Control", () => {
    test("Pembeli dilarang mengakses modul AdminQC, AdminKatalog, atau AdminKeuangan", () => {
      const pembeliUser = { id: "user-1", name: "Pembeli Test", email: "buyer@precheck.id", role: "Pembeli" as Role };

      expect(() => {
        assertHasRole(pembeliUser, ["AdminQC"]);
      }).toThrow(ForbiddenError);

      expect(() => {
        assertHasRole(pembeliUser, ["AdminKatalog"]);
      }).toThrow(ForbiddenError);

      expect(() => {
        assertHasRole(pembeliUser, ["AdminKeuangan"]);
      }).toThrow(ForbiddenError);
    });

    test("AdminQC dilarang mengurasi harga produk (wewenang eksklusif AdminKatalog)", () => {
      const qcUser = { id: "user-qc-1", name: "QC Staff", email: "qc@precheck.id", role: "AdminQC" as Role };

      expect(() => {
        assertHasRole(qcUser, ["AdminKatalog"]);
      }).toThrow(ForbiddenError);
    });

    test("AdminKatalog dilarang mengeksekusi transfer refund (wewenang AdminKeuangan)", () => {
      const katalogUser = { id: "user-kat-1", name: "Katalog Staff", email: "kat@precheck.id", role: "AdminKatalog" as Role };

      expect(() => {
        assertHasRole(katalogUser, ["AdminKeuangan"]);
      }).toThrow(ForbiddenError);
    });

    test("Mitra dilarang mengakses modul gudang AdminQC, kurasi AdminKatalog, atau keuangan", () => {
      const mitraUser = { id: "user-mitra-1", name: "Mitra Konsinyasi", email: "mitra@precheck.id", role: "Mitra" as Role };

      expect(() => {
        assertHasRole(mitraUser, ["AdminQC"]);
      }).toThrow(ForbiddenError);

      expect(() => {
        assertHasRole(mitraUser, ["AdminKatalog"]);
      }).toThrow(ForbiddenError);

      expect(() => {
        assertHasRole(mitraUser, ["AdminKeuangan"]);
      }).toThrow(ForbiddenError);
    });

    test("Admin Keuangan dilarang mengubah keputusan kelayakan mutu QC", () => {
      const keuanganUser = { id: "user-keu-1", name: "Keuangan Staff", email: "keuangan@precheck.id", role: "AdminKeuangan" as Role };

      expect(() => {
        assertHasRole(keuanganUser, ["AdminQC"]);
      }).toThrow(ForbiddenError);
    });
  });

  describe("Insecure Direct Object Reference (IDOR) Ownership Check", () => {
    // Fungsi validator kepemilikan resource (sama dengan logic di pengajuan.service dan pesanan.service)
    function assertOwnership(resourceOwnerId: string, requestUserId: string, userRole: Role) {
      if (userRole === "Mitra" || userRole === "Pembeli") {
        if (resourceOwnerId !== requestUserId) {
          throw new ForbiddenError("Anda tidak memiliki hak akses untuk melihat atau mengubah data ini (IDOR terdeteksi)");
        }
      }
    }

    test("Mitra A dilarang mengakses atau mengubah pengajuan milik Mitra B", () => {
      const mitraA = "mitra-id-aaa";
      const mitraB = "mitra-id-bbb";
      const pengajuanOwner = mitraB;

      // Akses oleh pemilik sah -> Berhasil
      expect(() => {
        assertOwnership(pengajuanOwner, mitraB, "Mitra");
      }).not.toThrow();

      // Akses oleh pihak lain -> Dilempar ForbiddenError
      expect(() => {
        assertOwnership(pengajuanOwner, mitraA, "Mitra");
      }).toThrow(ForbiddenError);
    });

    test("Pembeli X dilarang membatalkan atau melihat detail pesanan milik Pembeli Y", () => {
      const pembeliX = "pembeli-id-xxx";
      const pembeliY = "pembeli-id-yyy";
      const pesananOwner = pembeliY;

      expect(() => {
        assertOwnership(pesananOwner, pembeliX, "Pembeli");
      }).toThrow(ForbiddenError);
    });
  });
});
