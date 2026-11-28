"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { pengajuanApi } from "@/features/pengajuan/api/pengajuan.api";
import { PengajuanItem } from "@/features/pengajuan/types";
import { StatusTimeline } from "@/features/pengajuan/components/StatusTimeline";
import { QC_DISCLAIMER } from "@/lib/constants";

export default function PengajuanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [item, setItem] = useState<PengajuanItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal Resi State
  const [showResiModal, setShowResiModal] = useState(false);
  const [kurir, setKurir] = useState("JNE");
  const [nomorResi, setNomorResi] = useState("");
  const [isSubmittingResi, setIsSubmittingResi] = useState(false);
  const [resiError, setResiError] = useState<string | null>(null);

  // Modal Cancel State
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    async function loadItem() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await pengajuanApi.getById(id);
        setItem(data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal memuat detail pengajuan");
      } finally {
        setIsLoading(false);
      }
    }
    if (id) loadItem();
  }, [id]);

  const handleKirimResi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomorResi.trim()) {
      setResiError("Nomor resi wajib diisi");
      return;
    }

    setIsSubmittingResi(true);
    setResiError(null);
    try {
      const updated = await pengajuanApi.kirimResi(id, {
        kurir_pengirim: kurir,
        nomor_resi: nomorResi.trim(),
      });
      setItem(updated);
      setShowResiModal(false);
    } catch (err: unknown) {
      setResiError(err instanceof Error ? err.message : "Gagal menyimpan nomor resi");
    } finally {
      setIsSubmittingResi(false);
    }
  };

  const handleBatalkan = async () => {
    if (!confirm("Apakah Anda yakin ingin membatalkan pengajuan pakaian ini?")) return;

    setIsCancelling(true);
    try {
      const updated = await pengajuanApi.batalkan(id);
      setItem(updated);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal membatalkan pengajuan");
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-slate-500">
        Memuat detail pengajuan pakaian...
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-rose-600">⚠️ {error || "Pengajuan tidak ditemukan"}</p>
        <Link
          href="/dashboard/pengajuan"
          className="inline-block text-xs font-semibold text-teal-600 hover:text-teal-700"
        >
          ← Kembali ke Daftar Pengajuan
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            href="/dashboard/pengajuan"
            className="text-xs font-semibold text-teal-600 hover:text-teal-700 mb-1 inline-block"
          >
            ← Kembali ke Daftar Pengajuan
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Pengajuan #{item.nomorPengajuan}
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Dibuat pada {new Date(item.createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {item.status === "DIAJUKAN" && (
            <button
              onClick={() => setShowResiModal(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
            >
              🚚 Input Resi Pengiriman
            </button>
          )}

          {(item.status === "DRAFT" || item.status === "DIAJUKAN") && (
            <button
              onClick={handleBatalkan}
              disabled={isCancelling}
              className="px-4 py-2 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
            >
              {isCancelling ? "Membatalkan..." : "Batalkan Pengajuan"}
            </button>
          )}
        </div>
      </div>

      {/* Status Timeline */}
      <StatusTimeline status={item.status} />

      {/* Resi Box if shipped */}
      {item.nomorResi && (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📦</span>
            <div>
              <p className="text-xs font-semibold text-indigo-900">
                Pakaian dalam Pengiriman ({item.kurirPengirim})
              </p>
              <p className="text-xs font-mono text-indigo-800">
                Nomor Resi: <span className="font-bold">{item.nomorResi}</span>
              </p>
            </div>
          </div>
          <span className="text-[11px] text-indigo-700 bg-white/80 px-2 py-1 rounded-md border border-indigo-200">
            Menunggu Tiba di Gudang PreCheck
          </span>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Clothing Data */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-semibold text-slate-900 text-sm border-b border-slate-100 pb-2">
              Spesifikasi Pakaian
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400">Jenis Pakaian</p>
                <p className="font-semibold text-slate-800 mt-0.5">{item.jenisPakaian}</p>
              </div>
              <div>
                <p className="text-slate-400">Merek / Brand</p>
                <p className="font-semibold text-slate-800 mt-0.5">{item.merek || "Tanpa Merek"}</p>
              </div>
              <div>
                <p className="text-slate-400">Ukuran</p>
                <p className="font-semibold text-slate-800 mt-0.5">{item.ukuran}</p>
              </div>
              <div>
                <p className="text-slate-400">Bahan</p>
                <p className="font-semibold text-slate-800 mt-0.5">{item.bahan}</p>
              </div>
              <div>
                <p className="text-slate-400">Warna</p>
                <p className="font-semibold text-slate-800 mt-0.5">{item.warna}</p>
              </div>
              <div>
                <p className="text-slate-400">Tingkat Kebersihan</p>
                <p className="font-semibold text-slate-800 mt-0.5">{item.kebersihan || "Bersih & Siap Jual"}</p>
              </div>
            </div>

            {item.kelengkapan && (
              <div className="pt-2 border-t border-slate-100 text-xs">
                <p className="text-slate-400">Kelengkapan Tambahan</p>
                <p className="text-slate-800 mt-0.5">{item.kelengkapan}</p>
              </div>
            )}

            {item.cacatDiketahui && (
              <div className="pt-2 border-t border-slate-100 text-xs">
                <p className="text-slate-400">Catatan Cacat / Noda yang Dideklarasikan Mitra</p>
                <p className="text-slate-800 mt-0.5 bg-amber-50 p-2.5 rounded-lg border border-amber-200 text-amber-950">
                  {item.cacatDiketahui}
                </p>
              </div>
            )}
          </div>

          {/* Photo Gallery */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="font-semibold text-slate-900 text-sm border-b border-slate-100 pb-2">
              Dokumentasi Foto Pakaian ({item.fotos?.length || 0})
            </h3>

            {item.fotos && item.fotos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {item.fotos.map((f, idx) => (
                  <div
                    key={f.id || idx}
                    className="group rounded-lg border border-slate-200 overflow-hidden bg-slate-50 flex flex-col"
                  >
                    <div className="h-40 w-full overflow-hidden bg-slate-100 flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={f.url}
                        alt={f.altText}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <div className="p-2 bg-white border-t border-slate-100">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-800">
                        {f.jenisFoto.replace("_", " ")}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate" title={f.altText}>
                        {f.altText}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">Belum ada foto yang diunggah.</p>
            )}
          </div>
        </div>

        {/* Right Column: Platform Standards & Disclaimer */}
        <div className="space-y-6">
          <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-5 space-y-3">
            <div className="flex items-center gap-2 text-teal-900">
              <span className="text-lg">🛡️</span>
              <h4 className="font-semibold text-xs uppercase tracking-wider">
                Double Verification PreCheck
              </h4>
            </div>
            <p className="text-xs text-teal-800 leading-relaxed">
              Setiap pakaian yang diajukan melewati dua lapis pemeriksaan ketat:
            </p>
            <ol className="text-xs text-teal-900 space-y-2 list-decimal list-inside font-medium">
              <li>
                <span className="font-semibold">Verifikasi Data & Dokumen:</span> Validasi kesesuaian kategori pakaian, merek, foto, dan deklarasi kondisi.
              </li>
              <li>
                <span className="font-semibold">Quality Check Fisik:</span> Pemeriksaan fisik di gudang oleh Admin QC terhadap higienitas, keaslian bahan, dan tidak adanya cacat tersembunyi.
              </li>
            </ol>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-500 leading-relaxed space-y-2">
            <h4 className="font-semibold text-slate-800 text-xs">Kebijakan Konsinyasi</h4>
            <p>{QC_DISCLAIMER}</p>
          </div>
        </div>
      </div>

      {/* Modal Input Resi */}
      {showResiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Input Resi Pengiriman</h3>
              <button
                onClick={() => setShowResiModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Kirim pakaian ke alamat Gudang Operasional PreCheck, lalu masukkan nomor resi ekspedisi untuk pelacakan.
            </p>

            <form onSubmit={handleKirimResi} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kurir Ekspedisi <span className="text-rose-500">*</span>
                </label>
                <select
                  value={kurir}
                  onChange={(e) => setKurir(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 bg-white focus:outline-hidden focus:border-teal-500"
                >
                  <option value="JNE">JNE</option>
                  <option value="J&T">J&T Express</option>
                  <option value="SiCepat">SiCepat</option>
                  <option value="Anteraja">Anteraja</option>
                  <option value="Ninja Xpress">Ninja Xpress</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor Resi <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={nomorResi}
                  onChange={(e) => setNomorResi(e.target.value)}
                  placeholder="Contoh: JNE0123456789"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500"
                  required
                />
              </div>

              {resiError && (
                <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded-lg">{resiError}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResiModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingResi}
                  className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingResi ? "Menyimpan..." : "Simpan Resi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
