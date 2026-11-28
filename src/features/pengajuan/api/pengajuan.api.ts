import { api } from "@/lib/axios";
import {
  CreatePengajuanInput,
  UpdatePengajuanInput,
  KirimResiInput,
} from "../schemas/pengajuan.schema";
import { PengajuanItem } from "../types";

export const pengajuanApi = {
  list: async (params?: { status?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append("status", params.status);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));

    const qs = query.toString() ? `?${query.toString()}` : "";
    return await api.get<PengajuanItem[]>(`/pengajuan${qs}`);
  },

  getById: async (id: string) => {
    return await api.get<PengajuanItem>(`/pengajuan/${id}`);
  },

  createDraft: async (input: CreatePengajuanInput) => {
    return await api.post<PengajuanItem>("/pengajuan", input);
  },

  update: async (id: string, input: UpdatePengajuanInput) => {
    return await api.patch<PengajuanItem>(`/pengajuan/${id}`, input);
  },

  submit: async (id: string) => {
    return await api.post<PengajuanItem>(`/pengajuan/${id}/submit`);
  },

  kirimResi: async (id: string, input: KirimResiInput) => {
    return await api.post<PengajuanItem>(`/pengajuan/${id}/kirim`, input);
  },

  batalkan: async (id: string) => {
    return await api.post<PengajuanItem>(`/pengajuan/${id}/batal`);
  },
};
