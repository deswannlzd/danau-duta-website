# Website Danau Duta – Pokdarwis Dumas

Website resmi kawasan Danau Duta yang dikelola Kelompok Sadar Wisata (Pokdarwis) Dumas.

- Website: https://danau-dumas.netlify.app
- Halaman admin pengurus: https://danau-dumas.netlify.app/admin.html

## Isi repository

| File | Fungsi |
|---|---|
| `index.html`, `app.js` | Beranda: banner, area, peta kawasan, agenda, pengumuman, galeri, lokasi, formulir |
| `area.html`, `area.js` | Halaman detail tiap area |
| `keuangan.html`, `keuangan.js` | Laporan keuangan kas |
| `struktur.html`, `struktur.js` | Struktur organisasi pengurus |
| `admin.html`, `admin.js`, `admin.css` | Halaman administrator untuk mengelola konten |
| `common.js` | Fungsi bersama dan pembaca data dari database |
| `content.js` | Isi cadangan bila database tidak dapat dihubungi, serta peta kawasan (denah) |
| `config.js` | Alamat Supabase dan publishable key |
| `style.css` | Tampilan website |
| `gambar/` | Foto bawaan website |
| `supabase-setup.sql` | Skrip pembuatan tabel dan aturan akses di Supabase |
| `PANDUAN.txt` | Panduan teknis singkat |

## Cara kerja

Website ini berupa file statis (HTML, CSS, JavaScript) tanpa proses build. Isi website
(agenda, pengumuman, galeri, keuangan, struktur organisasi, area, dan info umum) disimpan
di database **Supabase** dan diubah pengurus melalui `admin.html`. Mengubah isi tidak perlu
mengubah file di repository ini.

File di repository ini hanya perlu diubah bila ada perubahan desain, halaman baru, atau
peta kawasan (denah di `content.js`).

## Hosting

Dihosting di **Netlify** (project `danau-dumas`). Bila repository ini disambungkan ke Netlify,
setiap perubahan yang di-commit ke cabang utama otomatis tayang. Pengaturan Netlify:
build command dikosongkan, publish directory `/`.

## Catatan keamanan

`config.js` hanya berisi *publishable key* Supabase yang memang aman dipakai di website
publik; data dilindungi aturan akses (Row Level Security) di database. Jangan pernah
menyimpan password, *service role key*, atau file `.env` di repository ini.
