import { PengajuanItem } from "@/features/pengajuan/types";

export type ProdukStatus =
  | "TERSEDIA"
  | "DIPESAN"
  | "TERJUAL"
  | "DITURUNKAN"
  | "DIKEMBALIKAN";

export interface ProdukFotoItem {
  id: string;
  produkId: string;
  url: string;
  altText: string;
  isPrimary: boolean;
  urutan: number;
}

export interface ProdukItem {
  id: string;
  pengajuanId: string;
  adminKatalogId: string;
  slug: string;
  judul: string;
  deskripsi: string;
  hargaJual: number;
  komisiPersen: number;
  komisiNominal: number;
  nilaiKonsinyasi: number;
  status: ProdukStatus;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  fotos?: ProdukFotoItem[];
  primaryFoto?: ProdukFotoItem | null;
  pengajuan?: PengajuanItem | null;
}
