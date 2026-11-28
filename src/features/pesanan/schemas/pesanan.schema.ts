import { z } from "zod";

export const checkoutSchema = z.object({
  nama_penerima: z.string().min(2, "Nama penerima minimal 2 karakter"),
  telepon_penerima: z.string().min(8, "Nomor telepon penerima minimal 8 digit"),
  alamat_lengkap: z.string().min(10, "Alamat pengiriman minimal 10 karakter"),
  kota: z.string().min(2, "Kota pengiriman wajib diisi"),
  kode_pos: z.string().min(4, "Kode pos minimal 4 digit"),
  kurir: z.enum(["JNE", "SICEPAT", "J&T", "ANTERAJA"]).default("JNE"),
  produk_ids: z.array(z.string().uuid()).optional(),
});

export const uploadBuktiBayarSchema = z.object({
  bank_tujuan: z.enum(["BCA", "MANDIRI", "BRI", "BNI"]).default("BCA"),
  bukti_bayar_url: z.string().url("URL bukti pembayaran tidak valid"),
  catatan: z.string().optional(),
});

export const verifikasiPembayaranSchema = z.object({
  status: z.enum(["DISETUJUI", "DITOLAK"]),
  alasan_penolakan: z.string().optional(),
});

export const kirimPesananSchema = z.object({
  nomor_resi: z.string().min(3, "Nomor resi minimal 3 karakter"),
  kurir: z.string().optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type UploadBuktiBayarInput = z.infer<typeof uploadBuktiBayarSchema>;
export type VerifikasiPembayaranInput = z.infer<typeof verifikasiPembayaranSchema>;
export type KirimPesananInput = z.infer<typeof kirimPesananSchema>;
