"use client";

import React, { useEffect, useState } from "react";
import { pesananApi } from "@/features/pesanan/api/pesanan.api";
import { PesananFullDetail } from "@/features/pesanan/types";

export default function AntreanPengemasanQCPage() {
  const [items, setItems] = useState<PesananFullDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal Resi Kirim
  const [activeOrder, setActiveOrder] = useState<PesananFullDetail | null>(null);
  const [nomorResi, setNomorResi] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const dataDibayar = await pesananApi.list({ status: "DIBAYAR" });
      const dataDikemas = await pesananApi.list({ status: "DIKEMAS" });
      setItems([...(dataDibayar || []), ...(dataDikemas || [])]);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleKemas = async (id: string) => {
    try {
      await pesananApi.kemas(id);
      alert("Pesanan berhasil dikemas dengan standar gudang PreCheck!");
      fetchItems();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal mengemas pesanan");
    }
  };

  const handleKirimResi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrder || !nomorResi.trim()) return;

    setIsSubmitting(true);
    try {
      await pesananApi.kirim(activeOrder.id, {
        nomor_resi: nomorResi.trim(),
        kurir: activeOrder.kurir,
      });

      alert("Nomor resi pengiriman berhasil dicatat! Status pesanan kini DIKIRIM.");
      setActiveOrder(null);
      setNomorResi("");
      fetchItems();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal menyimpan nomor resi");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Antrean Pengemasan & Pengiriman Gudang
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pakaian yang telah berstatus <strong>DIBAYAR</strong> siap dikemas dengan standar mutu PreCheck dan diserahkan ke kurir ekspedisi.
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
          <div className="p-8 text-center text-xs text-slate-500">Memuat pesanan untuk dikemas...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">📦</span>
            <h3 className="font-semibold text-slate-800 text-sm">Tidak Ada Pesanan Menunggu Pengemasan</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Semua pesanan yang dibayar telah dikirim ke kurir atau belum ada pesanan baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Pesanan</th>
                  <th className="py-3 px-4">Penerima & Kota</th>
                  <th className="py-3 px-4">Kurir</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi Gudang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {items.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {ord.nomorPesanan}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900">{ord.namaPenerima}</span>
                      <p className="text-slate-400 text-[11px]">{ord.kota}</p>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700">
                      {ord.kurir}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        ord.status === "DIBAYAR"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : "bg-purple-100 text-purple-800 border-purple-300"
                      }`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {ord.status === "DIBAYAR" && (
                        <button
                          onClick={() => handleKemas(ord.id)}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-lg shadow-xs cursor-pointer"
                        >
                          📦 Selesai Kemas
                        </button>
                      )}
                      {ord.status === "DIKEMAS" && (
                        <button
                          onClick={() => {
                            setActiveOrder(ord);
                            setNomorResi("");
                          }}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-xs cursor-pointer"
                        >
                          🚚 Input Resi Kirim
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

      {/* Modal Input Resi Kirim */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Input Resi Pengiriman Pembeli</h3>
              <button onClick={() => setActiveOrder(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1">
              <p><span className="text-slate-500">Nomor Pesanan:</span> <strong>{activeOrder.nomorPesanan}</strong></p>
              <p><span className="text-slate-500">Penerima:</span> {activeOrder.namaPenerima} ({activeOrder.alamatLengkap})</p>
              <p><span className="text-slate-500">Ekspedisi:</span> {activeOrder.kurir}</p>
            </div>

            <form onSubmit={handleKirimResi} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor Resi Pengiriman <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={nomorResi}
                  onChange={(e) => setNomorResi(e.target.value)}
                  placeholder={`Contoh: ${activeOrder.kurir}-8829103`}
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Resi & Kirim"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
