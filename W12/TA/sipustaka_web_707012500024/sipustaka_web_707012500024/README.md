# SiPustaka Web (ReactJS + Vite + Tailwind v4)

Frontend untuk REST API SiPustaka (Laravel, Modul 11).

## Menjalankan
1. Backend: `cd sipustaka_api_707012500024 && php artisan serve` (http://localhost:8000)
   - `.env` Laravel: `FRONTEND_URL=http://localhost:5173`
2. Frontend:
   ```
   npm install
   npm run dev
   ```
   Buka http://localhost:5173
3. Build produksi: `npm run build` lalu `npm run preview`

## Rute
| URL | Akses | Fungsi |
|---|---|---|
| `/` | Publik | Daftar buku + pencarian |
| `/books/:id` | Publik | Detail buku (login: pinjam, edit, hapus) |
| `/login`, `/register` | Publik | Autentikasi |
| `/books/new`, `/books/:id/edit` | Login | Form buku + upload sampul |
| `/loans` | Login | Peminjaman milik pengguna |
