import "server-only";
import { db } from "@/server/db";
import {
  pesanan,
  pesananItem,
  pembayaran,
  pengiriman,
  produk,
  produkFoto,
  pengajuan,
} from "@/server/db/schema";
import { eq, desc, and } from "drizzle-orm";

export const pesananRepository = {
  async findById(id: string) {
    const rows = await db.select().from(pesanan).where(eq(pesanan.id, id)).limit(1);
    if (rows.length === 0) return null;

    const ord = rows[0];

    // Fetch items with product details & photos
    const rawItems = await db
      .select({
        id: pesananItem.id,
        pesananId: pesananItem.pesananId,
        produkId: pesananItem.produkId,
        hargaSaatBeli: pesananItem.hargaSaatBeli,
        nilaiKonsinyasi: pesananItem.nilaiKonsinyasi,
        komisiNominal: pesananItem.komisiNominal,
        judul: produk.judul,
        slug: produk.slug,
        jenisPakaian: pengajuan.jenisPakaian,
        merek: pengajuan.merek,
        ukuran: pengajuan.ukuran,
      })
      .from(pesananItem)
      .innerJoin(produk, eq(pesananItem.produkId, produk.id))
      .innerJoin(pengajuan, eq(produk.pengajuanId, pengajuan.id))
      .where(eq(pesananItem.pesananId, ord.id));

    const items = await Promise.all(
      rawItems.map(async (it) => {
        const fotos = await db
          .select({ url: produkFoto.url, altText: produkFoto.altText })
          .from(produkFoto)
          .where(eq(produkFoto.produkId, it.produkId))
          .orderBy(produkFoto.urutan)
          .limit(1);

        return {
          ...it,
          fotoUrl: fotos[0]?.url || "/placeholder-clothing.png",
          altText: fotos[0]?.altText || it.judul,
        };
      })
    );

    // Fetch pembayaran
    const bayarRows = await db
      .select()
      .from(pembayaran)
      .where(eq(pembayaran.pesananId, ord.id))
      .limit(1);

    // Fetch pengiriman
    const kirimRows = await db
      .select()
      .from(pengiriman)
      .where(eq(pengiriman.pesananId, ord.id))
      .limit(1);

    return {
      ...ord,
      items,
      pembayaran: bayarRows[0] || null,
      pengiriman: kirimRows[0] || null,
    };
  },

  async list(filter: { pembeliId?: string; status?: string; page?: number; limit?: number } = {}) {
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (filter.pembeliId) {
      conditions.push(eq(pesanan.pembeliId, filter.pembeliId));
    }
    if (filter.status) {
      conditions.push(eq(pesanan.status, filter.status as any));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await db
      .select()
      .from(pesanan)
      .where(whereClause)
      .orderBy(desc(pesanan.createdAt))
      .limit(limit)
      .offset(offset);

    // Attach basic item count and preview
    const items = await Promise.all(
      rows.map(async (ord) => {
        const itRows = await db
          .select({ id: pesananItem.id })
          .from(pesananItem)
          .where(eq(pesananItem.pesananId, ord.id));
        return {
          ...ord,
          totalItems: itRows.length,
        };
      })
    );

    return {
      items,
      meta: {
        page,
        limit,
        total: rows.length,
      },
    };
  },

  async listPembayaranMenungguVerifikasi() {
    return await db
      .select({
        pembayaranId: pembayaran.id,
        pesananId: pesanan.id,
        nomorPesanan: pesanan.nomorPesanan,
        totalBayar: pesanan.totalBayar,
        bankTujuan: pembayaran.bankTujuan,
        buktiBayarUrl: pembayaran.buktiBayarUrl,
        catatanPembeli: pembayaran.catatanPembeli,
        waktuBayar: pembayaran.waktuBayar,
        namaPenerima: pesanan.namaPenerima,
      })
      .from(pembayaran)
      .innerJoin(pesanan, eq(pembayaran.pesananId, pesanan.id))
      .where(eq(pesanan.status, "MENUNGGU_VERIFIKASI"))
      .orderBy(desc(pembayaran.waktuBayar));
  },
};
