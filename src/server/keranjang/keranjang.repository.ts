import "server-only";
import { db } from "@/server/db";
import { keranjangItem, produk, produkFoto, pengajuan } from "@/server/db/schema";
import { eq, and, desc } from "drizzle-orm";

export const keranjangRepository = {
  async listByUser(userId: string) {
    const items = await db
      .select({
        id: keranjangItem.id,
        userId: keranjangItem.userId,
        produkId: keranjangItem.produkId,
        createdAt: keranjangItem.createdAt,
        produkJudul: produk.judul,
        produkSlug: produk.slug,
        produkHarga: produk.hargaJual,
        produkStatus: produk.status,
        jenisPakaian: pengajuan.jenisPakaian,
        merek: pengajuan.merek,
        ukuran: pengajuan.ukuran,
      })
      .from(keranjangItem)
      .innerJoin(produk, eq(keranjangItem.produkId, produk.id))
      .innerJoin(pengajuan, eq(produk.pengajuanId, pengajuan.id))
      .where(eq(keranjangItem.userId, userId))
      .orderBy(desc(keranjangItem.createdAt));

    // Attach primary photo for each cart item
    const itemsWithPhotos = await Promise.all(
      items.map(async (it) => {
        const fotos = await db
          .select({
            url: produkFoto.url,
            altText: produkFoto.altText,
          })
          .from(produkFoto)
          .where(eq(produkFoto.produkId, it.produkId))
          .orderBy(produkFoto.urutan)
          .limit(1);

        return {
          id: it.id,
          produkId: it.produkId,
          judul: it.produkJudul,
          slug: it.produkSlug,
          harga: it.produkHarga,
          status: it.produkStatus,
          jenisPakaian: it.jenisPakaian,
          merek: it.merek,
          ukuran: it.ukuran,
          fotoUrl: fotos[0]?.url || "/placeholder-clothing.png",
          altText: fotos[0]?.altText || it.produkJudul,
        };
      })
    );

    return itemsWithPhotos;
  },

  async findByUserAndProduk(userId: string, produkId: string) {
    const rows = await db
      .select()
      .from(keranjangItem)
      .where(
        and(eq(keranjangItem.userId, userId), eq(keranjangItem.produkId, produkId))
      )
      .limit(1);
    return rows[0] || null;
  },

  async add(userId: string, produkId: string) {
    const [created] = await db
      .insert(keranjangItem)
      .values({ userId, produkId })
      .returning();
    return created;
  },

  async remove(userId: string, produkId: string) {
    const [deleted] = await db
      .delete(keranjangItem)
      .where(
        and(eq(keranjangItem.userId, userId), eq(keranjangItem.produkId, produkId))
      )
      .returning();
    return deleted;
  },

  async clearUserCart(userId: string) {
    await db.delete(keranjangItem).where(eq(keranjangItem.userId, userId));
  },
};
