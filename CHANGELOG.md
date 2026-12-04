# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/). Versi aplikasi masih `0.0.0` di `package.json`.

## [Unreleased]

### Dokumentasi — 2026-12-04

Perubahan ini **hanya dokumen**. Tidak ada kode aplikasi, migrasi, atau data database yang diubah.

**Ditambahkan**

- `docs/API.md` — referensi 5 RPC live (`pixelcoder_register_account`, `pixelcoder_login_account`, `pixelcoder_calculate_rank`, `pixelcoder_resolve_pvp_strike`, `pixelcoder_update_credentials`) beserta parameter, bentuk return, pesan `RAISE EXCEPTION`, dan operasi PostgREST per tabel.
- `docs/DB-SCHEMA.md` — kolom, constraint, index, policy RLS, grant per kolom, dan daftar drift antara repo dan database live.
- `docs/AUDIT-STATUS.md` — status audit terpadu: kontradiksi yang sudah diselesaikan, temuan terbukti, dan urutan perbaikan pengganti `AUDIT-FIX-ORDER.md`.
- `docs/INDEX.md` — indeks seluruh dokumen dengan label tingkat kepercayaan.
- `docs/FIX-PLAN.md` — matriks "bisa / butuh izin / butuh keputusan / tidak bisa 100%", alasan tiap blocker, urutan wajib, dan keputusan yang dibutuhkan pemilik.
- `.env.example` — `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, plus peringatan fallback hardcoded.
- `ASSET-LICENSES.md` — atribusi aset MIT (Morbidember, Alkurt) dan daftar aset yang lisensinya belum jelas.
- `CHANGELOG.md` — berkas ini.

**Ditulis ulang**

- `security_api.md` — versi lama mendokumentasikan Edge Functions, `submit-task`, `grant_stage_completion`, `security_audit_logs`, DOMPurify, dan WebAssembly sandbox. Tidak satu pun ada. Versi baru menjelaskan kontrol yang benar-benar berjalan dan yang tidak.
- `architecture.md` — React 19 + Vite 8 (bukan React 18), tanpa GoTrue/Edge Functions, tabel `pixelcoder_*` (bukan `profiles`/`stages`/`user_progress`/`task_submissions`).
- `README.md` — palet gelap `#0B0F19`/`#A3E635` (bukan neobrutalisme `#F3F6F4`), hapus klaim Edge Functions, tambah quick start env, status jujur, dan tautan dokumen yang benar.

**Diperbaiki**

- `.gitignore` — tambah `!.env.example` agar templat env tidak ikut terabaikan oleh `.env.*`.

**Koreksi terhadap audit sebelumnya**

- `pixelcoder_register_account` **tidak** melakukan upsert. Duplikat username/email ditolak via `RAISE`. Dugaan account takeover gugur.
- `UNIQUE (username)` dan `UNIQUE (email)` **sudah ada** di `pixelcoder_profiles`; tidak ada duplikat di data.
- `PATCH /pixelcoder_profiles` mengembalikan **204** untuk kolom skor dan **401/403** untuk `username`/`email`/`role`/`select=*`. Kedua hasil probe sebelumnya benar untuk kolom yang berbeda.
- Tabel legacy `player_profiles`, `stage_clears`, `combat_telemetry` dan fungsi `submit_verified_stage_clear` **tidak ada** di database live.

**Snapshot data diperbarui (2026-12-04 01:44 UTC)**

- `lieyrism`: `total_xp` 970, `level_score` 6, `stages_count` 6 (sebelumnya 0).
- `pixelcoder_stage_clears` 6 baris, `pixelcoder_telemetry` 6 baris (sebelumnya 0).
- `pixelcoder_pvp_matches` tetap 0; `auth.users` tetap 0.
- Konsekuensi: baseline XP bukan nol, sehingga migrasi absolut→delta wajib rekonsiliasi. Sebelum memasang `UNIQUE (username, track_id, stage_number)`, cek duplikat pada 6 baris itu.

**Belum diverifikasi / masih terbuka**

- URL deployment Vercel yang aktif.
- Apakah evaluator `new Function` bisa mencapai token atau DOM parent (probe `setTimeout` berhasil, eskalasi belum diuji).
- Perilaku UI < 400px dan halaman setelah login (QA).
- Jadwal migrasi ke Supabase Auth.
- Kepemilikan folder `public/assets/custom/` dan `public/assets/screens/`.

---

## [0.0.0] — sebelumnya

Riwayat sebelum 2026-12-04 tidak tercatat dalam changelog. Lihat `git log` (HEAD saat audit: `e379ec2 Add promo video project, real-site scenes, deployment config`) dan `docs/QA-REPORT-2026-12-02.md`.
