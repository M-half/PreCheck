"use client";

import React from "react";
import { KRITERIA_CHECKLIST } from "../schemas/qc.schema";

export interface ChecklistItemState {
  kriteria: (typeof KRITERIA_CHECKLIST)[number];
  status: "SESUAI" | "TIDAK_SESUAI";
  catatan: string;
}

interface QCChecklistFormProps {
  checklist: Record<string, ChecklistItemState>;
  onChange: (kriteria: string, field: keyof ChecklistItemState, value: unknown) => void;
  disabled?: boolean;
}

export function QCChecklistForm({ checklist, onChange, disabled = false }: QCChecklistFormProps) {
  const getKriteriaLabel = (k: string) => {
    switch (k) {
      case "bahan": return "1. Keaslian & Integritas Bahan Pakaian";
      case "noda": return "2. Kebersihan dari Noda Membandel / Tinta";
      case "pudar": return "3. Kecerahan Warna & Tidak Terjadi Pudar Drastis";
      case "jahitan": return "4. Kerapian Jahitan & Obras (Tidak Lepas)";
      case "robekan": return "5. Tidak Ada Robekan, Lubang, atau Benang Ditarik";
      case "ukuran": return "6. Kejelasan Label Ukuran / Tag Brand Otentik";
      case "kebersihan": return "7. Higienitas (Bebas Bau Apek, Bersih Cuci)";
      case "kelengkapan": return "8. Kelengkapan Kancing, Ritsleting, & Aksesori";
      default: return k;
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h4 className="font-semibold text-slate-900 text-sm">
            Checklist 8 Kriteria Kelayakan Fisik Pakaian
          </h4>
          <p className="text-xs text-slate-500">
            Standar kurasi ketat PreCheck untuk menjamin mutu pakaian preloved layak tayang di katalog.
          </p>
        </div>
        <span className="text-[11px] font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200">
          8 Aspek Fisik
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {KRITERIA_CHECKLIST.map((k) => {
          const item = checklist[k] || {
            kriteria: k,
            status: "SESUAI",
            catatan: "",
          };

          return (
            <div
              key={k}
              className={`p-3 rounded-lg border transition-colors ${
                item.status === "SESUAI"
                  ? "border-slate-200 bg-white"
                  : "border-rose-200 bg-rose-50/40"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-800">
                  {getKriteriaLabel(k)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(k, "status", "SESUAI")}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                      item.status === "SESUAI"
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    ✓ Lolos
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(k, "status", "TIDAK_SESUAI")}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                      item.status === "TIDAK_SESUAI"
                        ? "bg-rose-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    ✕ Cacat
                  </button>
                </div>
              </div>

              <input
                type="text"
                disabled={disabled}
                value={item.catatan}
                onChange={(e) => onChange(k, "catatan", e.target.value)}
                placeholder="Catatan inspeksi fisik jika ada..."
                className="w-full text-[11px] rounded border border-slate-200 px-2.5 py-1 text-slate-800 focus:outline-hidden focus:border-teal-500 disabled:bg-slate-100 bg-white"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
