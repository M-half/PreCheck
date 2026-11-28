import { z } from "zod";

export const ajukanKomplainSchema = z.object({
  alasan: z.string().min(3, "Pilih atau isi alasan komplain"),
  deskripsi_masalah: z.string().min(10, "Jelaskan detail ketidaksesuaian pakaian minimal 10 karakter"),
  bukti_foto_url: z.string().url("Foto bukti ketidaksesuaian fisik pakaian wajib diunggah"),
  rekening_pengembalian: z.string().min(5, "Nomor rekening pengembalian dana wajib diisi"),
});

export const keputusanKomplainSchema = z.object({
  status: z.enum(["DISETUJUI", "DITOLAK"]),
  solusi: z.enum(["REFUND_DANA", "RETUR_BARANG", "DITOLAK"]),
  catatan: z.string().min(5, "Catatan investigasi komplain wajib diisi"),
  nominal_refund: z.number().int().min(0).optional(),
});

export const eksekusiRefundSchema = z.object({
  bukti_refund_url: z.string().url("Bukti transfer pengembalian dana refund wajib diunggah"),
});

export const kirimUlasanSchema = z.object({
  rating: z.number().int().min(1).max(5, "Rating antara 1 sampai 5 bintang"),
  komentar: z.string().min(3, "Tulis ulasan pengalaman berbelanja Anda"),
});

export type AjukanKomplainInput = z.infer<typeof ajukanKomplainSchema>;
export type KeputusanKomplainInput = z.infer<typeof keputusanKomplainSchema>;
export type EksekusiRefundInput = z.infer<typeof eksekusiRefundSchema>;
export type KirimUlasanInput = z.infer<typeof kirimUlasanSchema>;
