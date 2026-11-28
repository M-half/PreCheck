"use client";

import React, { useState } from "react";
import { formatRupiah } from "@/lib/formatters";

interface PaymentInstructionProps {
  totalBayar: number;
  bankTujuan?: string;
}

export function PaymentInstruction({ totalBayar, bankTujuan = "BCA" }: PaymentInstructionProps) {
  const [copied, setCopied] = useState(false);

  const bankData: Record<string, { nama: string; nomor: string; an: string }> = {
    BCA: { nama: "Bank Central Asia (BCA)", nomor: "8801-2345-6789", an: "PT PreCheck Konsinyasi Indonesia" },
    MANDIRI: { nama: "Bank Mandiri", nomor: "137-00-9876543-2", an: "PT PreCheck Konsinyasi Indonesia" },
    BRI: { nama: "Bank BRI", nomor: "0341-01-002233-50-1", an: "PT PreCheck Konsinyasi Indonesia" },
    BNI: { nama: "Bank BNI", nomor: "0987-6543-21", an: "PT PreCheck Konsinyasi Indonesia" },
  };

  const selectedBank = bankData[bankTujuan] || bankData.BCA;

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedBank.nomor.replace(/-/g, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h4 className="font-bold text-slate-900 text-sm">
          Instruksi Transfer Pembayaran Simulasi
        </h4>
        <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
          Verifikasi Manual AdminKeuangan
        </span>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
        <div>
          <span className="text-slate-400 block mb-0.5">Bank Tujuan:</span>
          <span className="font-bold text-slate-800 text-sm">{selectedBank.nama}</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-slate-400 block mb-0.5">Nomor Rekening:</span>
            <span className="font-mono font-extrabold text-base text-slate-900">
              {selectedBank.nomor}
            </span>
            <p className="text-[11px] text-slate-500">a.n. {selectedBank.an}</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-teal-700 hover:bg-teal-50 cursor-pointer shadow-2xs"
          >
            {copied ? "✓ Tersalin!" : "Salin No. Rek"}
          </button>
        </div>

        <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
          <span className="text-slate-500 font-medium">Jumlah yang Harus Ditransfer:</span>
          <span className="font-extrabold text-lg text-teal-900">
            {formatRupiah(totalBayar)}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 leading-relaxed">
        💡 Silakan transfer tepat sesuai nominal di atas. Setelah transfer, unggah foto bukti transfer pada formulir di bawah ini agar pesanan dapat segera diverifikasi oleh tim Keuangan PreCheck.
      </p>
    </div>
  );
}
