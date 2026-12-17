# Deep Talk Clipper OS

Workspace riset sumber video, pencatatan clip, persetujuan editorial, dan kalender konten Deep Talk Society.

## Status MVP

- Autentikasi email/password melalui Supabase Auth.
- Membaca workspace berdasarkan keanggotaan pengguna dan kebijakan RLS.
- Menyimpan sumber video YouTube ke tabel `source_videos`.
- Membaca daftar clip dan memperbarui status persetujuan pada tabel `clips`.
- Publikasi otomatis sengaja tidak tersedia. Persetujuan tidak sama dengan izin hak cipta atau perintah publikasi.

## Menjalankan lokal

1. Gunakan Node.js 20 atau 22.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local`.
4. Isi URL dan publishable key Supabase.
5. Jalankan `npm run dev`.

## Environment

- `NEXT_PUBLIC_SUPABASE_URL`: URL project Supabase.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: publishable key Supabase. Boleh digunakan di browser dengan RLS yang benar.
- Jangan pernah memasukkan service role key ke browser atau GitHub.

## Catatan konfigurasi akses

Pengguna harus terdaftar di Supabase Auth dan memiliki baris pada `workspace_members` dengan `user_id` sama dengan UUID Auth. Kebijakan RLS membatasi akses per workspace. Pendaftaran akun baru tidak otomatis memberi akses workspace.

## Batasan saat ini

- YouTube Data API belum diaktifkan; URL hanya dicatat sebagai sumber.
- Belum ada ekstraksi audio/transkrip atau pemotongan file video.
- Belum ada integrasi Instagram, TikTok, atau YouTube publishing.
- Kalender konten belum diaktifkan.
- Tidak mengunduh atau menerbitkan ulang video pihak lain tanpa hak/izin yang sesuai.
