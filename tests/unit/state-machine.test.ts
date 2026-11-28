import { describe, test, expect } from "bun:test";
import {
  assertValidTransition,
  ALLOWED_PENGAJUAN_TRANSITIONS,
  ALLOWED_PRODUK_TRANSITIONS,
  ALLOWED_PESANAN_TRANSITIONS,
  ALLOWED_KOMPLAIN_TRANSITIONS,
} from "@/server/lib/state-machine";
import { ConflictError } from "@/server/lib/errors";

describe("State Machine - Transisi Status Bisnis PreCheck", () => {
  describe("Pengajuan Pakaian Mitra", () => {
    test("Membolehkan transisi sah DRAFT -> DIAJUKAN", () => {
      expect(() => {
        assertValidTransition("pengajuan", "DRAFT", "DIAJUKAN");
      }).not.toThrow();
    });

    test("Membolehkan transisi sah DIAJUKAN -> KEDALUWARSA oleh cron", () => {
      expect(() => {
        assertValidTransition("pengajuan", "DIAJUKAN", "KEDALUWARSA");
      }).not.toThrow();
    });

    test("Membolehkan transisi sah DIPERIKSA -> LAYAK", () => {
      expect(() => {
        assertValidTransition("pengajuan", "DIPERIKSA", "LAYAK");
      }).not.toThrow();
    });

    test("Menolak transisi tidak valid DRAFT -> LAYAK langsung", () => {
      expect(() => {
        assertValidTransition("pengajuan", "DRAFT", "LAYAK");
      }).toThrow(ConflictError);
    });

    test("Menolak transisi status asal yang tidak terdaftar", () => {
      expect(() => {
        assertValidTransition("pengajuan", "UNKNOWN_STATUS", "DIAJUKAN");
      }).toThrow(ConflictError);
    });
  });

  describe("Produk Konsinyasi (Stok 1-of-1)", () => {
    test("Membolehkan transisi TERSEDIA -> DIPESAN saat checkout", () => {
      expect(() => {
        assertValidTransition("produk", "TERSEDIA", "DIPESAN");
      }).not.toThrow();
    });

    test("Membolehkan transisi DIPESAN -> TERSEDIA saat pesanan dibatalkan/kedaluwarsa", () => {
      expect(() => {
        assertValidTransition("produk", "DIPESAN", "TERSEDIA");
      }).not.toThrow();
    });

    test("Membolehkan transisi DIPESAN -> TERJUAL saat pembayaran terverifikasi", () => {
      expect(() => {
        assertValidTransition("produk", "DIPESAN", "TERJUAL");
      }).not.toThrow();
    });

    test("Menolak transisi ilegal TERSEDIA -> TERJUAL tanpa status DIPESAN", () => {
      expect(() => {
        assertValidTransition("produk", "TERSEDIA", "TERJUAL");
      }).toThrow(ConflictError);
    });
  });

  describe("Pesanan Pembeli", () => {
    test("Membolehkan transisi MENUNGGU_PEMBAYARAN -> DIBATALKAN saat expired", () => {
      expect(() => {
        assertValidTransition("pesanan", "MENUNGGU_PEMBAYARAN", "DIBATALKAN");
      }).not.toThrow();
    });

    test("Membolehkan transisi DIKIRIM -> SELESAI saat 48 jam tanpa sengketa", () => {
      expect(() => {
        assertValidTransition("pesanan", "DIKIRIM", "SELESAI");
      }).not.toThrow();
    });

    test("Menolak transisi lompat MENUNGGU_PEMBAYARAN -> SELESAI", () => {
      expect(() => {
        assertValidTransition("pesanan", "MENUNGGU_PEMBAYARAN", "SELESAI");
      }).toThrow(ConflictError);
    });
  });

  describe("Komplain & Sengketa", () => {
    test("Membolehkan alur normal DIAJUKAN -> DITINJAU -> DISETUJUI -> SELESAI", () => {
      expect(() => {
        assertValidTransition("komplain", "DIAJUKAN", "DITINJAU");
        assertValidTransition("komplain", "DITINJAU", "DISETUJUI");
        assertValidTransition("komplain", "DISETUJUI", "SELESAI");
      }).not.toThrow();
    });

    test("Menolak komplain langsung DIAJUKAN -> SELESAI tanpa tinjauan", () => {
      expect(() => {
        assertValidTransition("komplain", "DIAJUKAN", "SELESAI");
      }).toThrow(ConflictError);
    });
  });
});
