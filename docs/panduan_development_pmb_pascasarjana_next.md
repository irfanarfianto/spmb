# Dokumen Panduan Development

## Sistem Penerimaan Mahasiswa Baru (PMB) Pascasarjana S2 & S3

Dokumen ini dibuat sebagai **panduan teknis lengkap** untuk pengembangan aplikasi PMB Pascasarjana menggunakan **Next.js** dan **Supabase**, berdasarkan dokumen studi kasus seleksi programmer PT. GSP.

---

## 1. Tujuan Pengembangan

- Mengimplementasikan sistem PMB berbasis web sesuai kebutuhan fungsional dan non-fungsional
- Menunjukkan pemahaman arsitektur aplikasi, RBAC, JWT, dan alur bisnis
- Menghasilkan repository GitHub yang rapi, dapat dijalankan, dan mudah direview

---

## 2. Ruang Lingkup Sistem

Aplikasi mencakup:

- Pendaftaran calon mahasiswa S2 & S3
- Upload dan verifikasi dokumen
- Penjadwalan ujian
- Penilaian dan penentuan kelulusan
- Manajemen pengguna berdasarkan role

Tidak mencakup:

- Integrasi WhatsApp real (menggunakan mock)
- Pembayaran online

---

## 3. Tech Stack

### 3.1 Frontend

- Next.js (App Router)
- TypeScript
- Tailwind CSS (opsional)

### 3.2 Backend / Infrastruktur

- Supabase
  - PostgreSQL Database
  - Authentication (JWT)
  - Storage (dokumen & foto)
  - Row Level Security (RLS)

---

## 4. Arsitektur Sistem

```
User Browser
   ↓
Next.js (UI + API Routes)
   ↓
Supabase (Auth, DB, Storage)
```

Penjelasan:

- Next.js digunakan sebagai frontend sekaligus API layer
- Supabase berperan sebagai backend-as-a-service
- Kontrol akses data dilakukan melalui RBAC dan RLS

---

## 5. Role dan Hak Akses (RBAC)

### 5.1 Daftar Role

| Role      | Deskripsi             |
| --------- | --------------------- |
| pendaftar | Calon mahasiswa S2/S3 |
| admin     | Pengelola sistem PMB  |
| prodi     | Staf program studi    |

### 5.2 Prinsip Akses

- Pendaftar hanya dapat mengakses datanya sendiri
- Prodi hanya mengakses peserta sesuai program studi
- Admin memiliki akses penuh

Role disimpan pada tabel `profiles`.

---

## 6. Desain Database (ERD Ringkas)

### 6.1 Tabel Utama

- auth.users (default Supabase)
- profiles
- prodi
- pendaftaran
- dokumen
- jadwal_ujian
- pendaftaran_jadwal
- nilai
- kelulusan

### 6.2 Relasi Utama

- users 1–1 profiles
- profiles 1–n pendaftaran
- pendaftaran 1–n dokumen
- pendaftaran 1–1 kelulusan

---

## 7. Kebutuhan Fungsional

### 7.1 Modul Pendaftar

- Login & autentikasi
- Mengisi formulir pendaftaran
- Memilih satu program studi
- Upload dokumen (PDF)
- Upload foto (JPG/JPEG)
- Memilih jadwal ujian (kuota terbatas)
- Melihat kartu ujian
- Mengecek status kelulusan

### 7.2 Modul Admin

- Dashboard rekap pendaftar
- CRUD jadwal pendaftaran
- Manajemen sesi & ruang ujian

### 7.3 Modul Staf Prodi

- Download template nilai
- Upload / input nilai
- Verifikasi dokumen
- Menentukan kelulusan peserta

---

## 8. Upload Dokumen & Storage

- Supabase Storage digunakan sebagai object storage
- Bucket:
  - `documents`
  - `photos`
- Validasi dilakukan di API route:
  - Dokumen: PDF
  - Foto: JPG/JPEG

---

## 9. Keamanan

- JWT dari Supabase Auth
- Middleware Next.js untuk proteksi halaman
- RLS Supabase untuk pembatasan data
- Validasi input dan file

---

## 10. Flow Implementasi

### 10.1 Alur Pendaftaran

1. Pendaftar login
2. Mengisi formulir
3. Upload dokumen
4. Memilih jadwal ujian
5. Mencetak kartu ujian

### 10.2 Alur Kelulusan

1. Admin membuka periode kelulusan
2. Prodi menginput nilai
3. Verifikasi dokumen
4. Penentuan lulus / tidak lulus
5. Peserta melihat hasil

---

## 11. Struktur Project (Rekomendasi)

```
/app
  /login
  /dashboard
  /pendaftar
  /admin
  /prodi
/app/api
/lib/supabase
/middleware.ts
```

---

## 12. Non-Fungsional

- Responsif (desktop & mobile)
- Bisa dijalankan di browser modern
- Mampu menangani pendaftaran bersamaan

---

## 13. Asumsi Teknis

- WhatsApp notifikasi menggunakan mock
- Supabase Storage digunakan sebagai pengganti S3
- Fokus pada fitur inti sesuai waktu seleksi

---

## 14. Catatan untuk Reviewer

- Sistem dikembangkan dengan pendekatan modular
- RBAC dan RLS diterapkan untuk keamanan data
- README disediakan untuk kemudahan setup

---

## 15. Checklist Development

- [ ] Setup Supabase Project
- [ ] Setup Next.js
- [ ] Desain database & RLS
- [ ] Auth & middleware
- [ ] Modul pendaftar
- [ ] Modul admin
- [ ] Modul prodi
- [ ] README & final review

---

Dokumen ini dapat dijadikan **panduan utama development dari awal hingga submission repository GitHub**.
