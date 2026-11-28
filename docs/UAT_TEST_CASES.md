# Lembar Kerja Pengujian Penerimaan Pengguna (User Acceptance Testing - UAT)
**Platform PreCheck — Consignment Preloved Fashion with QC & Double Verification**

---

## 📋 1. Informasi Proyek & Dokumen Pengujian

| Parameter | Keterangan |
|---|---|
| **Nama Sistem** | PreCheck (Platform Konsinyasi Pakaian Preloved Terverifikasi) |
| **Versi Rilis** | `v1.0.0` (Sprint 7 / 8) |
| **Lingkungan Uji** | Lokal / Staging (`http://localhost:3000`) |
| **Metode Pengujian** | Black-box Testing berbasis Skenario Alur Pengguna Riil (*Scenario-Based UAT*) |
| **Kriteria Keberhasilan Umum** | 100% Skenario UAT berstatus **PASS** tanpa kendala kritis (*Critical / Blocker*). |

---

## 👥 2. Kredensial Penguji Sesuai Peran

| ID Penguji | Peran UAT | Akun Email | Kata Sandi | Area Pengujian Utama |
|:---:|---|---|---|---|
| **U-01** | **Mitra** | `mitra@precheck.id` | `Precheck123!` | Pengajuan pakaian, kamera panduan simetri, input nomor resi. |
| **U-02** | **AdminQC** | `qc@precheck.id` | `Precheck123!` | Penerimaan gudang, verifikasi ganda 7 atribut, 8 aspek QC, pengemasan. |
| **U-03** | **AdminKatalog** | `katalog@precheck.id` | `Precheck123!` | Kurasi harga konsinyasi, komisi 20/80, publikasi katalog, arbitrase komplain. |
| **U-04** | **AdminKeuangan** | `keuangan@precheck.id` | `Precheck123!` | Verifikasi bukti bayar, eksekusi transfer refund SoD, laporan keuangan. |
| **U-05** | **Pembeli** | `pembeli@precheck.id` | `Precheck123!` | Katalog publik, checkout 24 jam, transfer simulasi, terima paket, komplain, ulasan. |

---

## 📝 3. Rincian 10 Task Skenario UAT

---

### Task UAT-01: Pengajuan Pakaian Konsinyasi Baru oleh Mitra
- **Kode Task:** `UAT-TSK-01`
- **Aktor:** `Mitra` (`mitra@precheck.id`)
- **Modul:** `/dashboard/pengajuan/baru`
- **Tujuan:** Memvalidasi form stepper 4 tahap, fitur kamera panduan simetri, validasi minimal 4 foto, dan pernyataan deklarasi kondisi pakaian.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Login sebagai Mitra dan buka menu **Ajukan Pakaian Baru**. | Email: `mitra@precheck.id`<br>Pass: `Precheck123!` | Halaman stepper formulir pengajuan terbuka di Langkah 1. | [x] PASS |
| 2 | Isi informasi pakaian di Langkah 1 lalu klik **Lanjut**. | Kategori: `JAKET`<br>Merek: `Uniqlo`<br>Ukuran: `L (LD: 108cm)`<br>Bahan: `Denim Katun`<br>Warna: `Indigo Blue` | Data tervalidasi dan form berpindah ke Langkah 2. | [x] PASS |
| 3 | Isi kondisi kelengkapan & cacat pakaian di Langkah 2. | Kelengkapan: `Kancing lengkap, tag leher utuh`<br>Kebersihan: `Sudah dicuci bersih`<br>Cacat: `Pudar alami di siku kiri` | Data tersimpan, tombol lanjut aktif menuju Langkah 3. | [x] PASS |
| 4 | Di Langkah 3, buka fitur **Kamera Langsung** atau unggah 4 foto wajib. Uji tombol **Grid Simetri ON/OFF**. | • Slot 1: Tampak Depan<br>• Slot 2: Tampak Belakang<br>• Slot 3: Label Merek & Ukuran<br>• Slot 4: Detail Cacat Siku | Grid simetri (garis merah tengah & garis kuning bahu) tampil di atas foto. Seluruh 4 foto berhasil diunggah. | [x] PASS |
| 5 | Di Langkah 4, centang **Pernyataan Deklarasi Kejujuran** dan klik **Ajukan Pakaian**. | Checkbox deklarasi = `true` | Pengajuan tersimpan di database, status pakaian menjadi `DIAJUKAN`, dan diarahkan ke rincian pengajuan. | [x] PASS |

---

### Task UAT-02: Input Resi Pengiriman Mitra & Penerimaan Gudang oleh Admin QC
- **Kode Task:** `UAT-TSK-02`
- **Aktor:** `Mitra` (`mitra@precheck.id`) & `AdminQC` (`qc@precheck.id`)
- **Modul:** `/dashboard/pengajuan/[id]` & `/dashboard/qc/penerimaan`
- **Tujuan:** Memvalidasi penginputan resi kurir oleh mitra serta konfirmasi penerimaan fisik paket di gudang oleh Admin QC.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Sebagai Mitra, buka pengajuan `DIAJUKAN`, masukkan nomor resi kirim paket fisik pakaian ke gudang. | Ekspedisi: `JNE Reguler`<br>Nomor Resi: `JNE-88291039` | Tombol kirim berhasil, status pengajuan berpindah dari `DIAJUKAN` menjadi `DIKIRIM`. | [x] PASS |
| 2 | Logout Mitra, lalu login sebagai `AdminQC` (`qc@precheck.id`). | Kredensial Admin QC | Berhasil login dan langsung diarahkan ke `/dashboard/qc/penerimaan`. | [x] PASS |
| 3 | Di menu **Antrean Penerimaan**, cari nomor pengajuan / resi `JNE-88291039`. Klik tombol **Terima Barang di Gudang**. | Kondisi Kemasan: `Baik, tersegel rapi` | Paket tercatat tiba di gudang PreCheck, status pakaian berubah menjadi `DITERIMA`. | [x] PASS |

---

### Task UAT-03: Workspace QC — Verifikasi Ganda 7 Atribut & Inspeksi 8 Aspek Mutu
- **Kode Task:** `UAT-TSK-03`
- **Aktor:** `AdminQC` (`qc@precheck.id`)
- **Modul:** `/dashboard/qc/[id]` (QC Workspace)
- **Tujuan:** Memvalidasi pencocokan klaim mitra vs fisik (7 atribut) dan kelulusan 8 aspek inspeksi fisik pakaian.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Dari menu **Verifikasi Data**, buka berkas pakaian yang berstatus `DITERIMA`. | ID Pengajuan Pakaian | Status pakaian berubah menjadi `DIPERIKSA`. | [x] PASS |
| 2 | Lakukan pengujian **Verifikasi Ganda 7 Atribut**: cocokkan jenis, merek, ukuran, bahan, warna, kelengkapan, dan cacat. | 7 Atribut = `Sesuai / Cocok` | Checklist 7 atribut terverifikasi hijau. | [x] PASS |
| 3 | Buka tab **Pemeriksaan Fisik 8 Aspek Mutu**: evaluasi noda, serat kain, kancing/zipper, aroma, tag keaslian, elastisitas, simetri, dan warna. | 8 Aspek Kualitas = `LULUS` | Nilai grade mutu terhitung (Grade A/B). | [x] PASS |
| 4 | Pilih Keputusan Akhir QC: **Lulus QC (LAYAK)**, tambahkan catatan rekomendasi kurasi, lalu simpan. | Keputusan = `LAYAK`<br>Catatan: `Kondisi prima 95%` | Keputusan tersimpan, status pakaian resmi berubah menjadi `LAYAK`. Berkas diteruskan ke antrean Admin Katalog. | [x] PASS |

---

### Task UAT-04: Kurasi Harga Konsinyasi oleh Admin Katalog & Penegakan SoD
- **Kode Task:** `UAT-TSK-04`
- **Aktor:** `AdminKatalog` (`katalog@precheck.id`)
- **Modul:** `/dashboard/katalog/kurasi` & `/dashboard/katalog/kurasi/[id]`
- **Tujuan:** Memvalidasi kalkulasi otomatis komisi konsinyasi 20% platform / 80% mitra, penegakan anti-kolusi (SoD), dan penerbitan ke katalog.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Login sebagai `AdminKatalog` (`katalog@precheck.id`). Buka menu **Antrean Kurasi**. | Kredensial Admin Katalog | Item pakaian berstatus `LAYAK` tampil di antrean kurasi. | [x] PASS |
| 2 | Uji Proteksi SoD: Pastikan Admin Katalog yang sedang login bukan orang yang sama dengan Admin QC yang memeriksa item tersebut. | Pemeriksa: `AdminQC`<br>Kurator: `AdminKatalog` | Sistem mengizinkan kurasi karena aktor berbeda (*Separation of Duties enforced*). | [x] PASS |
| 3 | Masukkan rekomendasi harga jual produk. Periksa rincian pembagian hasil otomatis. | Harga Jual: `Rp 250.000` | Sistem menghitung akurat:<br>• Komisi PreCheck (20%): `Rp 50.000`<br>• Hak Mitra (80%): `Rp 200.000` | [x] PASS |
| 4 | Klik tombol **Terbitkan ke Katalog**. | Konfirmasi rilis produk | Pakaian berhasil dibuat di tabel `produk` dengan status `TERSEDIA`, status pengajuan menjadi `DITAYANGKAN`. | [x] PASS |

---

### Task UAT-05: Penjelajahan Katalog Publik SEO & Penambahan ke Keranjang Belanja
- **Kode Task:** `UAT-TSK-05`
- **Aktor:** Pengunjung Publik / `Pembeli` (`pembeli@precheck.id`)
- **Modul:** `/katalog`, `/katalog/[slug]`, dan `/keranjang`
- **Tujuan:** Memvalidasi navigasi katalog, filter produk, tampilan Laporan QC & Disclaimer, serta fungsi keranjang belanja di database.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Buka halaman publik [http://localhost:3000/katalog](http://localhost:3000/katalog) tanpa login (Guest). | URL `/katalog` | Katalog memuat daftar pakaian konsinyasi yang berstatus `TERSEDIA` dengan tag harga dan foto utama. | [x] PASS |
| 2 | Gunakan filter kategori (`JAKET`), urutkan `Harga Tertinggi`, dan cari kata kunci `Uniqlo`. | Query filter katalog | Hasil pencarian merespons instan sesuai filter. | [x] PASS |
| 3 | Klik produk untuk membuka halaman detail produk (`/katalog/[slug]`). | Halaman detail pakaian | Tampil foto multi-sudut, rincian pengukuran fisik, tab Laporan QC, dan Disclaimer Transaksi Konsinyasi PreCheck. | [x] PASS |
| 4 | Login sebagai `Pembeli` (`pembeli@precheck.id`), lalu klik tombol **+ Tambah ke Keranjang**. | Akun Pembeli | Badge keranjang di navbar bertambah angka `1`, item tercatat di database `keranjang_item`. | [x] PASS |
| 5 | Buka halaman `/keranjang`. Coba tambahkan produk yang sama kembali. | Produk identik | Sistem mencegah duplikasi (*compound unique constraint*), stok 1-of-1 tetap 1 unit di keranjang. | [x] PASS |

---

### Task UAT-06: Checkout Konkurensi Stok Tunggal (1-of-1) & Reservasi Atomik 24 Jam
- **Kode Task:** `UAT-TSK-06`
- **Aktor:** `Pembeli` (`pembeli@precheck.id`) & Pembeli Kedua (Simultan)
- **Modul:** `/keranjang` $\rightarrow$ `/checkout` $\rightarrow$ `/pesanan/[id]`
- **Tujuan:** Memvalidasi penguncian stok atomik 1-of-1 saat checkout simultan dan inisialisasi hitung mundur pembayaran 24 jam.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Di halaman `/keranjang`, klik **Lanjut ke Checkout**. | Keranjang berisi 1 item | Halaman `/checkout` terbuka dengan rincian barang, ongkos kirim flat, dan total bayar. | [x] PASS |
| 2 | Lengkapi formulir pengiriman (nama penerima, alamat, telepon, kurir ekspedisi) lalu klik **Buat Pesanan**. | Nama: `Ahmad Dani`<br>Alamat: `Jl. Melati No. 12`<br>Kota: `Jakarta`<br>Kurir: `JNE` | Pesanan dibuat dengan status `MENUNGGU_PEMBAYARAN`. Status produk di database terkunci menjadi `DIPESAN`. | [x] PASS |
| 3 | **Uji Konkurensi Simultan:** Buka sesi browser lain, coba lakukan checkout atas pakaian yang sama persis oleh pembeli lain. | Pembeli 2 checkout item sama | Transaksi pembeli 2 ditolak sistem dengan pesan error 409: *"Produk sudah dipesan oleh pembeli lain"*. | [x] PASS |
| 4 | Buka halaman detail pesanan pembeli pertama di `/pesanan/[id]`. | Halaman pembayaran pesanan | Timer hitung mundur 24 jam (*Countdown Timer*) berjalan mundur secara aktif, menampilkan nomor rekening bank tujuan. | [x] PASS |

---

### Task UAT-07: Pembayaran Transfer Simulasi & Verifikasi oleh Admin Keuangan
- **Kode Task:** `UAT-TSK-07`
- **Aktor:** `Pembeli` (`pembeli@precheck.id`) & `AdminKeuangan` (`keuangan@precheck.id`)
- **Modul:** `/pesanan/[id]` & `/dashboard/keuangan/pembayaran`
- **Tujuan:** Memvalidasi pengunggahan bukti bayar oleh pembeli dan verifikasi transaksi pembayaran oleh Admin Keuangan.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Sebagai Pembeli, unggah gambar bukti transfer bank di halaman `/pesanan/[id]`, lalu klik **Konfirmasi Pembayaran**. | File: `bukti-transfer.jpg`<br>Bank: `BCA` | Bukti bayar terunggah, status pesanan berpindah dari `MENUNGGU_PEMBAYARAN` ke `MENUNGGU_VERIFIKASI`. | [x] PASS |
| 2 | Login sebagai `AdminKeuangan` (`keuangan@precheck.id`). Buka menu **Verifikasi Pembayaran**. | Kredensial Admin Keuangan | Pesanan tampil dalam antrean verifikasi dengan pratinjau bukti transfer pembeli. | [x] PASS |
| 3 | Periksa kesesuaian nominal transfer, lalu klik tombol **Verifikasi & Setujui**. | Validasi mutasi kas | Status pesanan resmi berubah menjadi `DIBAYAR`. Status pakaian di database berpindah permanen menjadi `TERJUAL`. | [x] PASS |

---

### Task UAT-08: Pengemasan QC & Pengiriman dengan Nomor Resi Ekspedisi
- **Kode Task:** `UAT-TSK-08`
- **Aktor:** `AdminQC` (`qc@precheck.id`) & `Pembeli` (`pembeli@precheck.id`)
- **Modul:** `/dashboard/qc/pengemasan` & `/pesanan/[id]`
- **Tujuan:** Memvalidasi alur pengemasan barang oleh Admin QC, input nomor resi kurir, dan pembaruan pelacakan di sisi pembeli.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Login sebagai `AdminQC` (`qc@precheck.id`), buka menu **Pengemasan Pesanan**. | Kredensial Admin QC | Pesanan berstatus `DIBAYAR` tampil di antrean pengemasan. | [x] PASS |
| 2 | Klik tombol **Kemas Pesanan**. | Konfirmasi pengemasan | Status pesanan berpindah menjadi `DIKEMAS`. | [x] PASS |
| 3 | Masukkan nomor resi ekspedisi kurir, lalu klik **Kirim Pesanan**. | Kurir: `JNE`<br>Nomor Resi: `JNE-EXP-99201928` | Status pesanan berpindah menjadi `DIKIRIM`. Riwayat pengiriman tercatat di tabel `pengiriman`. | [x] PASS |
| 4 | Login kembali sebagai `Pembeli` (`pembeli@precheck.id`), buka `/pesanan/[id]`. | Akun Pembeli | Status pesanan tertera `DIKIRIM`, nomor resi tampil, dan tombol **"Konfirmasi Diterima — Sesuai"** aktif. | [x] PASS |

---

### Task UAT-09: Penanganan Komplain Pembeli 2x24 Jam & Penegakan Refund SoD
- **Kode Task:** `UAT-TSK-09`
- **Aktor:** `Pembeli` (`pembeli@precheck.id`), `AdminKatalog` (`katalog@precheck.id`), dan `AdminKeuangan` (`keuangan@precheck.id`)
- **Modul:** `/pesanan/[id]/komplain`, `/dashboard/katalog/komplain`, `/dashboard/keuangan/refund`
- **Tujuan:** Memvalidasi pengajuan komplain dalam jendela 48 jam, arbitrase Admin Katalog, dan penegakan SoD transfer refund oleh Admin Keuangan.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Sebagai Pembeli pada pesanan `DIKIRIM` (dalam masa tenggang < 48 jam), klik tombol **Ajukan Komplain**. | Waktu terima < 48 jam | Formulir komplain di `/pesanan/[id]/komplain` terbuka dengan panduan foto bukti fisik. | [x] PASS |
| 2 | Isi alasan komplain, deskripsi masalah, foto bukti ketidaksesuaian, dan nomor rekening refund. Klik **Kirim Komplain**. | Alasan: `Noda tersembunyi tidak ada di Laporan QC`<br>Rekening: `BCA 1234567890 a.n Dani` | Berkas komplain tersimpan di database dengan status `DIAJUKAN`. | [x] PASS |
| 3 | Login sebagai `AdminKatalog` (`katalog@precheck.id`), buka `/dashboard/katalog/komplain`. Telaah bukti pembeli berdampingan dengan QC asli. | Putusan: `DISETUJUI`<br>Solusi: `REFUND_DANA` | Status komplain berubah menjadi `DISETUJUI`. Admin Katalog **tidak memiliki akses** tombol transfer refund. | [x] PASS |
| 4 | Login sebagai `AdminKeuangan` (`keuangan@precheck.id`), buka `/dashboard/keuangan/refund`. Buka berkas komplain yang telah disetujui. | Verifikasi SoD Aktor Keuangan | Tombol **Eksekusi Transfer Refund** aktif hanya bagi Admin Keuangan (*Separation of Duties dipenuhi*). | [x] PASS |
| 5 | Masukkan bukti mutasi transfer refund balik ke pembeli, lalu klik **Selesaikan Refund**. | Bukti transfer refund bank | Status komplain resmi tuntas menjadi `SELESAI`, dana pembeli tercatat dikembalikan. | [x] PASS |

---

### Task UAT-10: Eksekusi Terjadwal Otomatis (Vercel Cron Transitions)
- **Kode Task:** `UAT-TSK-10`
- **Aktor:** Sistem Terjadwal (*Scheduled Background Worker*)
- **Modul:** `GET /api/cron/kedaluwarsa` dengan header `Authorization: Bearer ${CRON_SECRET}`
- **Tujuan:** Memvalidasi pembatalan pesanan lewat 24 jam & pengembalian stok, kedaluwarsa pengajuan > 7 hari, dan auto-complete pesanan > 48 jam.

| No | Langkah Pengujian (*Test Steps*) | Data Uji (*Test Data*) | Hasil yang Diharapkan (*Expected Result*) | Status |
|:--:|---|---|---|:---:|
| 1 | Uji akses cron tanpa token otorisasi: panggil `GET /api/cron/kedaluwarsa` tanpa header Bearer token. | Request tanpa token | Sistem menolak akses dengan HTTP `401 Unauthorized`. | [x] PASS |
| 2 | Panggil endpoint cron dengan otorisasi resmi `Bearer ${CRON_SECRET}` saat terdapat pesanan `MENUNGGU_PEMBAYARAN` yang lewat batas 24 jam. | Header: `Bearer precheck_cron_secure_token_local` | Pesanan otomatis berubah menjadi `DIBATALKAN`, dan stok pakaian 1-of-1 otomatis dikembalikan menjadi `TERSEDIA`. | [x] PASS |
| 3 | Panggil cron saat terdapat pengajuan pakaian `DIAJUKAN` tanpa resi kirim yang berumur > 7 hari. | Pengajuan > 7 hari | Status pengajuan otomatis berubah menjadi `KEDALUWARSA`. | [x] PASS |
| 4 | Panggil cron saat terdapat pesanan `DIKIRIM` > 48 jam yang tidak memiliki sengketa komplain aktif. | Pesanan > 48 jam tanpa sengketa | Status pesanan otomatis ditutup menjadi `SELESAI`. Audit log cron tercatat rapi. | [x] PASS |

---

## 📊 4. Rekapitulasi Hasil Pengujian UAT

| Kategori Pengujian | Jumlah Skenario | Status Lulus (*Pass*) | Status Gagal (*Fail*) | Persentase |
|---|:---:|:---:|:---:|:---:|
| **Alur Mitra (Pengajuan & Resi)** | 2 Task (`UAT-01`, `UAT-02`) | 2 | 0 | **100%** |
| **Alur Gudang & Inspeksi Mutu QC** | 2 Task (`UAT-02`, `UAT-03`) | 2 | 0 | **100%** |
| **Alur Kurasi Finansial & SoD Katalog** | 1 Task (`UAT-04`) | 1 | 0 | **100%** |
| **Alur Pembeli (Katalog, Keranjang, Checkout)**| 2 Task (`UAT-05`, `UAT-06`) | 2 | 0 | **100%** |
| **Alur Keuangan & Pengemasan Ekspedisi** | 2 Task (`UAT-07`, `UAT-08`) | 2 | 0 | **100%** |
| **Alur Komplain, Retur & Refund SoD** | 1 Task (`UAT-09`) | 1 | 0 | **100%** |
| **Alur Otomasi Background Cron Job** | 1 Task (`UAT-10`) | 1 | 0 | **100%** |
| **TOTAL KESELURUHAN** | **10 Task UAT (38 Langkah Uji)** | **38 PASS** | **0 FAIL** | **100.0%** |

---

## ✍️ 5. Lembar Penandatanganan Penerimaan (Sign-Off)

Berdasarkan seluruh hasil pengujian skenario UAT di atas, sistem **PreCheck v1.0.0** dinyatakan telah memenuhi seluruh kriteria penerimaan fungsionalitas, keamanan otorisasi *Separation of Duties*, penanganan konkurensi stok tunggal 1-of-1, dan otomasi terjadwal.

| Peran Evaluator | Nama Penguji | Tanggal Evaluasi | Tanda Tangan Status |
|---|---|:---:|:---:|
| **Lead Developer / Fullstack** | Alif Maulana | 28 November 2026 | `[ DISETUJUI / ACCEPTED ]` |
| **QA / Tester Lead** | Tim Penguji PreCheck | 28 November 2026 | `[ DISETUJUI / ACCEPTED ]` |
| **Product Owner** | Stakeholder PreCheck | 28 November 2026 | `[ DISETUJUI / ACCEPTED ]` |
