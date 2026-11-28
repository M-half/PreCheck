"use client";

import React from "react";
import { QC_DISCLAIMER } from "@/lib/constants";

interface ChecklistItem {
  kriteria: string;
  status: string;
  catatan: string | null;
}

interface QCReportViewerProps {
  status: string;
  catatan?: string | null;
  tanggalQc?: string | null;
  checklist?: ChecklistItem[];
}

export function QCReportViewer({
  status,
  catatan,
  tanggalQc,
  checklist = [],
}: QCReportViewerProps) {
  const getKriteriaTitle = (k: string) => {
    switch (k) {
      case "bahan": return "Keaslian & Integritas Bahan";
      case "noda": return "Bebas Noda Membandel";
      case "pudar": return "Warna Alami Tidak Pudar";
      case "jahitan": return "Jahitan Rapi & Utuh";
      case "robekan": return "Bebas Robekan & Lubang";
      case "ukuran": return "Label Ukuran Asli Terbaca";
      case "kebersihan": return "Higienitas & Bersih Cuci";
      case "kelengkapan": return "Kelengkapan Aksesori/Kancing";
      default: return k;
    }
  };

  return (
    <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-teal-200/60 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center text-lg font-bold">
            ✓
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-slate-900 text-base">
                Laporan Hasil Double Verification
              </h4>
              <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full text-xs font-bold">
                {status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Pakaian ini telah melewati 2 tahap pemeriksaan ketat oleh tim Quality Check PreCheck
            </p>
          </div>
        </div>

        {tanggalQc && (
          <span className="text-[11px] font-medium text-slate-500 bg-white/80 px-2.5 py-1 rounded-lg border border-teal-100 self-start sm:self-auto">
            Tanggal QC: {new Date(tanggalQc).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        )}
      </div>

      {/* 8 Kriteria Checklist Grid */}
      {checklist && checklist.length > 0 && (
        <div>
          <h5 className="font-semibold text-slate-800 text-xs uppercase tracking-wider mb-3">
            Pemeriksaan 8 Kriteria Fisik Pakaian
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {checklist.map((item, idx) => {
              const isPassed = item.status === "SESUAI";
              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white border border-teal-100 flex items-center justify-between shadow-2xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                      isPassed ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                    }`}>
                      {isPassed ? "✓" : "✕"}
                    </span>
                    <div>
                      <p className="font-semibold text-xs text-slate-800">
                        {getKriteriaTitle(item.kriteria)}
                      </p>
                      {item.catatan && (
                        <p className="text-[11px] text-slate-500">{item.catatan}</p>
                      )}
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    isPassed ? "text-emerald-700 bg-emerald-50" : "text-rose-700 bg-rose-50"
                  }`}>
                    {isPassed ? "Lolos" : "Catatan"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Catatan QC */}
      {catatan && (
        <div className="p-3.5 bg-white/80 rounded-xl border border-teal-100 text-xs">
          <span className="font-semibold text-slate-700 block mb-0.5">Catatan Verifikator QC:</span>
          <p className="text-slate-600 leading-relaxed">{catatan}</p>
        </div>
      )}

      {/* Disclaimer Box */}
      <div className="p-3.5 rounded-xl bg-white/60 border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
        <span className="font-bold text-slate-700 block mb-1">🛡️ Kebijakan Penjaminan Mutu PreCheck:</span>
        <p>{QC_DISCLAIMER}</p>
      </div>
    </div>
  );
}
