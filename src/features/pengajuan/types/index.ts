export type JenisPakaian =
  | "KAOS"
  | "KEMEJA"
  | "CELANA"
  | "JAKET"
  | "HOODIE"
  | "LAINNYA";

export type PengajuanStatus =
  | "DRAFT"
  | "DIAJUKAN"
  | "DIKIRIM"
  | "DITERIMA"
  | "VERIFIKASI_DOKUMEN"
  | "PERLU_DILENGKAPI"
  | "DIPERIKSA"
  | "QC_PROSES"
  | "LAYAK"
  | "PERLU_DITINJAU"
  | "DITOLAK"
  | "DIKEMBALIKAN"
  | "DITAYANGKAN"
  | "DIBATALKAN";

export interface PengajuanFoto {
  id?: string;
  jenisFoto: "depan" | "belakang" | "label_ukuran" | "cacat" | "lainnya";
  url: string;
  altText: string;
  createdAt?: string;
}

export interface PengajuanItem {
  id: string;
  mitraId: string;
  nomorPengajuan: string;
  jenisPakaian: JenisPakaian;
  merek: string | null;
  ukuran: string;
  bahan: string;
  warna: string;
  kelengkapan: string | null;
  kebersihan: string | null;
  cacatDiketahui: string | null;
  deklarasiBenar: boolean;
  deklarasiAt: string | null;
  status: PengajuanStatus;
  nomorResi: string | null;
  kurirPengirim: string | null;
  tanggalKirim: string | null;
  kondisiKemasan?: string | null;
  catatanAdmin: string | null;
  createdAt: string;
  updatedAt: string;
  fotos?: PengajuanFoto[];
}
