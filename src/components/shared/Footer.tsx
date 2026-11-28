import Link from "next/link";
import { QC_DISCLAIMER } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-gray-50 py-12 text-sm text-gray-600">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <span className="text-xl font-black tracking-tight text-blue-600">
              PreCheck
            </span>
            <p className="max-w-md text-xs text-gray-500 leading-relaxed">
              Platform e-business pakaian preloved berbasis konsinyasi dengan sistem Quality Check (QC) fisik terstandar dan Double Verification.
            </p>
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 leading-relaxed">
              <span className="font-semibold">Penafian QC:</span> {QC_DISCLAIMER}
            </div>
          </div>

          <div>
            <p className="font-semibold text-gray-900 mb-3">Navigasi</p>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/katalog" className="hover:text-blue-600">
                  Katalog Pakaian
                </Link>
              </li>
              <li>
                <Link href="/cara-kerja" className="hover:text-blue-600">
                  Cara Kerja Konsinyasi
                </Link>
              </li>
              <li>
                <Link href="/titip-jual" className="hover:text-blue-600">
                  Titip Jual Pakaian
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-gray-900 mb-3">Kebijakan & Bantuan</p>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/kebijakan/quality-check" className="hover:text-blue-600">
                  Kebijakan QC Fisik
                </Link>
              </li>
              <li>
                <Link href="/kebijakan/pengembalian" className="hover:text-blue-600">
                  Kebijakan Retur & Komplain
                </Link>
              </li>
              <li>
                <Link href="/kebijakan/privasi" className="hover:text-blue-600">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link href="/syarat-ketentuan" className="hover:text-blue-600">
                  Syarat & Ketentuan
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-200 pt-6 text-center text-xs text-gray-400">
          © 2026 PreCheck. Hak cipta dilindungi.
        </div>
      </div>
    </footer>
  );
}
