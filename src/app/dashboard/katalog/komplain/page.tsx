"use client";

import React, { useEffect, useState } from "react";
import { komplainApi } from "@/features/komplain/api/komplain.api";
import { formatRupiah } from "@/lib/formatters";

export default function ArbitraseKomplainPage() {
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dialog State
  const [activeKomplain, setActiveKomplain] = useState<any | null>(null);
  const [keputusanStatus, setKeputusanStatus] = useState<"DISETUJUI" | "DITOLAK">("DISETUJUI");
  const [solusi, setSolusi] = useState<"REFUND_DANA" | "RETUR_BARANG" | "DITOLAK">("REFUND_DANA");
  const [catatan, setCatatan] = useState("");
  const [nominalRefund, setNominalRefund] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const data = await komplainApi.listAll();
      setItems(data || []);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleInvestigasi = (k: any) => {
    setActiveKomplain(k);
    setKeputusanStatus("DISETUJUI");
    setSolusi("REFUND_DANA");
    setNominalRefund(k.totalBayar || 0);
    setCatatan("");
  };

  const handlePutuskan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeKomplain || !catatan.trim()) {
      alert("Catatan investigasi komplain wajib diisi!");
      return;
    }

    setIsSubmitting(true);
    try {
      await komplainApi.putuskanKomplain(activeKomplain.id, {
        status: keputusanStatus,
        solusi: keputusanStatus === "DITOLAK" ? "DITOLAK" : solusi,
        catatan: catatan.trim(),
        nominal_refund: keputusanStatus === "DISETUJUI" ? nominalRefund : 0,
      });

      alert(`Komplain berhasil diputuskan: ${keputusanStatus}`);
      setActiveKomplain(null);
      fetchItems();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal memproses keputusan komplain");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Arbitrase & Penanganan Komplain Pembeli
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Investigasi laporan ketidaksesuaian pakaian dari pembeli vs hasil QC awal. Persetujuan komplain akan diteruskan ke <strong>Admin Keuangan</strong> untuk eksekusi refund dana.
          </p>
        </div>
        <button
          onClick={fetchItems}
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer self-start"
        >
          🔄 Refresh
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat sengketa komplain...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">⚖️</span>
            <h3 className="font-semibold text-slate-800 text-sm">Tidak Ada Komplain Aktif</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Saat ini tidak ada laporan sengketa atau komplain pakaian yang belum terselesaikan.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Pesanan</th>
                  <th className="py-3 px-4">Pembeli</th>
                  <th className="py-3 px-4">Alasan Komplain</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Tanggal Pengajuan</th>
                  <th className="py-3 px-4 text-right">Aksi Arbitrase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {items.map((k) => (
                  <tr key={k.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {k.nomorPesanan}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {k.pembeliNama}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                      {k.alasan}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        k.status === "DIAJUKAN"
                          ? "bg-amber-100 text-amber-800 border-amber-300"
                          : k.status === "DISETUJUI"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : k.status === "DITOLAK"
                          ? "bg-rose-100 text-rose-800 border-rose-300"
                          : "bg-teal-100 text-teal-800 border-teal-300"
                      }`}>
                        {k.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(k.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {k.status === "DIAJUKAN" && (
                        <button
                          onClick={() => handleInvestigasi(k)}
                          className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-lg shadow-xs cursor-pointer"
                        >
                          ⚖️ Investigasi
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Investigasi Komplain */}
      {activeKomplain && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Investigasi Komplain Pembeli</h3>
              <button onClick={() => setActiveKomplain(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                <p><span className="text-slate-500">Pesanan:</span> <strong>{activeKomplain.nomorPesanan}</strong></p>
                <p><span className="text-slate-500">Pembeli:</span> {activeKomplain.pembeliNama} ({activeKomplain.pembeliEmail})</p>
                <p><span className="text-slate-500">Alasan:</span> <strong className="text-rose-700">{activeKomplain.alasan}</strong></p>
                <p><span className="text-slate-500">Deskripsi:</span> {activeKomplain.deskripsiMasalah}</p>
                <p><span className="text-slate-500">Rekening Refund:</span> <strong className="font-mono text-teal-800">{activeKomplain.rekeningPengembalian}</strong></p>
              </div>

              {activeKomplain.buktiFotoUrl && (
                <div className="h-52 w-full rounded-xl border border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={activeKomplain.buktiFotoUrl} alt="Bukti Ketidaksesuaian" className="h-full w-full object-contain" />
                </div>
              )}
            </div>

            <form onSubmit={handlePutuskan} className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setKeputusanStatus("DISETUJUI")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    keputusanStatus === "DISETUJUI"
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  ✓ Setujui Komplain (Refund)
                </button>

                <button
                  type="button"
                  onClick={() => setKeputusanStatus("DITOLAK")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    keputusanStatus === "DITOLAK"
                      ? "bg-rose-600 text-white border-rose-600"
                      : "bg-white text-slate-700 border-slate-200"
                  }`}
                >
                  ✕ Tolak Komplain
                </button>
              </div>

              {keputusanStatus === "DISETUJUI" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nominal Refund yang Disetujui (Rupiah)
                  </label>
                  <input
                    type="number"
                    value={nominalRefund}
                    onChange={(e) => setNominalRefund(Number(e.target.value))}
                    className="w-full text-xs font-bold rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Hasil Investigasi Arbitrase <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  rows={2}
                  placeholder="Jelaskan temuan kecocokan atau alasan penolakan/persetujuan..."
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveKomplain(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs"
                >
                  {isSubmitting ? "Memproses..." : "Simpan Keputusan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
