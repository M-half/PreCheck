import { ConflictError } from "./errors";

export const ALLOWED_PENGAJUAN_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ["DIAJUKAN", "DIBATALKAN"],
  DIAJUKAN: ["DIKIRIM", "DIBATALKAN", "KEDALUWARSA"],
  DIKIRIM: ["DITERIMA"],
  DITERIMA: ["PERLU_DILENGKAPI", "DIPERIKSA"],
  PERLU_DILENGKAPI: ["DITERIMA"],
  DIPERIKSA: ["LAYAK", "PERLU_DITINJAU", "DITOLAK"],
  PERLU_DITINJAU: ["DIPERIKSA", "LAYAK", "DITOLAK"],
  DITOLAK: ["DIKEMBALIKAN"],
  LAYAK: ["DITAYANGKAN"],
};

export const ALLOWED_PRODUK_TRANSITIONS: Record<string, string[]> = {
  TERSEDIA: ["DIPESAN", "DITURUNKAN"],
  DIPESAN: ["TERJUAL", "TERSEDIA"],
  DITURUNKAN: ["DIKEMBALIKAN", "TERSEDIA"],
};

export const ALLOWED_PESANAN_TRANSITIONS: Record<string, string[]> = {
  MENUNGGU_PEMBAYARAN: ["MENUNGGU_VERIFIKASI", "DIBATALKAN", "KEDALUWARSA"],
  MENUNGGU_VERIFIKASI: ["DIBAYAR", "MENUNGGU_PEMBAYARAN", "DIBATALKAN"],
  DIBAYAR: ["DIKEMAS"],
  DIKEMAS: ["DIKIRIM"],
  DIKIRIM: ["DITERIMA", "SELESAI"],
  DITERIMA: ["SELESAI", "KOMPLAIN"],
  KOMPLAIN: ["DIKEMBALIKAN", "SELESAI"],
};

export const ALLOWED_PEMBAYARAN_TRANSITIONS: Record<string, string[]> = {
  MENUNGGU: ["TERVERIFIKASI", "DITOLAK"],
};

export const ALLOWED_KOMPLAIN_TRANSITIONS: Record<string, string[]> = {
  DIAJUKAN: ["DITINJAU"],
  DITINJAU: ["DISETUJUI", "DITOLAK"],
  DISETUJUI: ["SELESAI"],
};

export function assertValidTransition(
  entity: "pengajuan" | "produk" | "pesanan" | "pembayaran" | "komplain",
  from: string,
  to: string
) {
  const map =
    entity === "pengajuan"
      ? ALLOWED_PENGAJUAN_TRANSITIONS
      : entity === "produk"
      ? ALLOWED_PRODUK_TRANSITIONS
      : entity === "pesanan"
      ? ALLOWED_PESANAN_TRANSITIONS
      : entity === "pembayaran"
      ? ALLOWED_PEMBAYARAN_TRANSITIONS
      : ALLOWED_KOMPLAIN_TRANSITIONS;

  const allowed = map[from] || [];
  if (!allowed.includes(to)) {
    throw new ConflictError(
      `Transisi status tidak valid untuk ${entity}: tidak dapat berpindah dari '${from}' ke '${to}'`
    );
  }
}
