# Cek LPG KDMP

Aplikasi web publik mandiri untuk warga mengecek jadwal dan kelayakan pembelian gas LPG 3 Kg bersubsidi di pangkalan KDMP menggunakan NIK 16 digit.

Target domain produksi: `https://cek-lpg-kdmp.vercel.app`

## Fitur Utama

- **Pengecekan Mandiri Berbasis NIK (16 Digit):** Input angka responsif untuk HP, tablet, dan desktop dengan tombol hapus cepat.
- **3 Kondisi Hasil Jelas & Ramah Warga:**
  1. **Belum Terdaftar:** Menampilkan ajakan daftar beserta tombol pop-up pendaftaran ke WhatsApp Admin KDMP.
  2. **Terdaftar & Belum Pernah Membeli:** Menampilkan status siap membeli pertama kali beserta Nama Lengkap & Kategori (`Rumah Tangga` / `Usaha Mikro`).
  3. **Terdaftar & Sudah Pernah Membeli:** Menghitung jadwal berikutnya berdasarkan kalender WIB (`Asia/Jakarta`, mulai pukul `00.00 WIB`) ditambah `interval_hari` dari tabel `pengaturan_kdmp`.
- **Pop-up Pendaftaran Warga Baru ke WhatsApp Admin:** Formulir sederhana (NIK, Nama Lengkap, Dusun & RT/RW, Kategori) yang otomatis menyusun pesan `https://wa.me/...`.
- **Keamanan Read-Only & Rate Limiting:**
  - Seluruh query Supabase (`warga`, `transaksi_lpg`, `pengaturan_kdmp`) hanya berjalan di sisi server dan bersifat **hanya baca (`SELECT`)**.
  - `SUPABASE_SERVICE_ROLE_KEY` tidak pernah dikirim atau diekspos ke browser/client.
  - Endpoint `POST /api/cek-nik` memvalidasi NIK tepat 16 digit angka dan dilengkapi *rate limiting* per IP (maksimal 20 permintaan per menit).

## Variabel Lingkungan (Environment Variables)

Salin `.env.example` menjadi `.env.local` dan lengkapi nilainya:

| Variabel | Sisi | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Server & Client | URL project Supabase (sama dengan `gas-kdmp`). |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server Only** | Service Role Key Supabase untuk query read-only (`SELECT`) di Route Handler & Server Component. **Rahasia, jangan gunakan prefix `NEXT_PUBLIC_`.** |
| `NEXT_PUBLIC_ADMIN_WA` | Client & Server | Nomor WhatsApp Admin/Manager KDMP sebagai fallback apabila kolom `manager_kontak` pada tabel `pengaturan_kdmp` kosong. |
| `NEXT_PUBLIC_TIKTOK_URL` | Client & Server | URL akun TikTok resmi pangkalan/KDMP (opsional, fallback ke `https://www.tiktok.com`). |
| `NEXT_PUBLIC_DEV_WA` | Client & Server | Nomor WhatsApp pengembang PunyaApps untuk modal pesan/saran dari footer (opsional, fallback ke `6281330260060`). |

## Menjalankan Secara Lokal

1. Pastikan Node.js (disarankan v18+) dan npm sudah terpasang.
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Salin `.env.example` ke `.env.local` dan isi kredensial Supabase yang sama dengan `gas-kdmp`:
   ```bash
   cp .env.example .env.local
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:3000` di browser.

## Pemeriksaan Build & TypeScript

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Deploy ke Vercel

1. Push repositori proyek ini ke GitHub/GitLab/Bitbucket.
2. Buka [Vercel](https://vercel.com), pilih **Add New Project**, lalu impor repositori `cek-lpg-kdmp`.
3. Pada bagian **Environment Variables**, masukkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_ADMIN_WA`
4. Klik **Deploy** dan hubungkan domain `cek-lpg-kdmp.vercel.app` pada pengaturan domain project Vercel.
