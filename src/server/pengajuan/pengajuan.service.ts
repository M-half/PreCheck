import "server-only";
import { pengajuanRepository } from "./pengajuan.repository";
import {
  CreatePengajuanInput,
  UpdatePengajuanInput,
  KirimResiInput,
} from "@/features/pengajuan/schemas/pengajuan.schema";
import {
  NotFoundError,
  ForbiddenError,
  ConflictError,
  ValidationError,
} from "@/server/lib/errors";
import { assertValidTransition } from "@/server/lib/state-machine";
import { PengajuanFilter } from "./pengajuan.types";

export const pengajuanService = {
  async getPengajuanById(id: string, user: { id: string; role: string }) {
    const item = await pengajuanRepository.findById(id);
    if (!item) {
      throw new NotFoundError("Pengajuan pakaian tidak ditemukan");
    }

    // Role-based access: Mitra can only view their own
    if (user.role === "Mitra" && item.mitraId !== user.id) {
      throw new ForbiddenError("Anda tidak memiliki akses ke pengajuan ini");
    }

    return item;
  },

  async listPengajuan(user: { id: string; role: string }, query: { status?: string; page?: number; limit?: number }) {
    const filter: PengajuanFilter = {
      status: query.status,
      page: query.page,
      limit: query.limit,
    };

    // If Mitra, scope to own items
    if (user.role === "Mitra") {
      filter.mitraId = user.id;
    }

    return await pengajuanRepository.list(filter);
  },

  async createDraft(mitraId: string, input: CreatePengajuanInput) {
    const nomorPengajuan = `PRE-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const fotos = (input.fotos || []).map((f) => ({
      jenisFoto: f.jenis_foto,
      url: f.url,
      altText: f.alt_text,
    }));

    return await pengajuanRepository.create(
      {
        mitraId,
        nomorPengajuan,
        jenisPakaian: input.jenis_pakaian,
        merek: input.merek || null,
        ukuran: input.ukuran,
        bahan: input.bahan,
        warna: input.warna,
        kelengkapan: input.kelengkapan || null,
        kebersihan: input.kebersihan || null,
        cacatDiketahui: input.cacat_diketahui || null,
        deklarasiBenar: input.deklarasi_benar || false,
        deklarasiAt: input.deklarasi_benar ? new Date() : null,
        status: "DRAFT",
      },
      fotos
    );
  },

  async updatePengajuan(id: string, mitraId: string, input: UpdatePengajuanInput) {
    const current = await pengajuanRepository.findById(id);
    if (!current) throw new NotFoundError("Pengajuan tidak ditemukan");

    if (current.mitraId !== mitraId) {
      throw new ForbiddenError("Anda tidak dapat mengubah pengajuan ini");
    }

    if (current.status !== "DRAFT" && current.status !== "PERLU_DILENGKAPI") {
      throw new ConflictError(
        `Pengajuan dalam status '${current.status}' tidak dapat diubah lagi`
      );
    }

    const updateData: Record<string, unknown> = {};
    if (input.jenis_pakaian) updateData.jenisPakaian = input.jenis_pakaian;
    if (input.merek !== undefined) updateData.merek = input.merek;
    if (input.ukuran) updateData.ukuran = input.ukuran;
    if (input.bahan) updateData.bahan = input.bahan;
    if (input.warna) updateData.warna = input.warna;
    if (input.kelengkapan !== undefined) updateData.kelengkapan = input.kelengkapan;
    if (input.kebersihan !== undefined) updateData.kebersihan = input.kebersihan;
    if (input.cacat_diketahui !== undefined) updateData.cacatDiketahui = input.cacat_diketahui;
    if (input.deklarasi_benar !== undefined) {
      updateData.deklarasiBenar = input.deklarasi_benar;
      if (input.deklarasi_benar) updateData.deklarasiAt = new Date();
    }

    const updated = await pengajuanRepository.update(id, updateData, mitraId);

    // If new photos provided
    if (input.fotos && input.fotos.length > 0) {
      await pengajuanRepository.addFotos(
        id,
        input.fotos.map((f) => ({
          jenisFoto: f.jenis_foto,
          url: f.url,
          altText: f.alt_text,
        }))
      );
    }

    return updated;
  },

  async submitPengajuan(id: string, mitraId: string) {
    const current = await pengajuanRepository.findById(id);
    if (!current) throw new NotFoundError("Pengajuan tidak ditemukan");

    if (current.mitraId !== mitraId) {
      throw new ForbiddenError("Akses ditolak");
    }

    assertValidTransition("pengajuan", current.status, "DIAJUKAN");

    // Check minimum required photos
    const photoTypes = new Set(current.fotos.map((f) => f.jenisFoto));
    if (!photoTypes.has("depan") || !photoTypes.has("belakang") || !photoTypes.has("label_ukuran")) {
      throw new ValidationError(
        "Foto wajib belum lengkap: diperlukan foto tampak depan, tampak belakang, dan label ukuran"
      );
    }

    if (!current.deklarasiBenar) {
      throw new ValidationError("Pernyataan kebenaran kondisi pakaian wajib disetujui");
    }

    const result = await pengajuanRepository.transitionStatus(
      id,
      "DRAFT",
      "DIAJUKAN",
      {
        deklarasiBenar: true,
        deklarasiAt: new Date(),
      },
      {
        actorId: mitraId,
        actorRole: "Mitra",
        action: "SUBMIT_PENGAJUAN",
        reason: "Mitra mengajukan pakaian untuk konsinyasi",
      }
    );

    if (!result) {
      throw new ConflictError("Status pengajuan telah berubah sebelum submit dieksekusi");
    }

    return result;
  },

  async kirimPakaian(id: string, mitraId: string, input: KirimResiInput) {
    const current = await pengajuanRepository.findById(id);
    if (!current) throw new NotFoundError("Pengajuan tidak ditemukan");

    if (current.mitraId !== mitraId) {
      throw new ForbiddenError("Akses ditolak");
    }

    assertValidTransition("pengajuan", current.status, "DIKIRIM");

    const result = await pengajuanRepository.transitionStatus(
      id,
      "DIAJUKAN",
      "DIKIRIM",
      {
        nomorResi: input.nomor_resi.trim(),
        kurirPengirim: input.kurir_pengirim.trim(),
        tanggalKirim: new Date(),
      },
      {
        actorId: mitraId,
        actorRole: "Mitra",
        action: "INPUT_RESI_PENGIRIMAN",
        reason: `Pakaian dikirim via ${input.kurir_pengirim} (Resi: ${input.nomor_resi})`,
      }
    );

    if (!result) {
      throw new ConflictError("Status pengajuan telah berubah sebelum pengiriman dicatat");
    }

    return result;
  },

  async batalkanPengajuan(id: string, mitraId: string) {
    const current = await pengajuanRepository.findById(id);
    if (!current) throw new NotFoundError("Pengajuan tidak ditemukan");

    if (current.mitraId !== mitraId) {
      throw new ForbiddenError("Akses ditolak");
    }

    assertValidTransition("pengajuan", current.status, "DIBATALKAN");

    const result = await pengajuanRepository.transitionStatus(
      id,
      current.status,
      "DIBATALKAN",
      {},
      {
        actorId: mitraId,
        actorRole: "Mitra",
        action: "BATALKAN_PENGAJUAN",
        reason: "Mitra membatalkan pengajuan sebelum dikirim",
      }
    );

    if (!result) {
      throw new ConflictError("Gagal membatalkan pengajuan; status sudah berubah");
    }

    return result;
  },
};
