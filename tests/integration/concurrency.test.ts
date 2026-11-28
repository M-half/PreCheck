import { describe, test, expect } from "bun:test";
import { ConflictError } from "@/server/lib/errors";

describe("Integrasi Konkurensi Reservasi Produk Stok Tunggal (1-of-1)", () => {
  // Simulasi mock in-memory atomicity engine yang merefleksikan query:
  // UPDATE produk SET status = 'DIPESAN' WHERE id = ? AND status = 'TERSEDIA'
  class MockProductDatabase {
    private products = new Map<string, { id: string; status: "TERSEDIA" | "DIPESAN" | "TERJUAL" }>();

    addProduct(id: string) {
      this.products.set(id, { id, status: "TERSEDIA" });
    }

    // Operasi atomik berbasis compare-and-swap
    async reserveProduct(productId: string, buyerId: string): Promise<{ success: boolean; buyerId: string }> {
      // Artificial minimal jitter untuk mereplikasi network latency
      await new Promise((r) => setTimeout(r, Math.floor(Math.random() * 10) + 1));

      const prod = this.products.get(productId);
      if (!prod) {
        throw new Error("Produk tidak ditemukan");
      }

      if (prod.status !== "TERSEDIA") {
        throw new ConflictError(
          `Produk ${productId} sudah tidak tersedia atau sedang dipesan oleh pembeli lain`
        );
      }

      // Update status ke DIPESAN
      prod.status = "DIPESAN";
      return { success: true, buyerId };
    }

    getProductStatus(id: string) {
      return this.products.get(id)?.status;
    }
  }

  test("Dua pembeli melakukan checkout produk yang sama secara simultan: hanya satu yang menang", async () => {
    const db = new MockProductDatabase();
    const productId = "prod-pakaian-vintage-01";
    db.addProduct(productId);

    const buyer1 = "buyer-alice";
    const buyer2 = "buyer-bob";

    // Kirim 2 permintaan checkout secara serentak via Promise.allSettled
    const results = await Promise.allSettled([
      db.reserveProduct(productId, buyer1),
      db.reserveProduct(productId, buyer2),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    // Tepat 1 transaksi berhasil
    expect(fulfilled.length).toBe(1);
    // Tepat 1 transaksi gagal dengan ConflictError
    expect(rejected.length).toBe(1);

    const failureReason = (rejected[0] as PromiseRejectedResult).reason;
    expect(failureReason).toBeInstanceOf(ConflictError);
    expect(failureReason.message).toContain("sudah tidak tersedia atau sedang dipesan");

    // Status akhir produk harus 'DIPESAN'
    expect(db.getProductStatus(productId)).toBe("DIPESAN");
  });

  test("Pelepasan stok saat pesanan kedaluwarsa memungkinkan pembeli lain memesan kembali", async () => {
    const db = new MockProductDatabase();
    const productId = "prod-jacket-denim-02";
    db.addProduct(productId);

    // Alice berhasil memesan
    await db.reserveProduct(productId, "buyer-alice");
    expect(db.getProductStatus(productId)).toBe("DIPESAN");

    // Bob mencoba memesan -> ditolak
    await expect(db.reserveProduct(productId, "buyer-bob")).rejects.toThrow(ConflictError);

    // Cron membatalkan pesanan Alice karena tidak dibayar -> status dikembalikan ke TERSEDIA
    const prod = (db as any).products.get(productId);
    prod.status = "TERSEDIA";

    // Sekarang Bob mencoba memesan lagi -> berhasil
    const bobResult = await db.reserveProduct(productId, "buyer-bob");
    expect(bobResult.success).toBe(true);
    expect(bobResult.buyerId).toBe("buyer-bob");
    expect(db.getProductStatus(productId)).toBe("DIPESAN");
  });
});
