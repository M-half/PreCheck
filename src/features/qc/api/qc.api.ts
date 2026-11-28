import { api } from "@/lib/axios";
import {
  TerimaPaketInput,
  VerifikasiDokumenInput,
  SimpanQcInput,
  KeputusanQcInput,
  ReturPakaianInput,
} from "../schemas/qc.schema";
import { PengajuanItem } from "@/features/pengajuan/types";

export interface PemeriksaanChecklistItem {
  id?: string;
  kriteria: string;
  status: "SESUAI" | "TIDAK_SESUAI";
  catatan?: string | null;
}

export interface VerifikasiGandaItem {
  id?: string;
  atribut: string;
  klaimMitra?: string | null;
  temuanQc: string;
  kesesuaian: boolean;
  catatan?: string | null;
}

export interface PemeriksaanDetail {
  id: string;
  pengajuanId: string;
  adminQcId: string;
  kondisiKemasan: string | null;
  statusVerifikasiDokumen: string | null;
  catatanDokumen: string | null;
  keputusan: "LAYAK" | "PERLU_DITINJAU" | "DITOLAK" | null;
  alasanKeputusan: string | null;
  checklist?: PemeriksaanChecklistItem[];
  verifikasiGanda?: VerifikasiGandaItem[];
}

export interface QCDetailResponse {
  pengajuan: PengajuanItem;
  pemeriksaan: PemeriksaanDetail | null;
  pengembalian: {
    id: string;
    kurir: string | null;
    nomorResiRetur: string | null;
    alasan: string;
    status: string;
    tanggalKirim: string | null;
  } | null;
}

export const qcApi = {
  getDetail: async (id: string) => {
    return await api.get<QCDetailResponse>(`/pengajuan/${id}/qc`);
  },

  terimaPaket: async (id: string, data: TerimaPaketInput) => {
    return await api.post<PengajuanItem>(`/pengajuan/${id}/terima`, data);
  },

  verifikasiData: async (id: string, data: VerifikasiDokumenInput) => {
    return await api.post<PengajuanItem>(`/pengajuan/${id}/verifikasi-data`, data);
  },

  simpanInspeksi: async (id: string, data: SimpanQcInput) => {
    return await api.put<PemeriksaanDetail>(`/pengajuan/${id}/qc`, data);
  },

  putuskanQc: async (id: string, data: KeputusanQcInput) => {
    return await api.post<PengajuanItem>(`/pengajuan/${id}/qc/keputusan`, data);
  },

  returPakaian: async (id: string, data: ReturPakaianInput) => {
    return await api.post<{ pengajuan: PengajuanItem; pengembalian: unknown }>(
      `/pengajuan/${id}/pengembalian`,
      data
    );
  },
};
