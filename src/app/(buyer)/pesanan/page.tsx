"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { pesananApi } from "@/features/pesanan/api/pesanan.api";
import { PesananFullDetail } from "@/features/pesanan/types";
import { formatRupiah } from "@/lib/formatters";

export default function RiwayatPesananPage() {
  const [items, setItems] = useState<PesananFullDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      setIsLoading(true);
      try {
        const data = await pesananApi.list();
        setItems(data || []);
      } catch {
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    }
    loadOrders();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "MENUNGGU_PEMBAYARAN":
        return <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-xs font-bold border border-amber-300">Menunggu Pembayaran</span>;
      case "MENUNGGU_VERIFIKASI":
        return <span className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full text-xs font-bold border border-blue-300">Menunggu Verifikasi</span>;
      case "DIBAYAR":
        return <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full text-xs font-bold border border-emerald-300">Sudah Dibayar</span>;
      case "DIKEMAS":
        return <span className="bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full text-xs font-bold border border-purple-300">Sedang Dikemas</span>;
      case "DIKIRIM":
        return <span className="bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full text-xs font-bold border border-indigo-300">Dalam Pengiriman</span>;
      case "SELESAI":
        return <span className="bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full text-xs font-bold border border-teal-300">Selesai</span>;
      case "DIBATALKAN":
        return <span className="bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-full text-xs font-bold border border-slate-300">Dibatalkan</span>;
      default:
        return status;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Riwayat Pesanan Saya
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Pantau status pembayaran, proses pengemasan gudang, dan resi ekspedisi pakaian pesanan Anda.
        </p>
      </div>

      {isLoading ? (
        <div className="p-16 text-center text-xs text-slate-500">Memuat riwayat pesanan...</div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center space-y-4">
          <span className="text-5xl block">📦</span>
          <h3 className="font-bold text-slate-900 text-base">Belum Ada Pesanan</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Anda belum pernah membuat pesanan di PreCheck. Temukan pakaian preloved terkurasi di katalog kami.
          </p>
          <Link
            href="/katalog"
            className="inline-block px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs"
          >
            Mulai Belanja Sekarang
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((ord) => (
            <div
              key={ord.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-sm text-slate-900">
                    {ord.nomorPesanan}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(ord.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {getStatusBadge(ord.status)}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <p className="text-slate-500">Penerima: <span className="font-semibold text-slate-800">{ord.namaPenerima} ({ord.kota})</span></p>
                  <p className="text-slate-500">Kurir: <span className="font-semibold text-slate-800">{ord.kurir}</span></p>
                </div>
                <div className="flex items-center gap-4 sm:text-right">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Total Tagihan</span>
                    <span className="font-extrabold text-base text-teal-900">
                      {formatRupiah(ord.totalBayar)}
                    </span>
                  </div>
                  <Link
                    href={`/pesanan/${ord.id}`}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs"
                  >
                    Lihat Detail →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
