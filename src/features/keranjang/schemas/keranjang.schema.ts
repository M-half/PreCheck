import { z } from "zod";

export const tambahKeranjangSchema = z.object({
  produk_id: z.string().uuid("ID produk tidak valid"),
});

export type TambahKeranjangInput = z.infer<typeof tambahKeranjangSchema>;
