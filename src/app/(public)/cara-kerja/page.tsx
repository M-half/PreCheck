import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Cara Kerja Konsinyasi — PreCheck",
  description: "Pelajari bagaimana sistem konsinyasi pakaian preloved PreCheck bekerja dengan Double Verification.",
};

export default function CaraKerjaPage() {
  const steps = [
    {
      num: "01",
      title: "Mitra Mengajukan Pakaian",
      desc: "Mitra mendaftarkan pakaian preloved (kaos, kemeja, celana, jaket, hoodie) melalui formulir online, mendeklarasikan kondisi fisik secara jujur, dan mengunggah foto sesuai panduan.",
      icon: "👕",
    },
    {
      num: "02",
      title: "Pengiriman Fisik ke Gudang PreCheck",
      desc: "Mitra mengirimkan pakaian ke alamat gudang PreCheck menggunakan kurir ekspedisi dan memasukkan nomor resi pengiriman ke sistem.",
      icon: "🚚",
    },
    {
      num: "03",
      title: "Double Verification & QC Fisik",
      desc: "Admin QC memeriksa kemasan, mencocokkan data dokumen, dan melakukan inspeksi fisik 8 kriteria ketat untuk menetapkan kelayakan (Layak, Perlu Ditinjau, atau Ditolak).",
      icon: "🔍",
    },
    {
      num: "04",
      title: "Kurasi Harga & Publikasi",
      desc: "Pakaian yang lolos QC dikurasi oleh Admin Katalog untuk menetapkan harga jual wajar. Komisi platform adalah 20%, dan 80% nilai konsinyasi bersih menjadi hak Mitra.",
      icon: "🏷️",
    },
    {
      num: "05",
      title: "Pembelian & Garansi 2x24 Jam",
      desc: "Pembeli membeli pakaian bergaransi QC. Jika terdapat ketidaksesuaian fisik yang terlewat oleh QC, pembeli berhak mengajukan komplain dalam 2x24 jam untuk refund dana penuh.",
      icon: "🛡️",
    },
    {
      num: "06",
      title: "Pencairan Hasil Penjualan",
      desc: "Setelah masa komplain selesai, dana hasil penjualan otomatis dicairkan oleh Admin Keuangan ke rekening Mitra secara transparan.",
      icon: "💰",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold border border-teal-200">
          Transparan & Terpercaya
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Cara Kerja PreCheck
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          Platform konsinyasi pakaian preloved terkurasi dengan sistem verifikasi ganda yang melindungi Mitra penjual dan Pembeli.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {steps.map((s) => (
          <div key={s.num} className="p-6 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-3xl">{s.icon}</span>
              <span className="font-mono text-xl font-black text-slate-200">{s.num}</span>
            </div>
            <h3 className="font-bold text-slate-900 text-base">{s.title}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl bg-teal-900 p-8 text-center text-white space-y-4">
        <h2 className="text-2xl font-bold">Punya Pakaian Bagus yang Jarang Dipakai?</h2>
        <p className="text-xs text-teal-100 max-w-lg mx-auto leading-relaxed">
          Ubah isi lemarimu menjadi penghasilan tambahan tanpa repot foto studio, tawar-menawar, atau melayani komplain. Tim PreCheck mengurus semuanya.
        </p>
        <Link
          href="/dashboard/pengajuan/baru"
          className="inline-block px-6 py-3 bg-white text-teal-900 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md hover:bg-teal-50"
        >
          Ajukan Pakaian Sekarang →
        </Link>
      </div>
    </div>
  );
}
