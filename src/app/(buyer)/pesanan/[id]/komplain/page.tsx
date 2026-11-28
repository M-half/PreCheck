"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { komplainApi } from "@/features/komplain/api/komplain.api";
import { useBlobUpload } from "@/features/upload/use-blob-upload";

export default function FormKomplainPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [alasan, setAlasan] = useState("Cacat fisik pakaian tidak sesuai laporan QC");
  const [deskripsiMasalah, setDeskripsiMasalah] = useState("");
  const [rekeningPengembalian, setRekeningPengembalian] = useState("");
  const [buktiUrl, setBuktiUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { uploadFile, isUploading, progress } = useBlobUpload();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file);
      setBuktiUrl(res.url);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal mengunggah bukti foto");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buktiUrl) {
      alert("Foto bukti ketidaksesuaian wajib diunggah!");
      return;
    }

    setIsSubmitting(true);
    try {
      await komplainApi.ajukanKomplain(id, {
        alasan,
        deskripsi_masalah: deskripsiMasalah.trim(),
        bukti_foto_url: buktiUrl,
        rekening_pengembalian: rekeningPengembalian.trim(),
      });

      alert("Komplain berhasil diajukan! Tim Admin Katalog PreCheck akan segera melakukan investigasi.");
      router.push(`/pesanan/${id}`);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal mengajukan komplain");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <Link href={`/pesanan/${id}`} className="text-xs font-semibold text-teal-600 hover:text-teal-700 mb-1 inline-block">
          ← Kembali ke Detail Pesanan
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Formulir Pengajuan Komplain Pakaian
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Garansi ketidaksesuaian QC PreCheck berlaku selama <strong>2x24 jam</strong> sejak pakaian diterima. Lampirkan foto close-up bukti ketidaksesuaian fisik pakaian.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Alasan Komplain <span className="text-rose-500">*</span>
          </label>
          <select
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800 bg-white"
          >
            <option value="Cacat fisik pakaian tidak sesuai laporan QC">Cacat fisik pakaian tidak sesuai laporan QC</option>
            <option value="Ukuran pakaian berbeda drastis dengan label tag">Ukuran pakaian berbeda drastis dengan label tag</option>
            <option value="Pakaian kotor atau bernoda membandel yang tidak dilaporkan">Pakaian kotor atau bernoda membandel yang tidak dilaporkan</option>
            <option value="Barang rusak / sobek saat tiba">Barang rusak / sobek saat tiba</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Deskripsi Detail Ketidaksesuaian <span className="text-rose-500">*</span>
          </label>
          <textarea
            value={deskripsiMasalah}
            onChange={(e) => setDeskripsiMasalah(e.target.value)}
            rows={4}
            placeholder="Jelaskan secara spesifik letak noda, robekan, atau perbedaan kondisi riil pakaian dengan laporan QC yang tertera di website..."
            className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Unggah Foto Bukti Fisik Pakaian <span className="text-rose-500">*</span>
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
          />
          {isUploading && (
            <p className="text-xs text-teal-600 mt-1">Mengunggah foto bukti ({progress}%)...</p>
          )}
          {buktiUrl && (
            <div className="mt-3 h-44 w-60 rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={buktiUrl} alt="Bukti Komplain" className="h-full w-full object-cover" />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Rekening Pengembalian Dana Refund (Jika Komplain Disetujui) <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={rekeningPengembalian}
            onChange={(e) => setRekeningPengembalian(e.target.value)}
            placeholder="Contoh: Bank BCA - 1234567890 - a.n. Budi Santoso"
            className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
            required
          />
        </div>

        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
          ℹ️ <strong>Proses Arbitrase:</strong> Tim Admin Katalog akan membandingkan foto bukti Anda dengan dokumentasi foto asli saat QC di gudang. Jika terbukti ada kelalaian pemeriksaan QC, dana akan direfund 100%.
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Link href={`/pesanan/${id}`} className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg">
            Batal
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || isUploading || !buktiUrl}
            className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? "Mengirimkan Komplain..." : "Kirim Pengajuan Komplain"}
          </button>
        </div>
      </form>
    </div>
  );
}
