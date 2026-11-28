"use client";

import React from "react";

export function PhotoGuide() {
  const guides = [
    {
      title: "1. Tampak Depan (Wajib)",
      desc: "Bentangkan pakaian secara simetris di permukaan datar dengan pencahayaan terang alami.",
      tips: "Pastikan seluruh bagian depan terlihat dari kerah hingga ujung bawah.",
      icon: "👕",
    },
    {
      title: "2. Tampak Belakang (Wajib)",
      desc: "Balikkan pakaian dan foto bagian belakang secara penuh tanpa lipatan.",
      tips: "Periksa apakah ada noda di punggung atau jahitan yang terlepas.",
      icon: "🔄",
    },
    {
      title: "3. Label Ukuran & Merek (Wajib)",
      desc: "Ambil foto close-up yang tajam pada label kerah, pinggang, atau washing tag.",
      tips: "Teks label ukuran, merek, dan komposisi bahan harus terbaca jelas.",
      icon: "🏷️",
    },
    {
      title: "4. Titik Cacat / Noda (Opsional)",
      desc: "Jika pakaian memiliki noda, jahitan rusak, kancing copot, atau warna memudar, foto dari jarak dekat.",
      tips: "Kejujuran kondisi mempermudah verifikasi dan menghindari penolakan QC.",
      icon: "🔍",
    },
  ];

  return (
    <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-5">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">📸</span>
        <h4 className="font-semibold text-blue-950 text-base">
          Panduan Pengambilan Foto Pakaian Konsinyasi
        </h4>
      </div>
      <p className="text-sm text-blue-800 mb-4">
        Platform PreCheck menerapkan Double Verification. Foto yang jelas dan sesuai sudut pengambilan mempercepat proses verifikasi data pakaian Anda.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {guides.map((g, idx) => (
          <div
            key={idx}
            className="p-3 bg-white/80 rounded-lg border border-blue-100 shadow-xs"
          >
            <div className="flex items-center gap-2 mb-1">
              <span>{g.icon}</span>
              <span className="font-semibold text-sm text-slate-800">{g.title}</span>
            </div>
            <p className="text-xs text-slate-600 mb-1 leading-relaxed">{g.desc}</p>
            <p className="text-[11px] text-blue-700 italic">💡 {g.tips}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
