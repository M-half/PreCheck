# Scrum Project Plan & Roadmap — PreCheck

> Rencana Kerja Pengembangan Komprehensif: Backend (Route Handlers & Drizzle), Frontend (App Router & shadcn/ui), Pengujian (UAT), hingga Deployment Selesai

| Atribut | Isi |
|---|---|
| **Proyek** | PreCheck — Platform E-Business Pakaian Preloved Berbasis Konsinyasi dengan Double Verification |
| **Versi Dokumen** | 2.0 (Diselaraskan Penuh dengan PRD v0.2 & Dokumen Prompt) |
| **Tanggal Pembaruan** | 28 November 2026 |
| **Durasi Sprint** | 2 Minggu per sprint (10 hari kerja) |
| **Total Sprint** | 9 Sprint (Sprint 0 s.d. Sprint 8) |
| **Daftar Task Rinci** | [SCRUM_TASKS.md](file:///root/perkuliahan/semester_5/precheck/SCRUM_TASKS.md) (76 Engineering Tasks Granular) |
| **Arsitektur Teknis** | Next.js 16 (App Router), Bun, Route Handlers (`withApi`), Drizzle ORM, Neon PostgreSQL, Auth.js v5 (JWT Session), Zustand, Axios, React Hook Form + Zod, TailwindCSS v4 + shadcn/ui, Vitest |
| **Peran Pengguna** | `Mitra`, `Pembeli`, `AdminQC`, `AdminKatalog`, `AdminKeuangan`, Tamu, Cron |

---

## 1. Kerangka Kerja Scrum & Arsitektur Tim

### 1.1 Komposisi Peran Tim
- **Product Owner (PO):** Mengarahkan prioritas fungsionalitas, validasi kebutuhan konsinyasi, dan persetujuan hasil akhir sprint.
- **Scrum Master (SM):** Memfasilitasi upacara Scrum harian/mingguan dan memastikan kepatuhan standar rekayasa perangkat lunak.
- **Backend Engineers:** Mengembangkan skema Drizzle ORM, migrasi PostgreSQL Neon, layer arsitektur `Route Handler → Service → Repository`, penegakan *Separation of Duties (SoD)*, state machines, serta endpoint Cron terjadwal.
- **Frontend Engineers:** Membangun antarmuka Next.js 16 App Router (Dashboard Mitra/Admin & Public/Buyer Area), komponen UI shadcn/ui, integrasi React Hook Form + Zod, integrasi Axios ke Route Handlers, serta optimasi SEO dan aksesibilitas WCAG 2.1 AA.
- **QA & Testing Specialist:** Menyusun unit test Vitest, integrasi konkurensi reservasi stok pakaian, dan eksekusi skenario User Acceptance Testing (UAT).

### 1.2 Standar Kualitas (DoR & DoD)

#### Definition of Ready (DoR):
- [ ] User Story terdefinisi jelas dengan format peran, aksi, dan tujuan bisnis.
- [ ] Kriteria penerimaan (*Acceptance Criteria*) ditulis dalam format *Given-When-Then*.
- [ ] Skema Zod permintaan/respons (snake_case) dan hak akses peran telah ditentukan.
- [ ] Transisi status dan aturan *Separation of Duties (SoD)* telah dipetakan.

#### Definition of Done (DoD):
- [ ] Backend mematuhi arsitektur: `Route Handler (controller) → Service → Repository → Drizzle` tanpa try/catch di controller (menggunakan pembungkus `withApi`).
- [ ] Frontend mematuhi pemisahan concern: form logic di custom hooks, Axios API client terisolasi, dan validasi Zod sinkron.
- [ ] Unit test Vitest untuk backend service dan Zod schema lulus (target coverage ≥ 70% di layer server).
- [ ] Bebas error saat menjalankan `bun run lint` dan `bun run typecheck`.
- [ ] Lolos pengujian fungsional desktop dan mobile browser (target sentuh ≥ 44x44 px, WCAG 2.1 AA).

---

## 2. Struktur Epics PreCheck

```mermaid
flowchart TD
    EP1["EP-01: Foundation, Auth.js v5 (JWT), RBAC & Core Architecture"]
    EP2["EP-02: Mitra Clothing Submission & Inbound Shipment Tracking"]
    EP3["EP-03: Warehouse Receiving, QC Workspace, & Double Verification Matrix"]
    EP4["EP-04: Consignment Pricing, Catalog Publishing, & Inventory Control"]
    EP5["EP-05: SEO Public Catalog, Product Detail QC Viewer, & Shopping Cart"]
    EP6["EP-06: Checkout Reservation, Simulated Payment & Shipping Fulfillment"]
    EP7["EP-07: Complaints Arbitration, Refunds, Reviews, & Financial Ledger (R2)"]
    EP8["EP-08: Scheduled Automated Cron, Security Audits, UAT, & Production Release"]

    EP1 --> EP2 --> EP3 --> EP4 --> EP5 --> EP6 --> EP7 --> EP8
```

---

## 3. Rencana Kerja Sprint-by-Sprint (Sprint 0 s.d. Sprint 8)

### Sprint 0: Foundation, Tooling, & Multi-Role Auth Infrastructure
- **Sprint Goal:** Membangun fondasi Next.js 16, konfigurasi Drizzle ORM + Neon PostgreSQL, sistem otentikasi Auth.js v5 dengan JWT session dan lima peran (`Mitra`, `Pembeli`, `AdminQC`, `AdminKatalog`, `AdminKeuangan`), pembungkus controller `withApi()`, error handling standar, dan proxy route protection.
- **Kapasitas:** 34 Story Points | **Durasi:** 2 Minggu

| Story ID | Judul User Story | Poin | Peran | Prioritas | Keterlacakan |
|---|---|---|---|---|---|
| **US-001** | Setup Proyek Next.js 16, Bun, Tailwind v4, & shadcn/ui Primitives | 5 | Tim | Must | Infra |
| **US-002** | Konfigurasi Drizzle ORM, Driver Neon Pool Interaktif, & Migrasi Awal | 8 | Backend | Must | KNF-06 |
| **US-003** | Auth.js v5 dengan JWT Strategy & 5 Peran CamelCase (`user_role` pgEnum) | 8 | Fullstack | Must | PF-001, KNF-01 |
| **US-004** | Pembungkus `withApi()` Controller, Standard Response Envelope, & AppError Subclasses | 5 | Backend | Must | KNF-08 |
| **US-005** | Route Protection Middleware (`proxy.ts`) & Zustand Auth Store Klien | 5 | Frontend | Must | KNF-01 |
| **US-006** | Skema & Helper Audit Log Terpadu (`audit_log`) dalam Transaksi Database | 3 | Backend | Must | PF-020 |

#### Aktivitas Backend:
- Setup koneksi Drizzle di `src/server/db/index.ts` menggunakan pool serverless yang mendukung `db.transaction()`.
- Definisi tabel `users` dengan pgEnum `user_role` (`Mitra`, `Pembeli`, `AdminQC`, `AdminKatalog`, `AdminKeuangan`).
- Implementasi `withApi({ roles, schema })` di `src/server/lib/api.ts` yang otomatis memvalidasi sesi, izin peran, mem-parsing Zod schema, dan membungkus respons ke envelope `{ success, data, meta, error }`.
- Helper otorisasi dan pemisahan tugas di `src/server/lib/guard.ts`.

#### Aktivitas Frontend:
- Konfigurasi `proxy.ts` (Next.js 16) untuk membaca JWT dari cookie dan melakukan pengalihan role secara optimis.
- Konfigurasi Axios instance di `@/lib/axios.ts` dengan `baseURL: "/api"`.
- Setup Zustand auth store di `@/stores/auth.store.ts` dan hook sinkronisasi pengguna.
- Layout dasar dashboard di `app/dashboard/` dan navigasi navbar publik.

---

### Sprint 1: Modul Pengajuan Pakaian Konsinyasi & Pelacakan Pengiriman Mitra
- **Sprint Goal:** Membangun antarmuka dan API bagi Mitra untuk mengajukan pakaian preloved (data jenis pakaian, merek, ukuran, bahan, warna, kelengkapan, kebersihan, cacat, deklarasi benar, foto awal), serta pencatatan nomor resi kirim ke PreCheck.
- **Kapasitas:** 36 Story Points | **Durasi:** 2 Minggu

| Story ID | Judul User Story | Poin | Peran | Prioritas | Keterlacakan |
|---|---|---|---|---|---|
| **US-007** | Skema Drizzle & Repository Modul Pengajuan (`pengajuan`, `pengajuan_foto`) | 8 | Backend | Must | PF-002 |
| **US-008** | Route Handler & Service Pengajuan Pakaian (`GET,POST /api/pengajuan`) | 8 | Backend | Must | PF-002 |
| **US-009** | Formulir Stepper Pengajuan Pakaian Mitra dengan Autosave Draft | 8 | Frontend | Must | PF-002 |
| **US-010** | Komponen Unggah Foto Berslot Label (`ImageUpload` & `PhotoGuide`) | 5 | Frontend | Must | PF-002 |
| **US-011** | Tindakan Input Nomor Resi Pengiriman Mitra (`POST /api/pengajuan/[id]/kirim`) | 5 | Fullstack | Must | PF-003 |
| **US-012** | Dasbor Riwayat & Detail Pengajuan Pakaian di Portal Mitra | 2 | Frontend | Must | PF-004 |

#### Kriteria Penerimaan:
- *Given* mitra mengisi formulir pengajuan pakaian, *When* memilih `jenis_pakaian` (KAOS, KEMEJA, CELANA, JAKET, HOODIE, LAINNYA), menyetujui deklarasi kebenaran, dan mengunggah foto minimal yang diwajibkan, *Then* data tersimpan dengan status `DIAJUKAN`.
- *Given* pengajuan berstatus `DIAJUKAN`, *When* mitra memasukkan nomor resi ekspedisi, *Then* status bertransisi menjadi `DIKIRIM`.

---

### Sprint 2: Penerimaan Gudang, QC Workspace, & Double Verification
- **Sprint Goal:** Mengembangkan modul kerja bagi `AdminQC` untuk mencatat penerimaan paket fisik, memverifikasi kelengkapan dokumen digital, melakukan inspeksi checklist fisik dan foto terstruktur, mengisi matriks double verification, serta menetapkan kelayakan (`LAYAK`, `PERLU_DITINJAU`, `DITOLAK`).
- **Kapasitas:** 42 Story Points | **Durasi:** 2 Minggu

| Story ID | Judul User Story | Poin | Peran | Prioritas | Keterlacakan |
|---|---|---|---|---|---|
| **US-013** | Modul Penerimaan Paket Fisik Gudang (`POST /api/pengajuan/[id]/terima`) | 5 | Fullstack | Must | PF-005 |
| **US-014** | Verifikasi Dokumen Digital & Jalur Permintaan Lengkapi Data | 5 | Fullstack | Must | PF-005, PF-004 |
| **US-015** | QC Workspace: Checklist Fisik 8 Poin & Dokumentasi Foto Baku | 8 | Fullstack | Must | PF-006 |
| **US-016** | Engine & Penyimpanan Matriks Verifikasi Ganda (`verifikasi_ganda`) | 8 | Backend | Must | PF-007 |
| **US-017** | Komponen Antarmuka `VerificationMatrix` (Tabel Komparasi Klaim vs Temuan) | 5 | Frontend | Must | PF-007 |
| **US-018** | Keputusan Kelayakan QC (`LAYAK`, `PERLU_DITINJAU`, `DITOLAK`) dengan Bukti Wajib | 8 | Fullstack | Must | PF-008, PF-009 |
| **US-019** | Logistik Pengembalian / Retur Pakaian Ditolak (`POST /api/pengajuan/[id]/pengembalian`) | 3 | Fullstack | Must | PF-010 |

#### Kriteria Penerimaan:
- *Given* AdminQC memeriksa kelengkapan dokumen digital pada pakaian yang diterima, *When* dokumen dinilai kurang, *Then* AdminQC dapat menetapkan status `PERLU_DILENGKAPI` dengan catatan alasan, dan mitra dapat melengkapi data tanpa kirim ulang fisik.
- *Given* AdminQC menyimpan keputusan QC, *When* memilih `PERLU_DITINJAU` atau `DITOLAK`, *Then* sistem mewajibkan pengisian catatan alasan tertulis dan minimal 1 foto bukti fisik sebelum status dapat diperbarui.

---

### Sprint 3: Penetapan Harga Konsinyasi & Publikasi Katalog
- **Sprint Goal:** Menyediakan modul bagi `AdminKatalog` untuk menetapkan nilai konsinyasi mitra dan harga jual produk dengan kalkulator komisi otomatis, validasi pemisahan tugas (SoD), serta publikasi produk ke katalog.
- **Kapasitas:** 35 Story Points | **Durasi:** 2 Minggu

| Story ID | Judul User Story | Poin | Peran | Prioritas | Keterlacakan |
|---|---|---|---|---|---|
| **US-020** | Skema Database Produk (`produk`, `produk_foto`) & Relasi Pengajuan | 8 | Backend | Must | PF-011, PF-012 |
| **US-021** | Route Handler & Service Penetapan Harga (`POST /api/pengajuan/[id]/harga`) | 8 | Backend | Must | PF-011 |
| **US-022** | Penegakan Separation of Duties (AdminQC dilarang menetapkan harga barang yang diinspeksi) | 3 | Backend | Must | PF-020 |
| **US-023** | Komponen Antarmuka `PriceBreakdown` (Harga Jual, Komisi 20%, Nilai Konsinyasi) | 5 | Frontend | Must | PF-011 |
| **US-024** | Antrean "Layak — Menunggu Harga" & Form Penetapan Harga AdminKatalog | 5 | Frontend | Must | PF-011 |
| **US-025** | Fitur Pengelolaan Status Produk & Penurunan dari Katalog (`DITURUNKAN`) | 6 | Fullstack | Must | PF-012 |

#### Kriteria Penerimaan:
- *Given* AdminKatalog menginput harga jual, *When* nilai konsinyasi dihitung, *Then* berlaku CHECK constraint: `harga_jual > 0`, `nilai_konsinyasi > 0`, dan `nilai_konsinyasi < harga_jual` (payout mitra = 80%).
- *Given* pengguna dengan akun AdminQC yang sama dengan pemeriksa QC mencoba mengeksekusi endpoint harga, *When* request diproses, *Then* sistem mengembalikan error `403 Forbidden` karena melanggar aturan pemisahan tugas.

---

### Sprint 4: Katalog Publik SEO-Friendly & Pengalaman Pembeli
- **Sprint Goal:** Membangun halaman katalog belanja publik yang dioptimasi untuk SEO (Server Components, metadata dinamis, JSON-LD), halaman detail produk dengan penampil laporan QC dan QC disclaimer wajib, serta fitur keranjang belanja multi-barang bagi Pembeli.
- **Kapasitas:** 40 Story Points | **Durasi:** 2 Minggu

| Story ID | Judul User Story | Poin | Peran | Prioritas | Keterlacakan |
|---|---|---|---|---|---|
| **US-026** | Endpoint Publik Katalog (`GET /api/katalog` & `GET /api/katalog/[slug]`) | 8 | Backend | Must | PF-013 |
| **US-027** | Halaman Jelajah Katalog Publik dengan URL-Synced Filters (`/katalog`) | 8 | Frontend | Must | PF-013 |
| **US-028** | Halaman Detail Produk Publik (`/katalog/[slug]`) dengan Metadata SEO & JSON-LD | 8 | Frontend | Must | PF-013 |
| **US-029** | Komponen `QcReportSummary` & Banner Penafian Wajib (`QC_DISCLAIMER`) | 5 | Frontend | Must | PF-013, PF-021 |
| **US-030** | Skema & Service Keranjang Belanja Server-Side (`/api/keranjang`) | 8 | Backend | Must | PF-014 |
| **US-031** | Antarmuka Halaman Keranjang Belanja Pembeli (`/keranjang`) | 3 | Frontend | Must | PF-014 |

#### Kriteria Penerimaan:
- *Given* pengunjung membuka halaman detail produk, *When* membaca laporan QC, *Then* banner `QC_DISCLAIMER` selalu tampil: *"Pemeriksaan hanya mencakup kondisi fisik pakaian yang dapat diamati dan bukan jaminan bebas dari mikroorganisme atau penyakit kulit."*
- *Given* pembeli menambahkan produk ke keranjang, *When* produk tersebut sudah berstatus tidak tersedia (`DIPESAN` atau `TERJUAL`), *Then* API mengembalikan error `409 Conflict` dan antarmuka menampilkan pesan ramah bahwa pakaian telah dipesan pengguna lain.

---

### Sprint 5: Checkout Reservasi 24 Jam & Simulasi Pembayaran Internal
- **Sprint Goal:** Menyediakan alur checkout dengan reservasi atomik database selama 24 jam (stok pakaian = 1), pengiriman bukti pembayaran simulasi oleh pembeli, verifikasi pembayaran oleh `AdminKeuangan`, dan antrean pengemasan/pengiriman oleh `AdminQC`.
- **Kapasitas:** 38 Story Points | **Durasi:** 2 Minggu

| Story ID | Judul User Story | Poin | Peran | Prioritas | Keterlacakan |
|---|---|---|---|---|---|
| **US-032** | Transaksi Checkout Atomik dengan Row Lock (`POST /api/pesanan`) | 8 | Backend | Must | PF-014 |
| **US-033** | Antarmuka Checkout Pembeli & Tampilan Batas Waktu Reservasi 24 Jam | 5 | Frontend | Must | PF-014 |
| **US-034** | Modul Pembayaran Simulasi Pembeli (`POST /api/pesanan/[id]/pembayaran`) | 5 | Fullstack | Must | PF-015 |
| **US-035** | Antrean & Verifikasi Pembayaran Simulasi oleh `AdminKeuangan` | 8 | Fullstack | Must | PF-015 |
| **US-036** | Antrean Pengemasan (`DIKEMAS`) & Pengiriman Resi (`DIKIRIM`) oleh `AdminQC` | 8 | Fullstack | Must | PF-016 |
| **US-037** | Pelacakan Status Pesanan Pembeli (`StatusTimeline`) & Konfirmasi Penerimaan | 4 | Frontend | Must | PF-016 |

#### Kriteria Penerimaan:
- *Given* dua pembeli mencoba checkout barang yang sama secara bersamaan, *When* transaksi checkout diproses, *Then* satu pembeli berhasil membuat pesanan reservasi, sedangkan transaksi pembeli kedua gagal dibatalkan tanpa menyebabkan inkonsistensi data.
- *Given* AdminKeuangan menyetujui verifikasi pembayaran simulasi, *When* aksi dikonfirmasi, *Then* status pesanan berubah menjadi `DIBAYAR` dan status setiap produk di dalamnya menjadi `TERJUAL`.

---

### Sprint 6: Penyelesaian Pesanan, Sengketa Komplain, & Ulasan Pembeli
- **Sprint Goal:** Mengembangkan alur konfirmasi penyelesaian pesanan, pengajuan komplain pembeli dalam jendela 2x24 jam beserta bukti, peninjauan komplain oleh `AdminKatalog`, eksekusi refund oleh `AdminKeuangan` (dengan SoD), serta penilaian rating dan ulasan.
- **Kapasitas:** 37 Story Points | **Durasi:** 2 Minggu

| Story ID | Judul User Story | Poin | Peran | Prioritas | Keterlacakan |
|---|---|---|---|---|---|
| **US-038** | Konfirmasi Pesanan Diterima & Jendela Komplain 2x24 Jam | 5 | Fullstack | Must | PF-016 |
| **US-039** | Pengajuan Komplain Pembeli Beserta Unggah Bukti (`POST /api/pesanan/[id]/komplain`) | 8 | Fullstack | Must | PF-017 |
| **US-040** | Antrean Peninjauan & Keputusan Komplain oleh `AdminKatalog` | 8 | Fullstack | Must | PF-017 |
| **US-041** | Eksekusi Pencairan Refund oleh `AdminKeuangan` dengan Penegakan SoD | 8 | Fullstack | Must | PF-017 |
| **US-042** | Modul Rating & Ulasan Transaksi Selesai (`POST /api/pesanan/[id]/ulasan`) | 5 | Fullstack | Must | PF-018 |
| **US-043** | Halaman Kebijakan Publik (Quality Check, Pengembalian & Komplain, Privasi, S&K) | 3 | Frontend | Must | PF-021 |

#### Kriteria Penerimaan:
- *Given* pesanan telah diterima lebih dari 2x24 jam, *When* pembeli mencoba mengajukan komplain, *Then* tombol komplain dinonaktifkan karena telah melewati batas garansi pemeriksaan fisik.
- *Given* AdminKatalog menyetujui komplain pembeli, *When* proses refund hendak dijalankan, *Then* hanya akun dengan peran `AdminKeuangan` yang dapat mengeksekusinya (AdminKatalog dilarang mengeksekusi refund sendiri).

---

### Sprint 7: Otomasi Terjadwal (Cron), Audit Keamanan/Aksesibilitas, & Eksekusi UAT
- **Sprint Goal:** Mengimplementasikan endpoint Vercel Cron idempoten untuk batas waktu bisnis (pengiriman 7 hari, reservasi 24 jam, auto-complete 48 jam), audit keamanan RBAC/IDOR, audit aksesibilitas WCAG 2.1 AA, serta eksekusi pengujian penerimaan pengguna (UAT) komprehensif.
- **Kapasitas:** 38 Story Points | **Durasi:** 2 Minggu

| Story ID | Judul User Story | Poin | Peran | Prioritas | Keterlacakan |
|---|---|---|---|---|---|
| **US-044** | Endpoint Terjadwal Vercel Cron Idempoten (`GET /api/cron/kedaluwarsa`) | 8 | Backend | Must | PF-019 |
| **US-045** | Audit Keamanan Server: Otorisasi Role, IDOR Guard, Sanitasi Input Zod | 5 | Backend | Must | KNF-01 |
| **US-046** | Audit Aksesibilitas Antarmuka: WCAG 2.1 AA, Keyboard Tab, Kontras Warna | 5 | Frontend | Must | KNF-03 |
| **US-047** | Uji Konkurensi Database: Checkout & Transisi Status Bersyarat | 5 | Backend / QA | Must | G4 |
| **US-048** | Eksekusi Skenario Pengujian Penerimaan Pengguna (UAT) Multi-Peran | 10 | Tim / QA | Must | Draft 3.7 |
| **US-049** | Evaluasi Metrik Kuesioner Kepercayaan & System Usability Scale (SUS) | 5 | Tim / QA | Must | Draft 3.7 |

#### Kriteria Penerimaan:
- *Given* request cron dipanggil tanpa header `Authorization: Bearer ${CRON_SECRET}`, *When* request diproses, *Then* sistem mengembalikan `401 Unauthorized`.
- *Given* terdapat pesanan reservasi yang tidak dibayar lebih dari 24 jam, *When* cron berjalan, *Then* pesanan otomatis bertransisi menjadi `KEDALUWARSA` dan produk terkait kembali menjadi `TERSEDIA` di katalog.

---

### Sprint 8: Stabilisasi Bug, Deployment Produksi, Seed Data, & Serah Terima
- **Sprint Goal:** Memperbaiki seluruh temuan bug UAT, deployment produksi ke platform Vercel dan database Neon, menjalankan skrip seed akun staf internal (`AdminQC`, `AdminKatalog`, `AdminKeuangan`), menjalankan uji asap (*smoke test*), dan menyerahkan dokumentasi proyek.
- **Kapasitas:** 24 Story Points | **Durasi:** 2 Minggu

| Story ID | Judul User Story | Poin | Peran | Prioritas | Keterlacakan |
|---|---|---|---|---|---|
| **US-050** | Perbaikan & Penyempurnaan Hasil Temuan UAT Skenario Pengguna | 8 | Fullstack | Must | Stabilisasi |
| **US-051** | Konfigurasi Deployment Produksi di Vercel & Neon PostgreSQL | 5 | Lead / DevOps | Must | Rilis |
| **US-052** | Eksekusi Migrasi Basis Data & Skrip Seed Akun Staf Operasional | 3 | Backend | Must | Rilis |
| **US-053** | Production End-to-End Smoke Test (Siklus Pengajuan hingga Penyelesaian) | 5 | QA / Tim | Must | Rilis |
| **US-054** | Penyusunan Buku Petunjuk Pengoperasian (User Manual) & Serah Terima | 3 | Tim | Must | Serah Terima |

---

## 4. Rencana dan Skenario Pengujian Penerimaan Pengguna (UAT Plan)

### 4.1 Metodologi Pengujian
Pengujian dilakukan pada lingkungan staging yang mencerminkan sistem produksi penuh. Skenario diuji menggunakan 5 akun dengan peran yang berbeda:
1. `Mitra`: Menguji pengalaman mengajukan pakaian, input resi, melengkapi data, dan memantau status.
2. `AdminQC`: Menguji penerimaan barang, workspace inspeksi fisik, double verification, dan pengemasan pesanan.
3. `AdminKatalog`: Menguji penetapan nilai konsinyasi/harga jual, manajemen penayangan produk, dan arbitrase komplain.
4. `AdminKeuangan`: Menguji antrean verifikasi pembayaran simulasi dan eksekusi pencairan refund.
5. `Pembeli`: Menguji navigasi katalog, pembacaan laporan QC, keranjang multi-barang, checkout reservasi 24 jam, pembayaran simulasi, konfirmasi barang, komplain, dan ulasan.

### 4.2 Kriteria Keberhasilan UAT (Sign-Off Criteria)
1. **100% Skenario Wajib (Must) Lulus:** Seluruh skenario pengujian fungsional kritis dinyatakan **PASS**.
2. **Nol Bug P0 / P1:** Tidak ada kendala sistem tingkat *Blocker* (sistem mati/transaksi gagal) atau *Critical* (fungsi inti tidak berjalan).
3. **Skor Kuesioner Kegunaan (SUS):** Rata-rata skor System Usability Scale per peran mencapai **≥ 68** (standar kelayakan industri).
4. **Skor Kepercayaan Pembeli:** Nilai rata-rata persepsi kepercayaan pembeli terhadap pakaian preloved ber-QC mencapai **≥ 4.0 / 5.0**.

---

### 4.3 Matriks Skenario UAT End-to-End

#### Skenario UAT 1: Pengajuan Pakaian Konsinyasi & Input Resi Mitra
- **ID Skenario:** `UAT-01` | **Aktor:** `Mitra`
- **Langkah:**
  1. Login sebagai `Mitra`, buka menu "Ajukan Pakaian".
  2. Isi formulir stepper: pilih Jenis Pakaian (KEMEJA), isi merek Uniqlo, ukuran L, bahan katun flanel, warna kotak biru, kelengkapan kancing lengkap, kebersihan bersih, deklarasi cacat tidak ada.
  3. Unggah foto wajib ber-slot: tampak depan, belakang, label ukuran, dan foto detail.
  4. Centang persetujuan klausul pernyataan kebenaran data dan klik "Kirim Pengajuan".
  5. Masukkan nomor resi pengiriman ekspedisi ke gudang platform.
- **Hasil yang Diharapkan:** Pengajuan tersimpan dengan status `DIAJUKAN`, lalu berpindah menjadi `DIKIRIM` setelah resi diinput. Muncul di daftar pengajuan mitra.

#### Skenario UAT 2: Penerimaan Fisik, Verifikasi Data, & Permintaan Melengkapi Dokumen
- **ID Skenario:** `UAT-02` | **Aktor:** `AdminQC` & `Mitra`
- **Langkah:**
  1. Login sebagai `AdminQC`, buka menu "Penerimaan".
  2. Cari pengajuan berdasarkan nomor resi/kode barang, catat kondisi kemasan (baik), klik "Terima Pakaian". Status berubah ke `DITERIMA`.
  3. Buka verifikasi dokumen; temukan bahwa foto label ukuran buram. Klik "Minta Dilengkapi" disertai catatan: *"Mohon unggah ulang foto label ukuran yang lebih jelas"*. Status berubah ke `PERLU_DILENGKAPI`.
  4. Login kembali sebagai `Mitra`, buka notifikasi, unggah foto pengganti, klik "Kirim Kelengkapan".
- **Hasil yang Diharapkan:** Status pengajuan kembali menjadi `DITERIMA` tanpa mitra harus mengirim ulang pakaian fisik.

#### Skenario UAT 3: Quality Check Fisik, Double Verification Matrix, & Keputusan Kelayakan
- **ID Skenario:** `UAT-03` | **Aktor:** `AdminQC`
- **Langkah:**
  1. Buka pemeriksaan pakaian; status berubah ke `DIPERIKSA`.
  2. Isi checklist fisik 8 poin: Bahan (baik), Noda (ada noda kecil di saku), Perubahan warna (tidak ada), Jahitan (rapi), Robekan (tidak ada), Ukuran (sesuai L), Kebersihan (bersih), Kelengkapan (kancing lengkap).
  3. Unggah foto close-up noda di saku.
  4. Buka tab Double Verification Matrix; amati perbandingan kolom klaim mitra vs temuan QC.
  5. Tetapkan keputusan: `LAYAK` (lolos QC dengan catatan noda transparan).
- **Hasil yang Diharapkan:** Status pengajuan bertransisi menjadi `LAYAK`, catatan audit log tersimpan, dan barang diteruskan ke antrean penetapan harga `AdminKatalog`.

#### Skenario UAT 4: Penetapan Nilai Konsinyasi, Harga Jual, & Publikasi Katalog
- **ID Skenario:** `UAT-04` | **Aktor:** `AdminKatalog`
- **Langkah:**
  1. Login sebagai `AdminKatalog`, buka antrean "Menunggu Harga".
  2. Buka pengajuan kemeja yang telah berstatus `LAYAK`.
  3. Masukkan harga jual: Rp100.000. Komponen `PriceBreakdown` otomatis menghitung: Komisi 20% = Rp20.000, Nilai Konsinyasi = Rp80.000.
  4. Klik "Tetapkan Harga & Publikasikan".
- **Hasil yang Diharapkan:** Pengajuan berstatus `DITAYANGKAN`, produk baru terbentuk di tabel `produk` dengan status `TERSEDIA`, dan langsung muncul di katalog publik.

#### Skenario UAT 5: Penjelajahan Katalog Publik, Pembacaan QC, & Keranjang Belanja
- **ID Skenario:** `UAT-05` | **Aktor:** Tamu & `Pembeli`
- **Langkah:**
  1. Sebagai Tamu tanpa login, buka `/katalog`, terapkan filter jenis "Kemeja".
  2. Klik produk kemeja untuk membuka detail produk (`/katalog/[slug]`).
  3. Periksa tampilan `QcReportSummary`, foto cacat noda, dan banner penafian wajib `QC_DISCLAIMER`.
  4. Login sebagai `Pembeli`, klik tombol "Tambah ke Keranjang".
  5. Buka halaman `/keranjang`.
- **Hasil yang Diharapkan:** Detail produk dan laporan QC dapat dibaca jelas oleh publik; produk berhasil masuk ke daftar keranjang belanja pembeli.

#### Skenario UAT 6: Checkout Reservasi 24 Jam & Uji Konkurensi Stok Tunggal
- **ID Skenario:** `UAT-06` | **Aktor:** `Pembeli A` & `Pembeli B`
- **Langkah:**
  1. `Pembeli A` membuka keranjang dan menekan tombol "Checkout".
  2. Sistem mereservasi produk: status produk menjadi `DIPESAN` dan status pesanan menjadi `MENUNGGU_PEMBAYARAN` dengan batas waktu 24 jam.
  3. **Uji Konkurensi:** Pada detik yang sama, `Pembeli B` yang juga memiliki kemeja tersebut di keranjangnya menekan tombol "Checkout".
- **Hasil yang Diharapkan:** `Pembeli A` berhasil masuk ke halaman pembayaran. `Pembeli B` menerima pesan error 409 Conflict: *"Pakaian ini sudah dipesan oleh pembeli lain"*. Tidak terjadi reservasi ganda pada 1 unit pakaian.

#### Skenario UAT 7: Pembayaran Simulasi & Verifikasi oleh AdminKeuangan
- **ID Skenario:** `UAT-07` | **Aktor:** `Pembeli A` & `AdminKeuangan`
- **Langkah:**
  1. `Pembeli A` di halaman pesanan mengklik aksi "Bayar (simulasi)" dan mengisi nomor referensi transfer simulasi. Status pesanan berpindah ke `MENUNGGU_VERIFIKASI`.
  2. Login sebagai `AdminKeuangan`, buka antrean "Verifikasi Pembayaran".
  3. Periksa rincian pesanan dan klik "Setujui Pembayaran".
- **Hasil yang Diharapkan:** Status pesanan bertransisi menjadi `DIBAYAR` dan status produk di katalog menjadi `TERJUAL`.

#### Skenario UAT 8: Pengemasan, Pengiriman Pesanan, & Konfirmasi Penerimaan
- **ID Skenario:** `UAT-08` | **Aktor:** `AdminQC` & `Pembeli A`
- **Langkah:**
  1. Login sebagai `AdminQC`, buka antrean pesanan untuk dikemas, klik "Kemas". Status pesanan menjadi `DIKEMAS`.
  2. Masukkan nomor resi simulasi kurir dan klik "Kirim". Status pesanan menjadi `DIKIRIM`.
  3. `Pembeli A` membuka detail pesanan, melihat nomor resi pengiriman pada `StatusTimeline`.
  4. Simulasikan paket tiba, pembeli mengklik "Konfirmasi Diterima — Sesuai".
- **Hasil yang Diharapkan:** Status pesanan bertransisi menjadi `SELESAI`, dan formulir ulasan/rating terbuka bagi pembeli.

#### Skenario UAT 9: Penanganan Sengketa Komplain & Penegakan SoD Refund
- **ID Skenario:** `UAT-09` | **Aktor:** `Pembeli A`, `AdminKatalog`, & `AdminKeuangan`
- **Langkah:**
  1. Pada pesanan berstatus `DITERIMA` dalam batas waktu 2x24 jam, pembeli mengajukan komplain dengan alasan *"Terdapat robekan pada ketiak yang tidak tercatat di QC"* disertai bukti foto. Status pesanan menjadi `KOMPLAIN`.
  2. Login sebagai `AdminKatalog`, buka antrean komplain, periksa bukti foto pembeli vs arsip QC.
  3. AdminKatalog menyetujui komplain pembeli (`DISETUJUI`).
  4. Login sebagai `AdminKeuangan`, buka menu "Refund", periksa keputusan sengketa dan klik "Eksekusi Refund".
- **Hasil yang Diharapkan:** Dana dikembalikan ke pembeli, status pesanan menjadi `DIKEMBALIKAN`, dan pakaian dialihkan ke alur retur fisik. Aturan SoD ditegakkan (AdminKatalog tidak dapat mencairkan dana sendiri).

#### Skenario UAT 10: Pengujian Job Terjadwal Otomatis (Cron)
- **ID Skenario:** `UAT-10` | **Aktor:** `Sistem (Cron)`
- **Langkah:**
  1. Buat data pengajuan yang tidak dikirim nomor resi selama > 7 hari.
  2. Buat pesanan checkout yang tidak dibayar selama > 24 jam.
  3. Panggil endpoint cron dengan header Bearer auth: `GET /api/cron/kedaluwarsa`.
- **Hasil yang Diharapkan:** Pengajuan kedaluwarsa otomatis berstatus `KEDALUWARSA`. Pesanan kedaluwarsa berstatus `KEDALUWARSA`, dan produk yang direservasi otomatis kembali berstatus `TERSEDIA` di katalog.

---

## 5. Matriks Klasifikasi Bug UAT

| Tingkat Bug | Deskripsi | SLA Penyelesaian | Syarat Rilis |
|---|---|---|---|
| **P0 — Blocker** | Kerusakan sistem total, database crash, atau kegagalan reservasi stok pakaian (*double ordering*). | < 4 Jam | **0 Bug Wajib Sebelum Rilis** |
| **P1 — Critical** | Alur bisnis utama terhenti tanpa jalan pintas (misal: verifikasi pembayaran gagal disimpan, keputusan QC error). | < 24 Jam | **0 Bug Wajib Sebelum Rilis** |
| **P2 — Major** | Fitur penting terganggu namun ada alur alternatif (misal: filter jenis pakaian tidak merespons di ponsel). | < 3 Hari | Maksimal 2 bug dengan izin PO |
| **P3 — Minor** | Kendala tampilan visual, teks salah ketik (*typo*), atau animasi kurang halus. | < 5 Hari | Dapat dialihkan ke iterasi berikutnya |

---

## 6. Ringkasan Keterlacakan (Traceability Matrix)

| Fitur PRD (PF) | Kebutuhan Fungsional (KF) | Modul Backend & Endpoint | User Story Scrum | Sprint |
|---|---|---|---|---|
| PF-001 | KF-01, KNF-01 | `/api/auth/*` | US-003, US-005 | Sprint 0 |
| PF-002, PF-003, PF-004 | KF-02 s.d. KF-04 | `/api/pengajuan/*` | US-007 s.d. US-012 | Sprint 1 |
| PF-005 s.d. PF-010 | KF-05 s.d. KF-10 | `/api/pengajuan/[id]/pemeriksaan/*` | US-013 s.d. US-019 | Sprint 2 |
| PF-011, PF-012 | KF-11, KF-12 | `/api/pengajuan/[id]/harga`, `/api/produk/*` | US-020 s.d. US-025 | Sprint 3 |
| PF-013, PF-014 | KF-13, KF-14 | `/api/katalog/*`, `/api/keranjang/*` | US-026 s.d. US-031 | Sprint 4 |
| PF-014, PF-015, PF-016 | KF-14, KF-15 | `/api/pesanan/*`, `/api/pembayaran/*` | US-032 s.d. US-037 | Sprint 5 |
| PF-017, PF-018, PF-021 | KF-15, KF-16 | `/api/komplain/*`, `/api/ulasan/*` | US-038 s.d. US-043 | Sprint 6 |
| PF-019, PF-020 | KNF-01 s.d. KNF-08 | `/api/cron/*` | US-044 s.d. US-049 | Sprint 7 |
| Stabilisasi & Deployment | Seluruh KF & KNF | Repositori & Deployment Vercel | US-050 s.d. US-054 | Sprint 8 |
