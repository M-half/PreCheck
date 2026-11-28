import { z } from "zod";

export const jenisPakaianValues = [
  "KAOS",
  "KEMEJA",
  "CELANA",
  "JAKET",
  "HOODIE",
  "LAINNYA",
] as const;

export const pengajuanFotoSchema = z.object({
  jenis_foto: z.enum(["depan", "belakang", "label_ukuran", "cacat", "lainnya"]),
  url: z.string().url("URL foto tidak valid"),
  alt_text: z.string().min(1, "Alt text wajib diisi"),
});

export const createPengajuanSchema = z.object({
  jenis_pakaian: z.enum(jenisPakaianValues, {
    error: "Pilih jenis pakaian yang valid",
  }),
  merek: z.string().optional(),
  ukuran: z.string().min(1, "Ukuran pakaian wajib diisi"),
  bahan: z.string().min(1, "Bahan pakaian wajib diisi"),
  warna: z.string().min(1, "Warna pakaian wajib diisi"),
  kelengkapan: z.string().optional(),
  kebersihan: z.string().optional(),
  cacat_diketahui: z.string().optional(),
  deklarasi_benar: z.boolean().default(false),
  fotos: z.array(pengajuanFotoSchema).optional(),
});

export const updatePengajuanSchema = createPengajuanSchema.partial();

export const kirimResiSchema = z.object({
  nomor_resi: z.string().min(3, "Nomor resi minimal 3 karakter"),
  kurir_pengirim: z.string().min(2, "Nama kurir ekspedisi wajib diisi"),
});

export type CreatePengajuanInput = z.infer<typeof createPengajuanSchema>;
export type UpdatePengajuanInput = z.infer<typeof updatePengajuanSchema>;
export type KirimResiInput = z.infer<typeof kirimResiSchema>;
