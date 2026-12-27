# ArGa - Arsip Keluarga

Web app PWA untuk arsip dokumen keluarga: pencarian cepat, unggah PDF/gambar dengan OCR, tag, kategori, masa berlaku dengan hitung mundur, dan pengingat dokumen yang mendekati kadaluarsa.

Desain clean neumorphism biru-putih.

## Fitur yang sudah tersedia

- Beranda neumorphism biru-putih dengan search bar "Cari dokumen...", sapaan sesuai waktu ("Selamat pagi/siang/sore/malam [Nama]") yang namanya bisa diubah lewat tombol pensil, serta kartu 7 kategori berikon beserta jumlah dokumennya.
- Pencarian instan di beranda; menekan Enter atau tombol cari membuka hasilnya di halaman Semua Dokumen.
- Halaman kategori saat kartu diketuk.
- Halaman Semua Dokumen dengan pencarian instan (nama, pemilik, tag, kategori), chip filter kategori, pengurutan Terbaru / Paling mendesak / A-Z, dan keadaan kosong yang menjelaskan kriteria serta tombol reset.
- Bottom navigation Beranda - tombol + - Semua.
- Tambah dokumen lewat tombol +: unggah PDF atau foto dengan pratinjau, OCR ringan di perangkat (Tesseract.js dari CDN, dimuat saat dibutuhkan) yang mengisi otomatis nama dan catatan dari teks hasil scan, pilih kategori, pemilik, dan tag. Berkas disimpan di IndexedDB perangkat, metadata di localStorage; dokumen baru langsung muncul di beranda dan Semua Dokumen.
- Masa berlaku dokumen: "seumur hidup" atau tanggal kadaluarsa, dengan saran default per jenis dokumen (SIM 5 tahun, STNK 1 tahun, Paspor 10 tahun, KTP/KK/BPJS/ijazah seumur hidup). Kartu dokumen menampilkan cincin hitung mundur ("N hari" + sisa tahun/bulan) atau cincin ∞ "Seumur hidup", pil tanggal kadaluarsa, dan penanda merah jelas untuk dokumen yang sudah lewat. Pengurutan "Paling mendesak" di Semua Dokumen memakai tanggal kadaluarsa.
- Nama dan data dokumen tersimpan di perangkat (localStorage); 10 dokumen contoh dimuat saat pertama kali dibuka.
- Peringatan & pengingat di depan aplikasi: panel di atas beranda menyorot dokumen yang sudah kadaluarsa, habis dalam ambang "Segera" (default 30 hari), dan habis dalam ambang "Peringatan" (default 90 hari); tiap baris membuka kategorinya, panel bisa ditutup sampai ada perubahan baru. Ambang diatur lewat tombol lonceng di samping sapaan, bersama tombol untuk mengaktifkan notifikasi browser (dengan izin pengguna) yang muncul saat dokumen mendekati masa habis.
- Pengaturan arsip (ikon gerigi di kanan atas): ekspor seluruh arsip (metadata, profil, pengaturan pengingat, dan berkas dalam base64) ke satu berkas `arga-cadangan-YYYY-MM-DD.json`, impor kembali dari cadangan dengan pratinjau jumlah dokumen dan dialog konfirmasi sebelum menimpa data, serta bagikan ringkasan dokumen mendesak sebagai teks (Web Share API, atau salin ke clipboard).
- Layar detail dokumen: ketuk kartu dokumen di halaman kategori atau Semua Dokumen untuk membuka layar penuh berisi tombol kembali dan judul, area pratinjau penuh (gambar atau iframe PDF dari IndexedDB), kartu ringkasan dengan cincin hitung mundur besar dan rincian masa berlaku, daftar metadata (pemilik, kategori, tag, catatan, tanggal ditambahkan, kadaluarsa), serta tombol Buka di tab baru, Bagikan, dan Hapus dengan dialog konfirmasi.
- Ubah data dokumen: tombol pensil di kartu dokumen (halaman kategori dan Semua Dokumen) membuka formulir yang sama dengan formulir tambah, terisi nama, catatan, kategori, pemilik, tag, dan masa berlaku, serta pratinjau berkas dari IndexedDB bila ada; menyimpan perubahan tidak menyentuh berkas, indeks pencarian dibangun ulang otomatis, dan pengingat diperbarui.
- Pencarian & filter memakai indeks IndexedDB (object store `search` dengan indeks `category`, `createdTs`, `expiresTs`, `nameKey`) agar daftar besar tetap mulus: indeks dibangun ulang otomatis saat dokumen berubah (dicek lewat sidik jari data di localStorage), daftar Semua Dokumen, halaman kategori, dan jumlah per kategori dibaca langsung dari indeks tanpa memindai seluruh daftar, dan pencarian tetap merespons cepat saat mengetik karena hasil usang dibuang. Data lama di localStorage tetap kompatibel; bila IndexedDB tidak tersedia, aplikasi jatuh kembali ke penyaringan di memori.
- Kirim pengingat ke keluarga: tombol "Bagikan Pengingat" di layar detail membuka dialog pratinjau pesan siap kirim berisi nama dokumen, tanggal kadaluarsa, dan sisa hari, dengan tombol Bagikan (Web Share API, fallback salin ke clipboard), WhatsApp (tautan wa.me), Email (mailto:), dan Salin. Format pesan bisa dipilih di Pengaturan Arsip: Singkat atau Lengkap (menyertakan pemilik, kategori, tag, catatan).
- Lampiran tambahan per dokumen: formulir ubah dokumen punya bagian "Lampiran tambahan" untuk menambah beberapa gambar/PDF (maks. 6 tambahan), menghapus lampiran, dan menyimpannya di IndexedDB dengan id terpisah (`attach:<id>`). Layar detail menampilkan daftar lampiran dengan tombol buka, bagikan, dan hapus (dengan konfirmasi). Lampiran ikut diekspor dan diimpor kembali lewat cadangan arsip.
- Navigasi antar dokumen di layar detail: tombol Sebelumnya/Berikutnya yang menampilkan judul dokumen tujuan berdasarkan urutan daftar terakhir yang dibuka (Semua Dokumen atau kategori), penanda posisi seperti 3/10, serta geser kiri/kanan di layar sentuh untuk berpindah dokumen.
- Ganti berkas dokumen: di formulir ubah dokumen, tombol "Ganti Berkas" membuka pemilih gambar/PDF, menampilkan pratinjau baru, lalu meminta konfirmasi sebelum menimpa berkas lama di IndexedDB dengan id dokumen yang sama (kartu, layar detail, dan ekspor cadangan ikut memakai berkas baru).
- Pengingat tahunan per dokumen: di layar detail ada kartu "Pengingat tahunan" untuk memilih tanggal (tahun diabaikan) lalu menyimpan atau mematikannya. Dokumen dengan pengingat tahunan yang jatuh dalam ambang Peringatan muncul di panel pengingat beranda sebagai kelompok "Pengingat tahunan" dan dihitung di ringkasan statistik.
- Anggota keluarga: layar "Anggota Keluarga" (dibuka dari tombol di samping filter chip halaman Semua Dokumen) berisi kartu per anggota dengan avatar inisial, nama, peran, jumlah dokumen, dan jumlah yang perlu perhatian, plus tombol tambah/ubah/hapus anggota. Nama anggota masuk ke saran pemilik pada formulir tambah/ubah dokumen, dan chip filter per anggota tampil di halaman Semua Dokumen; mengetuk kartu anggota membuka dokumen miliknya.
- Ringkasan statistik arsip di bagian atas halaman Semua Dokumen: bulan berjalan dan jumlah dokumen, tiga kartu angka (Aman, Hampir habis, Kadaluarsa mengikuti ambang pengingat), bilah progres jumlah dokumen per kategori, dan bilah status masa berlaku.
- Pengingat latar belakang lewat service worker: saat notifikasi browser aktif, aplikasi menulis snapshot dokumen mendesak ke Cache Storage (`arga-reminders`), mendaftarkan Periodic Background Sync (`arga-reminders`, interval 24 jam) bila didukung dan Background Sync sebagai cadangan, lalu service worker menampilkan notifikasi untuk dokumen yang baru masuk ambang (sekali per dokumen per tahap, status dibagi lewat snapshot) termasuk saat aplikasi dibuka atau kembali dari latar belakang (`visibilitychange`/`pageshow`). Mengetuk notifikasi membuka layar detail dokumen. Tombol "Uji" di pengaturan pengingat mengirim notifikasi contoh.
- Sinkronisasi Google Drive: di Pengaturan Arsip ada kartu Google Drive untuk masuk dengan akun Google (OAuth Client ID web, scope `drive.file`) lalu menekan "Sinkronkan sekarang". Aplikasi membuat folder `ArGa - Arsip Keluarga` di Drive Anda dan menyimpan arsip lengkap (metadata dokumen, berkas utama, lampiran, dan daftar penghapusan) sebagai `arga-arsip.json`, menggabungkan perubahan dua arah berdasarkan waktu ubah dokumen dan menghapus berkas yang sudah dihapus di perangkat lain. Status koneksi, waktu sinkron terakhir, dan jumlah dokumen/berkas ditampilkan di kartu tersebut. Di APK Android, login Google dibuka lewat browser sistem (`drive-auth.html` di GitHub Pages) lalu kembali ke aplikasi lewat tautan `id.arga.arsipkeluarga://oauth`.
- Ikon aplikasi: ikon ArGa (folder arsip dengan dokumen, perisai, dan jam pengingat berlatar biru) dipakai sebagai favicon, apple-touch-icon untuk PWA iPhone, ikon manifest, serta ikon launcher APK Android (adaptive icon dengan latar biru yang sama).
- PWA: manifest, service worker untuk shell offline, dan ikon.
- Aplikasi Android: proyek WebView di folder `android/` membungkus aplikasi web ini agar bisa dipasang sebagai APK. APK dibangun otomatis oleh GitHub Actions (`.github/workflows/android.yml`) pada setiap push ke `main` dan dipublikasikan sebagai rilis `apk-terbaru` (unduh `app-debug.apk`). Di dalam APK, berkas PDF dipratinjau lewat pdf.js, tombol Buka membuka berkas di aplikasi PDF bawaan, dan ekspor cadangan disimpan ke folder Download.
- Publikasi web: `.github/workflows/pages.yml` mengunggah situs ke GitHub Pages pada setiap push ke `main`, sehingga aplikasi bisa dibuka sebagai tautan publik di iPhone/Android.

## Tautan publik

- Web app (bisa dibuka di iPhone/Android dan dipasang ke Home Screen): https://ardian7984.github.io/ArGa-Arsip-Keluarga/
- APK Android terbaru: https://github.com/ardian7984/ArGa-Arsip-Keluarga/releases/tag/apk-terbaru (unduh `app-debug.apk`)

## Menjalankan

Buka `index.html` lewat server statis atau tombol Run. Tidak ada dependensi maupun langkah build. OCR memuat Tesseract.js dan data bahasanya dari CDN saat pertama digunakan, jadi proses OCR butuh koneksi internet.

## Rencana fitur berikutnya

Rencana fitur berikutnya ada di roadmap aplikasi.
