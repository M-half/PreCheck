"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { jenisPakaianValues } from "../schemas/pengajuan.schema";
import { JenisPakaian, PengajuanItem } from "../types";
import { pengajuanApi } from "../api/pengajuan.api";
import { PhotoGuide } from "./PhotoGuide";
import { ImageUpload, PhotoSlotItem } from "./ImageUpload";

interface FormState {
  jenis_pakaian: JenisPakaian;
  merek: string;
  ukuran: string;
  bahan: string;
  warna: string;
  kelengkapan: string;
  kebersihan: string;
  cacat_diketahui: string;
  deklarasi_benar: boolean;
  fotos: Record<string, PhotoSlotItem>;
}

interface StepperFormProps {
  initialData?: PengajuanItem;
  mode?: "create" | "edit";
}

export function PengajuanStepperForm({ initialData, mode = "create" }: StepperFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initialize initial fotos map
  const initialFotos: Record<string, PhotoSlotItem> = {};
  if (initialData?.fotos) {
    for (const f of initialData.fotos) {
      initialFotos[f.jenisFoto] = {
        jenis_foto: f.jenisFoto as PhotoSlotItem["jenis_foto"],
        url: f.url,
        alt_text: f.altText,
      };
    }
  }

  const [form, setForm] = useState<FormState>({
    jenis_pakaian: initialData?.jenisPakaian || "KAOS",
    merek: initialData?.merek || "",
    ukuran: initialData?.ukuran || "",
    bahan: initialData?.bahan || "",
    warna: initialData?.warna || "",
    kelengkapan: initialData?.kelengkapan || "",
    kebersihan: initialData?.kebersihan || "",
    cacat_diketahui: initialData?.cacatDiketahui || "",
    deklarasi_benar: initialData?.deklarasiBenar || false,
    fotos: initialFotos,
  });

  const updateField = (field: keyof FormState, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoChange = (
    slot: "depan" | "belakang" | "label_ukuran" | "cacat",
    photo: PhotoSlotItem | null
  ) => {
    setForm((prev) => {
      const nextFotos = { ...prev.fotos };
      if (photo) {
        nextFotos[slot] = photo;
      } else {
        delete nextFotos[slot];
      }
      return { ...prev, fotos: nextFotos };
    });
  };

  const validateStep = (step: number): boolean => {
    setErrorMessage(null);
    if (step === 1) {
      if (!form.ukuran.trim()) {
        setErrorMessage("Ukuran pakaian wajib diisi");
        return false;
      }
      if (!form.bahan.trim()) {
        setErrorMessage("Bahan pakaian wajib diisi (misal: Katun, Denim)");
        return false;
      }
      if (!form.warna.trim()) {
        setErrorMessage("Warna pakaian wajib diisi");
        return false;
      }
      return true;
    }

    if (step === 3) {
      if (!form.fotos.depan) {
        setErrorMessage("Foto tampak depan pakaian wajib diunggah");
        return false;
      }
      if (!form.fotos.belakang) {
        setErrorMessage("Foto tampak belakang pakaian wajib diunggah");
        return false;
      }
      if (!form.fotos.label_ukuran) {
        setErrorMessage("Foto label ukuran/merek wajib diunggah");
        return false;
      }
      return true;
    }

    if (step === 4) {
      if (!form.deklarasi_benar) {
        setErrorMessage("Anda harus menyetujui pernyataan kebenaran kondisi pakaian");
        return false;
      }
      return true;
    }

    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((s) => Math.min(s + 1, 4));
    }
  };

  const handlePrev = () => {
    setErrorMessage(null);
    setCurrentStep((s) => Math.max(s - 1, 1));
  };

  const handleSaveDraft = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payload = {
        jenis_pakaian: form.jenis_pakaian,
        merek: form.merek || undefined,
        ukuran: form.ukuran || "Standard",
        bahan: form.bahan || "Katun",
        warna: form.warna || "Hitam",
        kelengkapan: form.kelengkapan || undefined,
        kebersihan: form.kebersihan || undefined,
        cacat_diketahui: form.cacat_diketahui || undefined,
        deklarasi_benar: form.deklarasi_benar,
        fotos: Object.values(form.fotos),
      };

      if (mode === "edit" && initialData?.id) {
        await pengajuanApi.update(initialData.id, payload);
        router.push(`/dashboard/pengajuan/${initialData.id}`);
      } else {
        const created = await pengajuanApi.createDraft(payload);
        router.push(`/dashboard/pengajuan/${created.id}`);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal menyimpan draf");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitFinal = async () => {
    if (!validateStep(1) || !validateStep(3) || !validateStep(4)) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payload = {
        jenis_pakaian: form.jenis_pakaian,
        merek: form.merek || undefined,
        ukuran: form.ukuran,
        bahan: form.bahan,
        warna: form.warna,
        kelengkapan: form.kelengkapan || undefined,
        kebersihan: form.kebersihan || undefined,
        cacat_diketahui: form.cacat_diketahui || undefined,
        deklarasi_benar: true,
        fotos: Object.values(form.fotos),
      };

      let pengajuanId = initialData?.id;
      if (mode === "edit" && pengajuanId) {
        await pengajuanApi.update(pengajuanId, payload);
      } else {
        const created = await pengajuanApi.createDraft(payload);
        pengajuanId = created.id;
      }

      // Transition to DIAJUKAN
      await pengajuanApi.submit(pengajuanId);
      router.push(`/dashboard/pengajuan/${pengajuanId}?success=submitted`);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal mengajukan pakaian");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stepper Navigation */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        {[
          { num: 1, label: "Info Pakaian" },
          { num: 2, label: "Kondisi & Kelengkapan" },
          { num: 3, label: "Unggah Foto" },
          { num: 4, label: "Pernyataan & Ajukan" },
        ].map((s) => (
          <div
            key={s.num}
            className={`flex items-center gap-2 cursor-pointer ${
              currentStep === s.num
                ? "text-teal-700 font-semibold"
                : currentStep > s.num
                ? "text-slate-700 font-medium"
                : "text-slate-400"
            }`}
            onClick={() => {
              if (s.num < currentStep || validateStep(currentStep)) {
                setCurrentStep(s.num);
              }
            }}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${
                currentStep === s.num
                  ? "bg-teal-600 text-white font-bold"
                  : currentStep > s.num
                  ? "bg-teal-100 text-teal-800"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              {currentStep > s.num ? "✓" : s.num}
            </div>
            <span className="text-xs hidden sm:inline">{s.label}</span>
          </div>
        ))}
      </div>

      {errorMessage && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
          ⚠️ {errorMessage}
        </div>
      )}

      {/* Step 1: Info Pakaian */}
      {currentStep === 1 && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-semibold text-slate-900 text-base">
            Langkah 1: Informasi Dasar Pakaian
          </h3>
          <p className="text-xs text-slate-500">
            PreCheck khusus melayani pakaian preloved: kaos, kemeja, celana, jaket, hoodie.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kategori Pakaian <span className="text-rose-500">*</span>
              </label>
              <select
                value={form.jenis_pakaian}
                onChange={(e) => updateField("jenis_pakaian", e.target.value as JenisPakaian)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500 bg-white"
              >
                {jenisPakaianValues.map((jp) => (
                  <option key={jp} value={jp}>
                    {jp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Merek / Brand (Opsional)
              </label>
              <input
                type="text"
                value={form.merek}
                onChange={(e) => updateField("merek", e.target.value)}
                placeholder="Contoh: Uniqlo, Zara, H&M, No Brand"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ukuran Pakaian <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.ukuran}
                onChange={(e) => updateField("ukuran", e.target.value)}
                placeholder="Contoh: S, M, L, XL, 32"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bahan Pakaian <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.bahan}
                onChange={(e) => updateField("bahan", e.target.value)}
                placeholder="Contoh: 100% Katun Combed 24s, Denim, Fleece"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Warna Pakaian <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.warna}
                onChange={(e) => updateField("warna", e.target.value)}
                placeholder="Contoh: Hitam Pekat, Biru Navy, Putih Tulang"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Kondisi & Kelengkapan */}
      {currentStep === 2 && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-semibold text-slate-900 text-base">
            Langkah 2: Kondisi & Kelengkapan Pakaian
          </h3>
          <p className="text-xs text-slate-500">
            Informasi kejujuran kondisi membantu Admin QC mencocokkan data fisik saat pakaian tiba di gudang.
          </p>

          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kelengkapan (Kancing cadangan, belt, hoodie strap, dll)
              </label>
              <input
                type="text"
                value={form.kelengkapan}
                onChange={(e) => updateField("kelengkapan", e.target.value)}
                placeholder="Contoh: Kancing lengkap, tali hoodie original ada"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tingkat Kebersihan
              </label>
              <input
                type="text"
                value={form.kebersihan}
                onChange={(e) => updateField("kebersihan", e.target.value)}
                placeholder="Contoh: Sudah dicuci dan disetrika rapi, bebas bau apek"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cacat yang Diketahui (Noda, jahitan longgar, sobek halus, warna pudar)
              </label>
              <textarea
                value={form.cacat_diketahui}
                onChange={(e) => updateField("cacat_diketahui", e.target.value)}
                rows={3}
                placeholder="Contoh: Ada sedikit noda tinta samar di pergelangan tangan kiri (lihat foto cacat)"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:outline-hidden focus:border-teal-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Unggah Foto */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <PhotoGuide />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ImageUpload
              slot="depan"
              label="1. Tampak Depan"
              isRequired
              value={form.fotos.depan}
              onChange={(p) => handlePhotoChange("depan", p)}
            />
            <ImageUpload
              slot="belakang"
              label="2. Tampak Belakang"
              isRequired
              value={form.fotos.belakang}
              onChange={(p) => handlePhotoChange("belakang", p)}
            />
            <ImageUpload
              slot="label_ukuran"
              label="3. Label Ukuran & Brand"
              isRequired
              value={form.fotos.label_ukuran}
              onChange={(p) => handlePhotoChange("label_ukuran", p)}
            />
            <ImageUpload
              slot="cacat"
              label="4. Titik Cacat / Noda (Jika ada)"
              value={form.fotos.cacat}
              onChange={(p) => handlePhotoChange("cacat", p)}
            />
          </div>
        </div>
      )}

      {/* Step 4: Pernyataan & Ajukan */}
      {currentStep === 4 && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="font-semibold text-slate-900 text-base">
            Langkah 4: Konfirmasi & Pernyataan Kebenaran
          </h3>
          <p className="text-xs text-slate-500">
            Tinjau ringkasan data sebelum mengajukan pakaian konsinyasi ke PreCheck.
          </p>

          <div className="rounded-lg bg-slate-50 p-4 border border-slate-200 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Jenis Pakaian:</span>
              <span className="font-semibold text-slate-800">{form.jenis_pakaian}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Merek:</span>
              <span className="font-semibold text-slate-800">{form.merek || "Tanpa Merek"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Ukuran / Bahan:</span>
              <span className="font-semibold text-slate-800">{form.ukuran} / {form.bahan}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Warna:</span>
              <span className="font-semibold text-slate-800">{form.warna}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Jumlah Foto:</span>
              <span className="font-semibold text-slate-800">
                {Object.keys(form.fotos).length} foto terunggah
              </span>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-teal-50 border border-teal-200">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.deklarasi_benar}
                onChange={(e) => updateField("deklarasi_benar", e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              <span className="text-xs text-teal-950 font-medium leading-relaxed">
                Saya menyatakan bahwa seluruh data, deskripsi, dan foto pakaian yang saya cantumkan adalah benar sesuai kondisi riil pakaian. Saya bersedia pakaian ini diperiksa secara fisik oleh tim Quality Check (QC) PreCheck.
              </span>
            </label>
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
        <div>
          {currentStep > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              ← Kembali
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 cursor-pointer"
          >
            {isSubmitting ? "Menyimpan..." : "Simpan sebagai Draf"}
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2 text-xs font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 shadow-xs cursor-pointer"
            >
              Lanjut →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmitFinal}
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "Memproses..." : "Ajukan Pakaian Sekarang"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
