# KreasiAI Studio

KreasiAI Studio adalah prototype workspace web AI Video Generator berbahasa Indonesia, responsif untuk HP dan laptop.

## Fitur prototype saat ini
- Form konsep video: topik, gaya visual, rasio, durasi, nuansa, target penonton, dan bahasa.
- Penyusun draft naskah dan storyboard enam bagian.
- Editor narasi untuk setiap adegan.
- Generator prompt visual tekstual per adegan.
- Tab naskah, storyboard, prompt visual, dan voice-over.
- Pratinjau voice-over menggunakan text-to-speech bawaan browser (jika didukung).
- Simpan proyek di localStorage browser.
- Unduh proyek sebagai JSON atau naskah sebagai TXT.
- Template ide dan layout responsif.

## Menjalankan
1. Clone atau unduh repositori.
2. Buka `index.html` di browser, atau gunakan Live Server.
3. Semua fitur prototype berjalan di browser tanpa proses build.

## Batasan yang perlu diketahui
Ini masih prototype frontend. Draft naskah/storyboard dan prompt visual disusun oleh template lokal, **belum dihasilkan oleh model AI**. Prompt visual berupa teks, bukan gambar. Pratinjau suara browser bukan file audio MP3. Belum ada image/video generation, subtitle otomatis, timeline editing, rendering MP4, akun pengguna, database, kuota, atau pembayaran.

## Tahap integrasi berikutnya
1. Tentukan provider LLM untuk naskah dan storyboard.
2. Bangun backend/API server agar API key tidak pernah diletakkan di browser.
3. Tentukan provider image generation dan video generation.
4. Tambahkan provider TTS Bahasa Indonesia dan penyimpanan audio.
5. Tambahkan subtitle, timeline, rendering MP4, dan penyimpanan proyek.
6. Tambahkan autentikasi, sistem kuota gratis, paket berbayar, dan payment gateway.

## Struktur
- `index.html` — struktur halaman dan workspace.
- `styles.css` — tampilan responsif.
- `app.js` — logika prototype di browser.
