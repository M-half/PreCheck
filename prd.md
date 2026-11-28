# Product Requirements Document (PRD) — PreCheck

> Platform E-Business Pakaian Preloved Berbasis Konsinyasi dengan Sistem Double Verification

| Atribut | Isi |
|---|---|
| Versi | 0.2 (DRAFT) — menggantikan v0.1 |
| Tanggal | 28 November 2026 |
| Sumber | `Draft_Project.md` (Bab I–III), gambar Proses Bisnis Usulan dan Use Case Diagram, keputusan Putaran 1 (29 Oktober 2026) |
| Dokumen terkait | `docs/business-process.md` v0.2 dan `docs/brd.md` v0.1 (**belum disinkronkan**, lihat bagian 7), `PROMPT_BACKEND.md`, `PROMPT_FRONTEND.md`, `PUBLIC_PROMPT_FRONTEND.md` |
| Cakupan | Apa yang dibangun dan untuk siapa. Spesifikasi detail (FR-<AKTOR>-NNN, tabel transisi, kolom basis data) ada di SRS (Fase 1, setelah "APPROVED") |

Konvensi: `PF-nnn` = fitur produk, `KF-nn` / `KNF-nn` = kebutuhan fungsional / nonfungsional pada draft, `[ASUMSI]` = belum disetujui.

---

## 0. Perubahan dari v0.1

| # | Perubahan | Sumber |
|---|---|---|
| 1 | Fokus **pakaian preloved** (kaos, kemeja, celana, jaket, hoodie, lainnya). Kategori tas, sepatu, dan elektronik dihapus | Draft 1.4 butir 1 |
| 2 | Tidak ada pre-screening sebelum mitra mengirim. Urutan: ajukan → kirim → **diterima** → **verifikasi data dan dokumen** (jika tidak lengkap, mitra diminta melengkapi) → QC | Gambar proses bisnis; Draft 3.5 KF-05 |
| 3 | Status kelayakan: **layak / perlu ditinjau kembali / ditolak**. Grade A/B/C dihapus | Draft 1.4 butir 4, 3.6.1 |
| 4 | **Keranjang** masuk R1; satu pesanan dapat berisi beberapa pakaian | KF-14, gambar proses bisnis |
| 5 | Pembayaran **simulasi internal yang diverifikasi Admin**; Midtrans sandbox tidak dipakai | Gambar proses bisnis, Draft 2.5 |
| 6 | **Komplain/pengembalian** ditangani Admin | Use case, KF Pembeli |
| 7 | Verifikasi identitas (KTP/selfie) mitra **tidak** masuk R1 `[ASUMSI]`; "dokumen pendukung" diartikan foto kondisi dari mitra + bukti pembelian opsional | Draft tidak menyebut KTP |
| 8 | Metrik keberhasilan mengikuti rancangan evaluasi draft: Black-Box, SUS, kuesioner kepercayaan | Draft 3.7 |
| 9 | Peran Admin tetap dipisah tiga (keputusan Putaran 1) walau diagram menggambarkan satu aktor Admin/Platform | Putaran 1 |
| 10 | Stack: Next.js full-stack dengan Route Handlers + Drizzle + Auth.js (bukan backend terpisah) `[ASUMSI]` | Draft 2.5 |

---

## 1. Visi, Masalah, Tujuan

**Visi.** Pembeli pakaian preloved dapat membeli dengan yakin karena kondisi pakaian sudah diperiksa, difoto dengan standar yang sama, dan dicocokkan dengan deklarasi pemiliknya.

**Masalah** (Draft 1.2): (1) belum ada prosedur pemeriksaan terstruktur dan pencocokan deklarasi mitra dengan hasil pemeriksaan fisik; (2) dokumentasi kondisi fisik (noda, perubahan warna, jahitan lepas, robekan, kerusakan komponen, ukuran) terbatas; (3) proses konsinyasi belum terintegrasi dalam satu platform.

| ID | Tujuan produk | Rumusan masalah | Diukur dengan |
|---|---|---|---|
| G1 | Setiap pakaian yang tayang memiliki laporan QC lengkap dan mudah dibaca | RM-2 | Indikator 1–4 kuesioner kepercayaan; kelengkapan foto |
| G2 | Deklarasi mitra dan temuan platform selalu dibandingkan dan tercatat | RM-1 | Data double verification; indikator 5 |
| G3 | Mitra dapat menitip tanpa mengurus pemasaran dan tahu status pakaiannya | RM-3 | SUS peran Mitra; kelengkapan alur |
| G4 | Tidak pernah ada dua pesanan untuk satu pakaian | RM-3 | Uji konkurensi: 0 kejadian |
| G5 | Pembeli yang menerima pakaian tidak sesuai informasi memperoleh penyelesaian yang jelas | RM-2 | Alur komplain lulus Black-Box |

**Bukan tujuan (R1):** keaslian merek, pembayaran dan pengiriman sungguhan, tawar-menawar, wishlist, aplikasi native, WhatsApp, verifikasi KTP mitra.

---

## 2. Pengguna dan Peran

Persona berikut adalah **hipotesis** dan perlu divalidasi lewat riset pengguna (wawancara dan uji kegunaan) sebelum desain final.

| Peran (kode) | Aktor di diagram | Tujuan | Kekhawatiran (hipotesis) |
|---|---|---|---|
| `Mitra` | Mitra/Penjual | Pakaian terjual tanpa repot | Mengapa ditolak? Berapa yang saya terima? |
| `Pembeli` | Pembeli | Pakaian sesuai ekspektasi | Apakah foto dan deskripsi jujur? Bagaimana bila tidak sesuai? |
| Tamu | Pembeli (belum login) | Menjelajah dan menilai kepercayaan | Apakah platform ini dapat dipercaya? |
| `AdminQC` | Admin/Platform | Memeriksa pakaian konsisten dan cepat | Checklist rumit, foto sulit diatur |
| `AdminKatalog` | Admin/Platform | Harga wajar, katalog rapi, komplain adil | Antrean menumpuk |
| `AdminKeuangan` | Admin/Platform | Pembayaran dan refund akurat | Salah verifikasi |

Aktor non-manusia: Sistem otomatis (cron), kurir (simulasi).

---

## 3. Alur Produk (Proses Bisnis Usulan)

```mermaid
flowchart TD
  subgraph M["Mitra"]
    M1["Registrasi atau login"]
    M2["Ajukan pakaian: isi kondisi, deklarasi, unggah dokumen pendukung"]
    M3["Kirim pakaian ke PreCheck, input resi"]
    M4["Lengkapi data atau dokumen"]
    M5["Terima notifikasi penolakan atau peninjauan"]
    M6["Terima pengembalian pakaian"]
  end
  subgraph A["Admin: QC, Katalog, Keuangan"]
    A1["Terima pakaian dan catat penerimaan"]
    A2{"Verifikasi data dan dokumen: lengkap?"}
    A3["Quality check dan dokumentasi foto"]
    A4["Double verification: deklarasi vs temuan"]
    A5{"Keputusan kelayakan"}
    A6["Catat alasan dan bukti, kirim notifikasi"]
    A7["Tetapkan nilai konsinyasi dan harga jual"]
    A8["Tayangkan di katalog"]
    A9{"Verifikasi pembayaran simulasi"}
    A10["Siapkan dan kirim pesanan simulasi"]
    A11["Tangani komplain atau pengembalian"]
    A12["Perbarui status transaksi"]
  end
  subgraph B["Pembeli"]
    B1["Lihat katalog dan detail produk beserta hasil QC"]
    B2["Tambah ke keranjang dan checkout"]
    B3["Bayar simulasi"]
    B4["Terima pakaian"]
    B5{"Sesuai?"}
    B6["Beri ulasan dan rating"]
    B7["Ajukan komplain atau pengembalian"]
  end

  M1 --> M2 --> M3 --> A1 --> A2
  A2 -->|"tidak lengkap"| M4 --> A2
  A2 -->|"lengkap"| A3 --> A4 --> A5
  A5 -->|"perlu ditinjau kembali"| A3
  A5 -->|"ditolak"| A6 --> M5 --> M6
  A5 -->|"layak"| A7 --> A8 --> B1 --> B2 --> B3 --> A9
  A9 -->|"terverifikasi"| A10 --> B4 --> B5
  A9 -->|"ditolak"| B3
  B5 -->|"ya"| B6 --> A12
  B5 -->|"tidak"| B7 --> A11 --> A12
```

Catatan pada diagram:
- Pada gambar proses bisnis, panah "Melengkapi Data/Dokumen" kembali ke "Mengirim Barang ke PreCheck". Saya tafsirkan sebagai mitra melengkapi **data/dokumen digital** tanpa mengirim ulang pakaian `[ASUMSI]`.
- Gambar proses bisnis hanya menggambar keputusan layak/tidak layak dan tidak menampilkan double verification sebagai langkah terpisah. PRD mengikuti **teks draft** (tiga status dan double verification eksplisit).

### 3.1 Status pengajuan

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> DIAJUKAN: mitra mengajukan
    DRAFT --> DIBATALKAN: mitra membatalkan
    DIAJUKAN --> DIBATALKAN: mitra membatalkan
    DIAJUKAN --> DIKIRIM: mitra input resi
    DIAJUKAN --> KEDALUWARSA: tidak dikirim 7 hari
    DIKIRIM --> DITERIMA: admin QC mencatat penerimaan
    DITERIMA --> PERLU_DILENGKAPI: data atau dokumen tidak lengkap
    PERLU_DILENGKAPI --> DITERIMA: mitra melengkapi
    DITERIMA --> DIPERIKSA: data lengkap, QC dimulai
    DIPERIKSA --> LAYAK: keputusan
    DIPERIKSA --> PERLU_DITINJAU: keputusan
    DIPERIKSA --> DITOLAK: keputusan
    PERLU_DITINJAU --> DIPERIKSA: pemeriksaan lanjutan
    PERLU_DITINJAU --> LAYAK: keputusan akhir
    PERLU_DITINJAU --> DITOLAK: keputusan akhir
    DITOLAK --> DIKEMBALIKAN: pakaian dikirim balik
    LAYAK --> DITAYANGKAN: harga ditetapkan, produk dibuat
    DITAYANGKAN --> [*]
    DIKEMBALIKAN --> [*]
    DIBATALKAN --> [*]
    KEDALUWARSA --> [*]
```

Status produk dan pesanan, beserta aktor dan guard tiap transisi, didefinisikan di `PROMPT_BACKEND.md` dan akan menjadi tabel transisi di SRS.

---

## 4. Fitur dan Prioritas

MoSCoW. Kolom KF memetakan ke kebutuhan fungsional Draft Tabel 3.2.

### 4.1 Akun

| ID | Fitur | Prioritas | Peran | KF |
|---|---|---|---|---|
| PF-001 | Registrasi, login, logout (Auth.js), hak akses per peran | Must | Semua | KF-01, KNF-01 |

### 4.2 Mitra

| ID | Fitur | Prioritas | KF |
|---|---|---|---|
| PF-002 | **Pengajuan konsinyasi:** formulir pakaian (jenis, merek bila diketahui, ukuran, bahan, warna, kelengkapan, kebersihan, cacat), deklarasi kebenaran, foto dan dokumen pendukung, simpan draft | Must | KF-02, KF-03 |
| PF-003 | Pengiriman ke PreCheck: instruksi, input resi, kedaluwarsa 7 hari | Must | KF-02 |
| PF-004 | Pemantauan status pengajuan, hasil pemeriksaan, perkembangan penjualan; notifikasi (perlu dilengkapi, perlu ditinjau, penolakan); melengkapi data/dokumen | Must | KF-04 |

### 4.3 Admin QC

| ID | Fitur | Prioritas | KF |
|---|---|---|---|
| PF-005 | Penerimaan pakaian (catat tanggal dan kondisi kemasan) dan **verifikasi data/dokumen** dengan jalur "minta dilengkapi" | Must | KF-05 |
| PF-006 | **QC workspace:** checklist kriteria pakaian, foto terstruktur (depan, belakang, label ukuran, bagian cacat), catatan kondisi | Must | KF-06, KF-08 |
| PF-007 | **Double verification:** matriks deklarasi mitra vs temuan per atribut | Must | KF-07 |
| PF-008 | Keputusan kelayakan (layak / perlu ditinjau kembali / ditolak) dengan alasan dan bukti; notifikasi ke mitra | Must | KF-09, KF-10 |
| PF-009 | Pemeriksaan lanjutan untuk status "perlu ditinjau kembali" | Must | KF-09 |
| PF-010 | Pengembalian pakaian ke mitra (ditolak atau ditarik): resi retur dan pelacakan | Must | Use case |

### 4.4 Harga dan katalog

| ID | Fitur | Prioritas | Peran | KF |
|---|---|---|---|---|
| PF-011 | Penetapan **nilai konsinyasi** dan **harga jual** dengan kalkulator komisi; riwayat revisi | Must | AdminKatalog | KF-11 |
| PF-012 | Pengelolaan katalog admin: tayang, turunkan, status ketersediaan | Must | AdminKatalog | KF-12 |
| PF-013 | Katalog publik (cari, filter jenis, ukuran, harga) dan detail produk dengan galeri foto, deskripsi kondisi, kekurangan, ringkasan hasil QC | Must | Tamu, Pembeli | KF-13 |

### 4.5 Transaksi

| ID | Fitur | Prioritas | Peran | KF |
|---|---|---|---|---|
| PF-014 | **Keranjang** dan checkout (reservasi pakaian 24 jam) | Must | Pembeli | KF-14 |
| PF-015 | Pembayaran **simulasi** dan verifikasi pembayaran oleh admin | Must | Pembeli, AdminKeuangan | KF-14, KF-15 |
| PF-016 | Pesanan: persiapan dan pengiriman (simulasi), perbarui status transaksi, konfirmasi terima | Must | AdminQC, Pembeli | KF-15 |
| PF-017 | **Komplain/pengembalian:** pengajuan dengan bukti, keputusan admin berdasarkan hasil QC, refund | Must | Pembeli, AdminKatalog, AdminKeuangan | Use case |
| PF-018 | Ulasan dan rating setelah transaksi selesai | Must | Pembeli | KF-16 |

### 4.6 Platform

| ID | Fitur | Prioritas |
|---|---|---|
| PF-019 | Job terjadwal: kedaluwarsa pengiriman (7 hari), kedaluwarsa reservasi (24 jam), selesai otomatis (2x24 jam) | Must |
| PF-020 | RBAC lima peran, pemisahan tugas, audit log tindakan admin | Must |
| PF-021 | Halaman kebijakan: cara kerja, **cakupan QC dan disclaimer**, retur dan komplain, privasi, syarat dan ketentuan | Must |
| PF-022 | Notifikasi dalam aplikasi | Should |
| PF-023 | Dashboard ringkasan per peran (antrean dan SLA) | Should |
| PF-024 | Ledger, komisi per kategori, payout mitra (simulasi) | Should (R2) |
| PF-025 | Moderasi ulasan | Could |
| PF-026 | Verifikasi identitas mitra (KTP/selfie) | Could (pending PQ-D5) |
| PF-027 | Notifikasi email | Could |
| PF-028 | Wishlist, tawar-menawar | Won't R1–R2 |

Catatan: ledger, komisi, dan payout **tidak muncul** pada gambar proses bisnis maupun use case. Fitur ini dipertahankan karena keputusan model komisi (PQ-001) tetapi diturunkan ke Should.

---

## 5. Kriteria QC Pakaian

| Aspek | Yang diperiksa | Bukti |
|---|---|---|
| Bahan | Kondisi bahan, kualitas yang terlihat | Foto + catatan |
| Noda | Ada/tidak, lokasi, ukuran | Close-up per noda |
| Perubahan warna | Pudar, luntur, kuning | Foto |
| Jahitan | Lepas, longgar, rusak | Close-up |
| Robekan | Ada/tidak, lokasi | Close-up |
| Ukuran | Kesesuaian dengan label dan deklarasi | Foto label ukuran + catatan |
| Kebersihan terlihat | Kotor, bau (dicatat bila teramati) | Catatan |
| Kelengkapan | Kancing, ritsleting, aksesori | Foto + catatan |

**Foto wajib:** depan, belakang, label ukuran, dan setiap bagian bercacat.

**Disclaimer wajib** pada setiap tampilan hasil QC: pemeriksaan hanya mencakup kondisi fisik yang dapat diamati dan bukan jaminan pakaian bebas mikroorganisme atau penyakit kulit (Draft 1.4 butir 3 dan 4).

**Aturan keputusan:**
- `LAYAK`: checklist lengkap, foto wajib ada, tidak ada ketidaksesuaian material.
- `PERLU_DITINJAU`: ada ketidaksesuaian atau kondisi yang butuh pemeriksaan lanjutan; alasan dan bukti wajib.
- `DITOLAK`: tidak memenuhi kriteria penerimaan; alasan dan bukti wajib, mitra diberi tahu, pakaian dikembalikan.
- Batas "material" ditetapkan lewat pedoman internal QC yang perlu disusun tim sebelum Sprint QC.

---

## 6. Matriks Akses Ringkas

✓ = dapat melakukan, ◐ = hanya data milik sendiri, — = tidak.

| Kemampuan | Tamu | Pembeli | Mitra | AdminQC | AdminKatalog | AdminKeuangan |
|---|---|---|---|---|---|---|
| Lihat katalog dan hasil QC | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Keranjang, checkout, bayar simulasi, ulasan, komplain | — | ◐ | — | — | — | — |
| Ajukan pakaian, kirim, lengkapi data | — | — | ◐ | — | — | — |
| Penerimaan, verifikasi data, QC, double verification, keputusan | — | — | — | ✓ | — | — |
| Pengembalian fisik dan pengemasan pesanan | — | — | — | ✓ | — | — |
| Tetapkan harga, tayang/turunkan, putuskan komplain | — | — | — | — | ✓ | — |
| Verifikasi pembayaran, refund, komisi, payout | — | — | — | — | — | ✓ |
| Lihat audit log | — | — | — | — | ✓ | ✓ |

Pemisahan tugas: pemutus QC tidak boleh menetapkan harga pakaian yang sama; pemutus komplain tidak boleh mengeksekusi refund-nya. Satu pengguna memiliki tepat satu peran; untuk demo dibuat akun terpisah per peran.

---

## 7. Dampak ke Dokumen Lain

`business-process.md` v0.2 dan `brd.md` v0.1 ditulis sebelum draft terbaru dan **perlu disinkronkan**:

| Item | Isi v0.2 / v0.1 | Seharusnya |
|---|---|---|
| BR-001 s.d. BR-005, A-001 | Verifikasi identitas KTP + selfie | Ditunda (PF-026), kecuali dijawab lain |
| BR-009, A-025 | Kategori fashion, tas, sepatu, elektronik | Pakaian saja |
| BR-011, A-004 | Pre-screening sebelum kirim | Dihapus; diganti verifikasi data/dokumen setelah diterima |
| BR-017, BR-018, A-005 | Grade A/B/C | Dihapus; tiga status kelayakan |
| BR-020, BR-024, A-010 | Layak dengan koreksi (persetujuan mitra) | Diganti "perlu ditinjau kembali" |
| BR-022 | Uji fungsi elektronik | Kriteria QC pakaian (bagian 5) |
| BR-036, A-006, Bagian 5 | Midtrans sandbox, biaya gateway | Simulasi internal diverifikasi Admin; hapus biaya gateway |
| BR-030, BR-033, PQ-011 | Tanpa keranjang | Ada keranjang dan pesanan multi-item |
| BR-040 s.d. BR-042 | Review agregasi ke mitra | Ditinjau ulang (PQ-010) |
| BRD 2, 7.3 | Contoh biaya gateway, elektronik | Perbarui |

Saya dapat menerapkan sinkronisasi ini setelah pertanyaan di bagian 11 dijawab.

---

## 8. Struktur Halaman (Sitemap)

| Area | Halaman |
|---|---|
| Publik | Beranda, katalog, detail produk + hasil QC, cara kerja, titip jual (untuk calon mitra), kebijakan QC, kebijakan pengembalian, privasi, syarat dan ketentuan, masuk/daftar |
| Pembeli | Keranjang, checkout, pesanan saya, detail pesanan, komplain, ulasan |
| Mitra | Ringkasan, pengajuan (daftar, buat, detail + timeline), input resi, lengkapi data, notifikasi |
| AdminQC | Penerimaan, pemeriksaan (workspace QC), pesanan untuk dikemas/dikirim, pengembalian |
| AdminKatalog | Menunggu harga, produk, komplain, ulasan |
| AdminKeuangan | Verifikasi pembayaran, refund, komisi dan payout (R2) |

---

## 9. Pengalaman Pengguna dan Aksesibilitas

Target **WCAG 2.1 AA**. Prinsip khusus produk:

1. **Hasil QC adalah pusat produk.** Ringkasan status kelayakan dan cacat utama tampil di atas lipatan pada detail produk.
2. **Cacat tidak ditandai hanya dengan warna**; selalu ada label teks dan ikon; semua foto memiliki teks alternatif berisi sisi dan subjek.
3. **Matriks double verification** dapat dibaca pembaca layar sebagai tabel nyata dan di ponsel menjadi kartu.
4. **Formulir panjang** (pengajuan, QC) dibagi langkah ("Langkah 2 dari 4"), draft tersimpan otomatis, kesalahan spesifik.
5. **Target sentuh minimal 44 px**, mobile-first (petugas QC kemungkinan memotret dengan ponsel).
6. **Alasan keputusan selalu terlihat:** siapa, kapan, mengapa, bukti.
7. **Simulasi dinyatakan jelas:** pembayaran dan pengiriman diberi label "simulasi" agar tidak menimbulkan salah paham.
8. Bahasa Bahasa Indonesia, format Rupiah, zona waktu WIB.

---

## 10. Data, Integrasi, NFR, Metrik

### 10.1 Entitas basis data (pratinjau, bukan skema)

`users`, `mitra_profiles`, `pengajuan`, `pengajuan_foto`, `pemeriksaan`, `pemeriksaan_checklist`, `verifikasi_ganda`, `produk`, `produk_foto`, `keranjang_item`, `pesanan`, `pesanan_item`, `pembayaran`, `pengiriman`, `komplain`, `ulasan`, `notifikasi`, `audit_log`, `komisi_rate` dan `ledger_entry` (R2). Skema kolom, tipe, FK, dan ENUM dirinci di SRS.

### 10.2 Integrasi

| Integrasi | Penggunaan | Mode R1 |
|---|---|---|
| Pembayaran | Pembeli menandai bayar, admin memverifikasi | Simulasi internal |
| Kurir | Resi dan status pengiriman | Simulasi (input manual) |
| Vercel Blob | Foto pengajuan, foto QC, bukti komplain | Aktif |
| Vercel Cron | Job terjadwal | Aktif; cek batas paket |
| Email transaksional | Notifikasi | Tidak di R1 (PF-027) |

### 10.3 Kebutuhan nonfungsional (dari Draft Tabel 3.3)

| KNF | Aspek | Penerapan |
|---|---|---|
| KNF-01 | Keamanan | Auth.js, RBAC di server, pemisahan tugas, audit log |
| KNF-02 | Kinerja | Halaman katalog dan detail dimuat cepat; foto dioptimasi (LCP ≤ 2,5 detik `[ASUMSI]`) |
| KNF-03 | Kemudahan penggunaan | Alur per peran, SUS, WCAG 2.1 AA |
| KNF-04 | Kompatibilitas | Peramban modern, desktop dan seluler, responsif |
| KNF-05 | Keandalan | Transisi status atomik, job idempoten |
| KNF-06 | Pengelolaan data | PostgreSQL terstruktur |
| KNF-07 | Integritas data | FK, constraint, status hanya berubah lewat transisi sah |
| KNF-08 | Pemeliharaan | Arsitektur berlapis route → service → repository |

### 10.4 Metrik keberhasilan (mengikuti Draft 3.7)

| Metrik | Cara ukur | Target usulan `[ASUMSI]` |
|---|---|---|
| Keberhasilan Black-Box | Skenario Tabel 3.4 dan skenario tambahan (keranjang, komplain) | 100% skenario Must lulus |
| Kemudahan penggunaan | SUS per peran (Mitra, Admin, Pembeli) | Skor rata-rata ≥ 68 (rata-rata umum SUS) |
| Persepsi kepercayaan pembeli | Likert 1–5 untuk 6 indikator Tabel 3.5; perbandingan dua skenario (tanpa vs dengan hasil QC) | Rata-rata ≥ 4,0; skenario dengan QC lebih tinggi |
| Konkurensi | Dua pembeli memesan satu pakaian | 0 pesanan ganda |
| Aksesibilitas | Audit WCAG 2.1 AA pada alur utama | 0 pelanggaran tingkat kritis |

---

## 11. Rilis, Risiko, Pertanyaan

### 11.1 Rilis

| Rilis | Isi | Kriteria selesai |
|---|---|---|
| **R1 (MVP)** | Semua fitur Must (PF-001 s.d. PF-021) | Alur penuh berjalan: daftar → ajukan → kirim → terima → verifikasi → QC → keputusan → harga → katalog → keranjang → bayar simulasi → verifikasi → kirim simulasi → selesai/komplain → ulasan |
| **R2** | PF-022, PF-023, PF-024 | Notifikasi, dashboard, ledger dan payout |
| **R3** | PF-025 s.d. PF-028 | Berdasarkan hasil evaluasi |

Jadwal pada draft (Gantt Notion) berakhir **November 2026**, sedangkan tanggal dokumen ini 28 November 2026. Bila demo atau pengumpulan sudah dekat, saya sarankan urutan **irisan vertikal** berikut agar selalu ada alur yang dapat didemokan: (1) auth + pengajuan; (2) penerimaan + QC + keputusan; (3) harga + katalog publik; (4) keranjang + checkout + pembayaran simulasi; (5) komplain + ulasan; (6) kebijakan + polesan aksesibilitas.

### 11.2 Risiko produk

| Risiko | Mitigasi |
|---|---|
| Form QC terlalu panjang sehingga petugas mengabaikan detail | Uji kegunaan dengan petugas; simpan draft; default cerdas |
| Foto tidak konsisten | Panduan sisi foto, validasi foto wajib |
| Pembeli mengabaikan laporan QC | Ringkasan di atas lipatan; uji pada skenario kuesioner |
| Reservasi ganda pada pakaian stok 1 | Update bersyarat, indeks unik parsial, uji konkurensi |
| Salah tafsir "simulasi" | Label simulasi di semua tampilan pembayaran dan pengiriman |
| Waktu pengerjaan terbatas untuk lima peran | Urutan irisan vertikal; Should/Could ditunda |

### 11.3 Pertanyaan terbuka (butuh jawaban Anda)

| ID | Pertanyaan | Default |
|---|---|---|
| PQ-D1 | Arsitektur backend: Next.js Route Handlers + Drizzle (sesuai draft 2.5) atau backend NestJS terpisah seperti Ema Realty? | Next.js full-stack |
| PQ-D2 | Versi Next.js (16 sesuai template Anda, atau 15 sesuai prompt awal) dan metode login (email atau nomor HP) | Next.js 16; email + password |
| PQ-D3 | Status kelayakan tiga (sesuai teks draft) atau dua (sesuai gambar proses bisnis)? Double verification ditampilkan sebagai langkah eksplisit? | Tiga status + eksplisit |
| PQ-D4 | Nilai konsinyasi: dihitung sistem dari komisi (20%) lalu dikonfirmasi admin, atau admin mengisi dua angka secara manual seperti pada diagram? Dan A-008: apakah mitra menanggung **seluruh** ongkir? | Dihitung dari komisi; seluruh ongkir ditanggung mitra |
| PQ-D5 | "Dokumen pendukung" mitra itu apa (foto kondisi, nota pembelian, KTP)? Apakah verifikasi KTP tetap diperlukan? | Foto kondisi wajib + nota opsional; tanpa KTP |
| PQ-D6 | Peran admin tetap dipisah tiga (QC, Katalog, Keuangan) atau satu Admin seperti pada diagram? | Tiga peran |
| PQ-D7 | Tanggal demo atau pengumpulan akhir, dan siapa mengerjakan modul mana? | Belum diketahui |

Pertanyaan lanjutan (Putaran 2 di `business-process.md`, PQ-008 s.d. PQ-020) tetap berlaku bila relevan.

---

## 12. Lampiran: Keterlacakan KF → Fitur

| KF | Kebutuhan fungsional (ringkas) | Fitur |
|---|---|---|
| KF-01 | Registrasi, login, akun per peran | PF-001 |
| KF-02 | Mitra mengajukan pakaian | PF-002, PF-003 |
| KF-03 | Formulir kondisi + deklarasi | PF-002 |
| KF-04 | Mitra memantau status | PF-004 |
| KF-05 | Verifikasi data dan penerimaan | PF-005 |
| KF-06 | Pencatatan hasil QC | PF-006 |
| KF-07 | Double verification | PF-007 |
| KF-08 | Dokumentasi foto | PF-006 |
| KF-09 | Status kelayakan | PF-008, PF-009 |
| KF-10 | Alasan penolakan/peninjauan + bukti | PF-008, PF-010 |
| KF-11 | Nilai konsinyasi dan harga jual | PF-011 |
| KF-12 | Pengelolaan katalog | PF-012 |
| KF-13 | Pembeli melihat katalog dan hasil QC | PF-013 |
| KF-14 | Keranjang dan simulasi transaksi | PF-014, PF-015 |
| KF-15 | Pencatatan dan pengelolaan transaksi | PF-015, PF-016 |
| KF-16 | Ulasan dan rating | PF-018 |
| (use case) | Komplain/pengembalian | PF-017 |
| (use case) | Pengembalian barang ditolak | PF-010 |

Seluruh BR pada `business-process.md` (setelah disinkronkan) akan dipetakan ke minimal satu FR atau NFR pada SRS (Fase 1).
