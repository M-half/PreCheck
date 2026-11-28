"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/stores/cart.store";
import { pesananApi } from "@/features/pesanan/api/pesanan.api";
import { formatRupiah } from "@/lib/formatters";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, totalItems } = useCartStore();

  const [namaPenerima, setNamaPenerima] = useState("");
  const [teleponPenerima, setTeleponPenerima] = useState("");
  const [alamatLengkap, setAlamatLengkap] = useState("");
  const [kota, setKota] = useState("");
  const [kodePos, setKodePos] = useState("");
  const [kurir, setKurir] = useState<"JNE" | "SICEPAT" | "J&T" | "ANTERAJA">("JNE");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const ongkosKirim = 15000;
  const totalBayar = subtotal + ongkosKirim;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert("Keranjang belanja kosong!");
      router.push("/katalog");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const created = await pesananApi.checkout({
        nama_penerima: namaPenerima.trim(),
        telepon_penerima: teleponPenerima.trim(),
        alamat_lengkap: alamatLengkap.trim(),
        kota: kota.trim(),
        kode_pos: kodePos.trim(),
        kurir,
        produk_ids: items.map((i) => i.produkId),
      });

      router.push(`/pesanan/${created.id}`);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan saat memproses checkout"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <span className="text-5xl block">🛒</span>
        <h2 className="text-xl font-bold text-slate-800">Keranjang Belanja Kosong</h2>
        <p className="text-xs text-slate-500">Pilih pakaian di katalog terlebih dahulu sebelum checkout.</p>
        <Link href="/katalog" className="inline-block px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold">
          Lihat Katalog Pakaian
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Checkout & Penguncian Stok
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Setelah pesanan dibuat, sistem akan mengunci stok pakaian selama 24 jam untuk Anda.
        </p>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          ⚠️ {errorMessage}
        </div>
      )}

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Alamat Pengiriman */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
              Informasi Penerima & Alamat Kirim
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Penerima <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={namaPenerima}
                  onChange={(e) => setNamaPenerima(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2.5 text-slate-800 focus:outline-hidden focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nomor Telepon / WhatsApp <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={teleponPenerima}
                  onChange={(e) => setTeleponPenerima(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2.5 text-slate-800 focus:outline-hidden focus:border-teal-500"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alamat Lengkap (Jalan, No. Rumah, RT/RW, Kelurahan, Kecamatan) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={alamatLengkap}
                  onChange={(e) => setAlamatLengkap(e.target.value)}
                  rows={3}
                  placeholder="Contoh: Jl. Mawar No. 12 RT 03/05, Kel. Sukamaju, Kec. Cilodong"
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2.5 text-slate-800 focus:outline-hidden focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kota / Kabupaten <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={kota}
                  onChange={(e) => setKota(e.target.value)}
                  placeholder="Contoh: Jakarta Selatan"
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2.5 text-slate-800 focus:outline-hidden focus:border-teal-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kode Pos <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={kodePos}
                  onChange={(e) => setKodePos(e.target.value)}
                  placeholder="Contoh: 12430"
                  className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2.5 text-slate-800 focus:outline-hidden focus:border-teal-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pilihan Kurir Ekspedisi Pengiriman
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["JNE", "SICEPAT", "J&T", "ANTERAJA"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKurir(k)}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      kurir === k
                        ? "border-teal-600 bg-teal-50 text-teal-900"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {k} Express
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Rincian Pakaian yang Dipesan */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Pakaian yang Akan Direservasi ({totalItems})
            </h4>
            <div className="divide-y divide-slate-100">
              {items.map((it) => (
                <div key={it.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.fotoUrl} alt={it.altText} className="w-10 h-10 object-cover rounded-md border border-slate-200" />
                    <div>
                      <p className="font-semibold text-slate-900">{it.judul}</p>
                      <p className="text-slate-400 text-[11px]">{it.jenisPakaian} • Size {it.ukuran}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-800">{formatRupiah(it.harga)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ringkasan & Submit */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-3">
              Ringkasan Pembayaran
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Pakaian:</span>
                <span className="font-semibold text-slate-800">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Ongkos Kirim ({kurir}):</span>
                <span className="font-semibold text-slate-800">{formatRupiah(ongkosKirim)}</span>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
                <span className="font-bold text-slate-900 text-sm">Total Tagihan:</span>
                <span className="font-extrabold text-xl text-teal-900">{formatRupiah(totalBayar)}</span>
              </div>
            </div>

            <div className="p-3 bg-teal-50 rounded-xl border border-teal-200 text-[11px] text-teal-900 leading-relaxed">
              🔒 <strong>Reservasi Stok 24 Jam:</strong> Barang pesanan Anda akan langsung dikunci agar tidak dapat dibeli orang lain selama 24 jam.
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider text-center block shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Memproses Reservasi..." : "Buat Pesanan Sekarang →"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
