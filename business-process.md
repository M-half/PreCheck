# Business Process — PreCheck

> Platform E-Business Pakaian Preloved Berbasis Konsinyasi dengan Sistem Double Verification

| Atribut | Isi |
|---|---|
| **Fase** | 0 — Analisis Proses Bisnis & Alur Operasional |
| **Versi Dokumen** | 1.0 (Diselaraskan dengan PRD v0.2 & Dokumen Prompt) |
| **Tanggal Pembaruan** | 28 November 2026 |
| **Status** | APPROVED — Siap Implementasi |
| **Dokumen Terkait** | `prd.md` v0.2, `PROMPT_BACKEND.md`, `PROMPT_FRONTEND.md`, `PUBLIC_PROMPT_FRONTEND.md`, `scrum.md` |
| **Tech Stack** | Next.js 16 (App Router), Bun, Route Handlers, PostgreSQL (Neon), Drizzle ORM, Auth.js (v5), TailwindCSS v4 + shadcn/ui, Vercel |

---

## 1. Aktor dan Peran Sistem

Aplikasi menggunakan lima peran akun pengguna (**CamelCase** sesuai `user_role` pgEnum) ditambah pengunjung publik (Tamu) dan proses otomatis (Sistem/Cron):

| Aktor / Peran | Tipe | Tanggung Jawab & Aktivitas Utama |
|---|---|---|
| **`Mitra`** | Pengguna Primer (Konsinyor) | Mengajukan pakaian preloved (data jenis, merek, ukuran, bahan, warna, kelengkapan, kebersihan, catatan cacat, deklarasi benar, dan foto awal); mengirim pakaian fisik ke gudang PreCheck & menginput nomor resi; melengkapi data/dokumen digital jika diminta; memantau riwayat status pakaian; menerima pengembalian jika ditolak. |
| **`AdminQC`** | Pengguna Operasional (Inspeksi Fisik) | Mencatat penerimaan paket fisik di gudang beserta kondisi kemasan; memverifikasi kelengkapan data & dokumen digital; melaksanakan Quality Check (QC) fisik terstandar & foto baku; mengisi matriks perbandingan *Double Verification*; menerbitkan keputusan kelayakan (`LAYAK`, `PERLU_DITINJAU`, `DITOLAK`); mengurus retur fisik barang ditolak; mengemas (*DIKEMAS*) dan mengirim (*DIKIRIM*) pesanan pembeli. |
| **`AdminKatalog`** | Pengguna Operasional (Katalog & Sengketa) | Menetapkan nilai konsinyasi mitra dan harga jual produk dengan kalkulator komisi; mempublikasikan produk ke katalog publik (`DITAYANGKAN`); mengelola penayangan atau penurunan produk; meninjau dan memutuskan sengketa komplain pembeli; melakukan moderasi ulasan. |
| **`AdminKeuangan`** | Pengguna Operasional (Finansial) | Memverifikasi pembayaran simulasi dari pembeli; mengeksekusi pencairan *refund* dana untuk komplain yang disetujui; mengelola buku besar (*ledger*), komisi konsinyasi, dan simulasi payout mitra (R2). |
| **`Pembeli`** | Pengguna Primer (Konsumen) | Menjelajahi katalog pakaian, memeriksa laporan hasil QC transparan; memasukkan barang ke keranjang (*cart*); melakukan reservasi checkout 24 jam; mengirim konfirmasi pembayaran simulasi; memantau pelacakan pengiriman simulasi; mengonfirmasi penerimaan barang; mengajukan komplain (dalam jendela waktu 2x24 jam); memberikan rating dan ulasan. |
| **Tamu** | Pengunjung Tanpa Akun | Menjelajahi beranda, katalog publik, detail produk, ringkasan laporan QC, panduan cara kerja, dan halaman kebijakan. Wajib login/daftar untuk menggunakan keranjang dan checkout. |
| **Sistem (Cron)** | Layanan Terjadwal | Menjalankan transisi status otomatis berbasis waktu: kedaluwarsa pengiriman fisik mitra (7 hari), kedaluwarsa reservasi pesanan (24 jam), dan penyelesaian pesanan otomatis (2x24 jam setelah barang tiba tanpa komplain). |

### Pemisahan Tugas (*Separation of Duties - SoD*):
1. Pengguna yang menetapkan keputusan QC untuk suatu pengajuan **tidak boleh** menetapkan harga jual atau mempublikasikan produk yang sama.
2. Pengguna yang meninjau dan memutuskan komplain pembeli **tidak boleh** mengeksekusi proses *refund* dananya.
3. Setiap pengguna memiliki tepat **satu peran**. Akun staf internal dibuat melalui skrip database seed.

---

## 2. Alur Proses Bisnis End-to-End

```mermaid
flowchart TD
  subgraph M["Mitra"]
    M1["1. Registrasi / Login Akun Mitra"]
    M2["2. Ajukan Pakaian (Data, Foto Awal, Deklarasi Benar)"]
    M3["3. Kirim Fisik ke Gudang PreCheck & Input Resi"]
    M4["4. Lengkapi Data / Dokumen Digital (Jika Diminta)"]
    M5["5. Terima Notifikasi Penolakan & Pengembalian Fisik"]
  end

  subgraph AQC["AdminQC"]
    Q1["6. Terima Paket Fisik & Catat Kondisi Kemasan"]
    Q2{"7. Verifikasi Data & Dokumen Lengkap?"}
    Q3["8. Quality Check Fisik & Dokumentasi Foto Baku"]
    Q4["9. Double Verification: Deklarasi vs Temuan Fisik"]
    Q5{"10. Keputusan Kelayakan QC"}
    Q6["11. Input Resi Retur Barang Ditolak"]
    Q7["18. Kemas & Kirim Pesanan Pembeli (Input Resi)"]
  end

  subgraph AKAT["AdminKatalog"]
    K1["12. Tetapkan Nilai Konsinyasi & Harga Jual"]
    K2["13. Publikasikan Produk ke Katalog (TERSEDIA)"]
    K3["22. Tinjau & Putuskan Komplain Pembeli"]
  end

  subgraph PB["Pembeli"]
    P1["14. Jelajah Katalog & Periksa Laporan Hasil QC"]
    P2["15. Masukkan ke Keranjang & Checkout (Reservasi 24 Jam)"]
    P3["16. Kirim Konfirmasi Pembayaran Simulasi"]
    P4["19. Terima Pakaian Fisik"]
    P5{"20. Kondisi Sesuai Laporan QC?"}
    P6["21a. Konfirmasi Selesai & Beri Ulasan/Rating"]
    P7["21b. Ajukan Komplain + Bukti (Maks 2x24 Jam)"]
  end

  subgraph AKEU["AdminKeuangan"]
    E1{"17. Verifikasi Pembayaran Simulasi"}
    E2["23. Eksekusi Pencairan Refund Pembeli"]
    E3["24. Pembukuan Ledger & Payout Mitra (R2)"]
  end

  M1 --> M2 --> M3 --> Q1 --> Q2
  Q2 -->|"Tidak Lengkap"| M4 --> Q2
  Q2 -->|"Lengkap"| Q3 --> Q4 --> Q5
  Q5 -->|"PERLU DITINJAU"| Q3
  Q5 -->|"DITOLAK"| Q6 --> M5
  Q5 -->|"LAYAK"| K1 --> K2
  K2 --> P1 --> P2 --> P3 --> E1
  E1 -->|"Ditolak"| P3
  E1 -->|"Terverifikasi"| Q7 --> P4 --> P5
  P5 -->|"Ya / Lewat 48 Jam"| P6 --> E3
  P5 -->|"Tidak Sesuai"| P7 --> K3
  K3 -->|"Disetujui"| E2
  K3 -->|"Ditolak"| P6
```

---

## 3. Diagram State Machine & Transisi Entitas

### 3.1 Status Pengajuan Pakaian (`pengajuan_status`)

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Mitra mengisi form
    DRAFT --> DIAJUKAN: Mitra submit (lengkap + deklarasi)
    DRAFT --> DIBATALKAN: Mitra membatalkan
    DIAJUKAN --> DIBATALKAN: Mitra membatalkan (sebelum kirim)
    DIAJUKAN --> DIKIRIM: Mitra input nomor resi
    DIAJUKAN --> KEDALUWARSA: Tidak dikirim dalam 7 hari (Cron)
    DIKIRIM --> DITERIMA: AdminQC mencatat penerimaan paket
    DITERIMA --> PERLU_DILENGKAPI: AdminQC menandai data/dokumen kurang
    PERLU_DILENGKAPI --> DITERIMA: Mitra melengkapi dokumen digital
    DITERIMA --> DIPERIKSA: Data lengkap, QC fisik dimulai
    DIPERIKSA --> LAYAK: Keputusan lolos QC
    DIPERIKSA --> PERLU_DITINJAU: Butuh pemeriksaan lanjutan
    DIPERIKSA --> DITOLAK: Tidak memenuhi kriteria penerimaan
    PERLU_DITINJAU --> DIPERIKSA: Pemeriksaan ulang
    PERLU_DITINJAU --> LAYAK: Keputusan akhir layak
    PERLU_DITINJAU --> DITOLAK: Keputusan akhir tolak
    DITOLAK --> DIKEMBALIKAN: AdminQC mengirim balik fisik pakaian
    LAYAK --> DITAYANGKAN: AdminKatalog menetapkan harga & buat produk
    DITAYANGKAN --> [*]
    DIKEMBALIKAN --> [*]
    DIBATALKAN --> [*]
    KEDALUWARSA --> [*]
```

### 3.2 Status Produk Katalog (`produk_status`)
- `TERSEDIA`: Produk aktif di katalog publik dan siap dibeli.
- `DIPESAN`: Produk sedang direservasi di keranjang/checkout pembeli (stok pakaian = 1).
- `TERJUAL`: Pembayaran simulasi telah diverifikasi sukses oleh AdminKeuangan.
- `DITURUNKAN`: Dinonaktifkan dari katalog oleh AdminKatalog.
- `DIKEMBALIKAN`: Pakaian dikembalikan ke mitra pemiliknya.

Transisi:
- `TERSEDIA` → `DIPESAN` (Saat pembeli melakukan checkout; dilindungi database lock).
- `DIPESAN` → `TERSEDIA` (Jika reservasi pesanan dibatalkan atau kedaluwarsa 24 jam).
- `DIPESAN` → `TERJUAL` (Saat status pembayaran pesanan diverifikasi oleh AdminKeuangan).
- `TERSEDIA` → `DITURUNKAN` (Aksi AdminKatalog).
- `DITURUNKAN` → `DIKEMBALIKAN` (Saat barang dikirim balik ke mitra oleh AdminQC).

### 3.3 Status Pesanan (`pesanan_status`)

| Dari Status | Ke Status | Aktor | Kondisi / Aturan Bisnis |
|---|---|---|---|
| `—` | `MENUNGGU_PEMBAYARAN` | `Pembeli` | Checkout berhasil; seluruh produk direservasi, `expires_at = now + 24 jam`. |
| `MENUNGGU_PEMBAYARAN` | `MENUNGGU_VERIFIKASI` | `Pembeli` | Pembeli menekan aksi "Bayar (simulasi)" dengan mengisi data bukti bayar. |
| `MENUNGGU_VERIFIKASI` | `DIBAYAR` | `AdminKeuangan` | AdminKeuangan menyetujui validitas transfer simulasi. |
| `MENUNGGU_VERIFIKASI` | `MENUNGGU_PEMBAYARAN` | `AdminKeuangan` | AdminKeuangan menolak bukti bayar (sebelum pesanan lewat 24 jam). |
| `MENUNGGU_PEMBAYARAN` | `DIBATALKAN` | `Pembeli` | Pembeli membatalkan pesanan secara mandiri; produk kembali `TERSEDIA`. |
| `MENUNGGU_PEMBAYARAN` | `KEDALUWARSA` | `Sistem (Cron)` | Batas waktu 24 jam habis tanpa pembayaran; produk kembali `TERSEDIA`. |
| `DIBAYAR` | `DIKEMAS` | `AdminQC` | AdminQC mencetak label dan menyiapkan kemasan pesanan. |
| `DIKEMAS` | `DIKIRIM` | `AdminQC` | AdminQC memasukkan nomor resi simulasi pengiriman ekspedisi. |
| `DIKIRIM` | `DITERIMA` | `Pembeli` / `Sistem` | Pembeli mengonfirmasi penerimaan paket atau simulasi kurir tiba. Jendela 2x24 jam aktif. |
| `DITERIMA` | `SELESAI` | `Pembeli` / `Sistem` | Pembeli klik konfirmasi "Sesuai", atau otomatis oleh Cron setelah 2x24 jam tanpa komplain. |
| `DITERIMA` | `KOMPLAIN` | `Pembeli` | Pembeli mengajukan komplain ketidaksesuaian barang dalam batas 2x24 jam disertai bukti. |
| `KOMPLAIN` | `DIKEMBALIKAN` | `AdminKeuangan` | Komplain disetujui AdminKatalog dan refund dana dieksekusi AdminKeuangan. |
| `KOMPLAIN` | `SELESAI` | `AdminKatalog` | Komplain ditolak AdminKatalog setelah diverifikasi dengan arsip dokumentasi QC. |

---

## 4. Standar dan Kriteria Pemeriksaan QC Pakaian

### 4.1 Atribut Pakaian (`jenis_pakaian` pgEnum)
Pakaian yang diterima PreCheck mencakup:
- `KAOS`, `KEMEJA`, `CELANA`, `JAKET`, `HOODIE`, `LAINNYA` (khusus dewasa).
- Atribut pengajuan: jenis pakaian, merek (opsional jika polos), ukuran label, jenis bahan kain, warna dominan, kelengkapan komponen (kancing, ritsleting, tali), kondisi kebersihan fisik, deklarasi cacat bawaan, serta persetujuan klausul kebenaran data (*deklarasi_benar*).

### 4.2 Kriteria Checklist Inspeksi Fisik

| Aspek Pemeriksaan | Detail yang Diperiksa oleh AdminQC | Bukti yang Wajib Diunggah |
|---|---|---|
| **Kondisi Bahan** | Kualitas serat kain, ketebalan, kelapukan bahan | Foto makro tekstur bahan + catatan inspeksi |
| **Noda** | Keberadaan noda kotor, noda minyak, noda tinta | Foto close-up setiap titik noda + penanda lokasi |
| **Perubahan Warna** | Tingkat kepudaran kain, luntur, perubahan warna kuning/noda keringat | Foto area pudar (kerah, ketiak, manset) |
| **Keutuhan Jahitan** | Jahitan lepas, benang bertumpuk, jahitan putus | Foto close-up jahitan bermasalah |
| **Sobekan / Lubang** | Lubang akibat ngengat, sobekan kain | Foto close-up lubang disertai skala perbandingan |
| **Kesesuaian Ukuran** | Kesesuaian ukuran pada label dengan deklarasi mitra | Foto label ukuran fisik + catatan kesesuaian |
| **Kebersihan Terlihat** | Kebersihan kasat mata, aroma tidak wajar | Catatan kondisi fisik kebersihan |
| **Kelengkapan Komponen**| Kancing lengkap/pecah, fungsionalitas ritsleting, tali serut | Foto komponen kancing dan ritsleting |

### 4.3 Foto Wajib Dokumentasi QC
1. Foto tampak depan pakaian secara utuh (*flat lay* atau gantung).
2. Foto tampak belakang pakaian secara utuh.
3. Foto jelas label merek dan label petunjuk ukuran/perawatan.
4. Foto close-up terinci untuk **setiap bagian yang bercacat** (noda/robekan/pudar).

### 4.4 Matriks Verifikasi Ganda (*Double Verification Matrix*)
AdminQC mencocokkan setiap poin deklarasi mitra dengan temuan fisik:
- Setiap atribut dicatat dalam tabel `verifikasi_ganda`: `atribut`, `nilai_deklarasi_mitra`, `nilai_temuan_qc`, `is_match` (boolean), dan `catatan_deviasi`.
- Keputusan kelayakan QC tidak dapat disimpan sebelum **seluruh atribut memiliki baris perbandingan lengkap**.

### 4.5 Klausul Penafian Wajib (*QC Disclaimer*):
Pada setiap laporan QC yang ditampilkan kepada Pembeli maupun Mitra, wajib mencantumkan klausul teks standar:
> *"Pemeriksaan hanya mencakup kondisi fisik pakaian yang dapat diamati dan bukan jaminan bebas dari mikroorganisme atau penyakit kulit."*

---

## 5. Aturan Keuangan dan Transaksi

1. **Format Mata Uang:** Seluruh nominal disimpan dan dihitung dalam **bilangan bulat Rupiah (integer Rupiah)** tanpa desimal.
2. **Penetapan Harga:**
   - Dilakukan oleh `AdminKatalog` setelah barang berstatus `LAYAK`.
   - `harga_jual` > 0, `nilai_konsinyasi` > 0, dan `nilai_konsinyasi < harga_jual` (CHECK constraint database).
   - Batas harga jual minimum: Rp50.000 `[ASUMSI]`.
   - Komisi platform konsinyasi default: 20% `[ASUMSI]` (`nilai_konsinyasi = harga_jual * 80%`).
3. **Ongkos Kirim:** Seluruh ongkos kirim (pengiriman mitra ke PreCheck dan retur barang) ditanggung oleh Mitra `[ASUMSI]`.
4. **Stok Tunggal (Stock = 1):**
   - Setiap pakaian preloved adalah unit unik.
   - Penambahan barang ke keranjang tidak menjamin reservasi; reservasi terjadi saat checkout.
   - Jika saat checkout barang telah dipesan orang lain, sistem mengembalikan status `409 Conflict`.
5. **Simulasi Transaksi:**
   - Pembeli memilih metode transfer bank simulasi dan mengirim konfirmasi.
   - Status pesanan berpindah ke `MENUNGGU_VERIFIKASI`.
   - `AdminKeuangan` memeriksa antrean verifikasi pembayaran untuk menyetujui (`DIBAYAR`) atau menolak pembayaran.

---

## 6. Audit Log dan Keamanan

1. **Jejak Audit Tak-Ubah (*Immutable Audit Log*):**
   - Setiap keputusan penting atau perubahan status yang dilakukan oleh Admin (`AdminQC`, `AdminKatalog`, `AdminKeuangan`) wajib dicatat ke tabel `audit_log` dalam transaksi basis data yang sama.
   - Informasi yang dicatat: ID Aktor, Entitas (pengajuan, produk, pesanan, komplain), Status Awal, Status Tujuan, Catatan Alasan, dan Timestamp.
2. **Hak Privasi Dokumen:**
   - Data pribadi mitra (nomor kontak, alamat) tidak boleh ditampilkan pada antarmuka publik maupun pembeli.
   - Dokumen pendukung mitra hanya dapat diakses oleh staf Admin berwenang.
3. **Keandalan Cron:**
   - Endpoint `/api/cron/*` diproteksi menggunakan Bearer token `CRON_SECRET` dan dirancang idempoten.
