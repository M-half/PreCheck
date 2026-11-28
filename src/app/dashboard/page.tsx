"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { pengajuanApi } from "@/features/pengajuan/api/pengajuan.api";
import { PengajuanItem } from "@/features/pengajuan/types";

export default function DashboardOverviewPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [items, setItems] = useState<PengajuanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Otomatis arahkan setiap peran ke workspace operasional utamanya
  useEffect(() => {
    if (!user) return;
    if (user.role === "Pembeli") {
      router.replace("/pesanan");
    } else if (user.role === "AdminQC") {
      router.replace("/dashboard/qc/penerimaan");
    } else if (user.role === "AdminKatalog") {
      router.replace("/dashboard/katalog/kurasi");
    } else if (user.role === "AdminKeuangan") {
      router.replace("/dashboard/keuangan/pembayaran");
    }
  }, [user, router]);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await pengajuanApi.list({ limit: 5 });
        setItems(data || []);
      } catch {
        // Handled silently
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Halo, {user?.name || "Mitra PreCheck"} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Selamat datang di portal konsinyasi pakaian PreCheck. Pantau status pengajuan dan inventaris pakaian Anda di sini.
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

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Diajukan</p>
          <p className="text-2xl font-bold text-slate-900 mt-2">{items.length}</p>
          <p className="text-[11px] text-slate-400 mt-1">Pengajuan pakaian tercatat</p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Menunggu QC</p>
          <p className="text-2xl font-bold text-amber-600 mt-2">
            {items.filter((i) => i.status === "QC_PROSES" || i.status === "VERIFIKASI_DOKUMEN" || i.status === "DITERIMA").length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Dalam proses pemeriksaan</p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Layak / Terkurasi</p>
          <p className="text-2xl font-bold text-emerald-600 mt-2">
            {items.filter((i) => i.status === "LAYAK").length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Lolos Double Verification</p>
        </div>

        <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Perlu Ditinjau / Ditolak</p>
          <p className="text-2xl font-bold text-rose-600 mt-2">
            {items.filter((i) => i.status === "DITOLAK" || i.status === "PERLU_DITINJAU").length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Tidak memenuhi syarat QC</p>
        </div>
      </div>

      {/* Recent Submissions */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">Pengajuan Pakaian Terbaru</h3>
            <p className="text-xs text-slate-500">5 pengajuan terakhir Anda</p>
          </div>
          <Link
            href="/dashboard/pengajuan"
            className="text-xs font-semibold text-teal-600 hover:text-teal-700"
          >
            Lihat Semua →
          </Link>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat data pengajuan...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center">
            <span className="text-3xl block mb-2">👕</span>
            <p className="text-sm font-semibold text-slate-800">Belum ada pengajuan pakaian</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Mulai ajukan pakaian preloved Anda untuk dikonsinyasikan dan dijual dengan aman melalui PreCheck.
            </p>
            <Link
              href="/dashboard/pengajuan/baru"
              className="mt-4 inline-block px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg shadow-xs"
            >
              Buat Pengajuan Pertama
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Nomor</th>
                  <th className="py-3 px-4">Pakaian</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Tanggal Buat</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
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
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-800 border border-slate-200">
                        {item.status}
                      </span>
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
                        className="text-xs font-semibold text-teal-600 hover:text-teal-700"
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
