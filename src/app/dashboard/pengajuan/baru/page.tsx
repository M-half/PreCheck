import React from "react";
import Link from "next/link";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { PengajuanStepperForm } from "@/features/pengajuan/components/PengajuanStepperForm";

export const metadata = {
  title: "Ajukan Pakaian Baru — PreCheck",
  description: "Formulir konsinyasi pakaian preloved PreCheck dengan Double Verification",
};

export default async function BaruPengajuanPage() {
  const session = await auth();

  // Hanya Mitra yang memiliki wewenang mengajukan pakaian baru
  if (session?.user?.role !== "Mitra") {
    redirect("/dashboard");
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard/pengajuan"
            className="text-xs font-semibold text-teal-600 hover:text-teal-700 mb-1 inline-block"
          >
            ← Kembali ke Daftar Pengajuan
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Formulir Pengajuan Pakaian Konsinyasi
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Lengkapi data spesifikasi pakaian dan unggah foto sesuai panduan verifikasi PreCheck.
          </p>
        </div>
      </div>

      <PengajuanStepperForm mode="create" />
    </div>
  );
}
