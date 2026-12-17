# Dashboard Repetitive Incident NODE-B TSEL — Vercel

Proyek online memakai tampilan V14 dari `REPETITIVE_INCIDENT_NODEB_V14_20261203.html`. File master tetap dapat dibuka offline. Saat build, snapshot di dalamnya diganti dengan pemuatan data live; penambahan manual di file offline tidak diterapkan ke versi online. `MASTER_SCRIPT_REPETITIVE_INCIDENT_NODEB.txt` adalah panduan, bukan dashboard kedua.

## Publikasikan ke Vercel

1. Pastikan pengelola data mengizinkan data detail insiden tampil pada URL publik. API dashboard bisa diakses oleh siapa pun yang dapat membuka deployment. Jika data hanya untuk tim internal, aktifkan **Deployment Protection** yang mencakup **Production** sebelum membagikan link; ketersediaannya bergantung pada paket Vercel. Jangan ubah akses Google Sheets hanya untuk mengikuti panduan ini.
2. Dari folder ini, jalankan `npx vercel login`, lalu `npx vercel --prod`. Pilih proyek baru atau proyek tujuan yang memang ingin diperbarui. Alternatifnya, unggah folder proyek ini ke repo privat lalu pilih **Add New → Project** di Vercel dan impor repo tersebut. `vercel.json` sudah mengatur build dan direktori output.
3. Buka URL produksi dan periksa status “Google Sheets terhubung”, periode laporan, dan “Catatan validasi data” jika muncul.

Tidak perlu API key untuk spreadsheet yang saat ini dapat dibaca tanpa login. Jika akses spreadsheet berubah menjadi privat, API ini tidak akan menerobosnya; perlu integrasi Google Sheets API dengan akun layanan yang diberi akses baca.

## Login dashboard

Login memakai satu username dan sandi bersama, tanpa database. Simpan keduanya di `.env.local` bersama kunci acak untuk menandatangani sesi:

```powershell
$key = node -p "require('crypto').randomBytes(32).toString('hex')"
@('DASHBOARD_USERNAME=nama-pengguna', 'DASHBOARD_PASSWORD=ganti-dengan-sandi-acak', "DASHBOARD_ACCESS_KEY=$key") | Set-Content -Path .env.local
```

Jangan commit `.env.local`. Jalankan `npm start` dan masukkan username serta sandi di halaman login. Untuk produksi, atur ketiga variabel di **Vercel → Settings → Environment Variables** sebelum deploy. Gunakan sandi acak yang berbeda dari sandi lokal; produksi menolak sandi di bawah 16 karakter. API menolak akses jika login belum dikonfigurasi.

Sesi ditandatangani server dan berlaku 8 jam, dengan cookie HttpOnly, SameSite dan Secure di produksi. Tombol **Keluar** menghapus cookie dari browser; mengganti sandi atau kunci membatalkan seluruh sesi. Tidak ada identitas pengguna atau pencabutan akses individu. Jika perlu pembatasan percobaan login di produksi, gunakan Vercel Firewall/Deployment Protection. Login ini tidak mengubah akses langsung ke spreadsheet sumber.

## Cara kerja dan uji

- `api/dashboard.js` membaca dua tab melalui server Vercel: **Broadcast** (`gid=699973240`, kolom dicari berdasarkan header) untuk KPI resmi dan **LIST NODE B REPETITIVE UPDATE** (`gid=0`) untuk detail. **Total Program** mencakup Kendala dan menjadi dasar persentase kartu KPI; **Total (Order Non Kendala)** mengecualikan Kendala dan menjadi dasar target. OGP mencakup Assessment FO, tetapi tidak mencakup Kendala. Open Order mengikuti pengelompokan NOK/Reschedule. Status asli tetap ada pada popup dan CSV. Selisih antar-tab tetap dicatat.
- Laman mengambil data saat dibuka, mengecek ulang setiap 60 detik saat terlihat, dan mengecek lagi saat tab kembali aktif. Perubahan muncul setelah tersedia di ekspor Google Sheets; tidak perlu deploy ulang. Jika sumber gagal saat laman sudah terbuka, data terakhir tetap ditampilkan dan ditandai. Pada kunjungan pertama yang gagal, tidak ada snapshot lama yang ditampilkan.
- Roadmap menggunakan target mingguan dari kolom AZ tab detail. Target tanpa tahun ditafsirkan relatif ke periode Broadcast (misalnya JAN setelah laporan DES berarti tahun berikutnya). Minggu 1–3 berakhir tanggal 7, 14, dan 21; W4 mencakup sisa bulan. NOK yang lewat target ditampilkan sebagai RESCHEDULE; OGP tidak berubah. KPI membagi jumlah NOK Broadcast menggunakan segmen detail yang cocok per branch, maksimal sebesar NOK Broadcast. Klik minggu untuk menyaring detail.
- Jalankan `npm start`, lalu buka `http://127.0.0.1:3000` untuk menguji UI dan API dengan Google Sheets asli. Tidak perlu memasang Vercel CLI atau menjalankan `npm install`. Jika port sudah dipakai, gunakan `npm start -- 3001`.
- Tambahkan `/export` di akhir URL untuk mengunduh satu file HTML offline dengan data Google Sheets yang dibaca pada saat permintaan. Login diperlukan sebelum mengunduh; file hasil unduhan dapat dibuka tanpa login atau internet. File berisi data seluruh region yang tersedia, bukan hanya filter yang sedang dipilih. Perlakukan sebagai salinan data internal dan unduh ulang untuk mengambil pembaruan.
- Tabel **Historical Incident** ada di bawah roadmap dalam kanvas ringkasan 16:9. Scroll halaman ke bagian **Detail per Branch** untuk melihat kartu selebar halaman, satu di bawah yang lain, berisi tabel OGP, NOK, dan RESCHEDULE. **RC Dominant**, **Kendala / Update**, dan **Support Needed** ikut dalam CSV serta HTML offline. Nilai **Support Needed** diambil dari kolom **Keterangan** di tab detail.
- `npm test` menjalankan uji parser dan validasi. `npm run build` membuat `public/index.html` dan `public/live.js`.
