import { pgTable, text, timestamp, uuid, integer, pgEnum } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { pesanan } from "./pesanan";

export const komplainStatusEnum = pgEnum("komplain_status", [
  "DIAJUKAN",
  "DITINJAU",
  "DISETUJUI",
  "DITOLAK",
  "SELESAI",
]);

export const komplain = pgTable("komplain", {
  id: uuid("id").defaultRandom().primaryKey(),
  pesananId: uuid("pesanan_id")
    .references(() => pesanan.id, { onDelete: "cascade" })
    .notNull(),
  pembeliId: uuid("pembeli_id")
    .references(() => users.id)
    .notNull(),
  adminKatalogId: uuid("admin_katalog_id").references(() => users.id),
  adminKeuanganId: uuid("admin_keuangan_id").references(() => users.id),
  alasan: text("alasan").notNull(),
  deskripsiMasalah: text("deskripsi_masalah").notNull(),
  buktiFotoUrl: text("bukti_foto_url").notNull(),
  rekeningPengembalian: text("rekening_pengembalian"),
  status: komplainStatusEnum("status").notNull().default("DIAJUKAN"),
  catatanInvestigasi: text("catatan_investigasi"),
  solusi: text("solusi"), // REFUND_DANA | RETUR_BARANG | DITOLAK
  nominalRefund: integer("nominal_refund"),
  buktiRefundUrl: text("bukti_refund_url"),
  waktuSelesai: timestamp("waktu_selesai", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const ulasan = pgTable("ulasan", {
  id: uuid("id").defaultRandom().primaryKey(),
  pesananId: uuid("pesanan_id")
    .references(() => pesanan.id, { onDelete: "cascade" })
    .notNull(),
  pembeliId: uuid("pembeli_id")
    .references(() => users.id)
    .notNull(),
  rating: integer("rating").notNull(), // 1 sampai 5
  komentar: text("komentar").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Komplain = typeof komplain.$inferSelect;
export type NewKomplain = typeof komplain.$inferInsert;
export type Ulasan = typeof ulasan.$inferSelect;
export type NewUlasan = typeof ulasan.$inferInsert;
