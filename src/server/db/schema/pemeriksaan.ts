import { pgTable, text, timestamp, uuid, boolean, pgEnum } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { pengajuan } from "./pengajuan";

export const keputusanQcEnum = pgEnum("keputusan_qc", [
  "LAYAK",
  "PERLU_DITINJAU",
  "DITOLAK",
]);

export const pemeriksaan = pgTable("pemeriksaan", {
  id: uuid("id").defaultRandom().primaryKey(),
  pengajuanId: uuid("pengajuan_id")
    .references(() => pengajuan.id)
    .notNull(),
  adminQcId: uuid("admin_qc_id")
    .references(() => users.id)
    .notNull(),
  kondisiKemasan: text("kondisi_kemasan"),
  statusVerifikasiDokumen: text("status_verifikasi_dokumen").default("LENGKAP"), // LENGKAP | PERLU_DILENGKAPI
  catatanDokumen: text("catatan_dokumen"),
  keputusan: keputusanQcEnum("keputusan"),
  alasanKeputusan: text("alasan_keputusan"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pemeriksaanChecklist = pgTable("pemeriksaan_checklist", {
  id: uuid("id").defaultRandom().primaryKey(),
  pemeriksaanId: uuid("pemeriksaan_id")
    .references(() => pemeriksaan.id, { onDelete: "cascade" })
    .notNull(),
  kriteria: text("kriteria").notNull(), // bahan | noda | pudar | jahitan | robekan | ukuran | kebersihan | kelengkapan
  status: text("status").notNull(), // SESUAI | TIDAK_SESUAI
  catatan: text("catatan"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const verifikasiGanda = pgTable("verifikasi_ganda", {
  id: uuid("id").defaultRandom().primaryKey(),
  pemeriksaanId: uuid("pemeriksaan_id")
    .references(() => pemeriksaan.id, { onDelete: "cascade" })
    .notNull(),
  atribut: text("atribut").notNull(), // merek | ukuran | bahan | warna | kelengkapan | kebersihan | cacat
  klaimMitra: text("klaim_mitra"),
  temuanQc: text("temuan_qc"),
  kesesuaian: boolean("kesesuaian").notNull().default(true),
  catatan: text("catatan"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pengembalian = pgTable("pengembalian", {
  id: uuid("id").defaultRandom().primaryKey(),
  pengajuanId: uuid("pengajuan_id")
    .references(() => pengajuan.id)
    .notNull(),
  adminQcId: uuid("admin_qc_id")
    .references(() => users.id)
    .notNull(),
  nomorResiRetur: text("nomor_resi_retur"),
  kurir: text("kurir"),
  alasan: text("alasan").notNull(),
  status: text("status").notNull().default("DIPROSES"), // DIPROSES | DIKIRIM | SELESAI
  tanggalKirim: timestamp("tanggal_kirim", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Pemeriksaan = typeof pemeriksaan.$inferSelect;
export type NewPemeriksaan = typeof pemeriksaan.$inferInsert;
export type PemeriksaanChecklist = typeof pemeriksaanChecklist.$inferSelect;
export type VerifikasiGanda = typeof verifikasiGanda.$inferSelect;
export type Pengembalian = typeof pengembalian.$inferSelect;
