"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { katalogApi } from "@/features/katalog/api/katalog.api";
import { ProdukItem } from "@/features/katalog/types";
import { formatRupiah } from "@/lib/formatters";

export default function ProdukKatalogAdminPage() {
  const [items, setItems] = useState<ProdukItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Takedown Dialog
  const [activeProduk, setActiveProduk] = useState<ProdukItem | null>(null);
  const [alasanTakedown, setAlasanTakedown] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProduk = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await katalogApi.list();
      setItems(data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat produk");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProduk();
  }, []);

  const handleTakedown = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduk || !alasanTakedown.trim()) return;

    setIsSubmitting(true);
    try {
      await katalogApi.takedown(activeProduk.id, alasanTakedown.trim());
      setActiveProduk(null);
      setAlasanTakedown("");
      fetchProduk();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal takedown produk");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Katalog Produk Aktif PreCheck
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Daftar pakaian yang telah tayang di katalog publik. Admin Katalog dapat memantau status atau melakukan penarikan (takedown).
          </p>
        </div>
        <Link
          href="/dashboard/katalog/kurasi"
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg shadow-xs inline-block self-start"
        >
          🏷️ Antrean Kurasi ({items.filter((i) => i.status === "TERSEDIA").length} Tayang)
        </Link>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          ⚠️ {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat katalog produk...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">🛍️</span>
            <h3 className="font-semibold text-slate-800 text-sm">Belum Ada Produk Tayang</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Tetapkan harga pakaian yang lolos QC pada antrean kurasi untuk mempublikasikan produk pertama.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Produk</th>
                  <th className="py-3 px-4">Harga Jual</th>
                  <th className="py-3 px-4">Komisi (20%)</th>
                  <th className="py-3 px-4">Konsinyasi Mitra</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {item.primaryFoto ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.primaryFoto.url}
                            alt={item.judul}
                            className="w-10 h-10 object-cover rounded-md border border-slate-200"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-slate-100 rounded-md flex items-center justify-center text-base">
                            👕
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-900 line-clamp-1">{item.judul}</p>
                          <p className="text-slate-400 font-mono text-[10px]">slug: {item.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {formatRupiah(item.hargaJual)}
                    </td>
                    <td className="py-3 px-4 text-rose-600 font-medium">
                      {formatRupiah(item.komisiNominal)}
                    </td>
                    <td className="py-3 px-4 text-teal-700 font-semibold">
                      {formatRupiah(item.nilaiKonsinyasi)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        item.status === "TERSEDIA"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : item.status === "DIPESAN"
                          ? "bg-amber-100 text-amber-800 border-amber-300"
                          : item.status === "TERJUAL"
                          ? "bg-blue-100 text-blue-800 border-blue-300"
                          : "bg-slate-100 text-slate-700 border-slate-300"
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.status === "TERSEDIA" && (
                        <button
                          onClick={() => {
                            setActiveProduk(item);
                            setAlasanTakedown("");
                          }}
                          className="px-3 py-1 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                        >
                          Takedown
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

      {/* Modal Takedown */}
      {activeProduk && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Takedown Produk Katalog</h3>
              <button onClick={() => setActiveProduk(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <p className="text-xs text-slate-600">
              Produk <strong>{activeProduk.judul}</strong> akan diturunkan dari katalog publik.
            </p>

            <form onSubmit={handleTakedown} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alasan Penarikan / Takedown <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={alasanTakedown}
                  onChange={(e) => setAlasanTakedown(e.target.value)}
                  rows={3}
                  placeholder="Contoh: Permintaan mitra sebelum terjual / revisi deskripsi..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveProduk(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs"
                >
                  {isSubmitting ? "Memproses..." : "Konfirmasi Takedown"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
