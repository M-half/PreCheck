import { z } from "zod";

export const tetapkanHargaSchema = z.object({
  judul: z.string().min(3, "Judul produk minimal 3 karakter"),
  deskripsi: z.string().min(10, "Deskripsi produk minimal 10 karakter"),
  harga_jual: z
    .number({ error: "Harga jual wajib berupa angka bulat Rupiah" })
    .int("Harga jual harus berupa bilangan bulat Rupiah")
    .min(50000, "Harga jual minimal Rp 50.000"),
});

export const takedownProdukSchema = z.object({
  alasan: z.string().min(5, "Alasan takedown minimal 5 karakter"),
});

export type TetapkanHargaInput = z.infer<typeof tetapkanHargaSchema>;
export type TakedownProdukInput = z.infer<typeof takedownProdukSchema>;
