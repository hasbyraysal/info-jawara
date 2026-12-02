# INFO JAWARA — Portal Berita

Starter website portal berita dengan Next.js + Supabase. Dapat dikelola dari HP atau komputer.

## Fitur yang sudah disiapkan
- Homepage portal berita responsif, kategori dan daftar berita terbaru.
- Halaman detail artikel berdasarkan slug.
- Login dashboard admin menggunakan Supabase Auth.
- Buat, edit, hapus artikel; simpan draft atau terbitkan.
- Kolom sumber berita dan foto melalui URL gambar.
- SEO metadata dasar.
- Database PostgreSQL dengan Row Level Security.

## 1. Siapkan Supabase
1. Buka https://supabase.com lalu buat project baru.
2. Buka **SQL Editor**, jalankan seluruh isi `supabase/schema.sql`.
3. Buka **Project Settings > API** (atau Connect) lalu salin Project URL dan anon/public key.
4. Buka **Authentication > Users > Add user**, buat email dan password admin. Matikan public sign-up jika tersedia agar orang lain tidak bisa mendaftar sendiri.
5. Salin `.env.example` menjadi `.env.local`, lalu isi:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Jangan pernah menggunakan atau membagikan `service_role` key.

## 2. Jalankan di komputer
Perlu Node.js 20 atau lebih baru.
```bash
npm install
npm run dev
```
Buka http://localhost:3000. Dashboard: http://localhost:3000/admin

## 3. Deploy ke Netlify
1. Upload folder project ini ke repository GitHub.
2. Login ke https://app.netlify.com dan pilih **Add new site > Import an existing project**.
3. Hubungkan repository GitHub.
4. Build command: `npm run build`. Netlify biasanya mendeteksi Next.js otomatis.
5. Di Site configuration > Environment variables, tambahkan dua variabel dari `.env.local`.
6. Deploy. Setelah deploy, coba homepage dan `/admin`.

## 4. Pasang domain .com
1. Beli domain yang tersedia dari registrar pilihan.
2. Di Netlify buka **Domain management > Add a domain** lalu masukkan domain.
3. Ikuti instruksi DNS yang Netlify tampilkan pada registrar domain. Jangan menebak nilai DNS.
4. Tunggu verifikasi DNS dan sertifikat HTTPS aktif.

Nama `infojawara.com` hanya usulan; ketersediaannya harus diperiksa saat pembelian.

## 5. Operasional
- Login ke `/admin`.
- Tulis judul, kategori, ringkasan, isi berita, URL foto dan sumber.
- Pilih Draft atau Terbitkan.
- Berita terbit muncul di homepage dan halaman detail.

## Catatan sebelum dipakai publik
- Ini adalah fondasi versi pertama, belum diaudit keamanan atau diuji beban produksi.
- Kebijakan saat ini menganggap setiap akun Supabase terautentikasi sebagai admin. Untuk tim redaksi multi-akun, tambahkan tabel role dan pembatasan berdasarkan role sebelum mengundang editor.
- Foto diinput menggunakan URL publik. Upload foto langsung ke Storage, kompresi gambar, sitemap dinamis, RSS, pencarian, analytics, komentar, dan workflow persetujuan redaksi merupakan pengembangan tahap berikutnya.
- Supabase Free memiliki batas penggunaan dan dapat menjeda project yang tidak aktif; periksa kuota dan ketentuan terbaru sebelum mengandalkannya untuk media produksi.
- Pastikan setiap berita diverifikasi, memuat tanggal/sumber yang jelas, dan mengikuti pedoman pers yang berlaku.
