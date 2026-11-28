import "server-only";
import { db } from "@/server/db";
import {
  pemeriksaan,
  pemeriksaanChecklist,
  verifikasiGanda,
  pengembalian,
  pengajuan,
} from "@/server/db/schema";
import { eq } from "drizzle-orm";

export const qcRepository = {
  async findPemeriksaanByPengajuanId(pengajuanId: string) {
    const pRows = await db
      .select()
      .from(pemeriksaan)
      .where(eq(pemeriksaan.pengajuanId, pengajuanId))
      .limit(1);

    if (pRows.length === 0) return null;

    const p = pRows[0];
    const checklistRows = await db
      .select()
      .from(pemeriksaanChecklist)
      .where(eq(pemeriksaanChecklist.pemeriksaanId, p.id));

    const verifikasiRows = await db
      .select()
      .from(verifikasiGanda)
      .where(eq(verifikasiGanda.pemeriksaanId, p.id));

    return {
      ...p,
      checklist: checklistRows,
      verifikasiGanda: verifikasiRows,
    };
  },

  async upsertPemeriksaan(
    pengajuanId: string,
    adminQcId: string,
    data: {
      kondisiKemasan?: string;
      statusVerifikasiDokumen?: string;
      catatanDokumen?: string;
      keputusan?: "LAYAK" | "PERLU_DITINJAU" | "DITOLAK";
      alasanKeputusan?: string;
    }
  ) {
    const existing = await db
      .select()
      .from(pemeriksaan)
      .where(eq(pemeriksaan.pengajuanId, pengajuanId))
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(pemeriksaan)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(pemeriksaan.id, existing[0].id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(pemeriksaan)
        .values({
          pengajuanId,
          adminQcId,
          ...data,
        })
        .returning();
      return created;
    }
  },

  async replaceChecklist(
    pemeriksaanId: string,
    items: Array<{ kriteria: string; status: string; catatan?: string }>
  ) {
    await db.transaction(async (tx) => {
      await tx
        .delete(pemeriksaanChecklist)
        .where(eq(pemeriksaanChecklist.pemeriksaanId, pemeriksaanId));

      if (items.length > 0) {
        await tx.insert(pemeriksaanChecklist).values(
          items.map((it) => ({
            pemeriksaanId,
            kriteria: it.kriteria,
            status: it.status,
            catatan: it.catatan || null,
          }))
        );
      }
    });
  },

  async replaceVerifikasiGanda(
    pemeriksaanId: string,
    items: Array<{
      atribut: string;
      klaimMitra?: string;
      temuanQc: string;
      kesesuaian: boolean;
      catatan?: string;
    }>
  ) {
    await db.transaction(async (tx) => {
      await tx
        .delete(verifikasiGanda)
        .where(eq(verifikasiGanda.pemeriksaanId, pemeriksaanId));

      if (items.length > 0) {
        await tx.insert(verifikasiGanda).values(
          items.map((it) => ({
            pemeriksaanId,
            atribut: it.atribut,
            klaimMitra: it.klaimMitra || null,
            temuanQc: it.temuanQc,
            kesesuaian: it.kesesuaian,
            catatan: it.catatan || null,
          }))
        );
      }
    });
  },

  async createPengembalian(data: {
    pengajuanId: string;
    adminQcId: string;
    kurir?: string;
    nomorResiRetur?: string;
    alasan: string;
    status: string;
  }) {
    const [row] = await db.insert(pengembalian).values(data).returning();
    return row;
  },

  async findPengembalianByPengajuanId(pengajuanId: string) {
    const rows = await db
      .select()
      .from(pengembalian)
      .where(eq(pengembalian.pengajuanId, pengajuanId))
      .limit(1);
    return rows[0] || null;
  },
};
