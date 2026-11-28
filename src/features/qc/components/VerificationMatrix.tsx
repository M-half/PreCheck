"use client";

import React from "react";
import { ATRIBUT_VERIFIKASI_GANDA } from "../schemas/qc.schema";

export interface MatrixRowState {
  atribut: (typeof ATRIBUT_VERIFIKASI_GANDA)[number];
  klaim_mitra: string;
  temuan_qc: string;
  kesesuaian: boolean;
  catatan: string;
}

interface VerificationMatrixProps {
  matrix: Record<string, MatrixRowState>;
  onChange: (atribut: string, field: keyof MatrixRowState, value: unknown) => void;
  disabled?: boolean;
}

export function VerificationMatrix({ matrix, onChange, disabled = false }: VerificationMatrixProps) {
  const getLabel = (attr: string) => {
    switch (attr) {
      case "merek": return "Merek / Brand";
      case "ukuran": return "Ukuran (Size Tag)";
      case "bahan": return "Komposisi Bahan";
      case "warna": return "Kesesuaian Warna";
      case "kelengkapan": return "Kelengkapan Aksesori";
      case "kebersihan": return "Tingkat Kebersihan";
      case "cacat": return "Cacat / Noda Fisik";
      default: return attr;
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h4 className="font-semibold text-slate-900 text-sm">
            Matriks Double Verification (Klaim Mitra vs Temuan Fisik QC)
          </h4>
          <p className="text-xs text-slate-500">
            Pemeriksaan silang 7 atribut krusial sebelum menentukan kelayakan pakaian konsinyasi.
          </p>
        </div>
        <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
          Wajib Diisi (7 Atribut)
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <th className="py-2.5 px-3 w-40">Atribut</th>
              <th className="py-2.5 px-3">Deklarasi Mitra</th>
              <th className="py-2.5 px-3">Hasil Temuan Fisik QC</th>
              <th className="py-2.5 px-3 w-28 text-center">Status</th>
              <th className="py-2.5 px-3">Catatan Verifikasi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {ATRIBUT_VERIFIKASI_GANDA.map((attr) => {
              const row = matrix[attr] || {
                atribut: attr,
                klaim_mitra: "-",
                temuan_qc: "",
                kesesuaian: true,
                catatan: "",
              };

              return (
                <tr key={attr} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    {getLabel(attr)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 bg-slate-50/50">
                    {row.klaim_mitra || <span className="text-slate-400 italic">Tidak ada</span>}
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      disabled={disabled}
                      value={row.temuan_qc}
                      onChange={(e) => onChange(attr, "temuan_qc", e.target.value)}
                      placeholder="Catat kondisi riil fisik..."
                      className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:outline-hidden focus:border-teal-500 disabled:bg-slate-100"
                    />
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onChange(attr, "kesesuaian", !row.kesesuaian)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                        row.kesesuaian
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-rose-100 text-rose-800 border border-rose-300"
                      }`}
                    >
                      {row.kesesuaian ? "✓ SESUAI" : "✕ BEDA"}
                    </button>
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      disabled={disabled}
                      value={row.catatan}
                      onChange={(e) => onChange(attr, "catatan", e.target.value)}
                      placeholder="Catatan deviasi..."
                      className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:outline-hidden focus:border-teal-500 disabled:bg-slate-100"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
