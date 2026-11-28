"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { pengajuanApi } from "@/features/pengajuan/api/pengajuan.api";
import { qcApi } from "@/features/qc/api/qc.api";
import { PengajuanItem } from "@/features/pengajuan/types";

export default function AntreanVerifikasiDokumenPage() {
  const [items, setItems] = useState<PengajuanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dialog State
  const [activeItem, setActiveItem] = useState<PengajuanItem | null>(null);
  const [statusVerifikasi, setStatusVerifikasi] = useState<"LENGKAP" | "PERLU_DILENGKAPI">("LENGKAP");
  const [catatan, setCatatan] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchItems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const dataDiterima = await pengajuanApi.list({ status: "DITERIMA" });
      const dataDilengkapi = await pengajuanApi.list({ status: "PERLU_DILENGKAPI" });
      setItems([...(dataDiterima || []), ...(dataDilengkapi || [])]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat antrean");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;

    setIsSubmitting(true);
    try {
      await qcApi.verifikasiData(activeItem.id, {
        status: statusVerifikasi,
        catatan: catatan.trim() || undefined,
      });
      setActiveItem(null);
      fetchItems();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal memverifikasi dokumen");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Verifikasi Data & Dokumen Pakaian
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Validasi kecocokan foto pakaian, label ukuran, dan deklarasi mitra sebelum dilakukan inspeksi fisik QC.
          </p>
        </div>
        <button
          onClick={fetchItems}
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer self-start"
        >
          🔄 Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          ⚠️ {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat pakaian tiba di gudang...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">📑</span>
            <h3 className="font-semibold text-slate-800 text-sm">Tidak Ada Dokumen Menunggu Verifikasi</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Semua pakaian yang tiba di gudang telah diverifikasi dokumennya atau belum ada paket baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Nomor</th>
                  <th className="py-3 px-4">Pakaian & Merek</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Kondisi Kemasan</th>
                  <th className="py-3 px-4 text-right">Aksi Verifikasi</th>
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
                      <p className="text-slate-500 text-[11px]">{item.merek || "Tanpa Merek"} ({item.ukuran})</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        item.status === "DITERIMA"
                          ? "bg-cyan-100 text-cyan-800 border-cyan-200"
                          : "bg-amber-100 text-amber-800 border-amber-200"
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                      {item.kondisiKemasan || "-"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setActiveItem(item);
                          setStatusVerifikasi("LENGKAP");
                          setCatatan("");
                        }}
                        className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-lg shadow-xs cursor-pointer"
                      >
                        📑 Verifikasi Data
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Verifikasi */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Verifikasi Data & Dokumen</h3>
              <button
                onClick={() => setActiveItem(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1">
              <p><span className="text-slate-500">Pakaian:</span> <strong>{activeItem.jenisPakaian} — {activeItem.merek || "No Brand"}</strong> ({activeItem.ukuran})</p>
              <p><span className="text-slate-500">Bahan / Warna:</span> {activeItem.bahan} / {activeItem.warna}</p>
              <p><span className="text-slate-500">Deklarasi Cacat Mitra:</span> {activeItem.cacatDiketahui || "Tidak ada catatan cacat"}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Hasil Verifikasi Dokumen & Foto
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`p-3 rounded-lg border cursor-pointer flex flex-col gap-1 ${
                    statusVerifikasi === "LENGKAP"
                      ? "border-teal-500 bg-teal-50/50 text-teal-900"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}>
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="status"
                        checked={statusVerifikasi === "LENGKAP"}
                        onChange={() => setStatusVerifikasi("LENGKAP")}
                        className="text-teal-600"
                      />
                      <span className="font-semibold text-xs">Lengkap & Valid</span>
                    </div>
                    <span className="text-[11px] text-slate-500">Lanjut ke proses pemeriksaan fisik QC</span>
                  </label>

                  <label className={`p-3 rounded-lg border cursor-pointer flex flex-col gap-1 ${
                    statusVerifikasi === "PERLU_DILENGKAPI"
                      ? "border-amber-500 bg-amber-50/50 text-amber-900"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}>
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="status"
                        checked={statusVerifikasi === "PERLU_DILENGKAPI"}
                        onChange={() => setStatusVerifikasi("PERLU_DILENGKAPI")}
                        className="text-amber-600"
                      />
                      <span className="font-semibold text-xs">Perlu Dilengkapi</span>
                    </div>
                    <span className="text-[11px] text-slate-500">Minta mitra melengkapi data/foto</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan untuk Mitra / Tim QC
                </label>
                <textarea
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  rows={3}
                  placeholder={
                    statusVerifikasi === "PERLU_DILENGKAPI"
                      ? "Contoh: Foto label washing tag buram, mohon unggah ulang foto label ukuran yang jelas."
                      : "Catatan opsional..."
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-teal-500"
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
                  className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Hasil Verifikasi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
