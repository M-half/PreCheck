import { pgTable, text, timestamp, uuid, integer, pgEnum } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { produk } from "./produk";

export const pesananStatusEnum = pgEnum("pesanan_status", [
  "MENUNGGU_PEMBAYARAN",
  "MENUNGGU_VERIFIKASI",
  "DIBAYAR",
  "DIKEMAS",
  "DIKIRIM",
  "SELESAI",
  "DIBATALKAN",
]);

export const pesanan = pgTable("pesanan", {
  id: uuid("id").defaultRandom().primaryKey(),
  nomorPesanan: text("nomor_pesanan").notNull().unique(),
  pembeliId: uuid("pembeli_id")
    .references(() => users.id)
    .notNull(),
  totalHargaBarang: integer("total_harga_barang").notNull(),
  ongkosKirim: integer("ongkos_kirim").notNull().default(0),
  totalBayar: integer("total_bayar").notNull(),
  status: pesananStatusEnum("status").notNull().default("MENUNGGU_PEMBAYARAN"),
  namaPenerima: text("nama_penerima").notNull(),
  teleponPenerima: text("telepon_penerima").notNull(),
  alamatLengkap: text("alamat_lengkap").notNull(),
  kota: text("kota").notNull(),
  kodePos: text("kode_pos").notNull(),
  kurir: text("kurir").notNull().default("JNE"),
  deadlineBayar: timestamp("deadline_bayar", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pesananItem = pgTable("pesanan_item", {
  id: uuid("id").defaultRandom().primaryKey(),
  pesananId: uuid("pesanan_id")
    .references(() => pesanan.id, { onDelete: "cascade" })
    .notNull(),
  produkId: uuid("produk_id")
    .references(() => produk.id)
    .notNull(),
  hargaSaatBeli: integer("harga_saat_beli").notNull(),
  nilaiKonsinyasi: integer("nilai_konsinyasi").notNull(),
  komisiNominal: integer("komisi_nominal").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pembayaran = pgTable("pembayaran", {
  id: uuid("id").defaultRandom().primaryKey(),
  pesananId: uuid("pesanan_id")
    .references(() => pesanan.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  adminKeuanganId: uuid("admin_keuangan_id").references(() => users.id),
  metodePembayaran: text("metode_pembayaran").notNull().default("TRANSFER_SIMULASI"),
  bankTujuan: text("bank_tujuan").notNull().default("BCA"),
  buktiBayarUrl: text("bukti_bayar_url"),
  catatanPembeli: text("catatan_pembeli"),
  statusVerifikasi: text("status_verifikasi").notNull().default("MENUNGGU"), // MENUNGGU | DISETUJUI | DITOLAK
  alasanPenolakan: text("alasan_penolakan"),
  waktuBayar: timestamp("waktu_bayar", { withTimezone: true }),
  waktuVerifikasi: timestamp("waktu_verifikasi", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const pengiriman = pgTable("pengiriman", {
  id: uuid("id").defaultRandom().primaryKey(),
  pesananId: uuid("pesanan_id")
    .references(() => pesanan.id, { onDelete: "cascade" })
    .notNull()
    .unique(),
  adminQcId: uuid("admin_qc_id").references(() => users.id),
  kurir: text("kurir").notNull(),
  nomorResi: text("nomor_resi"),
  status: text("status").notNull().default("DIKEMAS"), // DIKEMAS | DIKIRIM | TERKIRIM
  waktuKemas: timestamp("waktu_kemas", { withTimezone: true }),
  waktuKirim: timestamp("waktu_kirim", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Pesanan = typeof pesanan.$inferSelect;
export type NewPesanan = typeof pesanan.$inferInsert;
export type PesananItem = typeof pesananItem.$inferSelect;
export type Pembayaran = typeof pembayaran.$inferSelect;
export type Pengiriman = typeof pengiriman.$inferSelect;
