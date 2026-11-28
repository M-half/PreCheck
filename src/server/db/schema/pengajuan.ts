import { pgTable, text, timestamp, uuid, boolean, pgEnum } from "drizzle-orm/pg-core";
import { users } from "./auth";

export const jenisPakaianEnum = pgEnum("jenis_pakaian", [
  "KAOS",
  "KEMEJA",
  "CELANA",
  "JAKET",
  "HOODIE",
  "LAINNYA",
]);

export const pengajuanStatusEnum = pgEnum("pengajuan_status", [
  "DRAFT",
  "DIAJUKAN",
  "DIKIRIM",
  "KEDALUWARSA",
  "DITERIMA",
  "PERLU_DILENGKAPI",
  "DIPERIKSA",
  "LAYAK",
  "PERLU_DITINJAU",
  "DITOLAK",
  "DIKEMBALIKAN",
  "DITAYANGKAN",
  "DIBATALKAN",
]);

export const pengajuan = pgTable("pengajuan", {
  id: uuid("id").defaultRandom().primaryKey(),
  mitraId: uuid("mitra_id")
    .references(() => users.id)
    .notNull(),
  nomorPengajuan: text("nomor_pengajuan").notNull().unique(),
  jenisPakaian: jenisPakaianEnum("jenis_pakaian").notNull(),
  merek: text("merek"),
  ukuran: text("ukuran").notNull(),
  bahan: text("bahan").notNull(),
  warna: text("warna").notNull(),
  kelengkapan: text("kelengkapan"),
  kebersihan: text("kebersihan"),
  cacatDiketahui: text("cacat_diketahui"),
  deklarasiBenar: boolean("deklarasi_benar").notNull().default(false),
  deklarasiAt: timestamp("deklarasi_at", { withTimezone: true }),
  status: pengajuanStatusEnum("status").notNull().default("DRAFT"),
  nomorResi: text("nomor_resi"),
  kurirPengirim: text("kurir_pengirim"),
  tanggalKirim: timestamp("tanggal_kirim", { withTimezone: true }),
  tanggalTerima: timestamp("tanggal_terima", { withTimezone: true }),
  kondisiKemasan: text("kondisi_kemasan"),
  catatanAdmin: text("catatan_admin"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pengajuanFoto = pgTable("pengajuan_foto", {
  id: uuid("id").defaultRandom().primaryKey(),
  pengajuanId: uuid("pengajuan_id")
    .references(() => pengajuan.id)
    .notNull(),
  jenisFoto: text("jenis_foto").notNull(), // 'depan' | 'belakang' | 'label_ukuran' | 'cacat' | 'lainnya'
  url: text("url").notNull(),
  altText: text("alt_text").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Pengajuan = typeof pengajuan.$inferSelect;
export type NewPengajuan = typeof pengajuan.$inferInsert;
export type PengajuanFoto = typeof pengajuanFoto.$inferSelect;
export type NewPengajuanFoto = typeof pengajuanFoto.$inferInsert;
