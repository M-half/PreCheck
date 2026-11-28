import { api } from "@/lib/axios";
import {
  AjukanKomplainInput,
  KeputusanKomplainInput,
  EksekusiRefundInput,
  KirimUlasanInput,
} from "../schemas/komplain.schema";

export const komplainApi = {
  konfirmasiTerima: async (pesananId: string) => {
    return await api.post(`/pesanan/${pesananId}/terima`);
  },

  ajukanKomplain: async (pesananId: string, data: AjukanKomplainInput) => {
    return await api.post(`/pesanan/${pesananId}/komplain`, data);
  },

  getByPesanan: async (pesananId: string) => {
    return await api.get<any>(`/pesanan/${pesananId}/komplain`);
  },

  listAll: async () => {
    return await api.get<any[]>("/komplain");
  },

  putuskanKomplain: async (komplainId: string, data: KeputusanKomplainInput) => {
    return await api.post(`/komplain/${komplainId}/keputusan`, data);
  },

  eksekusiRefund: async (komplainId: string, data: EksekusiRefundInput) => {
    return await api.post(`/komplain/${komplainId}/refund`, data);
  },

  kirimUlasan: async (pesananId: string, data: KirimUlasanInput) => {
    return await api.post(`/pesanan/${pesananId}/ulasan`, data);
  },
};
