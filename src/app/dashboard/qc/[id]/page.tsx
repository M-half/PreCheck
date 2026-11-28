"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { qcApi, QCDetailResponse } from "@/features/qc/api/qc.api";
import {
  QCChecklistForm,
  ChecklistItemState,
} from "@/features/qc/components/QCChecklistForm";
import {
  VerificationMatrix,
  MatrixRowState,
} from "@/features/qc/components/VerificationMatrix";
import {
  KRITERIA_CHECKLIST,
  ATRIBUT_VERIFIKASI_GANDA,
} from "@/features/qc/schemas/qc.schema";

export default function QCWorkspacePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [detail, setDetail] = useState<QCDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Checklist State (8 aspects)
  const [checklist, setChecklist] = useState<Record<string, ChecklistItemState>>({});

  // Matrix State (7 attributes)
  const [matrix, setMatrix] = useState<Record<string, MatrixRowState>>({});

  // Decision State
  const [keputusan, setKeputusan] = useState<"LAYAK" | "PERLU_DITINJAU" | "DITOLAK">("LAYAK");
  const [alasanKeputusan, setAlasanKeputusan] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Retur State (for DITOLAK)
  const [showReturModal, setShowReturModal] = useState(false);
  const [kurirRetur, setKurirRetur] = useState("JNE");
  const [resiRetur, setResiRetur] = useState("");
  const [alasanRetur, setAlasanRetur] = useState("Pakaian tidak memenuhi kriteria kelayakan QC PreCheck");

  useEffect(() => {
    async function loadQC() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await qcApi.getDetail(id);
        setDetail(res);

        // Prepopulate Checklist
        const clMap: Record<string, ChecklistItemState> = {};
        for (const k of KRITERIA_CHECKLIST) {
          const found = res.pemeriksaan?.checklist?.find((c) => c.kriteria === k);
          clMap[k] = {
            kriteria: k,
            status: found?.status || "SESUAI",
            catatan: found?.catatan || "",
          };
        }
        setChecklist(clMap);

        // Prepopulate Matrix
        const mxMap: Record<string, MatrixRowState> = {};
        for (const attr of ATRIBUT_VERIFIKASI_GANDA) {
          const found = res.pemeriksaan?.verifikasiGanda?.find((v) => v.atribut === attr);
          let klaim = "";
          if (attr === "merek") klaim = res.pengajuan.merek || "Tanpa Merek";
          else if (attr === "ukuran") klaim = res.pengajuan.ukuran;
          else if (attr === "bahan") klaim = res.pengajuan.bahan;
          else if (attr === "warna") klaim = res.pengajuan.warna;
          else if (attr === "kelengkapan") klaim = res.pengajuan.kelengkapan || "Lengkap standar";
          else if (attr === "kebersihan") klaim = res.pengajuan.kebersihan || "Bersih";
          else if (attr === "cacat") klaim = res.pengajuan.cacatDiketahui || "Tidak dideklarasikan";

          mxMap[attr] = {
            atribut: attr,
            klaim_mitra: klaim,
            temuan_qc: found?.temuanQc || klaim,
            kesesuaian: found ? found.kesesuaian : true,
            catatan: found?.catatan || "",
          };
        }
        setMatrix(mxMap);

        if (res.pemeriksaan?.keputusan) {
          setKeputusan(res.pemeriksaan.keputusan);
          setAlasanKeputusan(res.pemeriksaan.alasanKeputusan || "");
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal memuat data QC");
      } finally {
        setIsLoading(false);
      }
    }
    if (id) loadQC();
  }, [id]);

  const handleChecklistChange = (
    kriteria: string,
    field: keyof ChecklistItemState,
    value: unknown
  ) => {
    setChecklist((prev) => ({
      ...prev,
      [kriteria]: {
        ...prev[kriteria],
        [field]: value,
      },
    }));
  };

  const handleMatrixChange = (
    atribut: string,
    field: keyof MatrixRowState,
    value: unknown
  ) => {
    setMatrix((prev) => ({
      ...prev,
      [atribut]: {
        ...prev[atribut],
        [field]: value,
      },
    }));
  };

  const handleSaveInspeksi = async () => {
    setIsSubmitting(true);
    try {
      await qcApi.simpanInspeksi(id, {
        checklist: Object.values(checklist),
        verifikasi_ganda: Object.values(matrix),
      });
      alert("Data checklist dan matriks verifikasi berhasil disimpan!");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal menyimpan inspeksi");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePutuskan = async () => {
    if (!alasanKeputusan.trim()) {
      alert("Catatan / alasan keputusan wajib diisi minimal 5 karakter!");
      return;
    }

    if (!confirm(`Yakin ingin menetapkan keputusan '${keputusan}' untuk pakaian ini?`)) return;

    setIsSubmitting(true);
    try {
      // 1. Simpan checklist & matriks
      await qcApi.simpanInspeksi(id, {
        checklist: Object.values(checklist),
        verifikasi_ganda: Object.values(matrix),
      });

      // 2. Putuskan
      await qcApi.putuskanQc(id, {
        keputusan,
        alasan: alasanKeputusan.trim(),
      });

      alert(`Keputusan QC berhasil ditetapkan: ${keputusan}`);
      router.push("/dashboard/qc/inspeksi");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal menetapkan keputusan QC");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resiRetur.trim()) {
      alert("Nomor resi retur wajib diisi");
      return;
    }

    setIsSubmitting(true);
    try {
      await qcApi.returPakaian(id, {
        kurir: kurirRetur,
        nomor_resi_retur: resiRetur.trim(),
        alasan: alasanRetur.trim(),
      });
      alert("Pakaian berhasil diproses retur ke Mitra!");
      setShowReturModal(false);
      router.push("/dashboard/qc/inspeksi");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal mencatat retur");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-xs text-slate-500">Memuat QC Workspace...</div>;
  }

  if (error || !detail) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-rose-600">⚠️ {error || "Data QC tidak ditemukan"}</p>
        <Link href="/dashboard/qc/inspeksi" className="text-xs font-semibold text-teal-600">
          ← Kembali ke Antrean QC
        </Link>
      </div>
    );
  }

  const p = detail.pengajuan;
  const isEditable = p.status === "DIPERIKSA";

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            href="/dashboard/qc/inspeksi"
            className="text-xs font-semibold text-teal-600 hover:text-teal-700 mb-1 inline-block"
          >
            ← Kembali ke Antrean QC
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              QC Workspace: #{p.nomorPengajuan}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
              Status: {p.status}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {p.jenisPakaian} — {p.merek || "Tanpa Merek"} ({p.ukuran}) • Kemasan Tiba: &ldquo;{p.kondisiKemasan || "-"}&rdquo;
          </p>
        </div>

        {p.status === "DITOLAK" && (
          <button
            onClick={() => setShowReturModal(true)}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer self-start"
          >
            📦 Proses Retur ke Mitra
          </button>
        )}
      </div>

      {/* Photo Gallery Reference */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h4 className="font-semibold text-slate-900 text-xs uppercase tracking-wider">
          Dokumentasi Foto Pengajuan Mitra ({p.fotos?.length || 0} Foto)
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {p.fotos?.map((f, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 overflow-hidden bg-slate-50">
              <div className="h-36 w-full overflow-hidden flex items-center justify-center bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt={f.altText} className="h-full w-full object-cover" />
              </div>
              <div className="p-2 bg-white text-[10px]">
                <p className="font-semibold text-teal-800 uppercase">{f.jenisFoto}</p>
                <p className="text-slate-500 truncate">{f.altText}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 8 Kriteria Checklist */}
      <QCChecklistForm
        checklist={checklist}
        onChange={handleChecklistChange}
        disabled={!isEditable}
      />

      {/* 7 Atribut Matriks Double Verification */}
      <VerificationMatrix
        matrix={matrix}
        onChange={handleMatrixChange}
        disabled={!isEditable}
      />

      {/* Decision Panel */}
      {isEditable && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h4 className="font-semibold text-slate-900 text-sm">
              Keputusan Akhir Quality Check (QC)
            </h4>
            <p className="text-xs text-slate-500">
              Pilih status kelayakan pakaian berdasarkan hasil checklist 8 aspek fisik dan matriks perbandingan di atas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className={`p-4 rounded-xl border cursor-pointer flex flex-col gap-1 transition-colors ${
              keputusan === "LAYAK"
                ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}>
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="keputusan"
                  checked={keputusan === "LAYAK"}
                  onChange={() => setKeputusan("LAYAK")}
                  className="text-emerald-600"
                />
                <span className="font-bold text-sm text-emerald-950">LAYAK JUAL</span>
              </div>
              <span className="text-xs text-emerald-800">
                Memenuhi seluruh 8 kriteria fisik & data terbukti valid. Diteruskan ke AdminKatalog untuk penetapan harga konsinyasi.
              </span>
            </label>

            <label className={`p-4 rounded-xl border cursor-pointer flex flex-col gap-1 transition-colors ${
              keputusan === "PERLU_DITINJAU"
                ? "border-amber-500 bg-amber-50/60 ring-2 ring-amber-500/20"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}>
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="keputusan"
                  checked={keputusan === "PERLU_DITINJAU"}
                  onChange={() => setKeputusan("PERLU_DITINJAU")}
                  className="text-amber-600"
                />
                <span className="font-bold text-sm text-amber-950">PERLU DITINJAU</span>
              </div>
              <span className="text-xs text-amber-800">
                Terdapat deviasi minor yang membutuhkan konfirmasi ulang dari Mitra sebelum diputuskan.
              </span>
            </label>

            <label className={`p-4 rounded-xl border cursor-pointer flex flex-col gap-1 transition-colors ${
              keputusan === "DITOLAK"
                ? "border-rose-500 bg-rose-50/60 ring-2 ring-rose-500/20"
                : "border-slate-200 bg-white hover:bg-slate-50"
            }`}>
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="keputusan"
                  checked={keputusan === "DITOLAK"}
                  onChange={() => setKeputusan("DITOLAK")}
                  className="text-rose-600"
                />
                <span className="font-bold text-sm text-rose-950">DITOLAK QC</span>
              </div>
              <span className="text-xs text-rose-800">
                Pakaian cacat berat, noda membandel, robek, atau tidak higienis. Pakaian akan diretur ke Mitra.
              </span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Alasan & Catatan Lengkap Keputusan QC <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={alasanKeputusan}
              onChange={(e) => setAlasanKeputusan(e.target.value)}
              rows={3}
              placeholder="Jelaskan alasan penetapan status secara objektif..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:border-teal-500"
              required
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleSaveInspeksi}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Simpan Draf Inspeksi
            </button>

            <button
              type="button"
              onClick={handlePutuskan}
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Memproses..." : "Tetapkan Keputusan QC"}
            </button>
          </div>
        </div>
      )}

      {/* Retur Modal */}
      {showReturModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Pencatatan Retur Barang Ditolak</h3>
              <button onClick={() => setShowReturModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleReturSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kurir Ekspedisi Retur</label>
                <select
                  value={kurirRetur}
                  onChange={(e) => setKurirRetur(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white"
                >
                  <option value="JNE">JNE</option>
                  <option value="J&T">J&T Express</option>
                  <option value="SiCepat">SiCepat</option>
                  <option value="Anteraja">Anteraja</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Resi Retur</label>
                <input
                  type="text"
                  value={resiRetur}
                  onChange={(e) => setResiRetur(e.target.value)}
                  placeholder="Contoh: RETUR-JNE-9999"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Alasan Retur</label>
                <textarea
                  value={alasanRetur}
                  onChange={(e) => setAlasanRetur(e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReturModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs"
                >
                  {isSubmitting ? "Memproses..." : "Catat Resi Retur"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
