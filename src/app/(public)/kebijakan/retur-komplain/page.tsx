import React from "react";

export const metadata = {
  title: "Kebijakan Retur & Komplain — PreCheck",
  description: "Kebijakan garansi ketidaksesuaian 2x24 jam dan proses pengembalian dana (refund) PreCheck.",
};

export default function KebijakanReturPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3">
        <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-800 text-xs font-bold border border-rose-200">
          Perlindungan Pembeli
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Kebijakan Komplain & Pengembalian Dana (Refund)
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          Kami berkomitmen memberikan kepuasan maksimal. PreCheck memberikan jaminan garansi ketidaksesuaian laporan QC selama 2x24 jam sejak barang diterima.
        </p>
      </div>

      <div className="space-y-6 text-xs text-slate-700 leading-relaxed">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <h3 className="font-bold text-slate-900 text-sm">1. Syarat Pengajuan Komplain</h3>
          <ul className="list-disc list-inside space-y-1 text-slate-600">
            <li>Komplain diajukan maksimal <strong>2x24 jam (48 jam)</strong> sejak status pengiriman kurir menyatakan paket diterima.</li>
            <li>Menyertakan foto atau video close-up yang memperlihatkan cacat atau ketidaksesuaian fisik pakaian.</li>
            <li>Pakaian belum dicuci ulang, belum diubah, dan tag penanda PreCheck masih terpasang.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <h3 className="font-bold text-slate-900 text-sm">2. Proses Arbitrase</h3>
          <p>
            Tim Admin Katalog akan menginvestigasi bukti foto pembeli dengan membandingkannya terhadap dokumentasi foto asli saat pemeriksaan fisik di gudang PreCheck.
          </p>
          <p>
            Jika terbukti adanya kelalaian QC (misalnya robekan atau noda membandel yang tidak tercantum dalam laporan), komplain akan disetujui untuk <strong>refund dana 100%</strong>.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <h3 className="font-bold text-slate-900 text-sm">3. Eksekusi Pengembalian Dana (Refund)</h3>
          <p>
            Pengembalian dana diproses oleh Admin Keuangan dalam waktu maksimal 1x24 jam kerja ke nomor rekening bank yang dicantumkan pembeli. Sistem kami menerapkan pemisahan tugas (Separation of Duties) untuk menjamin transparansi transfer.
          </p>
        </div>
      </div>
    </div>
  );
}
