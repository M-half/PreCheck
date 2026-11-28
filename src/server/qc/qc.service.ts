import "server-only";
import { qcRepository } from "./qc.repository";
import { pengajuanRepository } from "@/server/pengajuan/pengajuan.repository";
import {
  TerimaPaketInput,
  VerifikasiDokumenInput,
  SimpanQcInput,
  KeputusanQcInput,
  ReturPakaianInput,
} from "@/features/qc/schemas/qc.schema";
import {
  NotFoundError,
  ConflictError,
  ValidationError,
  ForbiddenError,
} from "@/server/lib/errors";
import { assertValidTransition } from "@/server/lib/state-machine";

export const qcService = {
  async getDetailQc(pengajuanId: string) {
    const pengajuanItem = await pengajuanRepository.findById(pengajuanId);
    if (!pengajuanItem) throw new NotFoundError("Pengajuan pakaian tidak ditemukan");

    const pemeriksaanData = await qcRepository.findPemeriksaanByPengajuanId(pengajuanId);
    const returData = await qcRepository.findPengembalianByPengajuanId(pengajuanId);

    return {
      pengajuan: pengajuanItem,
      pemeriksaan: pemeriksaanData,
      pengembalian: returData,
    };
  },

  async terimaPaket(pengajuanId: string, adminQcId: string, input: TerimaPaketInput) {
    const current = await pengajuanRepository.findById(pengajuanId);
    if (!current) throw new NotFoundError("Pengajuan tidak ditemukan");

    assertValidTransition("pengajuan", current.status, "DITERIMA");

    // Upsert pemeriksaan record
    await qcRepository.upsertPemeriksaan(pengajuanId, adminQcId, {
      kondisiKemasan: input.kondisi_kemasan,
    });

    const result = await pengajuanRepository.transitionStatus(
      pengajuanId,
      "DIKIRIM",
      "DITERIMA",
      {
        kondisiKemasan: input.kondisi_kemasan,
        tanggalTerima: new Date(),
      },
      {
        actorId: adminQcId,
        actorRole: "AdminQC",
        action: "TERIMA_PAKET_GUDANG",
        reason: `Paket diterima di gudang: ${input.kondisi_kemasan}`,
      }
    );

    if (!result) throw new ConflictError("Status pengajuan telah berubah sebelum konfirmasi terima");
    return result;
  },

  async verifikasiDokumen(
    pengajuanId: string,
    adminQcId: string,
    input: VerifikasiDokumenInput
  ) {
    const current = await pengajuanRepository.findById(pengajuanId);
    if (!current) throw new NotFoundError("Pengajuan tidak ditemukan");

    const targetStatus = input.status === "PERLU_DILENGKAPI" ? "PERLU_DILENGKAPI" : "DIPERIKSA";
    assertValidTransition("pengajuan", current.status, targetStatus);

    await qcRepository.upsertPemeriksaan(pengajuanId, adminQcId, {
      statusVerifikasiDokumen: input.status,
      catatanDokumen: input.catatan || undefined,
    });

    const result = await pengajuanRepository.transitionStatus(
      pengajuanId,
      current.status,
      targetStatus,
      {
        catatanAdmin: input.catatan || null,
      },
      {
        actorId: adminQcId,
        actorRole: "AdminQC",
        action: "VERIFIKASI_DOKUMEN",
        reason: `Hasil verifikasi data & dokumen: ${input.status}. Catatan: ${input.catatan || "-"}`,
      }
    );

    if (!result) throw new ConflictError("Status pengajuan telah berubah");
    return result;
  },

  async simpanInspeksi(pengajuanId: string, adminQcId: string, input: SimpanQcInput) {
    const current = await pengajuanRepository.findById(pengajuanId);
    if (!current) throw new NotFoundError("Pengajuan tidak ditemukan");

    if (current.status !== "DIPERIKSA") {
      throw new ConflictError(
        `Inspeksi fisik hanya dapat dilakukan saat status 'DIPERIKSA' (status saat ini: ${current.status})`
      );
    }

    const p = await qcRepository.upsertPemeriksaan(pengajuanId, adminQcId, {});

    await qcRepository.replaceChecklist(p.id, input.checklist);
    await qcRepository.replaceVerifikasiGanda(
      p.id,
      input.verifikasi_ganda.map((vg) => ({
        atribut: vg.atribut,
        klaimMitra: vg.klaim_mitra,
        temuanQc: vg.temuan_qc,
        kesesuaian: vg.kesesuaian,
        catatan: vg.catatan,
      }))
    );

    return await qcRepository.findPemeriksaanByPengajuanId(pengajuanId);
  },

  async putuskanQc(pengajuanId: string, adminQcId: string, input: KeputusanQcInput) {
    const current = await pengajuanRepository.findById(pengajuanId);
    if (!current) throw new NotFoundError("Pengajuan tidak ditemukan");

    assertValidTransition("pengajuan", current.status, input.keputusan);

    const existingPemeriksaan = await qcRepository.findPemeriksaanByPengajuanId(pengajuanId);
    if (!existingPemeriksaan) {
      throw new ValidationError("Data pemeriksaan belum diinisialisasi");
    }

    if (!existingPemeriksaan.checklist || existingPemeriksaan.checklist.length < 8) {
      throw new ValidationError("Seluruh 8 kriteria checklist fisik wajib diisi sebelum mengambil keputusan");
    }

    if (!existingPemeriksaan.verifikasiGanda || existingPemeriksaan.verifikasiGanda.length < 7) {
      throw new ValidationError("Seluruh 7 atribut matriks verifikasi ganda wajib diisi");
    }

    await qcRepository.upsertPemeriksaan(pengajuanId, adminQcId, {
      keputusan: input.keputusan,
      alasanKeputusan: input.alasan,
    });

    const result = await pengajuanRepository.transitionStatus(
      pengajuanId,
      "DIPERIKSA",
      input.keputusan,
      {
        catatanAdmin: input.alasan,
      },
      {
        actorId: adminQcId,
        actorRole: "AdminQC",
        action: `KEPUTUSAN_QC_${input.keputusan}`,
        reason: input.alasan,
      }
    );

    if (!result) throw new ConflictError("Gagal menyimpan keputusan QC");
    return result;
  },

  async returPakaian(pengajuanId: string, adminQcId: string, input: ReturPakaianInput) {
    const current = await pengajuanRepository.findById(pengajuanId);
    if (!current) throw new NotFoundError("Pengajuan tidak ditemukan");

    assertValidTransition("pengajuan", current.status, "DIKEMBALIKAN");

    const retur = await qcRepository.createPengembalian({
      pengajuanId,
      adminQcId,
      kurir: input.kurir,
      nomorResiRetur: input.nomor_resi_retur,
      alasan: input.alasan,
      status: "DIKIRIM",
    });

    const result = await pengajuanRepository.transitionStatus(
      pengajuanId,
      "DITOLAK",
      "DIKEMBALIKAN",
      {
        catatanAdmin: `Retur dikirim via ${input.kurir} (${input.nomor_resi_retur})`,
      },
      {
        actorId: adminQcId,
        actorRole: "AdminQC",
        action: "RETUR_PAKAIAN_KE_MITRA",
        reason: input.alasan,
      }
    );

    return { pengajuan: result, pengembalian: retur };
  },
};
