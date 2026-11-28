"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { pengajuanApi } from "@/features/pengajuan/api/pengajuan.api";
import { PengajuanItem } from "@/features/pengajuan/types";

export default function AntreanKurasiKatalogPage() {
  const [items, setItems] = useState<PengajuanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadLayak() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await pengajuanApi.list({ status: "LAYAK" });
        setItems(data || []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal memuat antrean kurasi");
      } finally {
        setIsLoading(false);
      }
    }
    loadLayak();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Antrean Kurasi Harga & Publikasi Produk
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pakaian yang telah dinyatakan <strong>LAYAK</strong> oleh Admin QC dan menunggu penetapan harga jual serta komisi 20% oleh Admin Katalog.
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
          <div className="p-8 text-center text-xs text-slate-500">Memuat pakaian layak QC...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">🏷️</span>
            <h3 className="font-semibold text-slate-800 text-sm">Tidak Ada Pakaian Menunggu Kurasi Harga</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Semua pakaian berstatus LAYAK telah dipublikasikan ke katalog atau belum ada pakaian baru yang lolos QC.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Nomor</th>
                  <th className="py-3 px-4">Pakaian & Merek</th>
                  <th className="py-3 px-4">Ukuran / Bahan</th>
                  <th className="py-3 px-4">Warna</th>
                  <th className="py-3 px-4">Status QC</th>
                  <th className="py-3 px-4 text-right">Aksi Kurasi</th>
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
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        ✓ LAYAK
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/dashboard/katalog/kurasi/${item.id}`}
                        className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs rounded-lg shadow-xs inline-block"
                      >
                        🏷️ Tetapkan Harga & Publish →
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
