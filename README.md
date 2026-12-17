# Deep Talk Clipper OS

Workspace untuk riset sumber video, analisis momen, penyusunan clip, persetujuan editorial, dan kalender konten Deep Talk Society.

## Status MVP 0.1

- Dashboard responsif dengan tema gelap premium.
- Alur demo untuk daftar clip dan persetujuan editorial.
- Form input URL sumber (demo; belum menyimpan ke database).
- Helper Supabase dan template environment.
- Belum terhubung ke YouTube Data API atau kanal sosial.
- Tidak ada publikasi otomatis. Semua publikasi wajib melalui persetujuan manusia.

## Menjalankan lokal

1. Gunakan Node.js 20 atau 22.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local` dan isi konfigurasi Supabase.
4. Jalankan `npm run dev`.

## Environment

- `NEXT_PUBLIC_SUPABASE_URL`: URL project Supabase.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: publishable key Supabase. Aman untuk client dengan RLS aktif.
- `YOUTUBE_API_KEY`: server-side only; jangan gunakan prefix NEXT_PUBLIC dan jangan commit ke Git.

## Catatan hak cipta

Proses dan publikasi hanya konten milik sendiri, berlisensi, domain publik, atau yang pengguna punya izin untuk gunakan. Metadata publik YouTube bukan izin untuk mengunduh atau menerbitkan ulang video.
