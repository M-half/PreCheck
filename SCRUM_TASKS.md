# Scrum Engineering Task Backlog — PreCheck

> Rincian Tugas Teknis Granular (Sprint 0 s.d. Sprint 8): Backend, Frontend, UAT, dan Rilis

| Atribut | Keterangan |
|---|---|
| **Proyek** | PreCheck — Platform E-Business Pakaian Preloved Berbasis Konsinyasi |
| **Dokumen Acuan** | `scrum.md` v2.0, `prd.md` v0.2, `PROMPT_BACKEND.md`, `PROMPT_FRONTEND.md`, `PUBLIC_PROMPT_FRONTEND.md` |
| **Total Sprint** | 9 Sprint (Sprint 0 sampai Sprint 8) |
| **Total Task** | 76 Engineering Tasks (Backend, Frontend, Fullstack, QA, DevOps) |
| **Status Default** | Ready for Sprint Backlog |

---

## Ringkasan Distribusi Task per Sprint

| Sprint | Fokus Utama | Total Task | Estimasi Story Points | Status |
|---|---|:---:|:---:|:---:|
| **Sprint 0** | Fondasi Teknis, Drizzle, Auth.js v5 (JWT 5 Peran), withApi Wrapper & Proxy | 8 Task | 34 SP | **SELESAI (DONE)** |
| **Sprint 1** | Modul Mitra: Pengajuan Stepper Form, Foto Berslot, Resi Kirim | 9 Task | 36 SP | **SELESAI (DONE)** |
| **Sprint 2** | Penerimaan Gudang, QC Workspace Pakaian, Double Verification Matrix, Keputusan QC | 10 Task | 42 SP | **SELESAI (DONE)** |
| **Sprint 3** | Kurasi Harga Konsinyasi (AdminKatalog), Komisi 20%, Publikasi Produk | 8 Task | 35 SP | **SELESAI (DONE)** |
| **Sprint 4** | Katalog Publik SEO, Detail Produk QC Viewer, QC Disclaimer, Keranjang Multi-Barang | 9 Task | 40 SP | **SELESAI (DONE)** |
| **Sprint 5** | Checkout Reservasi 24 Jam Atomik, Pembayaran Simulasi, Verifikasi AdminKeuangan, Pengemasan & Resi AdminQC | 9 Task | 38 SP | **SELESAI (DONE)** |
| **Sprint 6** | Konfirmasi Selesai, Jendela Komplain 2x24 Jam, Investigasi AdminKatalog, Refund AdminKeuangan, Ulasan | 9 Task | 37 SP | Ready / Next |
| **Sprint 7** | Otomasi Vercel Cron, Uji Konkurensi Database, Audit Aksesibilitas WCAG 2.1 AA, Eksekusi 10 Skenario UAT | 8 Task | 38 SP | Backlog |
| **Sprint 8** | Remediasi Bug UAT, Migrasi & Seed Database Produksi, Deployment Vercel, Smoke Test, Handover | 6 Task | 24 SP | Backlog |
| **TOTAL** | **Siklus Lengkap dari Awal hingga Selesai Rilis** | **76 Task** | **324 SP** | **Sprint 0 Selesai** |

---

## SPRINT 0: Fondasi Teknis, Arsitektur, & Autentikasi 5 Peran
> **Sprint Goal:** Membangun fondasi arsitektur bersih `Route Handler → Service → Repository → Drizzle`, Auth.js v5 JWT dengan 5 peran (`Mitra`, `Pembeli`, `AdminQC`, `AdminKatalog`, `AdminKeuangan`), pembungkus `withApi()`, error handling standar, dan middleware proxy.
> **Status:** SELESAI (100% DONE — Build & Typecheck Passed)

| Task ID | Story ID | Area | Judul Task | Estimasi | Status |
|---|---|---|---|:---:|:---:|
| `TSK-S0-01` | US-001 | DevOps/FE | Inisialisasi tooling Bun, konfigurasi TailwindCSS v4, mitigasi token pitfall, dan instalasi shadcn/ui primitives awal | 3 SP / 4 jam | **DONE** |
| `TSK-S0-02` | US-002 | Backend | Konfigurasi Drizzle ORM dengan driver PostgreSQL Neon Serverless Pool interaktif (`src/server/db/index.ts`, `drizzle.config.ts`) | 5 SP / 6 jam | **DONE** |
| `TSK-S0-03` | US-002 | Backend | Definisi tabel `users` dengan pgEnum `user_role` (`Mitra`, `Pembeli`, `AdminQC`, `AdminKatalog`, `AdminKeuangan`) dan eksekusi migrasi Drizzle | 3 SP / 4 jam | **DONE** |
| `TSK-S0-04` | US-003 | Backend | Konfigurasi Auth.js v5 Credentials Provider dengan strategi sesi JWT dan penyimpanan peran dalam token (`src/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts`) | 5 SP / 6 jam | **DONE** |
| `TSK-S0-05` | US-004 | Backend | Pembuatan pustaka core server: `AppError` subclasses (`src/server/lib/errors.ts`), response envelope helpers `ok()` & `fail()`, dan wrapper `withApi({ roles, schema })` (`src/server/lib/api.ts`) | 5 SP / 6 jam | **DONE** |
| `TSK-S0-06` | US-004 | Backend | Pembuatan helper audit log tak-ubah (`audit_log`) dan modul otorisasi serta Separation of Duties (`src/server/lib/guard.ts`) | 3 SP / 4 jam | **DONE** |
| `TSK-S0-07` | US-005 | Frontend | Implementasi route protection Next.js 16 (`src/proxy.ts`), Axios same-origin instance (`src/lib/axios.ts`), dan Zustand Auth Store (`src/stores/auth.store.ts`) | 5 SP / 6 jam | **DONE** |
| `TSK-S0-08` | US-001 | Frontend | Pembuatan layout utama aplikasi (`src/app/layout.tsx`), header/navbar dinamis, footer, dan halaman login/register (`src/app/(auth)/masuk`, `src/app/(auth)/daftar`) | 5 SP / 6 jam | **DONE** |

#### Checklist Penerimaan Sprint 0:
- [ ] Endpoint `GET /api/auth/me` mengembalikan envelope `{ success: true, data: user }` dengan peran CamelCase.
- [ ] Role guard pada `withApi()` mengembalikan `401 Unauthorized` jika belum login dan `403 Forbidden` jika peran tidak sesuai.
- [ ] `proxy.ts` mengalihkan pengguna unauthenticated ke `/masuk?next=...` dan pengguna tanpa hak akses ke halaman yang sesuai.

---

## SPRINT 1: Pengajuan Pakaian Konsinyasi & Pelacakan Pengiriman Mitra
> **Sprint Goal:** Menyediakan alur bagi Mitra untuk mengajukan pakaian preloved melalui formulir stepper multi-langkah (termasuk jenis pakaian, merek, ukuran, bahan, warna, kelengkapan, kebersihan, catatan cacat, deklarasi benar, dan foto awal), serta input nomor resi pengiriman fisik ke gudang PreCheck.
> **Status:** SELESAI (100% DONE — Build & Typecheck Passed)

| Task ID | Story ID | Area | Judul Task | Estimasi | Status |
|---|---|---|---|:---:|:---:|
| `TSK-S1-01` | US-007 | Backend | Skema Drizzle tabel `pengajuan`, `pengajuan_foto`, dan pgEnum `jenis_pakaian` (`KAOS`, `KEMEJA`, `CELANA`, `JAKET`, `HOODIE`, `LAINNYA`) serta `pengajuan_status` | 5 SP / 6 jam | **DONE** |
| `TSK-S1-02` | US-007 | Backend | Pembuatan repository `pengajuan.repository.ts` untuk operasi CRUD pengajuan dan filter kepemilikan mitra | 3 SP / 4 jam | **DONE** |
| `TSK-S1-03` | US-008 | Backend | Skema validasi Zod pengajuan pakaian (`src/features/pengajuan/schemas/pengajuan.schema.ts`) dengan snake_case | 3 SP / 4 jam | **DONE** |
| `TSK-S1-04` | US-008 | Backend | Implementasi `pengajuan.service.ts` dengan penegakan status machine `DRAFT → DIAJUKAN → DIKIRIM → DIBATALKAN` | 5 SP / 6 jam | **DONE** |
| `TSK-S1-05` | US-008 | Backend | Pembuatan Route Handlers pengajuan: `GET,POST /api/pengajuan`, `GET,PATCH /api/pengajuan/[id]`, `POST /api/pengajuan/[id]/{submit,kirim,batal}` | 5 SP / 6 jam | **DONE** |
| `TSK-S1-06` | US-010 | Fullstack | Endpoint token upload Vercel Blob (`POST /api/upload`) dan hook klien `useBlobUpload` di `@/features/upload/` | 3 SP / 4 jam | **DONE** |
| `TSK-S1-07` | US-010 | Frontend | Pembuatan komponen `ImageUpload` berslot terarah (`depan`, `belakang`, `label_ukuran`, `cacat`) disertai panduan `PhotoGuide` | 4 SP / 5 jam | **DONE** |
| `TSK-S1-08` | US-009 | Frontend | Formulir Stepper Pengajuan Pakaian Mitra (`Langkah 1 s.d. 3`) dengan penyimpanan draf lokal dan validasi React Hook Form + Zod | 5 SP / 7 jam | **DONE** |
| `TSK-S1-09` | US-011 | Frontend | Dasbor daftar pengajuan pakaian mitra (`/dashboard/pengajuan`), detail pengajuan, modal input resi ekspedisi, dan timeline status | 3 SP / 4 jam | **DONE** |

#### Checklist Penerimaan Sprint 1:
- [x] Mitra dapat menyimpan draft pengajuan dan melanjutkan pengisian di kemudian waktu.
- [x] Pengajuan hanya dapat di-submit jika foto wajib (depan, belakang, label ukuran) dan deklarasi kebenaran telah dicentang.
- [x] Mitra dapat memasukkan nomor resi ekspedisi yang mengubah status menjadi `DIKIRIM`.

---

## SPRINT 2: Penerimaan Gudang, QC Workspace, & Double Verification
> **Sprint Goal:** Membangun instrumen kerja operasional bagi `AdminQC` untuk mencatat paket fisik masuk, memverifikasi dokumen digital (dengan opsi minta dilengkapi), menginspeksi pakaian menggunakan checklist 8 kriteria fisik dan foto terstruktur, mengisi matriks double verification, dan menerbitkan keputusan (`LAYAK`, `PERLU_DITINJAU`, `DITOLAK`).
> **Status:** SELESAI (100% DONE — Build & Typecheck Passed)

| Task ID | Story ID | Area | Judul Task | Estimasi | Status |
|---|---|---|---|:---:|:---:|
| `TSK-S2-01` | US-013 | Backend | Skema Drizzle tabel `pemeriksaan`, `pemeriksaan_checklist`, `verifikasi_ganda`, dan `pengembalian` | 5 SP / 6 jam | **DONE** |
| `TSK-S2-02` | US-013 | Backend | Repository pemeriksaan `pemeriksaan.repository.ts` untuk query antrean penerimaan gudang dan rekaman QC | 3 SP / 4 jam | **DONE** |
| `TSK-S2-03` | US-014 | Fullstack | Route Handler & antarmuka pencatatan penerimaan fisik gudang: `POST /api/pengajuan/[id]/terima` | 4 SP / 5 jam | **DONE** |
| `TSK-S2-04` | US-014 | Fullstack | Alur verifikasi data & dokumen digital: `POST /api/pengajuan/[id]/verifikasi-data` (status `PERLU_DILENGKAPI`) & portal mitra untuk melengkapi dokumen | 5 SP / 6 jam | **DONE** |
| `TSK-S2-05` | US-015 | Backend | Service inspeksi fisik pakaian: validasi checklist 8 aspek (bahan, noda, pudar, jahitan, robekan, ukuran, kebersihan, kelengkapan) dan foto baku | 5 SP / 6 jam | **DONE** |
| `TSK-S2-06` | US-016 | Backend | Engine matriks verifikasi ganda: membandingkan array deklarasi mitra vs temuan QC per atribut dan mencatat deviasi | 5 SP / 6 jam | **DONE** |
| `TSK-S2-07` | US-017 | Frontend | Komponen UI `VerificationMatrix` (tabel komparasi klaim vs temuan dengan ikon kesesuaian dan kartu mobile) | 4 SP / 5 jam | **DONE** |
| `TSK-S2-08` | US-015 | Frontend | Antarmuka QC Workspace AdminQC: checklist inspeksi cepat, upload foto close-up cacat, dan form catatan kondisi fisik | 5 SP / 6 jam | **DONE** |
| `TSK-S2-09` | US-018 | Fullstack | Route Handler & Dialog Keputusan QC: `POST /api/pengajuan/[id]/pemeriksaan/keputusan` (`LAYAK`, `PERLU_DITINJAU`, `DITOLAK` dengan alasan wajib) | 4 SP / 5 jam | **DONE** |
| `TSK-S2-10` | US-019 | Fullstack | Modul logistik retur barang ditolak: pencatatan resi pengembalian ke mitra `POST /api/pengajuan/[id]/pengembalian` | 2 SP / 3 jam | **DONE** |

#### Checklist Penerimaan Sprint 2:
- [x] AdminQC dapat mencatat kondisi kemasan paket saat tiba di gudang.
- [x] Keputusan kelayakan QC tidak dapat disimpan sebelum semua atribut pada matriks verifikasi ganda terisi.
- [x] Keputusan `PERLU_DITINJAU` dan `DITOLAK` mewajibkan pengisian catatan alasan dan minimal 1 foto bukti fisik.

---

## SPRINT 3: Kurasi Harga Konsinyasi & Publikasi Katalog
> **Sprint Goal:** Mengembangkan modul bagi `AdminKatalog` untuk menetapkan nilai konsinyasi mitra dan harga jual produk dengan kalkulator komisi 20%, validasi pemisahan tugas (SoD), serta publikasi produk ke katalog publik (`DITAYANGKAN` / `produk_status: TERSEDIA`).
> **Status:** SELESAI (100% DONE — Build & Typecheck Passed)

| Task ID | Story ID | Area | Judul Task | Estimasi | Status |
|---|---|---|---|:---:|:---:|
| `TSK-S3-01` | US-020 | Backend | Skema Drizzle tabel `produk`, `produk_foto`, pgEnum `produk_status` (`TERSEDIA`, `DIPESAN`, `TERJUAL`, `DITURUNKAN`, `DIKEMBALIKAN`), dan relasi dengan pengajuan | 5 SP / 6 jam | **DONE** |
| `TSK-S3-02` | US-020 | Backend | Pembuatan repository `produk.repository.ts` untuk pengelolaan produk katalog | 3 SP / 4 jam | **DONE** |
| `TSK-S3-03` | US-021 | Backend | Skema Zod harga konsinyasi (`harga_jual`, `nilai_konsinyasi` integer Rupiah, minimum Rp50.000, komisi 20%) | 3 SP / 4 jam | **DONE** |
| `TSK-S3-04` | US-021 | Backend | Implementasi `produk.service.ts`: kalkulasi komisi otomatis, validasi CHECK constraints, dan pembuatan slug unik produk | 5 SP / 6 jam | **DONE** |
| `TSK-S3-05` | US-022 | Backend | Penegakan Separation of Duties (SoD) di service layer: pengguna yang memutuskan QC dilarang menetapkan harga produk yang sama | 3 SP / 4 jam | **DONE** |
| `TSK-S3-06` | US-021 | Backend | Route Handler penetapan harga dan publikasi katalog: `POST /api/pengajuan/[id]/harga` dalam satu transaksi atomik | 5 SP / 6 jam | **DONE** |
| `TSK-S3-07` | US-023 | Frontend | Komponen UI `PriceBreakdown` (format Rupiah untuk harga jual, komisi platform 20%, dan nilai konsinyasi bersih mitra) | 3 SP / 4 jam | **DONE** |
| `TSK-S3-08` | US-024 | Frontend | Dasbor AdminKatalog: antrean "Layak — Menunggu Harga", form penetapan harga, dan halaman kelola produk (`/dashboard/produk`) dengan aksi takedown | 8 SP / 8 jam | **DONE** |

#### Checklist Penerimaan Sprint 3:
- [x] AdminKatalog dapat melihat daftar pakaian yang berstatus `LAYAK` dan menetapkan harga jualnya.
- [x] Sistem memvalidasi `nilai_konsinyasi < harga_jual` dan mencatat perubahan status barang ke `DITAYANGKAN` dan produk ke `TERSEDIA`.
- [x] Pelanggaran SoD menghasilkan error `403 Forbidden` yang ditampilkan jelas pada antarmuka pengguna.

---

## SPRINT 4: Katalog Publik SEO-Friendly & Pengalaman Pembeli
> **Sprint Goal:** Membangun halaman katalog belanja publik yang dioptimasi untuk SEO (Server Components, metadata dinamis, JSON-LD), halaman detail produk dengan penampil laporan QC dan QC disclaimer wajib, serta fitur keranjang belanja multi-barang bagi Pembeli.
> **Status:** SELESAI (100% DONE — Build & Typecheck Passed)

| Task ID | Story ID | Area | Judul Task | Estimasi | Status |
|---|---|---|---|:---:|:---:|
| `TSK-S4-01` | US-026 | Backend | Repository dan service katalog publik: query pencarian teks, filter jenis pakaian, ukuran, rentang harga, sort, dan paginasi | 5 SP / 6 jam | **DONE** |
| `TSK-S4-02` | US-026 | Backend | Route Handlers katalog publik: `GET /api/katalog` dan `GET /api/katalog/[slug]` (tanpa mengekspos data pribadi mitra) | 4 SP / 5 jam | **DONE** |
| `TSK-S4-03` | US-030 | Backend | Skema Drizzle tabel `keranjang_item` dan Route Handlers keranjang: `GET,POST /api/keranjang`, `DELETE /api/keranjang/items/[produk_id]` | 5 SP / 6 jam | **DONE** |
| `TSK-S4-04` | US-027 | Frontend | Halaman Jelajah Katalog Publik (`src/app/(public)/katalog/page.tsx`) dengan filter samping URL-synced (`q`, `jenis`, `ukuran`, `min_harga`, `max_harga`, `sort`) | 5 SP / 7 jam | **DONE** |
| `TSK-S4-05` | US-028 | Frontend | Halaman Detail Produk (`src/app/(public)/katalog/[slug]/page.tsx`): galeri foto baku, zoom lightbox, dan breadcrumb navigasi | 5 SP / 7 jam | **DONE** |
| `TSK-S4-06` | US-028 | Frontend | Implementasi `generateMetadata()` dinamis untuk OpenGraph/Twitter card dan script JSON-LD Structured Data Schema.org | 4 SP / 5 jam | **DONE** |
| `TSK-S4-07` | US-029 | Frontend | Komponen `QcReportSummary` (ringkasan status kelayakan, cacat utama, dan banner penafian wajib `QC_DISCLAIMER`) | 3 SP / 4 jam | **DONE** |
| `TSK-S4-08` | US-031 | Frontend | Halaman Keranjang Belanja Pembeli (`src/app/(buyer)/keranjang/page.tsx`) dengan rincian pakaian dan tombol checkout | 4 SP / 5 jam | **DONE** |
| `TSK-S4-09` | US-027 | Frontend | Pembuatan berkas `app/sitemap.ts` dan `app/robots.ts` untuk aturan indexing search engine | 5 SP / 5 jam | **DONE** |

#### Checklist Penerimaan Sprint 4:
- [x] Pengunjung tanpa login dapat mencari dan memfilter katalog pakaian serta melihat laporan QC lengkap.
- [x] Setiap detail produk mencantumkan banner penafian QC fisik wajib.
- [x] Pembeli dapat menambahkan beberapa pakaian ke dalam keranjang belanja server-side.

---

## SPRINT 5: Checkout Reservasi 24 Jam & Simulasi Pembayaran Internal
> **Sprint Goal:** Menyediakan alur checkout dengan reservasi atomik database selama 24 jam (stok pakaian = 1), pengiriman bukti pembayaran simulasi oleh pembeli, verifikasi pembayaran oleh `AdminKeuangan`, dan antrean pengemasan/pengiriman oleh `AdminQC`.
> **Status:** SELESAI (100% DONE — Build & Typecheck Passed)

| Task ID | Story ID | Area | Judul Task | Estimasi | Status |
|---|---|---|---|:---:|:---:|
| `TSK-S5-01` | US-032 | Backend | Skema Drizzle tabel `pesanan`, `pesanan_item`, `pembayaran`, `pengiriman`, dan pgEnum `pesanan_status` | 5 SP / 6 jam | **DONE** |
| `TSK-S5-02` | US-032 | Backend | Implementasi transaksi checkout atomik di `pesanan.service.ts`: guarded update `produk SET status='DIPESAN' WHERE id=? AND status='TERSEDIA'` dengan rollback menyeluruh jika ada item yang gagal | 6 SP / 8 jam | **DONE** |
| `TSK-S5-03` | US-032 | Backend | Route Handlers pesanan: `POST /api/pesanan` (checkout), `GET /api/pesanan`, `GET /api/pesanan/[id]`, `POST /api/pesanan/[id]/batal` | 4 SP / 5 jam | **DONE** |
| `TSK-S5-04` | US-034 | Fullstack | Route Handler & form upload bukti pembayaran simulasi pembeli: `POST /api/pesanan/[id]/pembayaran` (status berubah ke `MENUNGGU_VERIFIKASI`) | 4 SP / 5 jam | **DONE** |
| `TSK-S5-05` | US-035 | Fullstack | Modul verifikasi pembayaran AdminKeuangan: antrean pembayaran `GET /api/pembayaran` dan aksi `POST /api/pembayaran/[id]/verifikasi` (status `DIBAYAR`, produk `TERJUAL`) | 5 SP / 6 jam | **DONE** |
| `TSK-S5-06` | US-036 | Fullstack | Antrean pesanan untuk dikemas dan dikirim bagi AdminQC: `POST /api/pesanan/[id]/kemas` dan `POST /api/pesanan/[id]/kirim` (input resi kurir simulasi) | 4 SP / 5 jam | **DONE** |
| `TSK-S5-07` | US-033 | Frontend | Halaman Checkout Pembeli (`src/app/(buyer)/checkout/page.tsx`): ringkasan belanja, input alamat kirim, dan tampilan timer reservasi 24 jam | 4 SP / 5 jam | **DONE** |
| `TSK-S5-08` | US-037 | Frontend | Halaman Riwayat & Detail Pesanan Pembeli (`src/app/(buyer)/pesanan/[id]/page.tsx`): `StatusTimeline` pengiriman dan instruksi bayar simulasi | 3 SP / 4 jam | **DONE** |
| `TSK-S5-09` | US-035 | Frontend | Dasbor verifikasi pembayaran bagi AdminKeuangan (`/dashboard/pembayaran`) dengan tombol Setujui dan Tolak | 3 SP / 4 jam | **DONE** |

#### Checklist Penerimaan Sprint 5:
- [x] Checkout berhasil mengunci status pakaian menjadi `DIPESAN` selama 24 jam.
- [x] Jika stok pakaian telah dipesan orang lain, checkout menolak dengan error `409 Conflict`.
- [x] Verifikasi pembayaran oleh AdminKeuangan mengubah status pesanan ke `DIBAYAR` dan status pakaian ke `TERJUAL`.

---

## SPRINT 6: Penyelesaian Pesanan, Sengketa Komplain, & Ulasan Pembeli
> **Sprint Goal:** Mengembangkan alur konfirmasi penyelesaian pesanan, pengajuan komplain pembeli dalam jendela 2x24 jam beserta bukti, peninjauan komplain oleh `AdminKatalog`, eksekusi refund oleh `AdminKeuangan` (dengan SoD), serta penilaian rating dan ulasan.

| Task ID | Story ID | Area | Judul Task | Estimasi |
|---|---|---|---|:---:|
| `TSK-S6-01` | US-038 | Fullstack | Fitur konfirmasi penerimaan pesanan: aksi pembeli "Konfirmasi Diterima — Sesuai" (`POST /api/pesanan/[id]/terima`) yang memulai jendela komplain 2x24 jam | 4 SP / 5 jam |
| `TSK-S6-02` | US-039 | Backend | Skema Drizzle tabel `komplain`, `ulasan`, dan pgEnum `komplain_status` (`DIAJUKAN`, `DITINJAU`, `DISETUJUI`, `DITOLAK`, `SELESAI`) | 4 SP / 5 jam |
| `TSK-S6-03` | US-039 | Backend | Service pengajuan komplain di `komplain.service.ts`: validasi batas waktu 2x24 jam, alasan ketidaksesuaian, dan upload foto/video bukti | 5 SP / 6 jam |
| `TSK-S6-04` | US-040 | Backend | Route Handler keputusan komplain oleh AdminKatalog: `POST /api/komplain/[id]/keputusan` (`DISETUJUI` / `DITOLAK`) | 4 SP / 5 jam |
| `TSK-S6-05` | US-041 | Backend | Route Handler eksekusi refund oleh AdminKeuangan: `POST /api/komplain/[id]/refund` dengan penegakan Separation of Duties | 4 SP / 5 jam |
| `TSK-S6-06` | US-042 | Fullstack | Modul ulasan & rating pesanan selesai: `POST /api/pesanan/[id]/ulasan` (rating 1-5 dan ulasan tekstual) | 4 SP / 5 jam |
| `TSK-S6-07` | US-039 | Frontend | Halaman Formulir Komplain Pembeli (`src/app/(buyer)/pesanan/[id]/komplain/page.tsx`) dengan panduan foto bukti | 4 SP / 5 jam |
| `TSK-S6-08` | US-040 | Frontend | Dasbor Arbitrase Komplain bagi AdminKatalog (`/dashboard/komplain`): perbandingan bukti pembeli vs laporan QC asli | 5 SP / 6 jam |
| `TSK-S6-09` | US-043 | Frontend | Halaman Kebijakan Publik: Cara Kerja PreCheck, Kebijakan Quality Check & Disclaimer, Kebijakan Retur & Komplain, serta Syarat & Ketentuan | 3 SP / 4 jam |

#### Checklist Penerimaan Sprint 6:
- [ ] Tombol komplain hanya aktif selama 2x24 jam sejak barang berstatus `DITERIMA`.
- [ ] AdminKatalog yang menyetujui komplain tidak dapat mengeksekusi refund sendiri (SoD wajib diverifikasi).
- [ ] Pembeli dapat memberikan ulasan bintang dan teks setelah pesanan berstatus `SELESAI`.

---

## SPRINT 7: Otomasi Terjadwal (Cron), Audit Keamanan, & Eksekusi UAT
> **Sprint Goal:** Mengimplementasikan endpoint Vercel Cron idempoten untuk batas waktu bisnis (pengiriman 7 hari, reservasi 24 jam, auto-complete 48 jam), audit keamanan RBAC/IDOR, audit aksesibilitas WCAG 2.1 AA, serta eksekusi pengujian penerimaan pengguna (UAT) komprehensif.

| Task ID | Story ID | Area | Judul Task | Estimasi |
|---|---|---|---|:---:|
| `TSK-S7-01` | US-044 | Backend | Route Handler Vercel Cron idempoten: `GET /api/cron/kedaluwarsa` dengan autentikasi `Authorization: Bearer ${CRON_SECRET}` | 5 SP / 6 jam |
| `TSK-S7-02` | US-044 | Backend | Logika transisi terjadwal: (1) Pengajuan tidak dikirim > 7 hari → `KEDALUWARSA`, (2) Pesanan tidak dibayar > 24 jam → `KEDALUWARSA` (produk kembali `TERSEDIA`), (3) Pesanan terkirim > 48 jam tanpa komplain → `SELESAI` | 5 SP / 6 jam |
| `TSK-S7-03` | US-045 | Backend | Audit keamanan server: pengujian otorisasi IDOR pada endpoint Mitra dan Pembeli, sanitasi input Zod, proteksi berkas privat | 4 SP / 5 jam |
| `TSK-S7-04` | US-047 | Backend/QA | Unit test Vitest untuk `state-machine.ts` dan integrasi konkurensi reservasi produk stok 1 | 5 SP / 6 jam |
| `TSK-S7-05` | US-046 | Frontend | Audit aksesibilitas WCAG 2.1 AA: uji navigasi keyboard tab, kontras warna teks, screen reader announcement, dan target sentuh mobile | 4 SP / 5 jam |
| `TSK-S7-06` | US-048 | QA/Tim | Eksekusi Skenario UAT 1 s.d. 5 (`UAT-01` Pengajuan Mitra, `UAT-02` Penerimaan Gudang, `UAT-03` QC Workspace, `UAT-04` Harga AdminKatalog, `UAT-05` Katalog & Keranjang) | 5 SP / 7 jam |
| `TSK-S7-07` | US-048 | QA/Tim | Eksekusi Skenario UAT 6 s.d. 10 (`UAT-06` Checkout Konkurensi, `UAT-07` Bayar Simulasi, `UAT-08` Pengiriman, `UAT-09` Komplain SoD, `UAT-10` Cron Kedaluwarsa) | 5 SP / 7 jam |
| `TSK-S7-08` | US-049 | QA/Tim | Pengisian kuesioner evaluasi System Usability Scale (SUS) dan instrumen kepercayaan pembeli pasca-transaksi | 5 SP / 5 jam |

#### Checklist Penerimaan Sprint 7:
- [ ] Endpoint cron memproses transisi waktu secara otomatis dan aman dari eksekusi tanpa token rahasia.
- [ ] 10 Skenario pengujian UAT berstatus PASS tanpa kendala P0 atau P1.
- [ ] Rata-rata skor evaluasi SUS mencapai target ≥ 68.

---

## SPRINT 8: Stabilisasi Bug, Deployment Produksi, Seed Data, & Serah Terima
> **Sprint Goal:** Memperbaiki seluruh temuan bug UAT, deployment produksi ke platform Vercel dan database Neon, menjalankan skrip seed akun staf internal (`AdminQC`, `AdminKatalog`, `AdminKeuangan`), menjalankan uji asap (*smoke test*), dan menyerahkan dokumentasi proyek.

| Task ID | Story ID | Area | Judul Task | Estimasi |
|---|---|---|---|:---:|
| `TSK-S8-01` | US-050 | Fullstack | Remediasi bug minor (P2/P3) hasil temuan evaluasi UAT Sprint 7 | 5 SP / 6 jam |
| `TSK-S8-02` | US-051 | DevOps | Konfigurasi deployment produksi di platform Vercel: setup Environment Variables (`DATABASE_URL`, `AUTH_SECRET`, `BLOB_READ_WRITE_TOKEN`, `CRON_SECRET`) dan domain produksi | 4 SP / 5 jam |
| `TSK-S8-03` | US-052 | Backend | Eksekusi migrasi skema database Drizzle ke database Neon produksi dan verifikasi integritas indeks | 3 SP / 4 jam |
| `TSK-S8-04` | US-052 | Backend | Eksekusi skrip data seed (`src/db/seed.ts`): inisialisasi akun staf internal bawaan (`AdminQC`, `AdminKatalog`, `AdminKeuangan`) dengan kata sandi ter-hash aman | 3 SP / 4 jam |
| `TSK-S8-05` | US-053 | QA/Lead | Pelaksanaan Production Smoke Testing end-to-end (uji pendaftaran, pengajuan pakaian, QC, penetapan harga, checkout, simulasi bayar, hingga selesai) | 5 SP / 6 jam |
| `TSK-S8-06` | US-054 | Tim | Finalisasi dokumen serah terima proyek, panduan pengoperasian pengguna (*User Manual*), dan presentasi hasil evaluasi sistem | 4 SP / 5 jam |

#### Checklist Penerimaan Sprint 8:
- [ ] Aplikasi berjalan stabil di URL produksi Vercel tanpa error 500.
- [ ] Seluruh akun staf dapat login dan mengakses modul operasional sesuai peran masing-masing.
- [ ] Siklus penuh transaksi konsinyasi pakaian preloved terverifikasi sukses di lingkungan produksi.

---

## 5. Matriks Ketergantungan Alur Pengerjaan (Workflow Dependency Chart)

```mermaid
flowchart LR
    subgraph S0["Sprint 0"]
        T01["TSK-S0-01: Tooling"] --> T02["TSK-S0-02: Drizzle Setup"]
        T02 --> T03["TSK-S0-03: Users Schema"]
        T03 --> T04["TSK-S0-04: Auth.js JWT"]
        T04 --> T05["TSK-S0-05: withApi Wrapper"]
        T05 --> T07["TSK-S0-07: Proxy & Axios"]
    end

    subgraph S1["Sprint 1"]
        T05 --> T11["TSK-S1-01: Pengajuan Schema"]
        T11 --> T14["TSK-S1-04: Pengajuan Service"]
        T14 --> T15["TSK-S1-05: Pengajuan Route"]
        T15 --> T18["TSK-S1-08: Form Stepper Mitra"]
    end

    subgraph S2["Sprint 2"]
        T15 --> T21["TSK-S2-01: Pemeriksaan Schema"]
        T21 --> T25["TSK-S2-05: QC Service"]
        T25 --> T26["TSK-S2-06: Double Verif Engine"]
        T26 --> T29["TSK-S2-09: Keputusan QC Route"]
    end

    subgraph S3["Sprint 3"]
        T29 --> T31["TSK-S3-01: Produk Schema"]
        T31 --> T34["TSK-S3-04: Harga Service & SoD"]
        T34 --> T36["TSK-S3-06: Harga Route"]
        T36 --> T38["TSK-S3-08: Dasbor AdminKatalog"]
    end

    subgraph S4["Sprint 4"]
        T36 --> T41["TSK-S4-01: Katalog Query"]
        T41 --> T44["TSK-S4-04: Halaman Katalog"]
        T44 --> T45["TSK-S4-05: Halaman Detail Produk"]
        T45 --> T48["TSK-S4-08: Keranjang Pembeli"]
    end

    subgraph S5["Sprint 5"]
        T48 --> T51["TSK-S5-01: Pesanan Schema"]
        T51 --> T52["TSK-S5-02: Checkout Row Lock"]
        T52 --> T54["TSK-S5-04: Bayar Simulasi"]
        T54 --> T55["TSK-S5-05: Verifikasi AdminKeuangan"]
        T55 --> T56["TSK-S5-06: Kemas & Resi AdminQC"]
    end

    subgraph S6["Sprint 6"]
        T56 --> T61["TSK-S6-01: Konfirmasi Terima"]
        T61 --> T63["TSK-S6-03: Komplain Service"]
        T63 --> T64["TSK-S6-04: Putusan Komplain AdminKatalog"]
        T64 --> T65["TSK-S6-05: Refund AdminKeuangan (SoD)"]
        T61 --> T66["TSK-S6-06: Ulasan & Rating"]
    end

    subgraph S7["Sprint 7"]
        T65 --> T71["TSK-S7-01: Vercel Cron Endpoint"]
        T71 --> T74["TSK-S7-04: Unit Test Konkurensi"]
        T74 --> T76["TSK-S7-06: UAT Skenario 1-5"]
        T76 --> T77["TSK-S7-07: UAT Skenario 6-10"]
    end

    subgraph S8["Sprint 8"]
        T77 --> T81["TSK-S8-01: Bug Fixing UAT"]
        T81 --> T82["TSK-S8-02: Deploy Vercel & Neon"]
        T82 --> T84["TSK-S8-04: Seed Staf Admin"]
        T84 --> T85["TSK-S8-05: Production Smoke Test"]
        T85 --> T86["TSK-S8-06: Serah Terima Proyek"]
    end
```

---

## 6. Panduan Eksekusi Tugas Pengembang

1. **Memulai Tugas Baru:**
   - Ambil Task ID dari Sprint Backlog yang sedang berjalan.
   - Periksa prasyarat dependency pada diagram di atas.
   - Buat branch fitur dari `main`: `feature/[task-id]-[nama-fitur]` (contoh: `feature/tsk-s1-05-pengajuan-routes`).
2. **Kepatuhan Penulisan Kode:**
   - Backend: Tulis Route Handler di `src/app/api/{feature}/route.ts`, bungkus selalu dengan `withApi()`, delegasikan ke `*.service.ts`, dan query database hanya melalui `*.repository.ts`.
   - Frontend: Tempatkan komponen UI khusus fitur di `src/features/{feature}/components/`, gunakan schema Zod bersama di `schemas/`, panggil API melalui Axios di `api/*.api.ts`, dan jangan pernah mengimpor kode `src/server/` ke dalam komponen klien.
3. **Penyelesaian Tugas (Pull Request):**
   - Jalankan `bun run lint` dan `bun run typecheck`.
   - Jalankan `bun test` untuk memastikan tidak ada regresi.
   - Ajukan Pull Request ke branch `main` dengan mencantumkan Task ID dan checklist kriteria penerimaan.
