import { z } from "zod";

export const KRITERIA_CHECKLIST = [
  "bahan",
  "noda",
  "pudar",
  "jahitan",
  "robekan",
  "ukuran",
  "kebersihan",
  "kelengkapan",
] as const;

export const ATRIBUT_VERIFIKASI_GANDA = [
  "merek",
  "ukuran",
  "bahan",
  "warna",
  "kelengkapan",
  "kebersihan",
  "cacat",
] as const;

export const terimaPaketSchema = z.object({
  kondisi_kemasan: z.string().min(3, "Kondisi kemasan wajib dicatat minimal 3 karakter"),
});

export const verifikasiDokumenSchema = z.object({
  status: z.enum(["LENGKAP", "PERLU_DILENGKAPI"]),
  catatan: z.string().optional(),
});

export const itemChecklistSchema = z.object({
  kriteria: z.enum(KRITERIA_CHECKLIST),
  status: z.enum(["SESUAI", "TIDAK_SESUAI"]),
  catatan: z.string().optional(),
});

export const itemVerifikasiGandaSchema = z.object({
  atribut: z.enum(ATRIBUT_VERIFIKASI_GANDA),
  klaim_mitra: z.string().optional(),
  temuan_qc: z.string().min(1, "Temuan QC wajib diisi"),
  kesesuaian: z.boolean(),
  catatan: z.string().optional(),
});

export const simpanQcSchema = z.object({
  checklist: z.array(itemChecklistSchema).min(8, "Seluruh 8 kriteria fisik wajib diisi"),
  verifikasi_ganda: z.array(itemVerifikasiGandaSchema).min(7, "Seluruh 7 atribut perbandingan wajib diisi"),
});

export const keputusanQcSchema = z.object({
  keputusan: z.enum(["LAYAK", "PERLU_DITINJAU", "DITOLAK"]),
  alasan: z.string().min(5, "Alasan keputusan wajib dicatat (minimal 5 karakter)"),
});

export const returPakaianSchema = z.object({
  kurir: z.string().min(2, "Nama kurir retur wajib diisi"),
  nomor_resi_retur: z.string().min(3, "Nomor resi retur minimal 3 karakter"),
  alasan: z.string().min(5, "Alasan retur wajib diisi"),
});

export type TerimaPaketInput = z.infer<typeof terimaPaketSchema>;
export type VerifikasiDokumenInput = z.infer<typeof verifikasiDokumenSchema>;
export type SimpanQcInput = z.infer<typeof simpanQcSchema>;
export type KeputusanQcInput = z.infer<typeof keputusanQcSchema>;
export type ReturPakaianInput = z.infer<typeof returPakaianSchema>;
