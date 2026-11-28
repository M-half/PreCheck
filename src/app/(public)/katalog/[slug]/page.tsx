"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatRupiah } from "@/lib/formatters";
import { QCReportViewer } from "@/features/katalog/components/QCReportViewer";
import { ProductJsonLd } from "@/features/katalog/components/ProductJsonLd";
import { useCartStore } from "@/stores/cart.store";
import { useAuthStore } from "@/stores/auth.store";

interface ProductDetailData {
  id: string;
  pengajuanId: string;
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
  kelengkapan: string | null;
  kebersihan: string | null;
  cacatDiketahui: string | null;
  fotos: Array<{
    id: string;
    url: string;
    altText: string;
    isPrimary: boolean;
    urutan: number;
  }>;
  qcReport: {
    status: string;
    catatan: string | null;
    tanggalQc: string | null;
    checklist: Array<{
      kriteria: string;
      status: string;
      catatan: string | null;
    }>;
    disclaimer: string;
  };
}

export default function DetailProdukPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const { user } = useAuthStore();
  const { addItem, isInCart } = useCartStore();

  const [data, setData] = useState<ProductDetailData | null>(null);
  const [selectedFotoIndex, setSelectedFotoIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/katalog/${slug}`);
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error?.message || "Produk tidak ditemukan");
        }
        setData(json.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal memuat produk");
      } finally {
        setIsLoading(false);
      }
    }
    if (slug) loadProduct();
  }, [slug]);

  const handleAddToCart = async () => {
    if (!data) return;
    if (!user) {
      router.push(`/masuk?next=/katalog/${slug}`);
      return;
    }

    setIsAdding(true);
    try {
      await addItem(data.id);
      alert("Pakaian berhasil ditambahkan ke keranjang belanja!");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal menambahkan ke keranjang");
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!data) return;
    if (!user) {
      router.push(`/masuk?next=/katalog/${slug}`);
      return;
    }

    try {
      if (!isInCart(data.id)) {
        await addItem(data.id);
      }
      router.push("/keranjang");
    } catch {
      router.push("/keranjang");
    }
  };

  if (isLoading) {
    return <div className="p-20 text-center text-xs text-slate-500">Memuat detail pakaian...</div>;
  }

  if (error || !data) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <span className="text-5xl block">⚠️</span>
        <h2 className="text-xl font-bold text-slate-800">Pakaian Tidak Ditemukan</h2>
        <p className="text-xs text-slate-500">{error || "Produk mungkin telah terjual atau ditarik."}</p>
        <Link href="/katalog" className="inline-block px-4 py-2 bg-teal-600 text-white rounded-lg text-xs font-semibold">
          ← Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const alreadyInCart = isInCart(data.id);
  const isAvailable = data.status === "TERSEDIA";
  const mainImage = data.fotos[selectedFotoIndex]?.url || "/placeholder-clothing.png";
  const allImages = data.fotos.map((f) => f.url);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Schema.org Structured Data */}
      <ProductJsonLd
        name={data.judul}
        description={data.deskripsi}
        images={allImages}
        price={data.hargaJual}
        slug={data.slug}
        brand={data.merek}
        category={data.jenisPakaian}
        sku={data.id}
        isAvailable={isAvailable}
      />

      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-slate-800">Beranda</Link>
        <span>/</span>
        <Link href="/katalog" className="hover:text-slate-800">Katalog</Link>
        <span>/</span>
        <Link href={`/katalog?jenis=${data.jenisPakaian}`} className="hover:text-slate-800 uppercase font-semibold">
          {data.jenisPakaian}
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-medium truncate max-w-xs">{data.judul}</span>
      </nav>

      {/* Product Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Photo Gallery */}
        <div className="space-y-4">
          <div className="relative h-[450px] w-full rounded-3xl border border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mainImage}
              alt={data.fotos[selectedFotoIndex]?.altText || data.judul}
              className="h-full w-full object-contain"
            />
            <div className="absolute top-4 left-4 bg-teal-900/80 backdrop-blur-xs text-white text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
              {data.fotos[selectedFotoIndex]?.isPrimary ? "Foto Utama" : `Foto ${selectedFotoIndex + 1}`}
            </div>
          </div>

          {/* Thumbnails */}
          {data.fotos.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {data.fotos.map((f, idx) => (
                <button
                  key={f.id || idx}
                  onClick={() => setSelectedFotoIndex(idx)}
                  className={`h-20 w-20 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                    selectedFotoIndex === idx
                      ? "border-teal-600 ring-2 ring-teal-200"
                      : "border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.url} alt={f.altText} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Purchase */}
        <div className="space-y-6">
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
                {data.merek || "Curated Vintage"}
              </span>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                ✓ Double Verified
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {data.judul}
            </h1>

            <div className="pt-2 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-teal-800">
                {formatRupiah(data.hargaJual)}
              </span>
              <span className="text-xs text-slate-400 font-medium">Stok: 1 Unit Unik (Preloved)</span>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-3">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-200 pb-2">
              Spesifikasi Fisik Pakaian
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400">Kategori:</span>
                <p className="font-semibold text-slate-800">{data.jenisPakaian}</p>
              </div>
              <div>
                <span className="text-slate-400">Ukuran / Size:</span>
                <p className="font-semibold text-slate-800">{data.ukuran}</p>
              </div>
              <div>
                <span className="text-slate-400">Komposisi Bahan:</span>
                <p className="font-semibold text-slate-800">{data.bahan}</p>
              </div>
              <div>
                <span className="text-slate-400">Warna Dominan:</span>
                <p className="font-semibold text-slate-800">{data.warna}</p>
              </div>
              <div>
                <span className="text-slate-400">Kebersihan:</span>
                <p className="font-semibold text-slate-800">{data.kebersihan || "Bersih & Higienis"}</p>
              </div>
              <div>
                <span className="text-slate-400">Kelengkapan:</span>
                <p className="font-semibold text-slate-800">{data.kelengkapan || "Lengkap standar"}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Deskripsi & Kondisi Produk
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
              {data.deskripsi}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            {!isAvailable ? (
              <div className="p-4 rounded-xl bg-slate-100 text-center font-bold text-slate-500 text-sm">
                Barang Ini Sedang Tidak Tersedia ({data.status})
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={isAdding || alreadyInCart}
                  className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                    alreadyInCart
                      ? "bg-slate-100 text-teal-800 border-2 border-teal-600"
                      : "bg-white text-teal-800 border-2 border-teal-600 hover:bg-teal-50"
                  }`}
                >
                  {alreadyInCart ? "✓ Sudah di Keranjang" : isAdding ? "Menambahkan..." : "🛒 Tambah ke Keranjang"}
                </button>

                <button
                  onClick={handleBuyNow}
                  className="flex-1 py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider bg-teal-600 hover:bg-teal-700 text-white shadow-md hover:shadow-lg transition-all cursor-pointer"
                >
                  ⚡ Beli Sekarang
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full QC Inspection Report Viewer */}
      <section className="pt-8 border-t border-slate-200">
        <QCReportViewer
          status={data.qcReport.status}
          catatan={data.qcReport.catatan}
          tanggalQc={data.qcReport.tanggalQc}
          checklist={data.qcReport.checklist}
        />
      </section>
    </div>
  );
}
