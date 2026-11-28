"use client";

import React, { useRef } from "react";
import { useBlobUpload } from "@/features/upload/use-blob-upload";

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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await uploadFile(file);
      const defaultAlt = `Foto pakaian tampak ${slot.replace("_", " ")}`;
      onChange({
        jenis_foto: slot,
        url: res.url,
        alt_text: value?.alt_text || defaultAlt,
      });
    } catch {
      // Error is stored in hook state
    }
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
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-semibold text-slate-800">
          {label} {isRequired && <span className="text-rose-500">*</span>}
        </label>
        {value && (
          <button
            type="button"
            onClick={handleRemove}
            className="text-xs text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
          >
            Hapus Foto
          </button>
        )}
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
          <div className="relative h-44 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value.url}
              alt={value.alt_text}
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Deskripsi Aksesibilitas (Alt Text) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={value.alt_text}
              onChange={(e) => handleAltChange(e.target.value)}
              placeholder="Contoh: Tampak depan kaos hitam ukuran L tanpa noda"
              className="w-full text-xs rounded-lg border border-slate-200 px-3 py-2 text-slate-800 focus:outline-hidden focus:border-teal-500"
            />
          </div>
        </div>
      ) : (
        <label
          htmlFor={`upload-${slot}`}
          className={`h-40 w-full flex flex-col items-center justify-center border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
            isUploading
              ? "border-teal-400 bg-teal-50/30 cursor-wait"
              : "border-slate-300 hover:border-teal-500 bg-slate-50/50 hover:bg-slate-50"
          }`}
        >
          {isUploading ? (
            <div className="text-center px-4">
              <div className="animate-spin text-2xl mb-2">⏳</div>
              <p className="text-xs font-medium text-teal-700 mb-1">
                Mengunggah foto ({progress}%)...
              </p>
              <div className="w-32 bg-slate-200 rounded-full h-1.5 mx-auto">
                <div
                  className="bg-teal-600 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="text-center px-4">
              <span className="text-2xl block mb-1">📷</span>
              <p className="text-xs font-medium text-slate-700">
                Pilih atau seret foto ke sini
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                JPG, PNG, atau WebP (Maks 5MB)
              </p>
            </div>
          )}
        </label>
      )}

      {error && <p className="text-xs text-rose-600 mt-2">{error}</p>}
    </div>
  );
}
