"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { pengajuanApi } from "@/features/pengajuan/api/pengajuan.api";
import { katalogApi } from "@/features/katalog/api/katalog.api";
import { PengajuanItem } from "@/features/pengajuan/types";
import { PriceBreakdown } from "@/features/katalog/components/PriceBreakdown";

export default function KurasiHargaPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [pengajuan, setPengajuan] = useState<PengajuanItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [hargaJual, setHargaJual] = useState<number>(100000);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadItem() {
      setIsLoading(true);
      setError(null);
      try {
        const item = await pengajuanApi.getById(id);
        setPengajuan(item);

        // Prepopulate judul & deskripsi
        const brand = item.merek ? `${item.merek} ` : "";
        setJudul(`${brand}${item.jenisPakaian} (${item.ukuran}) - ${item.warna}`);
        setDeskripsi(
          `Pakaian preloved ${item.jenisPakaian.toLowerCase()} berkualitas dari ${item.merek || "brand berkualitas"}. Berbahan ${item.bahan} dengan warna ${item.warna}. Telah lolos Double Verification dan QC fisik PreCheck dengan kondisi sangat baik dan higienis.`
        );
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal memuat detail pengajuan");
      } finally {
        setIsLoading(false);
      }
    }
    if (id) loadItem();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hargaJual < 50000) {
      alert("Harga jual minimal Rp 50.000");
      return;
    }

    setIsSubmitting(true);
    try {
      await katalogApi.tetapkanHarga(id, {
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        harga_jual: hargaJual,
      });

      alert("Produk berhasil dipublikasikan ke Katalog PreCheck!");
      router.push("/dashboard/katalog/produk");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal mempublikasikan produk");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-xs text-slate-500">Memuat kurasi pakaian...</div>;
  }

  if (error || !pengajuan) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-rose-600">⚠️ {error || "Pengajuan tidak ditemukan"}</p>
        <Link href="/dashboard/katalog/kurasi" className="text-xs font-semibold text-teal-600">
          ← Kembali ke Antrean Kurasi
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/katalog/kurasi"
          className="text-xs font-semibold text-teal-600 hover:text-teal-700 mb-1 inline-block"
        >
          ← Kembali ke Antrean Kurasi
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Formulir Kurasi Harga & Publikasi Katalog
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Tetapkan harga jual pakaian yang telah berstatus LAYAK QC. Komisi platform 20% dihitung otomatis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Specs & Photos */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs text-xs space-y-3">
            <h4 className="font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Spesifikasi Pakaian
            </h4>
            <div>
              <span className="text-slate-400">Nomor:</span>
              <p className="font-mono font-semibold text-slate-800">{pengajuan.nomorPengajuan}</p>
            </div>
            <div>
              <span className="text-slate-400">Kategori & Merek:</span>
              <p className="font-semibold text-slate-800">{pengajuan.jenisPakaian} — {pengajuan.merek || "No Brand"}</p>
            </div>
            <div>
              <span className="text-slate-400">Ukuran & Bahan:</span>
              <p className="font-semibold text-slate-800">{pengajuan.ukuran} / {pengajuan.bahan}</p>
            </div>
            <div>
              <span className="text-slate-400">Warna:</span>
              <p className="font-semibold text-slate-800">{pengajuan.warna}</p>
            </div>
            {pengajuan.catatanAdmin && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-400">Catatan QC:</span>
                <p className="text-emerald-800 bg-emerald-50 p-2 rounded border border-emerald-200 mt-0.5">
                  {pengajuan.catatanAdmin}
                </p>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2">
            <h4 className="font-semibold text-slate-900 text-xs">Foto Pakaian ({pengajuan.fotos?.length || 0})</h4>
            <div className="grid grid-cols-2 gap-2">
              {pengajuan.fotos?.map((f, idx) => (
                <div key={idx} className="h-24 rounded border border-slate-200 overflow-hidden bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.url} alt={f.altText} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Pricing Form */}
        <div className="md:col-span-2 space-y-5">
          <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Judul Produk di Katalog <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500 font-semibold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Deskripsi Produk & Penjelasan Kondisi <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-teal-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Harga Jual ke Pembeli (Rupiah) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">Rp</span>
                <input
                  type="number"
                  step="1000"
                  min="50000"
                  value={hargaJual}
                  onChange={(e) => setHargaJual(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 pl-10 pr-3 py-2 text-base font-bold text-slate-900 focus:outline-hidden focus:border-teal-500"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Minimal harga jual Rp 50.000</p>
            </div>

            {/* Price Breakdown Calculation */}
            <PriceBreakdown hargaJual={hargaJual} komisiPersen={20} />

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Link
                href="/dashboard/katalog/kurasi"
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Mempublikasikan..." : "🛍️ Publikasikan ke Katalog PreCheck"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
