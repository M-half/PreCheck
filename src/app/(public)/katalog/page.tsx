"use client";

import React, { useEffect, useState, useTransition, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { formatRupiah } from "@/lib/formatters";
import { jenisPakaianValues } from "@/features/pengajuan/schemas/pengajuan.schema";

interface KatalogItem {
  id: string;
  slug: string;
  judul: string;
  deskripsi: string;
  hargaJual: number;
  status: string;
  viewCount: number;
  createdAt: string;
  jenisPakaian: string;
  merek: string | null;
  ukuran: string;
  bahan: string;
  warna: string;
  primaryFoto: {
    id: string;
    url: string;
    altText: string;
    isPrimary: boolean;
  } | null;
}

function KatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [items, setItems] = useState<KatalogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters from URL
  const q = searchParams.get("q") || "";
  const jenis = searchParams.get("jenis") || "";
  const ukuran = searchParams.get("ukuran") || "";
  const sort = searchParams.get("sort") || "terbaru";
  const minHarga = searchParams.get("min_harga") || "";
  const maxHarga = searchParams.get("max_harga") || "";

  // Local inputs
  const [searchQuery, setSearchQuery] = useState(q);

  useEffect(() => {
    async function fetchKatalog() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams(searchParams.toString());
        const res = await fetch(`/api/katalog?${params.toString()}`);
        const json = await res.json();
        if (json.success) {
          setItems(json.data || []);
        }
      } catch {
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchKatalog();
  }, [searchParams]);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    startTransition(() => {
      router.push(`/katalog?${params.toString()}`);
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("q", searchQuery.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 p-8 text-white relative overflow-hidden shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-teal-500/20 text-teal-200 text-xs font-bold border border-teal-400/30">
            🛡️ 100% Lolos Double Verification
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Katalog Pakaian Preloved Terkurasi
          </h1>
          <p className="text-sm text-teal-100/90 leading-relaxed">
            Setiap helai pakaian kaos, kemeja, celana, jaket, dan hoodie telah diperiksa secara fisik oleh tim QC PreCheck. Higienis, terjamin kondisinya, dan siap pakai.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar: Filters */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Filter Katalog</h3>
              {(q || jenis || ukuran || minHarga || maxHarga) && (
                <button
                  onClick={() => router.push("/katalog")}
                  className="text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Search Input */}
            <form onSubmit={handleSearchSubmit}>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cari Pakaian</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Merek / judul..."
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800 focus:outline-hidden focus:border-teal-500"
                />
                <button
                  type="submit"
                  className="px-3 py-2 bg-teal-600 text-white rounded-lg text-xs font-bold hover:bg-teal-700 cursor-pointer"
                >
                  🔍
                </button>
              </div>
            </form>

            {/* Kategori Jenis Pakaian */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Kategori Pakaian</label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => updateFilter("jenis", "")}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    !jenis
                      ? "bg-teal-600 text-white font-bold"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Semua
                </button>
                {jenisPakaianValues.map((jp) => (
                  <button
                    key={jp}
                    onClick={() => updateFilter("jenis", jp === jenis ? "" : jp)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                      jenis === jp
                        ? "bg-teal-600 text-white font-bold"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {jp}
                  </button>
                ))}
              </div>
            </div>

            {/* Urutkan */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Urutkan</label>
              <select
                value={sort}
                onChange={(e) => updateFilter("sort", e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800 bg-white focus:outline-hidden focus:border-teal-500"
              >
                <option value="terbaru">Terbaru Tayang</option>
                <option value="termurah">Harga: Termurah</option>
                <option value="termahal">Harga: Termahal</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Right Main: Product Grid */}
        <section className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-200">
            <span>
              Menampilkan <strong>{items.length}</strong> pakaian siap dikoleksi
            </span>
            {isPending && <span className="text-teal-600 font-semibold animate-pulse">Memuat...</span>}
          </div>

          {isLoading ? (
            <div className="p-16 text-center text-xs text-slate-500">
              Memuat pakaian terkurasi PreCheck...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center space-y-3">
              <span className="text-5xl block mb-2">👕</span>
              <h3 className="font-bold text-slate-900 text-base">Tidak Ada Pakaian yang Cocok</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Coba sesuaikan kata kunci pencarian atau reset filter untuk melihat koleksi pakaian lainnya.
              </p>
              <button
                onClick={() => router.push("/katalog")}
                className="mt-2 px-4 py-2 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-700"
              >
                Lihat Semua Koleksi
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={`/katalog/${item.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-teal-300 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    {/* Cover Image */}
                    <div className="relative h-64 w-full overflow-hidden bg-slate-100 flex items-center justify-center">
                      {item.primaryFoto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.primaryFoto.url}
                          alt={item.primaryFoto.altText || item.judul}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <span className="text-5xl">👕</span>
                      )}
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className="bg-teal-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                          {item.jenisPakaian}
                        </span>
                        <span className="bg-white/90 backdrop-blur-xs text-slate-800 text-[10px] font-bold px-2 py-1 rounded-full border border-slate-200">
                          Size {item.ukuran}
                        </span>
                      </div>
                      <div className="absolute bottom-3 right-3">
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                          ✓ QC Passed
                        </span>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="p-4 space-y-2">
                      <p className="text-[11px] font-semibold text-teal-700 uppercase tracking-wider">
                        {item.merek || "Curated Vintage"}
                      </p>
                      <h4 className="font-bold text-sm text-slate-900 line-clamp-2 group-hover:text-teal-700 transition-colors">
                        {item.judul}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        Bahan: {item.bahan} • Warna: {item.warna}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Harga PreCheck</span>
                      <span className="font-extrabold text-base text-slate-900">
                        {formatRupiah(item.hargaJual)}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-teal-600 group-hover:translate-x-1 transition-transform">
                      Detail →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function KatalogPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-xs text-slate-500">Memuat katalog...</div>}>
      <KatalogContent />
    </Suspense>
  );
}
