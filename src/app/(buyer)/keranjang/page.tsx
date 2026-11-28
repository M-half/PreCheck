"use client";

import React from "react";
import Link from "next/link";
import { useCartStore } from "@/stores/cart.store";
import { formatRupiah } from "@/lib/formatters";

export default function KeranjangPage() {
  const { items, subtotal, totalItems, loading, removeItem } = useCartStore();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Keranjang Belanja
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Pakaian preloved terkurasi yang Anda simpan. Karena pakaian bersifat unik (1-of-1), segera selesaikan pemesanan sebelum keduluan pembeli lain.
        </p>
      </div>

      {loading && items.length === 0 ? (
        <div className="p-16 text-center text-xs text-slate-500">Memuat isi keranjang...</div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center space-y-4 shadow-xs">
          <span className="text-5xl block">🛒</span>
          <h3 className="font-bold text-slate-900 text-base">Keranjang Belanja Anda Kosong</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Jelajahi koleksi pakaian preloved kami yang telah lolos Double Verification QC.
          </p>
          <Link
            href="/katalog"
            className="inline-block px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs"
          >
            Mulai Belanja di Katalog →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Item List */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="h-20 w-20 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.fotoUrl} alt={item.altText} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                      {item.jenisPakaian} • Size {item.ukuran}
                    </span>
                    <Link
                      href={`/katalog/${item.slug}`}
                      className="font-bold text-sm text-slate-900 truncate block hover:text-teal-700"
                    >
                      {item.judul}
                    </Link>
                    <p className="font-extrabold text-sm text-teal-800">
                      {formatRupiah(item.harga)}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  <button
                    onClick={() => removeItem(item.produkId)}
                    className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg text-xs font-semibold cursor-pointer"
                    title="Hapus dari keranjang"
                  >
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 h-fit">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
              Ringkasan Pesanan
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Total Barang:</span>
                <span className="font-semibold text-slate-800">{totalItems} pakaian</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Jaminan QC PreCheck:</span>
                <span className="font-semibold text-emerald-600">Gratis (Termasuk)</span>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
                <span className="font-bold text-slate-900 text-sm">Subtotal:</span>
                <span className="font-extrabold text-xl text-teal-900">
                  {formatRupiah(subtotal)}
                </span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider text-center block shadow-md transition-colors"
            >
              Lanjut ke Pembayaran →
            </Link>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Pembayaran dan pengiriman disimulasikan secara internal untuk keperluan transaksi yang aman.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
