"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { pengajuanApi } from "@/features/pengajuan/api/pengajuan.api";
import { PengajuanItem } from "@/features/pengajuan/types";

export default function AntreanInspeksiQCPage() {
  const [items, setItems] = useState<PengajuanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadInspeksi() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await pengajuanApi.list({ status: "DIPERIKSA" });
        setItems(data || []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal memuat antrean inspeksi");
      } finally {
        setIsLoading(false);
      }
    }
    loadInspeksi();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Antrean Pemeriksaan Fisik QC Pakaian
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pakaian yang telah lolos verifikasi data dan siap diperiksa menggunakan checklist 8 aspek fisik dan matriks verifikasi ganda.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          ⚠️ {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat pakaian dalam antrean QC...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">🔍</span>
            <h3 className="font-semibold text-slate-800 text-sm">Tidak Ada Pakaian Menunggu QC Fisik</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Saat ini semua pakaian telah diperiksa atau masih menunggu verifikasi dokumen.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Nomor</th>
                  <th className="py-3 px-4">Pakaian</th>
                  <th className="py-3 px-4">Ukuran & Bahan</th>
                  <th className="py-3 px-4">Warna</th>
                  <th className="py-3 px-4 text-right">Aksi Workspace</th>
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
                      <p className="text-slate-500 text-[11px]">{item.merek || "Tanpa Merek"}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span>{item.ukuran}</span> • <span className="text-slate-600">{item.bahan}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{item.warna}</td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/dashboard/qc/${item.id}`}
                        className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-lg shadow-xs inline-block"
                      >
                        🔍 Buka QC Workspace →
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
