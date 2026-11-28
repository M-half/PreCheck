import "server-only";
import { db } from "@/server/db";
import { produk, produkFoto, pengajuan, pengajuanFoto, users } from "@/server/db/schema";
import { eq, desc, and } from "drizzle-orm";

export interface ProdukFilter {
  status?: "TERSEDIA" | "DIPESAN" | "TERJUAL" | "DITURUNKAN" | "DIKEMBALIKAN";
  page?: number;
  limit?: number;
}

export const produkRepository = {
  async findById(id: string) {
    const rows = await db.select().from(produk).where(eq(produk.id, id)).limit(1);
    if (rows.length === 0) return null;

    const p = rows[0];
    const fotos = await db
      .select()
      .from(produkFoto)
      .where(eq(produkFoto.produkId, p.id))
      .orderBy(produkFoto.urutan);

    const pengajuanRows = await db
      .select()
      .from(pengajuan)
      .where(eq(pengajuan.id, p.pengajuanId))
      .limit(1);

    return {
      ...p,
      fotos,
      pengajuan: pengajuanRows[0] || null,
    };
  },

  async findBySlug(slug: string) {
    const rows = await db.select().from(produk).where(eq(produk.slug, slug)).limit(1);
    if (rows.length === 0) return null;

    const p = rows[0];
    const fotos = await db
      .select()
      .from(produkFoto)
      .where(eq(produkFoto.produkId, p.id))
      .orderBy(produkFoto.urutan);

    const pengajuanRows = await db
      .select()
      .from(pengajuan)
      .where(eq(pengajuan.id, p.pengajuanId))
      .limit(1);

    return {
      ...p,
      fotos,
      pengajuan: pengajuanRows[0] || null,
    };
  },

  async findByPengajuanId(pengajuanId: string) {
    const rows = await db
      .select()
      .from(produk)
      .where(eq(produk.pengajuanId, pengajuanId))
      .limit(1);
    return rows[0] || null;
  },

  async list(filter: ProdukFilter = {}) {
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (filter.status) {
      conditions.push(eq(produk.status, filter.status));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const items = await db
      .select()
      .from(produk)
      .where(whereClause)
      .orderBy(desc(produk.createdAt))
      .limit(limit)
      .offset(offset);

    // Attach primary photo for each product
    const itemsWithPhotos = await Promise.all(
      items.map(async (item) => {
        const fotos = await db
          .select()
          .from(produkFoto)
          .where(eq(produkFoto.produkId, item.id))
          .orderBy(produkFoto.urutan)
          .limit(1);
        return {
          ...item,
          primaryFoto: fotos[0] || null,
        };
      })
    );

    return {
      items: itemsWithPhotos,
      meta: {
        page,
        limit,
        total: items.length,
      },
    };
  },

  async updateStatus(id: string, status: "TERSEDIA" | "DIPESAN" | "TERJUAL" | "DITURUNKAN" | "DIKEMBALIKAN") {
    const [updated] = await db
      .update(produk)
      .set({ status, updatedAt: new Date() })
      .where(eq(produk.id, id))
      .returning();
    return updated;
  },
};
