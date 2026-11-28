import { api } from "@/lib/axios";
import { TetapkanHargaInput } from "../schemas/katalog.schema";
import { ProdukItem } from "../types";

export const katalogApi = {
  list: async (params?: { status?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append("status", params.status);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));

    const qs = query.toString() ? `?${query.toString()}` : "";
    return await api.get<ProdukItem[]>(`/produk${qs}`);
  },

  getDetail: async (idOrSlug: string) => {
    return await api.get<ProdukItem>(`/produk/${idOrSlug}`);
  },

  tetapkanHarga: async (pengajuanId: string, input: TetapkanHargaInput) => {
    return await api.post<ProdukItem>(`/pengajuan/${pengajuanId}/harga`, input);
  },

  takedown: async (produkId: string, alasan: string) => {
    return await api.post<ProdukItem>(`/produk/${produkId}/takedown`, { alasan });
  },
};
