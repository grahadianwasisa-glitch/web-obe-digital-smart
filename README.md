# DigitalSmart

Platform literasi digital: materi belajar, kuis, alat latihan, Ruang Cerita, dan akun (login/daftar/lupa sandi).

## Cara menjalankan
Buka `index.html` di browser (klik dua kali). Tidak perlu instal apa pun.
Untuk deploy (Vercel, Netlify, GitHub Pages), unggah ketiga file: `index.html`, `style.css`, `app.js`.

## Struktur
- `index.html`  : struktur halaman (beranda, dashboard, halaman login/daftar/lupa sandi)
- `style.css`   : seluruh tampilan (beranda, dashboard, kuis, alat, auth)
- `app.js`      : seluruh logika (router hash, kuis 3 kelompok x 10 soal, Fact Checker, Cyber Safety, Ruang Cerita, materi, dashboard, autentikasi)

## Alamat halaman (hash)
`#home` beranda, `#dashboard` dashboard, `#challenge` kuis, `#fact` Fact Checker, `#cyber` Cyber Safety, `#cerita` Ruang Cerita, `#login`, `#register`, `#lupa`.

## Catatan penting
- Semua data (akun, progres, hasil kuis, cerita) disimpan di `localStorage` browser, tanpa server.
- Kata sandi disimpan sebagai hash PBKDF2 + salt. Lupa sandi memakai kode pemulihan (tidak ada pengiriman email).
- Progres belum dipisah per akun.
- Font memakai Google Fonts (butuh internet); tanpa internet tampil dengan font cadangan.
