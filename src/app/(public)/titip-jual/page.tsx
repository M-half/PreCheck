import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Titip Jual Konsinyasi — PreCheck",
  description: "Titip jual pakaian preloved bermerek Anda dengan komisi transparan 20% di PreCheck.",
};

export default function TitipJualPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3">
        <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold border border-teal-200">
          Untuk Mitra Konsinyasi
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Panduan Titip Jual Pakaian di PreCheck
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          PreCheck memudahkan Anda menjual pakaian preloved yang masih berkualitas prima tanpa pusing mengurus pengemasan, kurasi foto, dan penanganan pembeli.
        </p>
      </div>

      <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-6 space-y-4">
        <h3 className="font-bold text-teal-950 text-base">Keuntungan Menjadi Mitra PreCheck</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-teal-900">
          <div className="p-3 bg-white/80 rounded-xl border border-teal-200">
            <strong>✓ Pembagian Hasil 80% : 20%</strong>
            <p className="text-teal-700 mt-1">Mitra menerima 80% bersih dari harga jual produk yang disepakati.</p>
          </div>
          <div className="p-3 bg-white/80 rounded-xl border border-teal-200">
            <strong>✓ Foto & Kurasi Profesional</strong>
            <p className="text-teal-700 mt-1">Pakaian difoto dan disajikan di katalog dengan deskripsi standar mutu tinggi.</p>
          </div>
          <div className="p-3 bg-white/80 rounded-xl border border-teal-200">
            <strong>✓ Bebas Drama Komplain Pembeli</strong>
            <p className="text-teal-700 mt-1">Seluruh sengketa dan garansi ditangani langsung oleh arbitrase PreCheck.</p>
          </div>
          <div className="p-3 bg-white/80 rounded-xl border border-teal-200">
            <strong>✓ Pencairan Tepat Waktu</strong>
            <p className="text-teal-700 mt-1">Dana ditransfer langsung ke rekening bank Anda setelah masa garansi pesanan selesai.</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
        <h3 className="font-bold text-slate-900 text-sm">Jenis Pakaian yang Diterima</h3>
        <p>PreCheck berfokus khusus pada pakaian siap pakai (apparel) meliputi:</p>
        <ul className="list-disc list-inside space-y-1 font-semibold text-slate-800">
          <li>Kaos / T-Shirt (Oversized, Graphic Tee, Polos, Vintage)</li>
          <li>Kemeja (Flanel, Oxford, Lengan Pendek / Panjang)</li>
          <li>Celana (Denim/Jeans, Chino, Cargo, Celana Formal)</li>
          <li>Jaket (Denim, Bomber, Parka, Windbreaker)</li>
          <li>Hoodie & Sweatshirt</li>
        </ul>
        <p className="text-slate-500 italic mt-2">
          *Catatan: Pakaian dalam, pakaian tidur, dan aksesori tanpa pakaian tidak diterima.
        </p>
      </div>

      <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
        <div>
          <p className="font-bold text-slate-900 text-sm">Siap Menitipkan Pakaian Anda?</p>
          <p className="text-xs text-slate-500">Mulai ajukan pakaian Anda dalam 3 langkah mudah.</p>
        </div>
        <Link
          href="/dashboard/pengajuan/baru"
          className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs"
        >
          Mulai Titip Jual Sekarang →
        </Link>
      </div>
    </div>
  );
}
