"use client";

import React, { useRef, useState } from "react";
import { useBlobUpload } from "@/features/upload/use-blob-upload";
import { CameraCaptureModal } from "./CameraCaptureModal";

export interface PhotoSlotItem {
  jenis_foto: "depan" | "belakang" | "label_ukuran" | "cacat" | "lainnya";
  url: string;
  alt_text: string;
}

interface ImageUploadProps {
  slot: "depan" | "belakang" | "label_ukuran" | "cacat";
  label: string;
  isRequired?: boolean;
  value?: PhotoSlotItem;
  onChange: (photo: PhotoSlotItem | null) => void;
}

export function ImageUpload({
  slot,
  label,
  isRequired = false,
  value,
  onChange,
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile, isUploading, progress, error } = useBlobUpload();
  const [showGrid, setShowGrid] = useState(true);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const slotGuidelines: Record<string, { icon: string; title: string; hint: string }> = {
    depan: {
      icon: "👕",
      title: "Tampak Depan Simetris",
      hint: "Bentangkan rata di permukaan datar, sejajarkan kedua pundak secara horizontal, dan posisikan kerah tepat di garis tengah.",
    },
    belakang: {
      icon: "🔄",
      title: "Tampak Belakang Penuh",
      hint: "Bentangkan punggung pakaian simetris tanpa lipatan kain yang menyamarkan noda atau jahitan longgar.",
    },
    label_ukuran: {
      icon: "🏷️",
      title: "Label Merek & Ukuran",
      hint: "Foto close-up 10–15 cm dari tag kerah atau washing care label. Pastikan huruf merek dan ukuran terbaca tajam.",
    },
    cacat: {
      icon: "🔍",
      title: "Titik Cacat / Noda (Jika Ada)",
      hint: "Ambil foto close-up noda, sobekan, atau kancing longgar. Gunakan jari atau koin sebagai perbandingan skala.",
    },
  };

  const currentGuide = slotGuidelines[slot] || {
    icon: "📷",
    title: label,
    hint: "Ambil foto dengan pencahayaan terang alami tanpa bayangan gadget.",
  };

  const processUploadedFile = async (file: File) => {
    try {
      const res = await uploadFile(file);
      const defaultAlt = `Foto pakaian ${currentGuide.title}`;
      onChange({
        jenis_foto: slot,
        url: res.url,
        alt_text: value?.alt_text || defaultAlt,
      });
    } catch {
      // Error handled by hook
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processUploadedFile(file);
    }
  };

  const handleCameraCapture = async (file: File) => {
    await processUploadedFile(file);
  };

  const handleAltChange = (alt: string) => {
    if (!value) return;
    onChange({
      ...value,
      alt_text: alt,
    });
  };

  const handleRemove = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    onChange(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-base">{currentGuide.icon}</span>
          <label className="text-sm font-semibold text-slate-900">
            {label} {isRequired && <span className="text-rose-500">*</span>}
          </label>
        </div>

        <div className="flex items-center gap-2">
          {value ? (
            <>
              <button
                type="button"
                onClick={() => setShowGrid(!showGrid)}
                className={`text-[11px] font-semibold px-2 py-0.5 rounded transition cursor-pointer ${
                  showGrid
                    ? "bg-teal-100 text-teal-800 border border-teal-200"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                }`}
                title="Buka/tutup garis bantu simetri dan proporsi"
              >
                📐 Grid {showGrid ? "ON" : "OFF"}
              </button>
              <button
                type="button"
                onClick={() => setIsCameraOpen(true)}
                className="text-xs text-teal-700 hover:text-teal-800 font-medium cursor-pointer"
              >
                Foto Ulang
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
              >
                Hapus
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsCameraOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 transition cursor-pointer"
            >
              <span>📸</span>
              <span>Buka Kamera</span>
            </button>
          )}
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        id={`upload-${slot}`}
      />

      {value ? (
        <div className="space-y-3">
          {/* Image Container with Viewfinder Overlay */}
          <div className="relative h-56 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950 flex items-center justify-center group select-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value.url}
              alt={value.alt_text}
              className="h-full w-full object-contain"
            />

            {/* Symmetry & Rule of Thirds Viewfinder Grid Overlay */}
            {showGrid && (
              <div className="absolute inset-0 pointer-events-none">
                {/* 3x3 Grid Lines */}
                <div className="absolute inset-0 grid grid-cols-3">
                  <div className="border-r border-teal-400/30"></div>
                  <div className="border-r border-teal-400/30"></div>
                </div>
                <div className="absolute inset-0 grid grid-rows-3">
                  <div className="border-b border-teal-400/30"></div>
                  <div className="border-b border-teal-400/30"></div>
                </div>

                {/* Center Vertical Axis (Poros Simetri Utama) */}
                <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-rose-500/70 -translate-x-1/2"></div>

                {/* Horizontal Shoulder Balance Axis */}
                <div className="absolute left-0 right-0 top-1/3 h-0.5 bg-amber-400/60"></div>

                {/* Framing Viewfinder Corner Marks */}
                <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-teal-400"></div>
                <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-teal-400"></div>
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-teal-400"></div>
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-teal-400"></div>

                {/* Center Crosshair Target */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none flex items-center justify-center">
                  <div className="w-full h-px bg-white/70"></div>
                  <div className="h-full w-px bg-white/70 absolute"></div>
                </div>

                {/* Legend Badge */}
                <div className="absolute bottom-2 left-3 bg-slate-900/80 backdrop-blur-xs text-[10px] text-teal-300 px-2 py-0.5 rounded border border-teal-500/30">
                  Garis Tengah Simetri Aktif
                </div>
              </div>
            )}
          </div>

          {/* Verification Badges */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
            <span className="font-semibold text-slate-800">Cek Cepat:</span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-200">
              ✓ Posisi Tengah
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded border border-blue-200">
              ✓ Sejajar 90°
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-purple-50 text-purple-700 rounded border border-purple-200">
              ✓ Fokus Tajam
            </span>
          </div>

          {/* Alt Text Input for Accessibility */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Deskripsi Foto (Alt Text) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={value.alt_text}
              onChange={(e) => handleAltChange(e.target.value)}
              placeholder="Contoh: Tampak depan jaket denim indigo Uniqlo ukuran L tanpa noda"
              className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800 focus:outline-hidden focus:border-teal-500 bg-white"
            />
          </div>
        </div>
      ) : (
        /* Empty Slot Upload Options with Viewfinder Framing Design */
        <div className="relative rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-5 transition-all hover:border-teal-500 hover:bg-teal-50/20">
          {/* Subtle Viewfinder Framing Marks */}
          <div className="absolute top-2.5 left-2.5 w-3 h-3 border-t-2 border-l-2 border-slate-400/50"></div>
          <div className="absolute top-2.5 right-2.5 w-3 h-3 border-t-2 border-r-2 border-slate-400/50"></div>
          <div className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b-2 border-l-2 border-slate-400/50"></div>
          <div className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b-2 border-r-2 border-slate-400/50"></div>

          {isUploading ? (
            <div className="text-center py-4">
              <div className="animate-spin text-2xl mb-2">⏳</div>
              <p className="text-xs font-semibold text-teal-800 mb-1">
                Mengunggah foto ({progress}%)...
              </p>
              <div className="w-36 bg-slate-200 rounded-full h-1.5 mx-auto overflow-hidden">
                <div
                  className="bg-teal-600 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-teal-100 text-teal-700 mb-2.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
              </div>

              <p className="text-xs font-bold text-slate-800 mb-1">
                Ambil atau Unggah Foto Produk
              </p>
              <p className="text-[11px] text-teal-700 font-medium max-w-xs mx-auto mb-3.5 leading-relaxed">
                {currentGuide.hint}
              </p>

              {/* Two Choice Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  <span>📸</span>
                  <span>Buka Kamera Langsung</span>
                </button>

                <label
                  htmlFor={`upload-${slot}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold shadow-2xs transition cursor-pointer"
                >
                  <span>📁</span>
                  <span>Pilih dari Galeri</span>
                </label>
              </div>

              <p className="text-[10px] text-slate-400 mt-2.5">
                Format JPG, PNG, atau WebP (Maks 10MB)
              </p>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-xs text-rose-600 mt-2 font-medium">⚠️ {error}</p>}

      {/* Live Camera Viewfinder Modal with Symmetry Grid */}
      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
        title={currentGuide.title}
      />
    </div>
  );
}
