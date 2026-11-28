import React from "react";
import { QC_DISCLAIMER } from "@/lib/constants";

export const metadata = {
  title: "Standar Quality Check & Penafian Mutu — PreCheck",
  description: "Standar inspeksi fisik 8 aspek dan penafian mutu resmi PreCheck.",
};

export default function KebijakanQCPage() {
  const kriteria = [
    { title: "1. Keaslian & Integritas Bahan", desc: "Verifikasi serat kain, elastisitas, ketebalan, dan tidak rapuh akibat usia." },
    { title: "2. Kebersihan dari Noda Membandel", desc: "Pemeriksaan teliti pada kerah, ketiak, dan ujung lengan dari noda minyak atau keringat." },
    { title: "3. Kecerahan Warna Alami", desc: "Memastikan tidak terjadi perubahan warna belang (discoloration) atau pudar drastis." },
    { title: "4. Kerapian Jahitan & Obras", desc: "Jahitan keliman bawah, sambungan bahu, dan obras dalam kondisi rapat dan tidak terlepas." },
    { title: "5. Bebas Robekan & Lubang", desc: "Tidak ada lubang jarum, gigitan serangga, atau sobekan tersembunyi." },
    { title: "6. Kejelasan Label Ukuran & Brand", desc: "Washing tag dan label merek original masih terbaca untuk verifikasi size yang akurat." },
    { title: "7. Higienitas Pakaian", desc: "Pakaian wajib bersih, telah dicuci rapi, dan bebas dari bau apek maupun jamur." },
    { title: "8. Kelengkapan Aksesori Pakaian", desc: "Seluruh kancing terpasang kuat, ritsleting berfungsi mulus, dan tali hoodie lengkap." },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3">
        <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-bold border border-teal-200">
          Jaminan Kualitas
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Standar Quality Check & Double Verification
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          PreCheck menerapkan sistem inspeksi fisik bertingkat untuk menjamin setiap helai pakaian preloved yang tayang di katalog memenuhi standar kelayakan pakai yang tinggi.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {kriteria.map((k) => (
          <div key={k.title} className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-1">
            <h4 className="font-bold text-slate-900 text-xs text-teal-800">{k.title}</h4>
            <p className="text-xs text-slate-600 leading-relaxed">{k.desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3">
        <h3 className="font-bold text-slate-900 text-sm">Penafian Mutu Resmi (QC Disclaimer)</h3>
        <p className="text-xs text-slate-600 leading-relaxed">{QC_DISCLAIMER}</p>
      </div>
    </div>
  );
}
