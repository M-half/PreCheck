"use client";

import React from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth.store";
import { useRouter } from "next/navigation";

export function DashboardHeader() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    logout();
    router.push("/masuk");
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center text-white font-bold text-sm">
            PC
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-base tracking-tight text-slate-900">PreCheck</span>
            <span className="text-[9px] uppercase tracking-wider text-teal-700 font-bold -mt-1">
              Portal Dashboard
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="text-xs font-medium text-slate-600 hover:text-slate-900 hidden sm:inline"
        >
          Lihat Situs Publik ↗
        </Link>
        <button
          onClick={handleLogout}
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
        >
          Keluar
        </button>
      </div>
    </header>
  );
}
