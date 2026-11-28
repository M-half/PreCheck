"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { pengajuanApi } from "@/features/pengajuan/api/pengajuan.api";
import { qcApi } from "@/features/qc/api/qc.api";
import { PengajuanItem } from "@/features/pengajuan/types";

export default function AntreanPenerimaanGudangPage() {
  const [items, setItems] = useState<PengajuanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [activeItem, setActiveItem] = useState<PengajuanItem | null>(null);
  const [kondisiKemasan, setKondisiKemasan] = useState("Paket tersegel utuh tanpa kerusakan kardus/plastik");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchItems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await pengajuanApi.list({ status: "DIKIRIM" });
      setItems(data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat antrean");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleTerima = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;

    setIsSubmitting(true);
    try {
      await qcApi.terimaPaket(activeItem.id, {
        kondisi_kemasan: kondisiKemasan.trim(),
      });
      setActiveItem(null);
      fetchItems();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal menerima paket");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Antrean Penerimaan Paket Fisik Gudang
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pencatatan paket pakaian kiriman Mitra yang telah tiba di gudang operasional PreCheck.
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
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          ⚠️ {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat paket dalam pengiriman...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">🚚</span>
            <h3 className="font-semibold text-slate-800 text-sm">Tidak Ada Paket Dalam Pengiriman</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Saat ini tidak ada pakaian yang berstatus 'DIKIRIM' oleh Mitra.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Nomor Pengajuan</th>
                  <th className="py-3 px-4">Pakaian</th>
                  <th className="py-3 px-4">Kurir & No. Resi</th>
                  <th className="py-3 px-4">Tanggal Kirim</th>
                  <th className="py-3 px-4 text-right">Aksi Gudang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {item.nomorPengajuan}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900">{item.jenisPakaian}</span>
                      <span className="text-slate-500"> — {item.merek || "Tanpa Merek"} ({item.ukuran})</span>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <span className="font-semibold text-indigo-700">{item.kurirPengirim}</span>: {item.nomorResi}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {item.tanggalKirim
                        ? new Date(item.tanggalKirim).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "-"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setActiveItem(item)}
                        className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-lg shadow-xs cursor-pointer"
                      >
                        📥 Konfirmasi Tiba
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Terima Paket */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Konfirmasi Penerimaan Paket</h3>
              <button
                onClick={() => setActiveItem(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1">
              <p><span className="text-slate-500">Nomor Pengajuan:</span> <strong className="text-slate-800">{activeItem.nomorPengajuan}</strong></p>
              <p><span className="text-slate-500">Kurir / Resi:</span> {activeItem.kurirPengirim} ({activeItem.nomorResi})</p>
              <p><span className="text-slate-500">Pakaian:</span> {activeItem.jenisPakaian} - {activeItem.merek || "No Brand"}</p>
            </div>

            <form onSubmit={handleTerima} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kondisi Fisik Kemasan Saat Tiba di Gudang <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={kondisiKemasan}
                  onChange={(e) => setKondisiKemasan(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-teal-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Memproses..." : "Catat Paket Tiba"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
