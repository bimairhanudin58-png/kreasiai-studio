# KreasiAI Studio

KreasiAI Studio adalah prototype workspace AI Video Generator berbahasa Indonesia, responsif untuk HP dan laptop.

## Fitur yang tersedia
- Form konsep video: topik, gaya visual, rasio, durasi, nuansa, target penonton, dan bahasa.
- Penyusun draft naskah dan storyboard enam bagian.
- Editor narasi untuk setiap adegan.
- Generator prompt visual tekstual per adegan.
- Tab naskah, storyboard, prompt visual, dan voice-over.
- Pratinjau voice-over menggunakan text-to-speech bawaan browser (jika didukung).
- Simpan proyek di localStorage browser.
- Unduh proyek sebagai JSON dan naskah sebagai TXT.
- Backend Node.js tanpa dependency eksternal untuk endpoint demo.
- API demo untuk draft naskah dan storyboard; tidak memerlukan API key.

## Menjalankan frontend saja
Buka `index.html` di browser atau gunakan Live Server. Fitur prototype berjalan langsung di browser.

## Menjalankan frontend + backend lokal
Persyaratan: Node.js 22 atau lebih baru (gunakan versi LTS yang masih didukung).

1. Buka terminal pada folder repositori.
2. Jalankan `cd backend`.
3. Jalankan `npm start`.
4. Buka `http://localhost:3000`.

Endpoint yang tersedia:
- `GET /api/health` — status server dan mode demo.
- `POST /api/generate/script` — menerima JSON `{"topic":"Kisah Majapahit","style":"3D Cartoon","ratio":"16:9","duration":"3 menit"}`.
- `POST /api/generate/storyboard` — menerima format input yang sama dan mengembalikan enam adegan.

## Keamanan
- Tidak ada API key yang dibutuhkan atau disimpan.
- Jangan pernah memasukkan secret/API key ke file frontend atau mengunggahnya ke GitHub.
- File rahasia lokal seperti `.env` diabaikan oleh Git.

## Batasan mode demo
Penting: backend ini menghasilkan draft berbasis template lokal, **bukan konten dari model AI**. Belum ada pembuatan gambar/video, file audio MP3, subtitle otomatis, timeline editing, rendering MP4, akun pengguna, database, kuota, atau pembayaran. Jika aplikasi dijalankan melalui server Node.js, form frontend akan mencoba memakai endpoint backend demo. Jika backend tidak tersedia atau halaman dibuka langsung sebagai file lokal, aplikasi otomatis kembali ke generator lokal.

## Tahap berikutnya
1. Hubungkan form frontend ke endpoint backend.
2. Tambahkan database dan penyimpanan proyek.
3. Integrasikan provider AI ketika API key tersedia, disimpan hanya di server.
4. Tambahkan image/video generation, TTS, subtitle, timeline, dan ekspor MP4.

## Struktur
- `index.html`, `styles.css`, `app.js` — frontend prototype.
- `backend/server.js` — server HTTP dan endpoint demo tanpa dependency.
- `backend/package.json` — perintah menjalankan backend.
- `backend/.env.example` — contoh konfigurasi non-rahasia.


## Deploy online gratis dengan Render

Repositori ini sudah memiliki `render.yaml` untuk menyiapkan Web Service Node.js.

1. Buka https://dashboard.render.com/register dan buat akun atau masuk.
2. Hubungkan akun GitHub saat diminta.
3. Di Render pilih **New + → Blueprint**.
4. Pilih repositori `bimairhanudin58-png/kreasiai-studio` dan branch `main`.
5. Render akan membaca `render.yaml`. Periksa bahwa layanan bernama `kreasiai-studio` menggunakan paket **Free**, lalu pilih **Apply** atau **Deploy Blueprint**.
6. Tunggu proses deploy selesai. Buka URL `https://kreasiai-studio.onrender.com` jika Render memberikan nama layanan tersebut; jika nama URL berbeda, gunakan URL yang tampil di dashboard Render.
7. Tes endpoint status dengan menambahkan `/api/health` pada URL layanan. Hasil yang benar memuat `"ok": true` dan `"mode": "demo"`.

Tidak perlu API key dan tidak perlu mengisi Environment Variables. Layanan gratis Render dapat tidur setelah 15 menit tanpa aktivitas, sehingga pembukaan pertama setelah lama tidak digunakan bisa memerlukan waktu sekitar satu menit.
