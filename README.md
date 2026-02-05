# Sistem Penerimaan Mahasiswa Baru Pascasarjana (SPMB-Premium)

Sistem informasi akademik modern yang dirancang untuk mengelola seluruh siklus admisi pascasarjana, mulai dari pendaftaran mandiri hingga pengumuman kelulusan. Sistem ini mengusung desain **Premium Academic** dengan sentuhan Glassmorphism dan mengikuti standar fungsionalitas sistem akademik terpadu.

**Live Demo:** [spmb-tawny.vercel.app](https://spmb-tawny.vercel.app/)

## Akun Demo

Untuk mencoba berbagai role dalam sistem, Anda dapat menggunakan akun demo berikut:

| Role | Email | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `ica_admin@gmail.com` | `password123` | Akses penuh manajemen user & sistem |
| **Administrator** | `anton_admin@gmail.com` | `password123` | Pengelola pendaftaran & verifikasi |
| **Department** | `ahmad_staf@gmail.com` | `password123` | Monitoring pendaftar per departemen |
| **Applicant** | `test_baru_999@example.com` | `password123` | Simulasi pendaftar baru |

> **Catatan:** Detail kredensial lebih lengkap dapat dilihat pada halaman demo [di sini](https://spmb-tawny.vercel.app/demo/credentials).

## Tech Stack

- **Backend** : Next.js (Server Actions), Supabase Auth, Supabase Storage (S3-Compatible)
- **Frontend** : Next.js (App Router), React 18, Tailwind CSS, Shadcn UI
- **Database** : PostgreSQL (Supabase)

## Cara Menjalankan Aplikasi

1. **Clone Repository & Install Dependencies**

   ```bash
   git clone https://github.com/irfanarfianto/spmb.git
   cd spmb
   npm install
   ```
2. **Konfigurasi Environment Variables**
   Buat file `.env.local` di root directory dan isi dengan kredensial Supabase Anda:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```
3. **Database Migration**
   Jalankan query SQL yang terdapat di folder `/sql` pada SQL Editor Supabase Anda untuk membuat skema tabel, trigger, dan RLS (Row Level Security).
4. **Running Locally**

   ```bash
   npm run dev
   ```

   Aplikasi akan berjalan di `http://localhost:3000`

## Fitur yang Diimplementasikan

- [X] **Login Multi-Role**: Autentikasi menggunakan Nomor Seri & PIN atau Email untuk Pendaftar, Admin, dan Super Admin.
- [X] **Formulir Pendaftaran Premium**: Input data diri, integrasi WhatsApp, dan sistem filtering prodi S2/S3 yang cerdas (Requirement 3.1.3).
- [X] **Upload Dokumen & Foto**: Validasi tipe file (PDF/JPG) dan integrasi ke s3-compatible storage.
- [X] **Manajemen Jadwal & Kuota**: Pemilihan sesi ujian real-time dengan proteksi kuota penuh (Requirement 3.1.6).
- [X] **Kartu Pendaftaran Digital**: Automasi pembuatan kartu ujian format PDF/A4 dengan standar formal akademik.
- [X] **Pengumuman Kelulusan**: Pengecekan status kelulusan mandiri bagi pendaftar.
- [X] **WhatsApp Notification (Mock)**: Integrasi logika pengiriman notifikasi status verifikasi.

## Catatan Teknis

### Arsitektur

Aplikasi ini menggunakan arsitektur **Server-Side First** dengan Next.js App Router. Logika bisnis diletakkan di server-side menggunakan Server Actions untuk keamanan maksimal. Keamanan data dijamin melalui **PostgreSQL Row Level Security (RLS)** yang memastikan pendaftar hanya bisa mengakses datanya sendiri.

### Asumsi yang Digunakan

1. Pendaftar baru dianggap belum memiliki akun Auth, sehingga sistem melakukan auto-provisioning akun saat login pertama kali menggunakan PIN pendaftaran.
2. S3 Object Storage menggunakan provider Supabase Storage yang diabstraksi untuk memudahkan manajemen aset (Foto & Ijazah).
3. Desain UI mengikuti standar "Premium Academic" untuk memberikan pengalaman pengguna yang prestisius bagi calon mahasiswa pascasarjana.

### Kendala yang Ditermui

1. **Sinkronisasi Data Auth & Profile**: Penanganan jeda waktu antara pembuatan user di Supabase Auth dan ketersediaan data di tabel profile publik. Solusi: Menggunakan Database Triggers untuk sinkronisasi instan.
2. **Validasi Kuota Konkuren**: Mengatasi race condition saat dua pendaftar memilih sesi jadwal terakhir secara bersamaan. Solusi: Implementasi pengecekan kuota di sisi database (RPC).

---

*Dikembangkan oleh [Irfan Arfianto](https://github.com/irfanarfianto) sebagai bagian dari Technical Test Developer.*
