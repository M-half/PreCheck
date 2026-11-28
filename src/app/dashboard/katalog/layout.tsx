import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AdminKatalogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/masuk?next=/dashboard/katalog/kurasi");
  }

  // Wewenang eksklusif AdminKatalog (kurasi harga konsinyasi, arbitrase komplain)
  if (session.user.role !== "AdminKatalog") {
    redirect("/dashboard");
  }

  return <>{children}</>;
}
