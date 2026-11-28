import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

export const metadata: Metadata = {
  title: "PreCheck — Platform Konsinyasi Pakaian Preloved dengan Quality Check",
  description:
    "Beli dan titip jual pakaian preloved terpercaya. Setiap pakaian diperiksa fisik, diukur, difoto terstandar, dan dicocokkan dengan deklarasi pemiliknya.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col bg-white text-gray-900 antialiased font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
