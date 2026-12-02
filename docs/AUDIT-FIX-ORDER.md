# PixelCoder — Urutan Perbaikan (Audit 2026-12-02)

Status: belum dikerjakan. Kerjakan berurutan, jangan lompat.

1. **Rotasi password.** Semua password user tersimpan plaintext dan bisa dibaca publik.
   Pindah ke `supabase.auth` (GoTrue), hapus RPC `pixelcoder_login_account` /
   `pixelcoder_register_account` dan kolom `password_hash`.
2. **Tutup kolom sensitif.** `REVOKE` kolom `password_hash` (dan `email`) dari role `anon`,
   atau sajikan leaderboard lewat view yang hanya memuat kolom publik.
3. **Ganti RLS.** Tiga policy `FOR ALL USING (true) WITH CHECK (true)` di
   `pixelcoder_pvp_matches`, `pixelcoder_stage_clears`, `pixelcoder_telemetry` diganti
   policy berbasis `auth.uid()`. SELECT publik hanya untuk data peringkat.
4. **Perbaiki `pixelcoder_resolve_pvp_strike`.** Hapus parameter `p_attacker_username` dan
   `p_weapon_atk`. Identitas dari `auth.uid()`, stat dari tabel profil.
5. **Ganti `.ilike('username', ...)` → `.eq('id', userId)`** di `src/lib/supabase.js`
   (`syncVerifiedStageClear`) dan `src/App.jsx` (refresh reward PvP).
   `.ilike` memperlakukan `%` sebagai wildcard → update massal.
6. **Migration baseline.** Tambah migration yang benar-benar membuat
   `pixelcoder_profiles` + kedua RPC auth. Keluarkan seed admin/Raffli/asdasd
   dari migration produksi.
7. **Rapikan repo.** `git add` lapisan deploy (`scripts/`, `docs/`, `supabase/`,
   `Dockerfile`, `docker-compose.yml`, `nginx.conf`, `.github/`, `public/assets/custom/`),
   hapus script sekali pakai dan file berisi secret.

Setelah 1–7 beres baru sentuh UI. UI sudah dirombak terpisah (navbar, landing,
gate login wajib).

## Status diterapkan 2026-12-02 (live project eqqelabmsvwmvwrpamjc)

Migration: `supabase/migrations/20261202000001_pixelcoder_security_hardening.sql`

- [x] 1 (DB) — semua password legacy plaintext sudah di-hash bcrypt in-place; hash kosong diacak sehingga tidak lagi "password apa saja diterima".
- [x] 2 — `password_hash` dicabut dari grant kolom anon/authenticated (probe: `select=password_hash` → 401 42501).
- [x] 3 — policy `FOR ALL USING(true)` dihapus; pvp_matches (select/insert/update), stage_clears (select/insert), telemetry (select/insert). DELETE via anon jadi no-op (terverifikasi baris tidak terhapus).
- [x] 4 — `pixelcoder_resolve_pvp_strike` menurunkan ATK dari `pixelcoder_profiles.weapon_atk` dan menolak penyerang yang bukan peserta match.
- [x] 5 (sebagian) — wildcard ditutup: `src/App.jsx` (refresh PvP) dan `src/lib/supabase.js` (`syncVerifiedStageClear`) sekarang `.eq('username', ...)`, dan username register dibatasi `[A-Za-z0-9_.-]{3,20}`. Sisa: ganti ke `.eq('id', userId)` butuh identitas dari JWT (GoTrue).
- [ ] 6 — migration baseline tabel + RPC auth (masih drift).
- [ ] 7 — git add lapisan deploy.

Bonus saat apply: `crypt()`/`gen_salt()` ada di schema `extensions`, sedangkan semua RPC ber-`search_path=public`. Akibatnya register dan login jalur bcrypt selalu gagal (42883). Sudah diperbaiki dengan `search_path TO 'public','extensions'`.

Sisa risiko (butuh GoTrue/JWT, tidak selesai di SQL): identitas pemain masih dari parameter client, jadi UPDATE profil pemain lain dan klaim nama penyerang PvP masih mungkin.

