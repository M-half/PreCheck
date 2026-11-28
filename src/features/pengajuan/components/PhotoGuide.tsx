"use client";

import React, { useState } from "react";

export function PhotoGuide() {
  const [activeTab, setActiveTab] = useState<"simetri" | "cahaya" | "perbandingan" | "label">("simetri");
  const [showFullModal, setShowFullModal] = useState(false);

  return (
    <div className="rounded-2xl border border-teal-100 bg-linear-to-br from-teal-50/70 via-white to-blue-50/50 p-5 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-base">
              Panduan Foto Pakaian: Simetris, Terang, & Tajam
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Standar foto konsinyasi PreCheck untuk mempercepat lolos verifikasi mutu QC
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowFullModal(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-100/80 hover:bg-teal-200/80 text-teal-900 text-xs font-semibold transition cursor-pointer self-start sm:self-auto"
        >
          <span>📐</span>
          <span>Buka Panduan Visual Lengkap</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200/80 mb-4 overflow-x-auto gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("simetri")}
          className={`pb-2.5 px-3 text-xs font-semibold whitespace-nowrap transition cursor-pointer border-b-2 ${
            activeTab === "simetri"
              ? "border-teal-600 text-teal-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          📐 1. Garis Simetri 90°
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("cahaya")}
          className={`pb-2.5 px-3 text-xs font-semibold whitespace-nowrap transition cursor-pointer border-b-2 ${
            activeTab === "cahaya"
              ? "border-teal-600 text-teal-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          💡 2. Pencahayaan & Ketajaman
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("perbandingan")}
          className={`pb-2.5 px-3 text-xs font-semibold whitespace-nowrap transition cursor-pointer border-b-2 ${
            activeTab === "perbandingan"
              ? "border-teal-600 text-teal-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          ⚖️ 3. Contoh Benar vs Salah
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("label")}
          className={`pb-2.5 px-3 text-xs font-semibold whitespace-nowrap transition cursor-pointer border-b-2 ${
            activeTab === "label"
              ? "border-teal-600 text-teal-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          🏷️ 4. Label & Detail Cacat
        </button>
      </div>

      {/* Tab Content 1: Simetri */}
      {activeTab === "simetri" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
          <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="font-bold text-teal-700 block mb-1">A. Sudut Kamera 90° (Flat Lay)</span>
            <p className="text-slate-600 leading-relaxed mb-2">
              Letakkan pakaian rata di lantai/meja. Pegang smartphone tepat di atas pakaian secara sejajar 90°, bukan miring atau dari samping.
            </p>
            <div className="text-[11px] text-teal-800 bg-teal-50 p-2 rounded-md font-medium">
              🎯 <strong>Tips:</strong> Gunakan grid 3x3 kamera Anda agar batas samping pakaian sejajar dengan garis kamera.
            </div>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="font-bold text-teal-700 block mb-1">B. Keseimbangan Bahu & Lengan</span>
            <p className="text-slate-600 leading-relaxed mb-2">
              Tarik kedua pundak pakaian agar berada pada satu garis lurus horizontal. Rentangkan lengan kiri dan kanan dengan sudut yang sama (simetris).
            </p>
            <div className="text-[11px] text-teal-800 bg-teal-50 p-2 rounded-md font-medium">
              📐 <strong>Tips:</strong> Pastikan garis kerah berada tepat di poros tengah vertikal frame.
            </div>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="font-bold text-teal-700 block mb-1">C. Bebas Lipatan Kusut</span>
            <p className="text-slate-600 leading-relaxed mb-2">
              Ratakan permukaan kain dengan tangan agar tidak ada lipatan kain yang menutupi potongan bentuk asli pakaian atau menyamarkan noda.
            </p>
            <div className="text-[11px] text-teal-800 bg-teal-50 p-2 rounded-md font-medium">
              👕 <strong>Tips:</strong> Kancingkan kancing teratas & tengah agar bentuk kemeja/jaket tetap presisi.
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 2: Cahaya & Ketajaman */}
      {activeTab === "cahaya" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
          <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="font-bold text-blue-700 block mb-1">A. Cahaya Alami Terang</span>
            <p className="text-slate-600 leading-relaxed mb-2">
              Ambil foto di dekat jendela pada pagi atau siang hari. Cahaya alami menghasilkan akurasi warna kain asli tanpa bias lampu kuning.
            </p>
            <div className="text-[11px] text-blue-800 bg-blue-50 p-2 rounded-md font-medium">
              ☀️ <strong>Warna Akurat:</strong> Jangan gunakan filter kamera atau efek saturasi.
            </div>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="font-bold text-blue-700 block mb-1">B. Bebas Bayangan Gadget</span>
            <p className="text-slate-600 leading-relaxed mb-2">
              Arahkan sumber cahaya dari sisi depan atau samping agar bayangan tubuh atau smartphone Anda tidak jatuh menutupi pakaian.
            </p>
            <div className="text-[11px] text-blue-800 bg-blue-50 p-2 rounded-md font-medium">
              💡 <strong>Tips:</strong> Mundur sedikit dan gunakan zoom 1.5x - 2x untuk menghindari bayangan langsung.
            </div>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="font-bold text-blue-700 block mb-1">C. Fokus Tajam (Anti-Blur)</span>
            <p className="text-slate-600 leading-relaxed mb-2">
              Ketuk (*tap*) layar kamera Anda pada area kain pakaian sebelum mengambil gambar. Pastikan tekstur serat kain terlihat tajam dan tidak goyang.
            </p>
            <div className="text-[11px] text-blue-800 bg-blue-50 p-2 rounded-md font-medium">
              🔍 <strong>Ketajaman:</strong> Foto buram akan diminta perbaikan oleh tim QC.
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 3: Perbandingan Benar vs Salah */}
      {activeTab === "perbandingan" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-200">
            <div className="flex items-center gap-2 mb-2 text-emerald-800 font-bold text-xs uppercase tracking-wider">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white text-[11px]">✓</span>
              <span>Foto Benar (Standar Lolos QC)</span>
            </div>
            <ul className="space-y-1.5 text-xs text-emerald-950">
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <span>Pakaian dibentangkan simetris tepat di tengah frame (proporsi 1:1 atau 4:3).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <span>Latar belakang polos bersih (lantai kayu, keramik putih, kain sprei polos).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <span>Pencahayaan terang merata dan serat kain terlihat jelas tajam.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold">•</span>
                <span>Kancing, ritsleting, dan detail tag leher terlihat jelas.</span>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-rose-50/70 rounded-xl border border-rose-200">
            <div className="flex items-center gap-2 mb-2 text-rose-800 font-bold text-xs uppercase tracking-wider">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white text-[11px]">✕</span>
              <span>Foto Salah (Beresiko Ditolak QC)</span>
            </div>
            <ul className="space-y-1.5 text-xs text-rose-950">
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">•</span>
                <span>Pakaian difoto miring dari samping atau tergantung tidak simetris di hanger.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">•</span>
                <span>Pakaian kusut bertumpuk atau ada bagian terpotong di luar frame.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">•</span>
                <span>Latar belakang berantakan atau warna latar menyatu dengan warna baju.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-600 font-bold">•</span>
                <span>Foto gelap, buram (*motion blur*), atau bayangan gadget menutupi kain.</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Tab Content 4: Label & Cacat */}
      {activeTab === "label" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-700">
          <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="font-bold text-amber-700 block mb-1">🏷️ Foto Close-Up Label Ukuran & Brand</span>
            <p className="text-slate-600 leading-relaxed mb-2">
              Arahkan kamera dari jarak 10–15 cm ke label kerah atau tag pencucian (*care label*). Pastikan huruf merek, ukuran (S/M/L/XL), dan komposisi bahan (cth: 100% Cotton) dapat dibaca jelas tanpa blur.
            </p>
            <div className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-md font-medium">
              🔍 <strong>Verifikasi Mutu:</strong> Data ini dicocokkan langsung oleh Admin QC dengan data formulir.
            </div>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
            <span className="font-bold text-amber-700 block mb-1">🔍 Foto Detail Titik Cacat / Noda</span>
            <p className="text-slate-600 leading-relaxed mb-2">
              Jika pakaian memiliki noda samar, sobekan kecil, atau benang lepas, ambil foto *macro* close-up. Letakkan jari atau koin di samping titik cacat sebagai skala pembanding ukuran.
            </p>
            <div className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-md font-medium">
              🤝 <strong>Transparansi Pembeli:</strong> Foto cacat jujur melindungi Anda dari klaim komplain pembeli.
            </div>
          </div>
        </div>
      )}

      {/* Full Photography Guide Modal */}
      {showFullModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📐</span>
                <h3 className="font-bold text-slate-900 text-lg">
                  Panduan Visual Lengkap: Foto Produk Simetris PreCheck
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowFullModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
                aria-label="Tutup Panduan"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6 py-4 text-xs text-slate-700">
              {/* Visual Alignment Diagram */}
              <div className="rounded-xl border border-teal-200 bg-slate-900 text-white p-6">
                <div className="text-center mb-3">
                  <span className="text-xs uppercase tracking-widest text-teal-400 font-bold">
                    Diagram Grid Framing Simetri 90° (Flat Lay)
                  </span>
                </div>

                <div className="relative mx-auto w-48 h-56 border-2 border-dashed border-teal-400/80 rounded-lg flex items-center justify-center bg-slate-800/60 overflow-hidden">
                  {/* Grid Lines */}
                  <div className="absolute inset-0 grid grid-cols-3 pointer-events-none">
                    <div className="border-r border-teal-500/30"></div>
                    <div className="border-r border-teal-500/30"></div>
                  </div>
                  <div className="absolute inset-0 grid grid-rows-3 pointer-events-none">
                    <div className="border-b border-teal-500/30"></div>
                    <div className="border-b border-teal-500/30"></div>
                  </div>

                  {/* Center Vertical Axis */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-rose-500/80 -translate-x-1/2 z-10 pointer-events-none"></div>

                  {/* Horizontal Shoulder Axis */}
                  <div className="absolute left-0 right-0 top-1/4 h-0.5 bg-amber-400/80 pointer-events-none"></div>

                  {/* Clothing Graphic */}
                  <div className="text-center z-0 opacity-80">
                    <div className="text-4xl mb-1">👕</div>
                    <span className="text-[10px] text-teal-200 block">Kerah & Poros Kancing</span>
                  </div>

                  {/* Axis Legend */}
                  <div className="absolute bottom-1 left-2 text-[9px] text-rose-300">
                    Garis Tengah Vertikal
                  </div>
                </div>

                <p className="text-[11px] text-slate-300 text-center mt-3">
                  Posisikan pakaian tepat di tengah grid. Garis merah melambangkan poros vertikal pakaian (kerah, kancing, dan belahan bawah), sedangkan garis kuning melambangkan garis datar bahu pakaian.
                </p>
              </div>

              {/* 4 Golden Steps */}
              <div className="space-y-3">
                <h5 className="font-bold text-slate-900 text-sm">4 Langkah Mengambil Foto Sempurna:</h5>
                <div className="space-y-2">
                  <div className="flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="font-bold text-teal-700 text-sm">1.</span>
                    <div>
                      <strong className="text-slate-900">Bentangkan di Permukaan Datar Kontras:</strong> Gunakan lantai atau meja bersih. Jika baju berwarna gelap, gunakan latar terang (putih/krem). Jika baju putih, gunakan latar kontras.
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="font-bold text-teal-700 text-sm">2.</span>
                    <div>
                      <strong className="text-slate-900">Sejajarkan Kamera 90° Tegak Lurus:</strong> Berdiri tegak dan pegang smartphone sejajar tepat di atas pakaian. Jangan mengambil foto dengan sudut miring dari depan atau samping.
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="font-bold text-teal-700 text-sm">3.</span>
                    <div>
                      <strong className="text-slate-900">Gunakan Cahaya Siang Hari:</strong> Cahaya alami matahari pagi/siang menghasilkan warna asli paling akurat. Hindari lampu sorot langsung yang memantul.
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="font-bold text-teal-700 text-sm">4.</span>
                    <div>
                      <strong className="text-slate-900">Periksa Ketajaman (*Tap Focus*):</strong> Ketuk layar tepat pada teks tag label atau motif kain. Pastikan tulisan dan serat kain tidak kabur sebelum menekan tombol shutter.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowFullModal(false)}
                className="px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition cursor-pointer"
              >
                Saya Mengerti, Mulai Ambil Foto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
