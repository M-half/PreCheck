"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/auth.store";
import { useCartStore } from "@/stores/cart.store";
import { signOut } from "next-auth/react";

export default function Navbar() {
  const { user, loading } = useAuthStore();
  const { totalItems } = useCartStore();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-black tracking-tight text-blue-600">
            PreCheck
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
            <Link href="/katalog" className="hover:text-blue-600 transition">
              Katalog Pakaian
            </Link>
            <Link href="/cara-kerja" className="hover:text-blue-600 transition">
              Cara Kerja
            </Link>
            <Link href="/titip-jual" className="hover:text-blue-600 transition">
              Titip Jual
            </Link>
            <Link href="/kebijakan/quality-check" className="hover:text-blue-600 transition">
              Standar QC
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {loading ? (
            <div className="h-9 w-20 animate-pulse rounded-lg bg-gray-100" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/keranjang"
                className="relative rounded-lg p-2 text-gray-700 hover:bg-gray-100 transition"
                aria-label="Keranjang Belanja"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="8" cy="21" r="1" />
                  <circle cx="19" cy="21" r="1" />
                  <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-teal-600 text-[10px] font-bold text-white">
                    {totalItems}
                  </span>
                )}
              </Link>
              <Link
                href={user.role === "Pembeli" ? "/pesanan" : "/dashboard"}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-50 transition"
              >
                {user.role === "Pembeli" ? "Pesanan Saya" : `${user.role} (${user.name.split(" ")[0]})`}
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-xs font-medium text-gray-500 hover:text-red-600 transition"
              >
                Keluar
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/masuk"
                className="text-sm font-semibold text-gray-700 hover:text-blue-600 transition px-3 py-2"
              >
                Masuk
              </Link>
              <Link
                href="/daftar"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
