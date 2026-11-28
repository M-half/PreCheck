import { pgTable, timestamp, uuid, uniqueIndex } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { produk } from "./produk";

export const keranjangItem = pgTable(
  "keranjang_item",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    produkId: uuid("produk_id")
      .references(() => produk.id, { onDelete: "cascade" })
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("user_produk_unique_idx").on(table.userId, table.produkId),
  ]
);

export type KeranjangItem = typeof keranjangItem.$inferSelect;
export type NewKeranjangItem = typeof keranjangItem.$inferInsert;
