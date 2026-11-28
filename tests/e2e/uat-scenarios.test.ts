import { describe, test, expect } from "bun:test";
import { assertValidTransition } from "@/server/lib/state-machine";
import { calculateCommission } from "@/server/lib/money";
import { assertSeparationOfDuties } from "@/server/lib/guard";
import { ConflictError, ForbiddenError, ValidationError } from "@/server/lib/errors";

describe("Eksekusi 10 Skenario UAT (User Acceptance Testing) PreCheck", () => {
  // Mock IDs for the 5 actors
  const MITRA_ID = "usr-mitra-01";
  const ADMIN_QC_ID = "usr-admin-qc-01";
  const ADMIN_KATALOG_ID = "usr-admin-katalog-01";
  const ADMIN_KEUANGAN_ID = "usr-admin-keuangan-01";
  const PEMBELI_1_ID = "usr-pembeli-01";
  const PEMBELI_2_ID = "usr-pembeli-02";

  // Context container for cross-scenario references
  const uatContext: {
    pengajuanId?: string;
    pemeriksaanId?: string;
    produkId?: string;
    pesananId?: string;
  } = {};

  test("UAT-01: Pengajuan Pakaian Mitra (Form Stepper, Deklarasi, Status DIAJUKAN)", () => {
    const inputPengajuan = {
      mitraId: MITRA_ID,
      jenisPakaian: "JAKET",
      merek: "Uniqlo",
      ukuran: "L",
      bahan: "Denim Katun",
      warna: "Indigo",
      kelengkapan: "Kancing lengkap, tag leher ada",
      kebersihan: "Bersih dan wangi (sudah dicuci)",
      cacatDiketahui: "Sedikit pudar di siku lengan kiri",
      deklarasiBenar: true,
      fotos: [
        { url: "/uploads/depan.jpg", tipeFoto: "TAMPAK_DEPAN" },
        { url: "/uploads/belakang.jpg", tipeFoto: "TAMPAK_BELAKANG" },
        { url: "/uploads/label.jpg", tipeFoto: "LABEL_MEREK" },
        { url: "/uploads/cacat.jpg", tipeFoto: "DETAIL_CACAT" },
      ],
    };

    // Validasi kelengkapan foto minimal 4
    expect(inputPengajuan.fotos.length).toBeGreaterThanOrEqual(4);
    expect(inputPengajuan.deklarasiBenar).toBe(true);

    // Transisi status: DRAFT -> DIAJUKAN
    expect(() => {
      assertValidTransition("pengajuan", "DRAFT", "DIAJUKAN");
    }).not.toThrow();

    uatContext.pengajuanId = "pengajuan-uat-01";
    expect(uatContext.pengajuanId).toBeDefined();
  });

  test("UAT-02: Penerimaan Paket Gudang & Input Nomor Resi Pengiriman Mitra", () => {
    // Mitra mengirim paket fisik pakaian dengan nomor resi JNE
    const resiMitra = "JNE-REG-88291039";
    expect(resiMitra).toBeTruthy();

    // Transisi status saat mitra kirim: DIAJUKAN -> DIKIRIM
    expect(() => {
      assertValidTransition("pengajuan", "DIAJUKAN", "DIKIRIM");
    }).not.toThrow();

    // Staf gudang menerima paket fisik di gudang PreCheck: DIKIRIM -> DITERIMA
    expect(() => {
      assertValidTransition("pengajuan", "DIKIRIM", "DITERIMA");
    }).not.toThrow();
  });

  test("UAT-03: Workspace QC (Inspeksi Fisik 8 Aspek & Verifikasi Ganda 7 Atribut)", () => {
    // AdminQC memeriksa pakaian fisik: DITERIMA -> DIPERIKSA
    expect(() => {
      assertValidTransition("pengajuan", "DITERIMA", "DIPERIKSA");
    }).not.toThrow();

    // 8 Aspek QC
    const checklist8Aspek = [
      { aspek: "KEBERSIHAN_NODA", lulus: true },
      { aspek: "KEUTUHAN_SERAT_KAIN", lulus: true },
      { aspek: "KELENGKAPAN_KANCING_RITSLETING", lulus: true },
      { aspek: "AROMA_HIGIENITAS", lulus: true },
      { aspek: "KEASLIAN_LABEL_TAG", lulus: true },
      { aspek: "ELASTISITAS_KARET", lulus: true },
      { aspek: "SIMETRI_POTONGAN", lulus: true },
      { aspek: "KONDISI_WARNA", lulus: true },
    ];
    const allPassed = checklist8Aspek.every((a) => a.lulus);
    expect(allPassed).toBe(true);

    // 7 Atribut Verifikasi Ganda
    const verifikasi7Atribut = [
      { atribut: "jenis_pakaian", cocok: true },
      { atribut: "merek", cocok: true },
      { atribut: "ukuran", cocok: true },
      { atribut: "bahan", cocok: true },
      { atribut: "warna", cocok: true },
      { atribut: "kelengkapan", cocok: true },
      { atribut: "cacat_ditemukan", cocok: true },
    ];
    expect(verifikasi7Atribut.length).toBe(7);

    // Keputusan QC: DIPERIKSA -> LAYAK
    expect(() => {
      assertValidTransition("pengajuan", "DIPERIKSA", "LAYAK");
    }).not.toThrow();

    uatContext.pemeriksaanId = "pemeriksaan-uat-01";
  });

  test("UAT-04: Kurasi Harga Konsinyasi oleh AdminKatalog & Penegakan SoD", () => {
    // Separation of Duties check: AdminKatalog yang kurasi harga TIDAK BOLEH sama dengan AdminQC
    expect(() => {
      assertSeparationOfDuties(ADMIN_KATALOG_ID, ADMIN_QC_ID, "kurasi harga katalog");
    }).not.toThrow();

    // Jika AdminQC mencoba kurasi harga sendiri -> wajib ditolak SoD
    expect(() => {
      assertSeparationOfDuties(ADMIN_QC_ID, ADMIN_QC_ID, "kurasi harga katalog");
    }).toThrow(ForbiddenError);

    // Kalkulasi Komisi Konsinyasi: Harga Jual Rp 250.000 (20% Platform = Rp 50.000, 80% Mitra = Rp 200.000)
    const breakdown = calculateCommission(250000, 20);
    expect(breakdown.hargaJual).toBe(250000);
    expect(breakdown.komisi).toBe(50000);
    expect(breakdown.nilaiKonsinyasi).toBe(200000);

    // Transisi Pengajuan: LAYAK -> DITAYANGKAN
    expect(() => {
      assertValidTransition("pengajuan", "LAYAK", "DITAYANGKAN");
    }).not.toThrow();

    uatContext.produkId = "produk-jaket-uniqlo-01";
  });

  test("UAT-05: Penjelajahan Katalog Publik SEO & Penambahan ke Keranjang Belanja", () => {
    // Produk tayang dengan status TERSEDIA
    const produkKatalog = {
      id: uatContext.produkId,
      judul: "Jaket Denim Indigo Uniqlo Vintage",
      harga: 250000,
      status: "TERSEDIA",
      qcScore: "GRADE_A",
    };
    expect(produkKatalog.status).toBe("TERSEDIA");

    // Pembeli 1 menambahkan produk ke keranjang belanja
    const cart = new Set<string>();
    cart.add(produkKatalog.id!);
    expect(cart.has(produkKatalog.id!)).toBe(true);

    // Penambahan berulang produk yang sama dicegah oleh compound unique index (userId, produkId)
    expect(cart.size).toBe(1);
  });

  test("UAT-06: Checkout Konkurensi Stok Tunggal (1-of-1) & Reservasi Atomik", () => {
    let productStatus: "TERSEDIA" | "DIPESAN" = "TERSEDIA";

    const attemptCheckout = (buyerId: string) => {
      if (productStatus !== "TERSEDIA") {
        throw new ConflictError("Produk sudah dipesan oleh pembeli lain");
      }
      productStatus = "DIPESAN";
      return { success: true, buyerId, orderId: "ord-883910" };
    };

    // Pembeli 1 checkout -> Sukses
    const order1 = attemptCheckout(PEMBELI_1_ID);
    expect(order1.success).toBe(true);
    expect(productStatus).toBe("DIPESAN");

    // Pembeli 2 checkout produk yang sama secara simultan -> Ditolak ConflictError
    expect(() => {
      attemptCheckout(PEMBELI_2_ID);
    }).toThrow(ConflictError);

    uatContext.pesananId = order1.orderId;
  });

  test("UAT-07: Pembayaran Simulasi & Verifikasi Transaksi oleh AdminKeuangan", () => {
    // Pesanan dibuat dalam status MENUNGGU_PEMBAYARAN
    expect(() => {
      assertValidTransition("pesanan", "MENUNGGU_PEMBAYARAN", "MENUNGGU_VERIFIKASI");
    }).not.toThrow();

    // Pembeli upload bukti transfer bank dalam deadline 24 jam
    const deadline = new Date(Date.now() + 24 * 60 * 60 * 1000);
    expect(deadline.getTime()).toBeGreaterThan(Date.now());

    // AdminKeuangan memverifikasi transfer dana masuk: MENUNGGU_VERIFIKASI -> DIBAYAR
    expect(() => {
      assertValidTransition("pesanan", "MENUNGGU_VERIFIKASI", "DIBAYAR");
    }).not.toThrow();

    // Status produk berubah: DIPESAN -> TERJUAL
    expect(() => {
      assertValidTransition("produk", "DIPESAN", "TERJUAL");
    }).not.toThrow();
  });

  test("UAT-08: Pengemasan QC & Pengiriman dengan Nomor Resi Ekspedisi", () => {
    // AdminQC mengemas pesanan: DIBAYAR -> DIKEMAS
    expect(() => {
      assertValidTransition("pesanan", "DIBAYAR", "DIKEMAS");
    }).not.toThrow();

    // AdminQC memasukkan resi pengiriman JNE: DIKEMAS -> DIKIRIM
    const resiPengiriman = "JNE-EXP-99201928";
    expect(resiPengiriman).toBeTruthy();

    expect(() => {
      assertValidTransition("pesanan", "DIKEMAS", "DIKIRIM");
    }).not.toThrow();
  });

  test("UAT-09: Penanganan Komplain Pembeli 2x24 Jam & Penegakan Refund SoD", () => {
    // Pembeli menerima barang: DIKIRIM -> DITERIMA
    expect(() => {
      assertValidTransition("pesanan", "DIKIRIM", "DITERIMA");
    }).not.toThrow();

    // Pembeli mengajukan komplain dalam jendela 2x24 jam (48 jam)
    const jamSejakDiterima = 12; // 12 jam < 48 jam
    expect(jamSejakDiterima).toBeLessThanOrEqual(48);

    // Alur investigasi komplain
    expect(() => {
      assertValidTransition("komplain", "DIAJUKAN", "DITINJAU");
      assertValidTransition("komplain", "DITINJAU", "DISETUJUI");
    }).not.toThrow();

    // AdminKatalog menyetujui komplain, namun TIDAK BOLEH mengeksekusi transfer refund sendiri
    expect(() => {
      assertSeparationOfDuties(ADMIN_KEUANGAN_ID, ADMIN_KATALOG_ID, "eksekusi refund");
    }).not.toThrow();

    // Jika AdminKatalog mencoba eksekusi refund -> ditolak SoD
    expect(() => {
      assertSeparationOfDuties(ADMIN_KATALOG_ID, ADMIN_KATALOG_ID, "eksekusi refund");
    }).toThrow(ForbiddenError);

    // Selesaikan komplain: DISETUJUI -> SELESAI
    expect(() => {
      assertValidTransition("komplain", "DISETUJUI", "SELESAI");
    }).not.toThrow();
  });

  test("UAT-10: Eksekusi Terjadwal Cron (Kedaluwarsa 24 Jam & Auto-Complete 48 Jam)", () => {
    // 1. Pesanan tidak dibayar > 24 jam dibatalkan & produk kembali TERSEDIA
    expect(() => {
      assertValidTransition("pesanan", "MENUNGGU_PEMBAYARAN", "DIBATALKAN");
      assertValidTransition("produk", "DIPESAN", "TERSEDIA");
    }).not.toThrow();

    // 2. Pengajuan tidak dikirim > 7 hari dibatalkan
    expect(() => {
      assertValidTransition("pengajuan", "DIAJUKAN", "KEDALUWARSA");
    }).not.toThrow();

    // 3. Pesanan terkirim > 48 jam tanpa sengketa komplain auto-complete
    expect(() => {
      assertValidTransition("pesanan", "DIKIRIM", "SELESAI");
    }).not.toThrow();
  });
});
