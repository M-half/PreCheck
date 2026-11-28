import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AdminQCLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/masuk?next=/dashboard/qc/penerimaan");
  }

  // Wewenang eksklusif AdminQC (gudang, verifikasi fisik, pengemasan)
  if (session.user.role !== "AdminQC") {
    redirect("/dashboard");
  }

  return <>{children}</>;
}
