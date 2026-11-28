"use client";

import React, { useEffect, useState } from "react";
import { komplainApi } from "@/features/komplain/api/komplain.api";
import { formatRupiah } from "@/lib/formatters";
import { useBlobUpload } from "@/features/upload/use-blob-upload";

export default function EksekusiRefundPage() {
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dialog State
  const [activeRefund, setActiveRefund] = useState<any | null>(null);
  const [buktiRefundUrl, setBuktiRefundUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { uploadFile, isUploading, progress } = useBlobUpload();

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const data = await komplainApi.listAll();
      setItems((data || []).filter((k: any) => k.status === "DISETUJUI"));
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file);
      setBuktiRefundUrl(res.url);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal mengunggah bukti transfer");
    }
  };

  const handleEksekusi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRefund || !buktiRefundUrl) {
      alert("Bukti transfer refund wajib diunggah!");
      return;
    }

    setIsSubmitting(true);
    try {
      await komplainApi.eksekusiRefund(activeRefund.id, {
        bukti_refund_url: buktiRefundUrl,
      });

      alert("Refund dana berhasil dieksekusi dan dicatat!");
      setActiveRefund(null);
      setBuktiRefundUrl("");
      fetchItems();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gagal mengeksekusi refund");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Eksekusi Pengembalian Dana (Refund) Pembeli
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Antrean komplain yang telah <strong>DISETUJUI</strong> oleh Admin Katalog. Eksekusi transfer refund wajib dilakukan oleh Admin Keuangan dengan penegakan <strong>Separation of Duties</strong>.
          </p>
        </div>
        <button
          onClick={fetchItems}
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer self-start"
        >
          🔄 Refresh
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat antrean refund...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <span className="text-4xl block mb-2">💸</span>
            <h3 className="font-semibold text-slate-800 text-sm">Tidak Ada Refund Menunggu Eksekusi</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Semua komplain yang disetujui telah dieksekusi refund atau belum ada komplain baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Pesanan</th>
                  <th className="py-3 px-4">Pembeli</th>
                  <th className="py-3 px-4">Nominal Refund</th>
                  <th className="py-3 px-4">Rekening Tujuan</th>
                  <th className="py-3 px-4 text-right">Aksi Eksekusi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {items.map((k) => (
                  <tr key={k.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {k.nomorPesanan}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {k.pembeliNama}
                    </td>
                    <td className="py-3 px-4 font-extrabold text-rose-600">
                      {formatRupiah(k.nominalRefund || k.totalBayar)}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-700">
                      {k.rekeningPengembalian}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setActiveRefund(k);
                          setBuktiRefundUrl("");
                        }}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg shadow-xs cursor-pointer"
                      >
                        💸 Transfer Refund
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Eksekusi Refund */}
      {activeRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Eksekusi Transfer Refund</h3>
              <button onClick={() => setActiveRefund(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1">
              <p><span className="text-slate-500">Nomor Pesanan:</span> <strong>{activeRefund.nomorPesanan}</strong></p>
              <p><span className="text-slate-500">Penerima Refund:</span> {activeRefund.pembeliNama}</p>
              <p><span className="text-slate-500">Rekening Tujuan:</span> <strong className="font-mono text-teal-800 text-sm">{activeRefund.rekeningPengembalian}</strong></p>
              <p><span className="text-slate-500">Nominal yang Harus Ditransfer:</span> <strong className="text-rose-600 text-sm font-extrabold">{formatRupiah(activeRefund.nominalRefund || activeRefund.totalBayar)}</strong></p>
            </div>

            <form onSubmit={handleEksekusi} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unggah Bukti Transfer Refund <span className="text-rose-500">*</span>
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
                {buktiRefundUrl && (
                  <div className="mt-2 h-36 w-full rounded-lg border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={buktiRefundUrl} alt="Bukti Transfer Refund" className="h-full w-full object-contain" />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveRefund(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploading || !buktiRefundUrl}
                  className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? "Memproses..." : "Konfirmasi Selesai Refund"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
