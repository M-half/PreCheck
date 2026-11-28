import { Pengajuan, PengajuanFoto } from "@/server/db/schema";

export interface PengajuanDetail extends Pengajuan {
  fotos: PengajuanFoto[];
}

export interface PengajuanFilter {
  mitraId?: string;
  status?: string;
  jenisPakaian?: string;
  page?: number;
  limit?: number;
}
