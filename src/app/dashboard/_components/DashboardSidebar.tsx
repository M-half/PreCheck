"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const role = user?.role || "Mitra";

  // Navigation items based on role
  const mitraNav = [
    { label: "Ringkasan", href: "/dashboard", icon: "📊" },
    { label: "Pengajuan Pakaian", href: "/dashboard/pengajuan", icon: "👕" },
    { label: "Pakaian Konsinyasi", href: "/dashboard/konsinyasi", icon: "📦" },
    { label: "Pendapatan & Saldo", href: "/dashboard/keuangan", icon: "💰" },
  ];

  const adminQCNav = [
    { label: "Antrean Penerimaan", href: "/dashboard/qc/penerimaan", icon: "📥" },
    { label: "Verifikasi Data", href: "/dashboard/qc/verifikasi", icon: "📑" },
    { label: "Pemeriksaan Fisik QC", href: "/dashboard/qc/inspeksi", icon: "🔍" },
    { label: "Pengemasan Pesanan", href: "/dashboard/qc/pengemasan", icon: "📦" },
  ];

  const adminKatalogNav = [
    { label: "Antrean Kurasi", href: "/dashboard/katalog/kurasi", icon: "🏷️" },
    { label: "Katalog Aktif", href: "/dashboard/katalog/produk", icon: "🛍️" },
    { label: "Komplain Pembeli", href: "/dashboard/katalog/komplain", icon: "⚠️" },
  ];

  const adminKeuanganNav = [
    { label: "Verifikasi Pembayaran", href: "/dashboard/keuangan/pembayaran", icon: "💳" },
    { label: "Eksekusi Refund", href: "/dashboard/keuangan/refund", icon: "💸" },
    { label: "Pencairan Mitra", href: "/dashboard/keuangan/payout", icon: "💰" },
    { label: "Laporan Keuangan", href: "/dashboard/keuangan/laporan", icon: "📈" },
  ];

  let navItems = mitraNav;
  if (role === "AdminQC") navItems = adminQCNav;
  else if (role === "AdminKatalog") navItems = adminKatalogNav;
  else if (role === "AdminKeuangan") navItems = adminKeuanganNav;

  return (
    <aside className="w-64 border-r border-slate-200 bg-white flex flex-col justify-between min-h-[calc(100vh-4rem)]">
      <div className="p-4 space-y-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3">
            Menu {role}
          </span>
          <nav className="mt-2 space-y-1">
            {navItems.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-teal-50 text-teal-800 border border-teal-100"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-xs">
            {user?.name?.slice(0, 2).toUpperCase() || "PC"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-800 truncate">{user?.name || "Pengguna"}</p>
            <p className="text-[11px] text-teal-700 font-medium">{role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
