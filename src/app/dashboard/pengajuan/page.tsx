"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { pengajuanApi } from "@/features/pengajuan/api/pengajuan.api";
import { PengajuanItem, PengajuanStatus } from "@/features/pengajuan/types";

const STATUS_FILTERS: { label: string; value: string }[] = [
  { label: "Semua", value: "" },
  { label: "Draf", value: "DRAFT" },
  { label: "Diajukan", value: "DIAJUKAN" },
  { label: "Dikirim", value: "DIKIRIM" },
  { label: "Diterima", value: "DITERIMA" },
  { label: "Verifikasi Data", value: "VERIFIKASI_DOKUMEN" },
  { label: "Proses QC", value: "QC_PROSES" },
  { label: "Layak", value: "LAYAK" },
  { label: "Perlu Ditinjau", value: "PERLU_DITINJAU" },
  { label: "Ditolak", value: "DITOLAK" },
  { label: "Dibatalkan", value: "DIBATALKAN" },
];

export default function PengajuanListPage() {
  const [items, setItems] = useState<PengajuanItem[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPengajuan() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await pengajuanApi.list({
          status: selectedStatus || undefined,
        });
        setItems(data || []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal memuat pengajuan");
      } finally {
        setIsLoading(false);
      }
    }
    fetchPengajuan();
  }, [selectedStatus]);

  const filteredItems = items.filter((item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.nomorPengajuan.toLowerCase().includes(q) ||
      item.jenisPakaian.toLowerCase().includes(q) ||
      (item.merek && item.merek.toLowerCase().includes(q)) ||
      (item.nomorResi && item.nomorResi.toLowerCase().includes(q))
    );
  });

  const getStatusBadge = (status: PengajuanStatus) => {
    switch (status) {
      case "DRAFT":
        return <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-slate-200">Draf</span>;
      case "DIAJUKAN":
        return <span className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-blue-200">Diajukan</span>;
      case "DIKIRIM":
        return <span className="bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-indigo-200">Dikirim</span>;
      case "DITERIMA":
        return <span className="bg-cyan-100 text-cyan-800 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-cyan-200">Diterima Gudang</span>;
      case "VERIFIKASI_DOKUMEN":
        return <span className="bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-purple-200">Verifikasi Data</span>;
      case "PERLU_DILENGKAPI":
        return <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-amber-200">Perlu Dilengkapi</span>;
      case "QC_PROSES":
        return <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-amber-200">Inspeksi QC</span>;
      case "LAYAK":
        return <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-emerald-200">Layak Jual</span>;
      case "PERLU_DITINJAU":
        return <span className="bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-orange-200">Perlu Ditinjau</span>;
      case "DITOLAK":
        return <span className="bg-rose-100 text-rose-800 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-rose-200">Ditolak QC</span>;
      case "DIBATALKAN":
        return <span className="bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-slate-200">Dibatalkan</span>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Daftar Pengajuan Pakaian
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Kelola dan pantau proses verifikasi pakaian konsinyasi Anda dari pengajuan hingga lolos QC.
          </p>
        </div>
        <Link
          href="/dashboard/pengajuan/baru"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors self-start"
        >
          <span>➕</span>
          <span>Ajukan Pakaian Baru</span>
        </Link>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 overflow-x-auto pb-2 scrollbar-none">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setSelectedStatus(f.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                selectedStatus === f.value
                  ? "bg-teal-600 text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="w-full md:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor / merek / jenis..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-teal-500 bg-white"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          ⚠️ {error}
        </div>
      )}

      {/* Table Section */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat data pengajuan...</div>
        ) : filteredItems.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">📦</span>
            <h3 className="font-semibold text-slate-800 text-sm">Tidak Ada Pengajuan</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchQuery || selectedStatus
                ? "Tidak ada pengajuan yang sesuai dengan kriteria filter saat ini."
                : "Anda belum mengajukan pakaian untuk konsinyasi. Buat pengajuan baru sekarang."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Nomor</th>
                  <th className="py-3 px-4">Kategori & Merek</th>
                  <th className="py-3 px-4">Ukuran / Bahan</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Resi Pengiriman</th>
                  <th className="py-3 px-4">Tanggal Pengajuan</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {item.nomorPengajuan}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900">{item.jenisPakaian}</span>
                      <p className="text-slate-500 text-[11px]">{item.merek || "Tanpa Merek"}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span>{item.ukuran}</span>
                      <span className="text-slate-400"> • </span>
                      <span className="text-slate-600">{item.bahan}</span>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(item.status)}</td>
                    <td className="py-3 px-4 font-mono text-[11px]">
                      {item.nomorResi ? (
                        <span>
                          {item.kurirPengirim}: {item.nomorResi}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Belum dikirim</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/dashboard/pengajuan/${item.id}`}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-teal-700 hover:bg-teal-50 font-semibold text-xs"
                      >
                        Detail →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
