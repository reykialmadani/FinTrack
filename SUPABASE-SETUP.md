# SUPABASE-SETUP.md — Panduan Setup dari Nol

Panduan langkah demi langkah menyiapkan Supabase untuk **FinTrack** (belum ada akun sekalipun).
Keputusan arsitektur: **satu project cloud** dipakai langsung untuk development & produksi;
**Prisma** mengelola skema + migrasi + akses data; **Supabase Auth** menangani login.

Perkiraan waktu: 15–20 menit.

---

## Langkah 1 — Buat akun & project Supabase

1. Buka <https://supabase.com> → **Start your project** → daftar (paling mudah dengan akun GitHub/Google).
2. Setelah masuk dashboard, klik **New project**.
3. Isi:
   - **Name:** `fintrack`
   - **Database Password:** klik *Generate a password* → **SALIN & SIMPAN** (dibutuhkan di Langkah 3; tidak bisa dilihat ulang, hanya bisa di-reset).
   - **Region:** `Southeast Asia (Singapore)` — terdekat dari Indonesia.
   - **Plan:** Free.
4. Klik **Create new project**, tunggu ±2 menit sampai status project hijau (aktif).

## Langkah 2 — Ambil kredensial API (untuk Auth)

1. Di dashboard project: **Project Settings** (ikon gear) → **API Keys**.
2. Catat dua nilai:
   - **Project URL** — format `https://xxxxxxxx.supabase.co`
   - **anon / publishable key** — string panjang diawali `eyJ...` atau `sb_publishable_...`
     (key ini memang didesain untuk terekspos di browser; keamanannya dijaga RLS, bukan kerahasiaan key).

> ⚠️ **Jangan pernah** menyalin `service_role` / secret key ke file mana pun di project ini.

## Langkah 3 — Ambil connection string database (untuk Prisma)

1. Di dashboard, klik tombol **Connect** (di bar atas).
2. Pilih tab **ORMs** → **Prisma**, atau lihat bagian **Session pooler**.
3. Salin URI **Session pooler** (port **5432**), formatnya:

   ```
   postgresql://postgres.xxxxxxxx:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
   ```

4. Ganti `[YOUR-PASSWORD]` dengan password database dari Langkah 1.

> **Kenapa Session pooler, bukan Direct connection?** Direct connection (`db.xxxx.supabase.co:5432`)
> hanya IPv6 di free tier — sering gagal dari jaringan rumah/Windows. Session pooler mendukung IPv4
> dan kompatibel dengan Prisma (termasuk migrasi).

## Langkah 4 — Isi file `.env`

Buka `fintrack/.env` (sudah disiapkan, di-gitignore) dan isi ketiga nilai:

```env
DATABASE_URL="postgresql://postgres.xxxxxxxx:PASSWORD_ANDA@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
NEXT_PUBLIC_SUPABASE_URL="https://xxxxxxxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
```

## Langkah 5 — Jalankan migrasi database + seed

Dari folder `fintrack`, di PowerShell:

```powershell
npx prisma migrate deploy   # membuat semua tabel + RLS (2 file migrasi)
npm run db:seed             # mengisi kategori bawaan + kategori sistem
```

Hasil yang diharapkan: `2 migrations applied`, lalu daftar kategori dibuat
(Gaji, Makanan, ..., Biaya Admin, Penyesuaian Saldo).

Verifikasi (opsional): dashboard Supabase → **Table Editor** → tampak tabel
`wallets`, `categories`, `transactions`, `tags`, `transaction_tags`, `debts`, `goals`,
`goal_wallets` — semuanya dengan ikon perisai RLS aktif.

## Langkah 6 — Buat user tunggal (login Anda)

1. Dashboard → **Authentication** → **Users** → **Add user** → **Create new user**.
2. Isi email & password yang akan Anda pakai login FinTrack.
3. Centang **Auto Confirm User** → **Create user**.

## Langkah 7 — Matikan pendaftaran publik (wajib — aplikasi single user, PRD §2)

1. Dashboard → **Authentication** → **Sign In / Providers** (atau **Settings** di menu Auth).
2. Pada provider **Email**: nonaktifkan **Allow new users to sign up**.
3. Simpan.

Dengan ini tidak ada siapa pun yang bisa mendaftar; hanya user dari Langkah 6 yang bisa masuk.

## Langkah 8 — (Opsional, disarankan) Sesi lebih ketat

- **Authentication → Sessions**: set *Time-box user sessions* / JWT expiry lebih pendek bila ingin
  lapisan tambahan. Aplikasi sudah punya **auto-logout idle 30 menit** di sisi client (PRD §2).

## Langkah 9 — Jalankan aplikasi

```powershell
npm run dev
```

Buka <http://localhost:3000> → otomatis diarahkan ke `/login` → masuk dengan
email & password dari Langkah 6 → dasbor tampil. Mulai dengan membuat **Kantong**
pertama (menu Kantong) berikut saldo awalnya.

---

## Catatan operasional

| Hal | Catatan |
|---|---|
| **Backup** | Free tier **tidak** menyertakan backup otomatis harian. Gunakan **Pengaturan → Export CSV/xlsx** secara berkala (PRD §5) dan simpan di luar Supabase. |
| **Project pause** | Project free tier di-pause setelah ±1 minggu tanpa aktivitas — buka dashboard dan klik *Restore* bila terjadi. |
| **Ubah skema** | Edit `prisma/schema.prisma` → `npx prisma migrate dev --name <deskripsi>` (membuat + menerapkan migrasi baru) → `npm run gen:types` (regenerate Prisma Client). |
| **RLS** | Semua tabel sudah RLS lewat migrasi `00000000000001_rls`. Akses data aplikasi lewat Prisma (server); RLS menutup jalur anon key/PostgREST. |
| **Reset password DB** | Dashboard → Project Settings → Database → *Reset database password* → perbarui `DATABASE_URL`. |
