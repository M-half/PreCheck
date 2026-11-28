import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { DashboardHeader } from "./_components/DashboardHeader";
import { DashboardSidebar } from "./_components/DashboardSidebar";

export const metadata = {
  title: "Dashboard — PreCheck",
  description: "Portal Dashboard PreCheck untuk Mitra dan Pengelola",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // 1. Pengguna belum login dialihkan ke halaman masuk
  if (!session?.user) {
    redirect("/masuk?next=/dashboard");
  }

  // 2. Peran Pembeli dilarang keras mengakses dashboard (dialihkan ke halaman pesanan)
  if (session.user.role === "Pembeli") {
    redirect("/pesanan");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <DashboardHeader />
      <div className="flex-1 flex">
        <DashboardSidebar />
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
