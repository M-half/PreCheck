import Link from "next/link";
import { QC_DISCLAIMER } from "@/lib/constants";

export default function HomePage() {
  return (
    <div className="space-y-16 py-12 sm:py-20">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1 text-xs font-semibold text-blue-700">
          <span>✨ Sistem Double Verification Terpercaya</span>
        </div>
        <h1 className="text-4xl font-black tracking-tight text-gray-900 sm:text-6xl max-w-4xl mx-auto leading-tight">
          Beli & Titip Jual Pakaian Preloved dengan{" "}
          <span className="text-blue-600">Kepastian Kondisi Riil</span>
        </h1>
        <p className="mx-auto max-w-2xl text-base text-gray-600 sm:text-lg">
          Setiap pakaian diperiksa fisik secara objektif, didokumentasikan dengan foto baku, dan dicocokkan dengan klaim pemiliknya sebelum tayang di katalog.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/katalog"
            className="rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition min-h-[44px] flex items-center"
          >
            Jelajahi Katalog Pakaian
          </Link>
          <Link
            href="/titip-jual"
            className="rounded-xl border border-gray-300 bg-white px-6 py-3.5 text-sm font-semibold text-gray-800 shadow-sm hover:bg-gray-50 transition min-h-[44px] flex items-center"
          >
            Pelajari Titip Jual
          </Link>
        </div>
      </section>

      {/* 3 Keunggulan Utama */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-3">
            <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg">
              1
            </div>
            <h2 className="text-lg font-bold text-gray-900">Inspeksi Fisik Mendalam</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Pemeriksaan 8 kriteria fisik mencakup kebersihan, noda, keausan serat kain, keutuhan jahitan, kancing, dan ritsleting oleh tim inspektur QC PreCheck.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-3">
            <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg">
              2
            </div>
            <h2 className="text-lg font-bold text-gray-900">Double Verification Matrix</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Mencocokkan klaim deklarasi pemilik pakaian dengan temuan fisik di gudang. Pembeli dapat membaca perbandingan transparannya secara langsung.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-3">
            <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg">
              3
            </div>
            <h2 className="text-lg font-bold text-gray-900">Garansi Komplain 2x24 Jam</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Jika pakaian yang tiba tidak sesuai dengan laporan QC yang tertera, pembeli berhak mengajukan komplain dengan pengembalian dana (*refund*).
            </p>
          </div>
        </div>
      </section>

      {/* QC Disclaimer Banner */}
      <section className="mx-auto max-w-4xl px-4">
        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-center text-xs text-blue-900 leading-relaxed">
          <span className="font-semibold">Catatan Keterbukaan:</span> {QC_DISCLAIMER}
        </div>
      </section>
    </div>
  );
}
