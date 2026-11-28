import { api } from "@/lib/axios";
import {
  CheckoutInput,
  UploadBuktiBayarInput,
  VerifikasiPembayaranInput,
  KirimPesananInput,
} from "../schemas/pesanan.schema";
import { PesananFullDetail } from "../types";

export const pesananApi = {
  checkout: async (data: CheckoutInput) => {
    return await api.post<PesananFullDetail>("/pesanan", data);
  },

  list: async (params?: { status?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append("status", params.status);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));
    const qs = query.toString() ? `?${query.toString()}` : "";
    return await api.get<PesananFullDetail[]>(`/pesanan${qs}`);
  },

  getDetail: async (id: string) => {
    return await api.get<PesananFullDetail>(`/pesanan/${id}`);
  },

  uploadBukti: async (id: string, data: UploadBuktiBayarInput) => {
    return await api.post<PesananFullDetail>(`/pesanan/${id}/pembayaran`, data);
  },

  batalkan: async (id: string) => {
    return await api.post<PesananFullDetail>(`/pesanan/${id}/batal`);
  },

  // Admin Keuangan
  listPembayaranAntrean: async () => {
    return await api.get<any[]>("/pembayaran");
  },

  verifikasiPembayaran: async (id: string, data: VerifikasiPembayaranInput) => {
    return await api.post<PesananFullDetail>(`/pembayaran/${id}/verifikasi`, data);
  },

  // Admin QC (Gudang)
  kemas: async (id: string) => {
    return await api.post<PesananFullDetail>(`/pesanan/${id}/kemas`);
  },

  kirim: async (id: string, data: KirimPesananInput) => {
    return await api.post<PesananFullDetail>(`/pesanan/${id}/kirim`, data);
  },
};
