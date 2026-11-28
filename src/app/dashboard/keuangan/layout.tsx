import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AdminKeuanganLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/masuk?next=/dashboard/keuangan/pembayaran");
  }

  // Wewenang eksklusif AdminKeuangan (verifikasi mutasi bank, eksekusi refund)
  if (session.user.role !== "AdminKeuangan") {
    redirect("/dashboard");
  }

  return <>{children}</>;
}
