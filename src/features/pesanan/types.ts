export type PesananStatus =
  | "MENUNGGU_PEMBAYARAN"
  | "MENUNGGU_VERIFIKASI"
  | "DIBAYAR"
  | "DIKEMAS"
  | "DIKIRIM"
  | "SELESAI"
  | "DIBATALKAN";

export interface PesananItemRow {
  id: string;
  pesananId: string;
  produkId: string;
  hargaSaatBeli: number;
  nilaiKonsinyasi: number;
  komisiNominal: number;
  judul: string;
  slug: string;
  jenisPakaian: string;
  merek: string | null;
  ukuran: string;
  fotoUrl: string;
  altText: string;
}

export interface PembayaranDetail {
  id: string;
  pesananId: string;
  adminKeuanganId: string | null;
  metodePembayaran: string;
  bankTujuan: string;
  buktiBayarUrl: string | null;
  catatanPembeli: string | null;
  statusVerifikasi: "MENUNGGU" | "DISETUJUI" | "DITOLAK";
  alasanPenolakan: string | null;
  waktuBayar: string | null;
  waktuVerifikasi: string | null;
}

export interface PengirimanDetail {
  id: string;
  pesananId: string;
  adminQcId: string | null;
  kurir: string;
  nomorResi: string | null;
  status: "DIKEMAS" | "DIKIRIM" | "TERKIRIM";
  waktuKemas: string | null;
  waktuKirim: string | null;
}

export interface PesananFullDetail {
  id: string;
  nomorPesanan: string;
  pembeliId: string;
  totalHargaBarang: number;
  ongkosKirim: number;
  totalBayar: number;
  status: PesananStatus;
  namaPenerima: string;
  teleponPenerima: string;
  alamatLengkap: string;
  kota: string;
  kodePos: string;
  kurir: string;
  deadlineBayar: string;
  createdAt: string;
  updatedAt: string;
  items: PesananItemRow[];
  pembayaran: PembayaranDetail | null;
  pengiriman: PengirimanDetail | null;
}
