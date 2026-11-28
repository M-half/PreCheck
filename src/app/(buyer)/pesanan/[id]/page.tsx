"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { pesananApi } from "@/features/pesanan/api/pesanan.api";
import { PesananFullDetail } from "@/features/pesanan/types";
import { formatRupiah } from "@/lib/formatters";
import { CountdownTimer } from "@/features/pesanan/components/CountdownTimer";
import { PaymentInstruction } from "@/features/pesanan/components/PaymentInstruction";
import { useBlobUpload } from "@/features/upload/use-blob-upload";

export default function DetailPesananBuyerPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [order, setOrder] = useState<PesananFullDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Upload Bukti Bayar State
  const [bankTujuan, setBankTujuan] = useState<"BCA" | "MANDIRI" | "BRI" | "BNI">("BCA");
  const [catatanPembeli, setCatatanPembeli] = useState("");
  const [buktiUrl, setBuktiUrl] = useState("");
  const [isSubmittingBayar, setIsSubmittingBayar] = useState(false);

  const { uploadFile, isUploading, progress } = useBlobUpload();

  const fetchOrder = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await pesananApi.getDetail(id);
      setOrder(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal memuat detail pesanan");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchOrder();
  }, [id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file);
      setBuktiUrl(res.url);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal mengunggah bukti");
    }
  };

  const handleSubmitBukti = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buktiUrl) {
      alert("Harap unggah foto bukti transfer terlebih dahulu!");
      return;
    }

    setIsSubmittingBayar(true);
    try {
      const updated = await pesananApi.uploadBukti(id, {
        bank_tujuan: bankTujuan,
        bukti_bayar_url: buktiUrl,
        catatan: catatanPembeli.trim() || undefined,
      });
      setOrder(updated);
      alert("Bukti pembayaran berhasil diunggah! Menunggu verifikasi tim Keuangan PreCheck.");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal mengirim bukti pembayaran");
    } finally {
      setIsSubmittingBayar(false);
    }
  };

  const [rating, setRating] = useState(5);
  const [komentarUlasan, setKomentarUlasan] = useState("");
  const [isSubmittingUlasan, setIsSubmittingUlasan] = useState(false);
  const [ulasanSukses, setUlasanSukses] = useState(false);

  const handleKonfirmasiTerima = async () => {
    if (!confirm("Apakah pakaian pesanan Anda telah tiba dalam kondisi baik dan sesuai?")) return;
    try {
      const res = await fetch(`/api/pesanan/${id}/terima`, { method: "POST" });
      const json = await res.json();
      if (json.success) {
        alert("Terima kasih! Pesanan telah selesai.");
        fetchOrder();
      }
    } catch {
      alert("Gagal mengonfirmasi pesanan");
    }
  };

  const handleKirimUlasan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingUlasan(true);
    try {
      const res = await fetch(`/api/pesanan/${id}/ulasan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, komentar: komentarUlasan }),
      });
      const json = await res.json();
      if (json.success) {
        alert("Ulasan Anda berhasil dikirim! Terima kasih atas kepercayaannya.");
        setUlasanSukses(true);
      } else {
        alert(json.error?.message || "Gagal mengirim ulasan");
      }
    } catch {
      alert("Gagal mengirim ulasan");
    } finally {
      setIsSubmittingUlasan(false);
    }
  };

  const handleBatal = async () => {
    if (!confirm("Apakah Anda yakin ingin membatalkan pesanan ini? Stok pakaian akan kembali tersedia untuk pembeli lain.")) return;

    try {
      const updated = await pesananApi.batalkan(id);
      setOrder(updated);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal membatalkan pesanan");
    }
  };

  if (isLoading) {
    return <div className="p-20 text-center text-xs text-slate-500">Memuat detail pesanan...</div>;
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <span className="text-5xl block">⚠️</span>
        <h2 className="text-xl font-bold text-slate-800">Pesanan Tidak Ditemukan</h2>
        <p className="text-xs text-slate-500">{error || "Pesanan tidak dapat diakses."}</p>
        <Link href="/pesanan" className="inline-block px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold">
          ← Kembali ke Riwayat Pesanan
        </Link>
      </div>
    );
  }

  const isAwaitingPayment = order.status === "MENUNGGU_PEMBAYARAN";
  const isAwaitingVerification = order.status === "MENUNGGU_VERIFIKASI";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <Link href="/pesanan" className="text-xs font-semibold text-teal-600 hover:text-teal-700 mb-1 inline-block">
            ← Kembali ke Riwayat Pesanan
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Pesanan #{order.nomorPesanan}
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-900 border border-teal-200">
              {order.status}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Dipesan pada {new Date(order.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>

        {isAwaitingPayment && (
          <div className="flex items-center gap-3">
            <CountdownTimer deadline={order.deadlineBayar} onExpire={fetchOrder} />
            <button
              onClick={handleBatal}
              className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
            >
              Batalkan
            </button>
          </div>
        )}
      </div>

      {/* Info Status Pengiriman if shipped */}
      {order.pengiriman?.nomorResi && (
        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🚚</span>
            <div>
              <p className="font-bold text-indigo-950">Pesanan Dalam Pengiriman ({order.pengiriman.kurir})</p>
              <p className="font-mono text-indigo-800">Nomor Resi: <strong className="font-extrabold">{order.pengiriman.nomorResi}</strong></p>
            </div>
          </div>
          {order.status === "DIKIRIM" && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleKonfirmasiTerima}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-xs cursor-pointer"
              >
                ✓ Selesai & Sesuai
              </button>
              <Link
                href={`/pesanan/${order.id}/komplain`}
                className="px-3.5 py-1.5 bg-white border border-rose-300 text-rose-600 hover:bg-rose-50 font-bold rounded-lg shadow-xs"
              >
                ⚠️ Ajukan Komplain
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Ulasan Form if SELESAI */}
      {order.status === "SELESAI" && !ulasanSukses && (
        <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-5 shadow-xs space-y-3">
          <h4 className="font-bold text-slate-900 text-sm">Beri Ulasan Kepuasan Pakaian</h4>
          <p className="text-xs text-slate-600">Bagaimana kesesuaian kondisi fisik pakaian dengan laporan QC PreCheck?</p>
          <form onSubmit={handleKirimUlasan} className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-xl cursor-pointer ${star <= rating ? "text-amber-400" : "text-slate-300"}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <textarea
              value={komentarUlasan}
              onChange={(e) => setKomentarUlasan(e.target.value)}
              placeholder="Ceritakan pengalaman Anda membeli pakaian konsinyasi di PreCheck..."
              rows={2}
              className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800 bg-white"
              required
            />
            <button
              type="submit"
              disabled={isSubmittingUlasan}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-lg shadow-xs"
            >
              {isSubmittingUlasan ? "Mengirimkan..." : "Kirim Ulasan Bintang"}
            </button>
          </form>
        </div>
      )}

      {ulasanSukses && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
          ✓ Terima kasih atas ulasan bintang Anda! Penilaian Anda sangat berarti bagi pembeli dan mitra konsinyasi.
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Items & Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
              Daftar Pakaian ({order.items.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {order.items.map((it) => (
                <div key={it.id} className="py-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.fotoUrl} alt={it.altText} className="w-12 h-12 object-cover rounded-lg border border-slate-200" />
                    <div>
                      <Link href={`/katalog/${it.slug}`} className="font-bold text-slate-900 hover:text-teal-700">
                        {it.judul}
                      </Link>
                      <p className="text-slate-400 text-[11px]">
                        {it.jenisPakaian} • Size {it.ukuran} {it.merek ? `• ${it.merek}` : ""}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900 text-sm">{formatRupiah(it.hargaSaatBeli)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs text-xs space-y-2">
            <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider border-b border-slate-100 pb-2">
              Alamat Pengiriman
            </h3>
            <p className="font-bold text-slate-800">{order.namaPenerima} ({order.teleponPenerima})</p>
            <p className="text-slate-600 leading-relaxed">{order.alamatLengkap}</p>
            <p className="text-slate-500">{order.kota}, {order.kodePos} • Ekspedisi: <strong>{order.kurir}</strong></p>
          </div>

          {/* Form Upload Bukti Bayar */}
          {isAwaitingPayment && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
                Unggah Bukti Transfer Pembayaran
              </h3>

              <form onSubmit={handleSubmitBukti} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bank Tujuan Transfer <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={bankTujuan}
                    onChange={(e) => setBankTujuan(e.target.value as any)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 bg-white"
                  >
                    <option value="BCA">BCA (8801-2345-6789)</option>
                    <option value="MANDIRI">MANDIRI (137-00-9876543-2)</option>
                    <option value="BRI">BRI (0341-01-002233-50-1)</option>
                    <option value="BNI">BNI (0987-6543-21)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Foto Bukti Transfer (Struk ATM / Screenshot M-Banking) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
                  />
                  {isUploading && (
                    <p className="text-xs text-teal-600 mt-1">Mengunggah bukti ({progress}%)...</p>
                  )}
                  {buktiUrl && (
                    <div className="mt-2 h-36 w-48 rounded-lg border border-slate-200 overflow-hidden bg-slate-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={buktiUrl} alt="Bukti Transfer" className="h-full w-full object-cover" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan Pembayaran (Opsional)
                  </label>
                  <input
                    type="text"
                    value={catatanPembeli}
                    onChange={(e) => setCatatanPembeli(e.target.value)}
                    placeholder="Contoh: Transfer via rekening BCA a.n. Budi"
                    className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingBayar || isUploading || !buktiUrl}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingBayar ? "Mengirimkan Bukti..." : "Kirim Bukti Pembayaran"}
                </button>
              </form>
            </div>
          )}

          {isAwaitingVerification && (
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 text-xs space-y-2">
              <div className="flex items-center gap-2 text-blue-900 font-bold">
                <span>⏳</span>
                <span>Bukti Pembayaran Sedang Diverifikasi</span>
              </div>
              <p className="text-blue-800 leading-relaxed">
                Bukti transfer Anda telah diterima oleh tim Keuangan PreCheck. Verifikasi manual dilakukan dalam waktu maksimal 1x24 jam kerja.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Instruction & Summary */}
        <div className="space-y-6">
          {isAwaitingPayment && (
            <PaymentInstruction totalBayar={order.totalBayar} bankTujuan={bankTujuan} />
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 text-xs">
            <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2">
              Ringkasan Biaya
            </h4>
            <div className="flex justify-between text-slate-600">
              <span>Total Pakaian:</span>
              <span>{formatRupiah(order.totalHargaBarang)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Ongkos Kirim ({order.kurir}):</span>
              <span>{formatRupiah(order.ongkosKirim)}</span>
            </div>
            <div className="pt-2 border-t border-slate-100 flex justify-between font-extrabold text-sm text-slate-900">
              <span>Total Bayar:</span>
              <span className="text-teal-900">{formatRupiah(order.totalBayar)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
