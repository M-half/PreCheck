import "server-only";
import { db } from "@/server/db";
import { komplain, ulasan, pesanan, users, produk, pengajuan } from "@/server/db/schema";
import { eq, desc } from "drizzle-orm";

export const komplainRepository = {
  async findById(id: string) {
    const rows = await db.select().from(komplain).where(eq(komplain.id, id)).limit(1);
    if (rows.length === 0) return null;

    const k = rows[0];
    const ordRows = await db.select().from(pesanan).where(eq(pesanan.id, k.pesananId)).limit(1);
    const buyerRows = await db.select().from(users).where(eq(users.id, k.pembeliId)).limit(1);

    return {
      ...k,
      pesanan: ordRows[0] || null,
      pembeli: buyerRows[0] || null,
    };
  },

  async findByPesananId(pesananId: string) {
    const rows = await db.select().from(komplain).where(eq(komplain.pesananId, pesananId)).limit(1);
    return rows[0] || null;
  },

  async list(filter: { status?: string } = {}) {
    let query = db
      .select({
        id: komplain.id,
        pesananId: komplain.pesananId,
        nomorPesanan: pesanan.nomorPesanan,
        totalBayar: pesanan.totalBayar,
        pembeliNama: users.name,
        pembeliEmail: users.email,
        alasan: komplain.alasan,
        deskripsiMasalah: komplain.deskripsiMasalah,
        buktiFotoUrl: komplain.buktiFotoUrl,
        rekeningPengembalian: komplain.rekeningPengembalian,
        status: komplain.status,
        solusi: komplain.solusi,
        nominalRefund: komplain.nominalRefund,
        createdAt: komplain.createdAt,
      })
      .from(komplain)
      .innerJoin(pesanan, eq(komplain.pesananId, pesanan.id))
      .innerJoin(users, eq(komplain.pembeliId, users.id))
      .orderBy(desc(komplain.createdAt));

    return await query;
  },

  async findUlasanByPesananId(pesananId: string) {
    const rows = await db.select().from(ulasan).where(eq(ulasan.pesananId, pesananId)).limit(1);
    return rows[0] || null;
  },
};
