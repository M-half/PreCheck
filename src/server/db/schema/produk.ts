import { pgTable, text, timestamp, uuid, integer, boolean, pgEnum } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { pengajuan } from "./pengajuan";

export const produkStatusEnum = pgEnum("produk_status", [
  "TERSEDIA",
  "DIPESAN",
  "TERJUAL",
  "DITURUNKAN",
  "DIKEMBALIKAN",
]);

export const produk = pgTable("produk", {
  id: uuid("id").defaultRandom().primaryKey(),
  pengajuanId: uuid("pengajuan_id")
    .references(() => pengajuan.id)
    .notNull()
    .unique(),
  adminKatalogId: uuid("admin_katalog_id")
    .references(() => users.id)
    .notNull(),
  slug: text("slug").notNull().unique(),
  judul: text("judul").notNull(),
  deskripsi: text("deskripsi").notNull(),
  hargaJual: integer("harga_jual").notNull(), // dalam integer Rupiah
  komisiPersen: integer("komisi_persen").notNull().default(20), // 20%
  komisiNominal: integer("komisi_nominal").notNull(), // dalam integer Rupiah
  nilaiKonsinyasi: integer("nilai_konsinyasi").notNull(), // dalam integer Rupiah (hargaJual - komisiNominal)
  status: produkStatusEnum("status").notNull().default("TERSEDIA"),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const produkFoto = pgTable("produk_foto", {
  id: uuid("id").defaultRandom().primaryKey(),
  produkId: uuid("produk_id")
    .references(() => produk.id, { onDelete: "cascade" })
    .notNull(),
  url: text("url").notNull(),
  altText: text("alt_text").notNull(),
  isPrimary: boolean("is_primary").notNull().default(false),
  urutan: integer("urutan").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Produk = typeof produk.$inferSelect;
export type NewProduk = typeof produk.$inferInsert;
export type ProdukFoto = typeof produkFoto.$inferSelect;
export type NewProdukFoto = typeof produkFoto.$inferInsert;
