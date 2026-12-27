# KreasiAI Studio

KreasiAI Studio adalah fondasi aplikasi web AI Video Generator berbahasa Indonesia. Antarmuka dibuat responsif untuk HP dan laptop.

## Fitur pada versi awal
- Dashboard kreator dengan tema gelap.
- Form ide video, pilihan gaya visual, rasio, dan durasi.
- Generator storyboard demo berbasis template.
- Template ide video yang dapat dipilih.
- Salin konsep storyboard.
- Layout responsif dan navigasi mobile.

## Menjalankan secara lokal
Tidak membutuhkan proses build:
1. Unduh atau clone repositori.
2. Buka `index.html` di browser, atau gunakan ekstensi Live Server.
3. Untuk publikasi sederhana, aktifkan GitHub Pages pada Settings → Pages dan pilih branch `main`, folder `/ (root)`.

## Catatan penting
Versi ini adalah **prototype frontend**. Generator storyboard masih menggunakan logika template di browser. Belum ada koneksi ke model AI, layanan text-to-speech, generator gambar/video, penyimpanan akun, pembayaran, atau ekspor MP4.

## Roadmap
1. Backend aman untuk menghubungkan model AI dan menyimpan API key di server.
2. AI Script Generator dan storyboard yang dapat diedit.
3. Integrasi image/video generation dan konsistensi karakter.
4. Voice-over Bahasa Indonesia, musik, dan subtitle.
5. Rendering MP4, penyimpanan proyek, dan ekspor format sosial media.
6. Autentikasi, kuota gratis, paket berbayar, dan pembayaran.

## Struktur
- `index.html` — struktur halaman.
- `styles.css` — tampilan responsif.
- `app.js` — interaksi frontend.
