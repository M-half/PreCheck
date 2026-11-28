"use client";

import React from "react";
import { PengajuanStatus } from "../types";

interface StatusTimelineProps {
  status: PengajuanStatus;
}

interface StepItem {
  key: string;
  label: string;
  description: string;
}

const STEPS: StepItem[] = [
  { key: "DRAFT", label: "Draf Pengajuan", description: "Data pakaian tersimpan" },
  { key: "DIAJUKAN", label: "Diajukan", description: "Menunggu pengiriman pakaian" },
  { key: "DIKIRIM", label: "Dikirim Mitra", description: "Dalam perjalanan ke gudang" },
  { key: "DITERIMA", label: "Tiba di Gudang", description: "Diterima oleh tim operasional" },
  { key: "VERIFIKASI_DOKUMEN", label: "Verifikasi Data", description: "Pencocokan data & dokumen" },
  { key: "QC_PROSES", label: "Quality Check Fisik", description: "Pemeriksaan standar PreCheck" },
  { key: "RESULT", label: "Keputusan Kelayakan", description: "Hasil verifikasi akhir" },
];

export function StatusTimeline({ status }: StatusTimelineProps) {
  if (status === "DIBATALKAN") {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-center">
        <span className="inline-block text-2xl mb-1">🚫</span>
        <h4 className="font-semibold text-rose-900 text-sm">Pengajuan Dibatalkan</h4>
        <p className="text-xs text-rose-700 mt-1">
          Pengajuan pakaian ini telah dibatalkan oleh Mitra sebelum diproses lebih lanjut.
        </p>
      </div>
    );
  }

  // Determine active step index
  let activeIndex = 0;
  if (status === "DIAJUKAN") activeIndex = 1;
  else if (status === "DIKIRIM") activeIndex = 2;
  else if (status === "DITERIMA") activeIndex = 3;
  else if (status === "VERIFIKASI_DOKUMEN" || status === "PERLU_DILENGKAPI") activeIndex = 4;
  else if (status === "QC_PROSES") activeIndex = 5;
  else if (status === "LAYAK" || status === "PERLU_DITINJAU" || status === "DITOLAK") activeIndex = 6;

  const getStatusBadge = () => {
    switch (status) {
      case "LAYAK":
        return <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 rounded-full text-xs font-semibold">Layak Jual</span>;
      case "PERLU_DITINJAU":
        return <span className="bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-0.5 rounded-full text-xs font-semibold">Perlu Ditinjau Kembali</span>;
      case "DITOLAK":
        return <span className="bg-rose-100 text-rose-800 border border-rose-300 px-2.5 py-0.5 rounded-full text-xs font-semibold">Ditolak QC</span>;
      case "PERLU_DILENGKAPI":
        return <span className="bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-0.5 rounded-full text-xs font-semibold">Perlu Dilengkapi</span>;
      default:
        return null;
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
        <div>
          <h4 className="font-semibold text-slate-900 text-sm">Status & Progres Pakaian</h4>
          <p className="text-xs text-slate-500">Pelacakan tahapan konsinyasi PreCheck</p>
        </div>
        <div>{getStatusBadge()}</div>
      </div>

      <div className="relative">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < activeIndex;
            const isCurrent = idx === activeIndex;

            return (
              <div key={step.key} className="flex flex-col items-center text-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    isCompleted
                      ? "bg-teal-600 text-white"
                      : isCurrent
                      ? "bg-teal-100 text-teal-800 border-2 border-teal-600 ring-4 ring-teal-50"
                      : "bg-slate-100 text-slate-400 border border-slate-200"
                  }`}
                >
                  {isCompleted ? "✓" : idx + 1}
                </div>
                <p
                  className={`mt-2 text-xs font-semibold ${
                    isCurrent ? "text-teal-900" : isCompleted ? "text-slate-800" : "text-slate-400"
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5 max-w-[120px] hidden md:block">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
