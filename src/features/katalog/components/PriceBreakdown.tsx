"use client";

import React from "react";
import { formatRupiah } from "@/lib/formatters";

interface PriceBreakdownProps {
  hargaJual: number;
  komisiPersen?: number;
}

export function PriceBreakdown({ hargaJual, komisiPersen = 20 }: PriceBreakdownProps) {
  const komisiNominal = Math.round((hargaJual * komisiPersen) / 100);
  const nilaiKonsinyasi = Math.max(0, hargaJual - komisiNominal);

  return (
    <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-teal-200/60 pb-2">
        <h5 className="font-semibold text-teal-950 text-xs uppercase tracking-wider">
          Kalkulator Komisi Konsinyasi (20% Platform)
        </h5>
        <span className="text-[11px] font-bold text-teal-700 bg-teal-100/80 px-2 py-0.5 rounded">
          Sesuai Kebijakan PreCheck
        </span>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex justify-between items-center text-slate-700">
          <span>Harga Jual ke Pembeli:</span>
          <span className="font-bold text-sm text-slate-900">
            {formatRupiah(hargaJual || 0)}
          </span>
        </div>

        <div className="flex justify-between items-center text-slate-600">
          <span>Komisi Platform PreCheck ({komisiPersen}%):</span>
          <span className="font-semibold text-rose-600">
            - {formatRupiah(komisiNominal || 0)}
          </span>
        </div>

        <div className="pt-2 border-t border-teal-200 flex justify-between items-center text-teal-950">
          <div>
            <span className="font-bold text-xs">Nilai Bersih Diterima Mitra (80%):</span>
            <p className="text-[10px] text-teal-700">
              Akan dicairkan ke saldo Mitra setelah masa komplain selesai
            </p>
          </div>
          <span className="font-extrabold text-base text-teal-800">
            {formatRupiah(nilaiKonsinyasi || 0)}
          </span>
        </div>
      </div>
    </div>
  );
}
