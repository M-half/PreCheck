"use client";

import React, { useEffect, useState } from "react";
import { pesananApi } from "@/features/pesanan/api/pesanan.api";
import { formatRupiah } from "@/lib/formatters";

interface PembayaranAntreanItem {
  pembayaranId: string;
  pesananId: string;
  nomorPesanan: string;
  totalBayar: number;
  bankTujuan: string;
  buktiBayarUrl: string | null;
  catatanPembeli: string | null;
  waktuBayar: string | null;
  namaPenerima: string;
}

export default function VerifikasiPembayaranKeuanganPage() {
  const [items, setItems] = useState<PembayaranAntreanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dialog State
  const [selectedPay, setSelectedPay] = useState<PembayaranAntreanItem | null>(null);
  const [actionType, setActionType] = useState<"DISETUJUI" | "DITOLAK">("DISETUJUI");
  const [alasanPenolakan, setAlasanPenolakan] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchItems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await pesananApi.listPembayaranAntrean();
      setItems(data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat antrean pembayaran");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPay) return;

    if (actionType === "DITOLAK" && !alasanPenolakan.trim()) {
      alert("Alasan penolakan wajib diisi");
      return;
    }

    setIsSubmitting(true);
    try {
      await pesananApi.verifikasiPembayaran(selectedPay.pesananId, {
        status: actionType,
        alasan_penolakan: actionType === "DITOLAK" ? alasanPenolakan.trim() : undefined,
      });

      alert(`Pembayaran berhasil ${actionType === "DISETUJUI" ? "disetujui" : "ditolak"}!`);
      setSelectedPay(null);
      setAlasanPenolakan("");
      fetchItems();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal memproses verifikasi");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Verifikasi Pembayaran Simulasi
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Validasi mutasi bukti transfer dari pembeli. Menyetujui pembayaran akan mengubah status pesanan ke <strong>DIBAYAR</strong> dan pakaian ke <strong>TERJUAL</strong>.
          </p>
        </div>
        <button
          onClick={fetchItems}
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer self-start"
        >
          🔄 Refresh Antrean
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
          ⚠️ {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat antrean verifikasi pembayaran...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">💳</span>
            <h3 className="font-semibold text-slate-800 text-sm">Tidak Ada Pembayaran Menunggu Verifikasi</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Seluruh bukti transfer pembeli telah diproses atau belum ada pembayaran baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Pesanan</th>
                  <th className="py-3 px-4">Pembeli</th>
                  <th className="py-3 px-4">Total Bayar</th>
                  <th className="py-3 px-4">Bank Tujuan</th>
                  <th className="py-3 px-4">Waktu Bayar</th>
                  <th className="py-3 px-4 text-right">Aksi Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {items.map((it) => (
                  <tr key={it.pembayaranId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {it.nomorPesanan}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {it.namaPenerima}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-teal-800">
                      {formatRupiah(it.totalBayar)}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700">
                      {it.bankTujuan}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {it.waktuBayar
                        ? new Date(it.waktuBayar).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedPay(it);
                          setActionType("DISETUJUI");
                        }}
                        className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-lg shadow-xs cursor-pointer"
                      >
                        🔍 Periksa Bukti
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Periksa & Verifikasi Bukti */}
      {selectedPay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Verifikasi Mutasi Pembayaran</h3>
              <button onClick={() => setSelectedPay(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                <p><span className="text-slate-500">Nomor Pesanan:</span> <strong>{selectedPay.nomorPesanan}</strong></p>
                <p><span className="text-slate-500">Total Tagihan:</span> <strong className="text-teal-800 text-sm">{formatRupiah(selectedPay.totalBayar)}</strong></p>
                <p><span className="text-slate-500">Bank Tujuan:</span> {selectedPay.bankTujuan}</p>
                {selectedPay.catatanPembeli && (
                  <p><span className="text-slate-500">Catatan:</span> {selectedPay.catatanPembeli}</p>
                )}
              </div>

              {selectedPay.buktiBayarUrl ? (
                <div className="h-64 w-full rounded-xl border border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={selectedPay.buktiBayarUrl} alt="Bukti Transfer" className="h-full w-full object-contain" />
                </div>
              ) : (
                <p className="text-slate-400 italic">Tidak ada lampiran foto bukti bayar.</p>
              )}
            </div>

            <form onSubmit={handleAction} className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setActionType("DISETUJUI")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    actionType === "DISETUJUI"
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  ✓ Setujui Pembayaran
                </button>

                <button
                  type="button"
                  onClick={() => setActionType("DITOLAK")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    actionType === "DITOLAK"
                      ? "bg-rose-600 text-white border-rose-600"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  ✕ Tolak Pembayaran
                </button>
              </div>

              {actionType === "DITOLAK" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alasan Penolakan <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    value={alasanPenolakan}
                    onChange={(e) => setAlasanPenolakan(e.target.value)}
                    rows={2}
                    placeholder="Contoh: Nominal transfer tidak sesuai / mutasi rekening tidak ditemukan"
                    className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
                    required
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPay(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs"
                >
                  {isSubmitting ? "Memproses..." : "Konfirmasi Keputusan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
