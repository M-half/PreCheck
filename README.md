# PreCheck — Platform Konsinyasi Pakaian Preloved dengan QC & Double Verification

<p align="center">
  <img src="https://raw.githubusercontent.com/alifm/assets/main/precheck-banner.png" alt="PreCheck Banner" width="100%" onerror="this.style.display='none'"/>
</p>

<p align="center">
  <strong>Solusi E-Business Konsinyasi Pakaian Bekas Berkualitas Tinggi Berbasis Inspeksi Mutu Fisik, Verifikasi Ganda, dan Pemisahan Wewenang (Separation of Duties).</strong>
</p>

<p align="center">
  <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js" alt="Next.js"/></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19.3.0-blue?style=for-the-badge&logo=react" alt="React 19"/></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-5.x-3178c6?style=for-the-badge&logo=typescript" alt="TypeScript"/></a>
  <a href="https://turbo.build"><img src="https://img.shields.io/badge/Turbopack-Enabled-0284c7?style=for-the-badge" alt="Turbopack"/></a>
  <a href="https://orm.drizzle.team"><img src="https://img.shields.io/badge/Drizzle_ORM-0.45.4-c5f467?style=for-the-badge&logo=drizzle" alt="Drizzle ORM"/></a>
  <a href="https://www.postgresql.org"><img src="https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql" alt="PostgreSQL"/></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=for-the-badge&logo=tailwindcss" alt="Tailwind CSS"/></a>
  <a href="https://bun.sh"><img src="https://img.shields.io/badge/Bun-1.3.14-fbf0df?style=for-the-badge&logo=bun" alt="Bun"/></a>
</p>

<p align="center">
  <a href="./tests"><img src="https://img.shields.io/badge/Tests-34%20Passing%20(100%25)-success?style=flat-square" alt="Tests"/></a>
  <a href="./docs/UAT_TEST_CASES.md"><img src="https://img.shields.io/badge/UAT_Tasks-10%20Scenarios%20PASS-blue?style=flat-square" alt="UAT Tasks"/></a>
  <a href="./docs/SUS_EVALUATION_REPORT.md"><img src="https://img.shields.io/badge/SUS_Score-85.5%20%7C%20Grade_A-emerald?style=flat-square" alt="SUS Score"/></a>
  <a href="#-aksesibilitas--wcag-21-aa"><img src="https://img.shields.io/badge/Accessibility-WCAG_2.1_AA-purple?style=flat-square" alt="Accessibility"/></a>
  <a href="./vercel.json"><img src="https://img.shields.io/badge/Vercel_Cron-Active-black?style=flat-square&logo=vercel" alt="Vercel Cron"/></a>
</p>

---

## 📌 Daftar Isi

1. [Gambaran Umum Sistem & Model Bisnis](#-1-gambaran-umum-sistem--model-bisnis)
2. [Tech Stack & Prinsip Rekayasa Perangkat Lunak](#-2-tech-stack--prinsip-rekayasa-perangkat-lunak)
3. [Arsitektur Proyek & Struktur Direktori](#-3-arsitektur-proyek--struktur-direktori)
4. [Matriks 5 Peran Sistem & Kredensial Pengujian](#-4-matriks-5-peran-sistem--kredensial-pengujian)
5. [Panduan Operasional & Tutorial Lengkap Admin](#-5-panduan-operasional--tutorial-lengkap-admin)
   - [A. Tutorial Admin QC (Quality Control Workspace)](#a-tutorial-admin-qc-quality-control-workspace)
   - [B. Tutorial Admin Katalog (Kurasi Finansial & Arbitrase)](#b-tutorial-admin-katalog-kurasi-finansial--arbitrase)
   - [C. Tutorial Admin Keuangan (Verifikasi Mutasi & Eksekusi Refund)](#c-tutorial-admin-keuangan-verifikasi-mutasi--eksekusi-refund)
6. [Siklus Hidup Data & State Machine Bisnis](#-6-siklus-hidup-data--state-machine-bisnis)
7. [Penanganan Konkurensi Stok Tunggal (1-of-1 Inventory)](#-7-penanganan-konkurensi-stok-tunggal-1-of-1-inventory)
8. [Otomasi Terjadwal (Vercel Cron Engine)](#-8-otomasi-terjadwal-vercel-cron-engine)
9. [Instalasi & Panduan Menjalankan Sistem Lokal](#-9-instalasi--panduan-menjalankan-sistem-lokal)
10. [Pengujian Otomatis, Keamanan, & Metrik Evaluasi](#-10-pengujian-otomatis-keamanan--metrik-evaluasi)

---

## 💡 1. Gambaran Umum Sistem & Model Bisnis

Pasar pakaian bekas (*preloved/thrift clothing*) sering kali dihadapkan pada kendala defisit kepercayaan (*trust deficit*), asimetri informasi cacat pakaian, manipulasi label merek, dan ketidaksesuaian ukuran fisik. 

**PreCheck** memecahkan permasalahan ini melalui model konsinyasi tersentralisasi:
- **Mitra (Consignor):** Mengajukan pakaian layak pakai dengan deklarasi kondisi transparan dan 4 foto wajib.
- **Platform (Warehouse QC):** Menerima pakaian fisik di gudang, melakukan **Double Verification** (7 atribut deklarasi vs fisik), dan menguji kelayakan melalui **8 Aspek QC Fisik**.
- **Admin Katalog:** Mengurasi harga konsinyasi berdasarkan mutu fisik objektif dan menerapkan bagi hasil otomatis (**20% Komisi Platform**, **80% Hak Mitra**).
- **Pembeli (Buyer):** Membeli pakaian dengan transparansi penuh melalui *Laporan QC Publik*, garansi keaslian, perlindungan transaksi 24 jam, serta jendela komplain 2x24 jam bergaransi pengembalian dana (*refund*).

---

## 🛠️ 2. Tech Stack & Prinsip Rekayasa Perangkat Lunak

Aplikasi ini dibangun menggunakan arsitektur monolit modern (*single Next.js application*) dengan pemisahan domain yang ketat:

### Core Technology Stack:
| Layer | Komponen / Library | Versi | Justifikasi Pemilihan |
|---|---|:---:|---|
| **Framework** | Next.js (App Router + Turbopack) | `16.4.6` | Server-Side Rendering (SSR), Server Components, Route Handlers terpadu, dan optimasi kompilasi cepat. |
| **UI Library** | React | `19.3.0` | React Server Components (RSC) native dan hooks performa tinggi. |
| **Styling** | Tailwind CSS | `v4.0` | Styling modern berbasis CSS variable terkompresi tanpa runtime overhead. |
| **ORM** | Drizzle ORM | `0.45.4` | TypeScript-first, zero-overhead ORM dengan SQL-like query builder dan dukungan migrasi instan. |
| **Database Driver** | postgres (postgres.js) | `4.0.0` | Driver tercepat untuk PostgreSQL dengan pooling koneksi otomatis. |
| **Database** | PostgreSQL | `16` | Relational database ACID-compliant untuk mengelola integritas transaksi konsinyasi dan inventaris stok tunggal. |
| **Authentication** | Auth.js (`next-auth`) | `5.0.0-beta.32` | JWT stateless session strategy dengan cookie `HttpOnly` yang aman dan terisolasi. |
| **State Management**| Zustand | `5.0.x` | Manajemen state auth & keranjang sisi klien yang ringan tanpa overhead context re-render. |
| **Validation** | Zod | `4.6.x` | Validasi skema tipe bersama (*shared schemas*) antara API server dan formulir klien. |
| **Runtime & Test** | Bun | `1.3.14` | Runtime JavaScript/TypeScript berkecepatan tinggi dan native test runner. |

### Prinsip Rekayasa (*Software Engineering Principles*):
1. **Clean Layered Architecture:**
   - `Route Handler (src/app/api/**)` $\rightarrow$ Validasi schema input Zod dan envelope respons API via `withApi()`.
   - `Service (src/server/**/*.service.ts)` $\rightarrow$ Seluruh aturan bisnis, validasi transisi *State Machine*, dan penegakan *Separation of Duties*.
   - `Repository (src/server/**/*.repository.ts)` $\rightarrow$ Satu-satunya lapisan yang berinteraksi langsung dengan database Drizzle ORM.
2. **Server-Only Isolation:** Kode backend di bawah `src/server/` diproteksi secara ketat dari impor klien menggunakan pustaka `server-only`.
3. **Pemisahan Wewenang (*Separation of Duties / SoD*):** Tidak ada satu staf pun yang memegang kekuasaan ganda pada alur inspeksi, penetapan harga, arbitrase komplain, dan transfer kas.

---

## 📂 3. Arsitektur Proyek & Struktur Direktori

```text
precheck/
├── docs/                           # Dokumentasi evaluasi Usability (SUS Report) & SRS
│   └── SUS_EVALUATION_REPORT.md
├── public/                         # Aset publik statis (logo, ilustrasi panduan foto)
│   └── uploads/                    # Direktori penyimpanan berkas unggahan lokal
├── src/
│   ├── app/
│   │   ├── (auth)/                 # Rute otentikasi (/masuk, /daftar)
│   │   ├── (buyer)/                # Area pembeli login-only (/keranjang, /checkout, /pesanan)
│   │   ├── (public)/               # Halaman publik SEO-critical (/, /katalog, /cara-kerja, dll.)
│   │   ├── api/                    # Route Handlers Next.js (REST API backend)
│   │   │   ├── auth/               # Endpoint registrasi & profil sesi
│   │   │   ├── cron/               # Endpoint Vercel Cron terjadwal (/api/cron/kedaluwarsa)
│   │   │   ├── katalog/            # Endpoint katalog publik terindeks
│   │   │   ├── komplain/           # Endpoint sengketa & putusan refund
│   │   │   ├── pengajuan/          # Endpoint kurasi & inspeksi pakaian
│   │   │   └── pesanan/            # Endpoint pemesanan & checkout atomik
│   │   └── dashboard/              # Portal internal Mitra & Staf Admin
│   │       ├── _components/        # Dashboard Header & dynamic role-based Sidebar
│   │       ├── katalog/            # Modul kurasi harga & arbitrase komplain
│   │       ├── keuangan/           # Modul verifikasi pembayaran & transfer refund
│   │       ├── pengajuan/          # Modul stepper pengajuan pakaian mitra
│   │       └── qc/                 # Modul gudang penerimaan & workspace QC fisik
│   ├── components/                 # Komponen UI bersama (Navbar, Footer, Alert, Badge)
│   ├── features/                   # Feature-driven modules (API axios, UI hooks, schemas)
│   ├── lib/                        # Formatters (formatRupiah, formatDate), konstanta, axios
│   ├── server/                     # BACKEND ONLY (Server-side business core)
│   │   ├── db/
│   │   │   ├── schema/             # Drizzle ORM PostgreSQL schema definitions
│   │   │   ├── index.ts            # PostgreSQL connection pool instance
│   │   │   └── seed.ts             # Data seed 5 akun peran awal
│   │   ├── lib/                    # Core engine: withApi, guard, state-machine, money, logger
│   │   ├── [feature]/              # Layered service & repository per domain fitur
│   ├── stores/                     # Client Zustand stores (authStore, cartStore)
│   ├── auth.ts                     # Auth.js v5 JWT credential configuration
│   └── proxy.ts                    # Next.js 16 Edge Route Guard (Middleware)
├── tests/                          # 34 Suite Unit, Integrasi Konkurensi, & E2E UAT
├── drizzle.config.ts               # Drizzle kit push & migration configuration
├── vercel.json                     # Vercel Cron schedule configuration
└── package.json
```

---

## 👥 4. Matriks 5 Peran Sistem & Kredensial Pengujian

PreCheck membagi akses pengguna menjadi **5 peran spesifik** (*CamelCase*):

> **Kata Sandi Standar untuk Seluruh Akun Staf & Pengguna:**  
> `Precheck123!`

| Peran Sistem | Akun Uji (Email) | Kata Sandi | Batasan Hak Akses (*Route Boundary*) | Anti-Kolusi (SoD Rule) |
|---|---|---|---|---|
| **AdminQC** | `qc@precheck.id` | `Precheck123!` | `/dashboard/qc/**` | **Dilarang** mengurasi harga produk katalog. |
| **AdminKatalog** | `katalog@precheck.id` | `Precheck123!` | `/dashboard/katalog/**` | **Dilarang** mentransfer pengeluaran refund dana. |
| **AdminKeuangan** | `keuangan@precheck.id` | `Precheck123!` | `/dashboard/keuangan/**` | **Dilarang** mengubah keputusan kelayakan mutu QC. |
| **Mitra** | `mitra@precheck.id` | `Precheck123!` | `/dashboard/pengajuan/**` | **Hanya** mengakses pengajuan pakaian miliknya (anti-IDOR). |
| **Pembeli** | `pembeli@precheck.id` | `Precheck123!` | `/katalog`, `/keranjang`, `/pesanan` | **Terblokir** otomatis dari rute `/dashboard/**`. |

---

## 📖 5. Panduan Operasional & Tutorial Lengkap Admin

### Langkah Masuk sebagai Admin:
1. Akses halaman login: **[http://localhost:3000/masuk](http://localhost:3000/masuk)**.
2. Jika sedang login sebagai Pembeli atau Mitra, klik tombol **"Keluar"** di bilah navigasi kanan atas.
3. Masukkan salah satu alamat email staf admin di atas (misal: `qc@precheck.id`) dan password `Precheck123!`.
4. Anda akan langsung dialihkan ke portal **Dashboard** dengan sidebar menu operasional yang disesuaikan secara dinamis.

---

### A. Tutorial Admin QC (Quality Control Workspace)
**Peran:** `AdminQC` | **Email:** `qc@precheck.id`

Admin QC bertanggung jawab penuh atas pemeriksaan mutu fisik pakaian konsinyasi di gudang.

```mermaid
flowchart LR
    A["Penerimaan Gudang (/dashboard/qc/penerimaan)"] --> B["Verifikasi Ganda 7 Atribut (/dashboard/qc/verifikasi)"]
    B --> C["Inspeksi 8 Aspek QC Fisik (/dashboard/qc/inspeksi)"]
    C --> D["Keputusan: LAYAK / PERLU DITINJAU / DITOLAK"]
```

1. **Penerimaan Fisik di Gudang (`/dashboard/qc/penerimaan`):**
   - Buka menu **Antrean Penerimaan**.
   - Cari paket pakaian berdasarkan nomor pengajuan atau nomor resi kirim mitra.
   - Klik aksi **Terima Barang**. Status pakaian berpindah dari `DIKIRIM` menjadi `DITERIMA`.
2. **Verifikasi Ganda Data 7 Atribut (`/dashboard/qc/verifikasi`):**
   - Buka formulir verifikasi ganda. Cocokkan klaim deklarasi mitra dengan pakaian riil:
     1. *Jenis Pakaian* (Kaos, Kemeja, Celana, Jaket, Hoodie, Lainnya).
     2. *Merek* (Originalitas tag leher & label pencucian).
     3. *Ukuran Fisik* (Pengukuran manual Lebar Dada dan Panjang Baju dalam satuan cm).
     4. *Bahan Pakaian* (Katun, Denim, Wool, Poliester, dll.).
     5. *Warna Pakaian* (Tingkat ketajaman / kepudaran).
     6. *Kelengkapan Aksesori* (Kancing cadangan, tali hoodie, belt, dll.).
     7. *Transparansi Cacat* (Kesesuaian cacat deklarasi vs temuan fisik inspeksi).
3. **Pemeriksaan Fisik 8 Aspek Mutu (`/dashboard/qc/[id]`):**
   - Evaluasi checklist 8 aspek kualitas mutu PreCheck:
     - Aspek 1: Kebersihan dari noda jamur, keringat, atau minyak.
     - Aspek 2: Keutuhan serat kain (tidak ada sobekan / lubang renggang).
     - Aspek 3: Fungsionalitas kancing dan kelancaran ritsleting.
     - Aspek 4: Higienitas dan aroma pakaian (wajib bersih & bebas bau apek).
     - Aspek 5: Keaslian tag merek dan care label.
     - Aspek 6: Elastisitas karet pinggang atau rib manset lengan.
     - Aspek 7: Simetri jahitan dan potongan pakaian.
     - Aspek 8: Kondisi ketajaman warna kain.
   - Tetapkan Keputusan QC:
     - **LAYAK:** Lolos menuju tahap kurasi harga oleh Admin Katalog.
     - **PERLU DITINJAU:** Memerlukan konfirmasi klarifikasi lanjutan ke mitra.
     - **DITOLAK:** Tidak memenuhi standar mutu dan masuk antrean retur pakaian ke mitra.
4. **Pengemasan Pesanan & Input Resi Kurir (`/dashboard/qc/pengemasan`):**
   - Saat pembeli menyelesaikan transaksi pembayaran, pesanan tampil di antrean pengemasan.
   - Admin QC mengemas pakaian dengan segel pengaman, memasukkan nomor resi ekspedisi (misal: JNE/SiCepat), dan mengubah status pesanan menjadi `DIKIRIM`.

---

### B. Tutorial Admin Katalog (Kurasi Finansial & Arbitrase)
**Peran:** `AdminKatalog` | **Email:** `katalog@precheck.id`

Admin Katalog bertugas menentukan nilai ekonomi produk konsinyasi dan menangani arbitrase komplain pembeli secara objektif.

1. **Kurasi Harga Konsinyasi Pakaian Lolos QC (`/dashboard/katalog/kurasi`):**
   - Buka menu **Antrean Kurasi**. Seluruh pakaian yang telah diverifikasi `LAYAK` oleh Admin QC akan masuk ke antrean ini.
   - Buka detail kurasi item, telaah grade kualitas dan rekomendasi harga dari sistem.
   - Masukkan nominal harga jual publik (misal: `Rp 250.000`).
   - Sistem secara otomatis menghitung kalkulasi finansial transparan:
     $$\text{Komisi Platform (20\%)} = \text{Rp } 50.000$$
     $$\text{Hak Bersih Mitra (80\%)} = \text{Rp } 200.000$$
   - Klik **Terbitkan ke Katalog**. Pakaian resmi dipublikasikan ke katalog umum dengan status `TERSEDIA`.
2. **Arbitrase Sengketa Komplain Pembeli (`/dashboard/katalog/komplain`):**
   - Jika pembeli menemukan ketidaksesuaian barang dalam 2x24 jam pasca-penerimaan, berkas komplain akan masuk ke antrean arbitrase ini.
   - Bandingkan bukti foto/video pembeli secara berdampingan (*side-by-side*) dengan *Laporan QC Asli* dari gudang.
   - Pilih putusan:
     - **DISETUJUI (Solusi Refund Dana):** Komplain valid karena kelalaian inspeksi gudang. Berkas diteruskan ke Admin Keuangan.
     - **DITOLAK:** Cacat yang dikomplain pembeli telah tercantum jelas dalam Laporan QC sebelum pembelian.

---

### C. Tutorial Admin Keuangan (Verifikasi Mutasi & Eksekusi Refund)
**Peran:** `AdminKeuangan` | **Email:** `keuangan@precheck.id`

Admin Keuangan mengelola integritas kas transaksi, validasi dana masuk dari pembeli, dan pembayaran pengeluaran dana.

1. **Verifikasi Pembayaran Pembeli (`/dashboard/keuangan/pembayaran`):**
   - Pembeli yang checkout memiliki batas waktu pembayaran 24 jam dan mengunggah bukti transfer bank.
   - Admin Keuangan memverifikasi kesesuaian mutasi rekening dengan nominal tagihan.
   - Klik **Verifikasi & Setujui**. Status pesanan berpindah menjadi `DIBAYAR` dan status produk berpindah permanen menjadi `TERJUAL`.
2. **Eksekusi Pengembalian Dana / Refund SoD (`/dashboard/keuangan/refund`):**
   - Menerima berkas komplain yang telah disetujui oleh Admin Katalog.
   - Sesuai prinsip *Separation of Duties (SoD)*, Admin Keuangan melakukan verifikasi nomor rekening pengembalian pembeli dan mengeksekusi transfer bank pengembalian dana.
   - Mengunggah nomor referensi mutasi transfer refund dan menutup status sengketa menjadi `SELESAI`.

---

## 🔄 6. Siklus Hidup Data & State Machine Bisnis

Transisi status diatur secara ketat oleh [state-machine.ts](file:///root/perkuliahan/semester_5/precheck/src/server/lib/state-machine.ts) guna mencegah anomali data:

### A. Siklus Pakaian Konsinyasi (Pengajuan $\rightarrow$ Produk)
```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> DIAJUKAN : Mitra Submit Formulir
    DIAJUKAN --> DIKIRIM : Mitra Input Nomor Resi
    DIAJUKAN --> KEDALUWARSA : Lewat 7 Hari Tanpa Resi (Cron)
    DIKIRIM --> DITERIMA : Admin QC Terima di Gudang
    DITERIMA --> DIPERIKSA : Admin QC Mulai Inspeksi
    DIPERIKSA --> LAYAK : Lolos 8 Aspek & Verifikasi Ganda
    DIPERIKSA --> PERLU_DITINJAU : Butuh Klarifikasi Mitra
    DIPERIKSA --> DITOLAK : Tidak Memenuhi Standar Mutu
    DITOLAK --> DIKEMBALIKAN : Retur Paket ke Mitra
    LAYAK --> DITAYANGKAN : Admin Katalog Kurasi Harga (20/80)
    DITAYANGKAN --> [*]
```

### B. Siklus Pesanan & Transaksi Pembeli
```mermaid
stateDiagram-v2
    [*] --> MENUNGGU_PEMBAYARAN : Pembeli Checkout (Stok Dikunci)
    MENUNGGU_PEMBAYARAN --> DIBATALKAN : Lewat 24 Jam (Cron Revert Stok)
    MENUNGGU_PEMBAYARAN --> MENUNGGU_VERIFIKASI : Pembeli Upload Bukti Bayar
    MENUNGGU_VERIFIKASI --> DIBAYAR : Admin Keuangan Setujui Mutasi
    DIBAYAR --> DIKEMAS : Admin QC Siapkan Paket
    DIKEMAS --> DIKIRIM : Admin QC Input Resi Ekspedisi
    DIKIRIM --> DITERIMA : Pembeli Konfirmasi Paket Tiba
    DIKIRIM --> SELESAI : Lewat 48 Jam Tanpa Komplain (Cron)
    DITERIMA --> SELESAI : Konfirmasi Sesuai (Form Rating Buka)
    DITERIMA --> KOMPLAIN : Pembeli Ajukan Masalah (Max 48 Jam)
    KOMPLAIN --> SELESAI : Refund Selesai Ditransfer (SoD)
    SELESAI --> [*]
```

---

## 🔒 7. Penanganan Konkurensi Stok Tunggal (1-of-1 Inventory)

Karena setiap pakaian *preloved* adalah barang unik dengan kuantitas tepat 1 unit (*one-of-a-kind*), PreCheck menerapkan **Atomic Database Compare-and-Swap** saat checkout:

```sql
UPDATE produk 
SET status = 'DIPESAN', updated_at = NOW() 
WHERE id = :produk_id AND status = 'TERSEDIA';
```

Jika dua pembeli menekan tombol bayar pada milidetik yang sama, transaksi pembeli pertama akan berhasil memperbarui baris, sedangkan query pembeli kedua menghasilkan baris terpengaruh = 0. Sistem secara otomatis melempar `ConflictError (409)`:
> *"Produk sudah dipesan atau tidak tersedia lagi."*

Jika pembeli pertama tidak menyelesaikan pembayaran dalam batas waktu 24 jam, *Cron Job* terjadwal akan mengembalikan status produk dari `DIPESAN` kembali menjadi `TERSEDIA`.

---

## ⏰ 8. Otomasi Terjadwal (Vercel Cron Engine)

PreCheck mengoperasikan background worker terjadwal yang idempoten pada endpoint [GET /api/cron/kedaluwarsa](file:///root/perkuliahan/semester_5/precheck/src/app/api/cron/kedaluwarsa/route.ts) dengan proteksi `Authorization: Bearer ${CRON_SECRET}`:

| Transisi Terjadwal | Batas Waktu | Aksi Otomatis Sistem |
|---|:---:|---|
| **Pengajuan Tanpa Resi** | > 7 Hari | Status pengajuan berubah otomatis menjadi `KEDALUWARSA`. |
| **Pesanan Tidak Dibayar** | > 24 Jam | Status pesanan menjadi `DIBATALKAN` dan stok produk dikembalikan ke `TERSEDIA`. |
| **Penyelesaian Pesanan Otomatis** | > 48 Jam | Pesanan `DIKIRIM` yang melewati masa tenggang 2x24 jam tanpa sengketa komplain otomatis menjadi `SELESAI`. |

Konfigurasi cron otomatis didefinisikan dalam [vercel.json](file:///root/perkuliahan/semester_5/precheck/vercel.json):
```json
{
  "crons": [
    {
      "path": "/api/cron/kedaluwarsa",
      "schedule": "0 * * * *"
    }
  ]
}
```

---

## 🚀 9. Instalasi & Panduan Menjalankan Sistem Lokal

### Prasyarat:
- **Bun Runtime:** $\ge 1.1$ ([https://bun.sh](https://bun.sh))
- **PostgreSQL Database:** $\ge 14$ (Service aktif lokal port 5432 atau Neon/Supabase cloud)

### Langkah Instalasi:

1. **Kloning Repositori:**
   ```bash
   git clone <repository-url>
   cd precheck
   ```

2. **Instalasi Dependensi:**
   ```bash
   bun install
   ```

3. **Konfigurasi Environment Variables:**
   Salin berkas template lingkungan:
   ```bash
   cp .env.example .env
   ```
   Pastikan parameter `.env` terkonfigurasi:
   ```env
   # PostgreSQL Connection URL
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/precheck_db"

   # Auth.js Session Secret
   AUTH_SECRET="precheck_super_secret_session_key_32_characters_min"
   AUTH_URL="http://localhost:3000"
   NEXTAUTH_URL="http://localhost:3000"

   # Vercel Cron Secret
   CRON_SECRET="precheck_cron_secure_token_local"

   # Parameter Finansial Konsinyasi
   DEFAULT_COMMISSION_RATE="0.20"
   MINIMUM_ITEM_PRICE="50000"
   ```

4. **Migrasi Skema Database Drizzle:**
   Pastikan database PostgreSQL telah dibuat (`CREATE DATABASE precheck_db;`), lalu sinkronkan skema:
   ```bash
   bun run db:push
   ```

5. **Inisialisasi Data Akun Seed (5 Peran):**
   Jalankan skrip seed bawaan untuk mengisikan akun `AdminQC`, `AdminKatalog`, `AdminKeuangan`, `Mitra`, dan `Pembeli`:
   ```bash
   bun run db:seed
   ```

6. **Menjalankan Server Pengembangan:**
   ```bash
   bun run dev
   ```
   Aplikasi aktif dan dapat diakses di: **[http://localhost:3000](http://localhost:3000)**.

---

## 🧪 10. Pengujian Otomatis, Keamanan, & Metrik Evaluasi

### Menjalankan Test Suite (Bun Test Native):
```bash
bun test
```
*Hasil Verifikasi Pengujian (34 Tests / 100% Pass):*
- `tests/unit/state-machine.test.ts` $\rightarrow$ 14 pengujian validasi transisi status bisnis.
- `tests/unit/money.test.ts` $\rightarrow$ 3 pengujian akurasi pembagian komisi 20/80 dan integer rupiah.
- `tests/security/idor.test.ts` $\rightarrow$ 5 pengujian isolasi peran RBAC, penegakan SoD, dan anti-IDOR.
- `tests/integration/concurrency.test.ts` $\rightarrow$ 2 pengujian race condition checkout produk stok 1-of-1.
- `tests/e2e/uat-scenarios.test.ts` $\rightarrow$ 10 skenario pengujian penerimaan pengguna (`UAT-01` s.d. `UAT-10`).

### Evaluasi Usability & Aksesibilitas (WCAG 2.1 AA & SUS):
- **System Usability Scale (SUS):** Meraih skor rata-rata **85.5 / 100** (**Grade A / Excellent**, kategori *Promoter*). Rincian perhitungan 10 butir instrumen Likert dapat dilihat pada [SUS_EVALUATION_REPORT.md](file:///root/perkuliahan/semester_5/precheck/docs/SUS_EVALUATION_REPORT.md).
- **Aksesibilitas WCAG 2.1 AA:** Memenuhi standar rasio kontras teks $\ge 4.5:1$, navigasi penuh via keyboard (*focus-visible ring*), atribut semantik ARIA pada pembaca layar (*screen reader*), dan target sentuh mobile $\ge 44 \times 44$ px.

### Verifikasi Typecheck & Build Produksi:
```bash
bun x tsc --noEmit && bun run build
```
- Status: `41/41 Pages Static/Dynamic Compiled Successfully` (Exit Code 0).

---

## ⚖️ Lisensi & Tanggung Jawab

Dikembangkan sebagai implementasi proyek konsinyasi pakaian bekas terverifikasi untuk tugas mata kuliah Semester 5. Seluruh kode backend dan frontend dilindungi di bawah lisensi institusi akademik terkait.
