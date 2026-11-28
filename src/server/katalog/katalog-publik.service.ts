import "server-only";
import { db } from "@/server/db";
import {
  produk,
  produkFoto,
  pengajuan,
  pemeriksaan,
  pemeriksaanChecklist,
} from "@/server/db/schema";
import { eq, desc, asc, and, gte, lte, ilike, or } from "drizzle-orm";
import { KatalogFilterQuery } from "@/features/katalog/schemas/katalog-query.schema";
import { NotFoundError } from "@/server/lib/errors";
import { QC_DISCLAIMER } from "@/lib/constants";

export const katalogPublikService = {
  async listKatalog(query: KatalogFilterQuery) {
    const page = query.page || 1;
    const limit = query.limit || 12;
    const offset = (page - 1) * limit;

    const conditions = [eq(produk.status, "TERSEDIA")];

    if (query.min_harga !== undefined) {
      conditions.push(gte(produk.hargaJual, query.min_harga));
    }
    if (query.max_harga !== undefined) {
      conditions.push(lte(produk.hargaJual, query.max_harga));
    }
    if (query.q) {
      const searchPattern = `%${query.q}%`;
      conditions.push(
        or(
          ilike(produk.judul, searchPattern),
          ilike(pengajuan.merek, searchPattern),
          ilike(pengajuan.bahan, searchPattern)
        )!
      );
    }
    if (query.jenis) {
      conditions.push(eq(pengajuan.jenisPakaian, query.jenis));
    }
    if (query.ukuran) {
      conditions.push(ilike(pengajuan.ukuran, `%${query.ukuran}%`));
    }

    let orderByClause = desc(produk.createdAt);
    if (query.sort === "termurah") {
      orderByClause = asc(produk.hargaJual);
    } else if (query.sort === "termahal") {
      orderByClause = desc(produk.hargaJual);
    }

    const rows = await db
      .select({
        id: produk.id,
        slug: produk.slug,
        judul: produk.judul,
        deskripsi: produk.deskripsi,
        hargaJual: produk.hargaJual,
        status: produk.status,
        viewCount: produk.viewCount,
        createdAt: produk.createdAt,
        jenisPakaian: pengajuan.jenisPakaian,
        merek: pengajuan.merek,
        ukuran: pengajuan.ukuran,
        bahan: pengajuan.bahan,
        warna: pengajuan.warna,
      })
      .from(produk)
      .innerJoin(pengajuan, eq(produk.pengajuanId, pengajuan.id))
      .where(and(...conditions))
      .orderBy(orderByClause)
      .limit(limit)
      .offset(offset);

    // Attach primary photo for each product
    const items = await Promise.all(
      rows.map(async (row) => {
        const fotos = await db
          .select({
            id: produkFoto.id,
            url: produkFoto.url,
            altText: produkFoto.altText,
            isPrimary: produkFoto.isPrimary,
          })
          .from(produkFoto)
          .where(eq(produkFoto.produkId, row.id))
          .orderBy(produkFoto.urutan)
          .limit(1);

        return {
          ...row,
          primaryFoto: fotos[0] || null,
        };
      })
    );

    return {
      items,
      meta: {
        page,
        limit,
        total: items.length,
      },
    };
  },

  async getDetailProdukBySlug(slug: string) {
    const rows = await db
      .select({
        id: produk.id,
        pengajuanId: produk.pengajuanId,
        slug: produk.slug,
        judul: produk.judul,
        deskripsi: produk.deskripsi,
        hargaJual: produk.hargaJual,
        status: produk.status,
        viewCount: produk.viewCount,
        createdAt: produk.createdAt,
        jenisPakaian: pengajuan.jenisPakaian,
        merek: pengajuan.merek,
        ukuran: pengajuan.ukuran,
        bahan: pengajuan.bahan,
        warna: pengajuan.warna,
        kelengkapan: pengajuan.kelengkapan,
        kebersihan: pengajuan.kebersihan,
        cacatDiketahui: pengajuan.cacatDiketahui,
      })
      .from(produk)
      .innerJoin(pengajuan, eq(produk.pengajuanId, pengajuan.id))
      .where(eq(produk.slug, slug))
      .limit(1);

    if (rows.length === 0) {
      throw new NotFoundError("Produk tidak ditemukan di katalog");
    }

    const item = rows[0];

    // Fetch all photos
    const fotos = await db
      .select({
        id: produkFoto.id,
        url: produkFoto.url,
        altText: produkFoto.altText,
        isPrimary: produkFoto.isPrimary,
        urutan: produkFoto.urutan,
      })
      .from(produkFoto)
      .where(eq(produkFoto.produkId, item.id))
      .orderBy(produkFoto.urutan);

    // Fetch QC report (without exposing mitra identity)
    const pemeriksaanRows = await db
      .select({
        id: pemeriksaan.id,
        kondisiKemasan: pemeriksaan.kondisiKemasan,
        keputusan: pemeriksaan.keputusan,
        alasanKeputusan: pemeriksaan.alasanKeputusan,
        createdAt: pemeriksaan.createdAt,
      })
      .from(pemeriksaan)
      .where(eq(pemeriksaan.pengajuanId, item.pengajuanId))
      .limit(1);

    let checklist: Array<{ kriteria: string; status: string; catatan: string | null }> = [];
    if (pemeriksaanRows.length > 0) {
      checklist = await db
        .select({
          kriteria: pemeriksaanChecklist.kriteria,
          status: pemeriksaanChecklist.status,
          catatan: pemeriksaanChecklist.catatan,
        })
        .from(pemeriksaanChecklist)
        .where(eq(pemeriksaanChecklist.pemeriksaanId, pemeriksaanRows[0].id));
    }

    return {
      ...item,
      fotos,
      qcReport: {
        status: pemeriksaanRows[0]?.keputusan || "LAYAK",
        catatan: pemeriksaanRows[0]?.alasanKeputusan || "Telah lulus inspeksi fisik 8 kriteria PreCheck",
        tanggalQc: pemeriksaanRows[0]?.createdAt || item.createdAt,
        checklist,
        disclaimer: QC_DISCLAIMER,
      },
    };
  },
};
