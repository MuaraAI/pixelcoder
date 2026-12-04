# Status Audit PixelCoder — 2026-12-04

**Tujuan:** menutup kontradiksi antar-laporan, memisahkan temuan yang terbukti dari yang belum, dan menetapkan urutan perbaikan yang bisa diverifikasi.
**Metode:** introspeksi read-only ke database live (`information_schema`, `pg_proc`, `pg_policies`, `pg_constraint`, `pg_indexes`) memakai Management API. Tidak ada `INSERT`/`UPDATE`/`DELETE` yang dijalankan untuk dokumen ini.
**Snapshot:** `eqqelabmsvwmvwrpamjc`, 2026-12-04.

---

## 1. Ringkasan satu paragraf

Aplikasi berjalan tanpa autentikasi server: `auth.users` kosong, identitas pemain dikirim dari client, dan anon key bisa **membaca email/role** serta **mengubah XP/skor** profil mana pun. Tiga laporan sebelumnya saling bertentangan soal `PATCH profiles`; kontradiksi itu sekarang selesai — keduanya benar untuk kolom yang berbeda. Sebaliknya, dugaan **account takeover lewat `register_account` tidak terbukti**: fungsi menolak duplikat dan `UNIQUE(username)` memang ada. Database live masih kecil tetapi sudah dipakai (2 profil, 970 XP pada `lieyrism`, 6 stage clear, 6 telemetry, 0 match), sehingga risiko "data rusak" bukan lagi teoretis: perubahan skor yang salah akan menghapus progres nyata, dan integritas leaderboard tetap bisa dirusak siapa pun yang memegang anon key.

---

## 2. Snapshot data

Snapshot pagi 2026-12-04, diperbarui 01:44 UTC setelah ada pemakaian nyata.

| Item | Nilai |
| :--- | :--- |
| Profil | 2 (`lieyrism` admin resmi 970 XP / 6 stage, `asdasd` user 0 XP) |
| `pvp_matches` / `stage_clears` / `telemetry` | 0 / 6 / 6 |
| `auth.users` | 0 |
| Tabel publik total (dipakai bersama) | 34–38 (angka antar-laporan belum disatukan) |
| Tabel legacy `player_profiles`, `stage_clears`, `combat_telemetry` | tidak ada |

> Angka awal audit (0 clear, 0 telemetry, XP 0) sudah tidak berlaku. Konsekuensinya: perbaikan XP absolut→delta **wajib** memakai `stage_clears` sebagai baseline atau rekonsiliasi satu kali. Lihat [`FIX-PLAN.md`](./FIX-PLAN.md).

---

## 3. Kontradiksi yang sudah selesai

### 3.1 `PATCH profiles` → 204 atau 401?

**Verdict: keduanya benar, tergantung kolom.**

Grant kolom di `pixelcoder_profiles` untuk role `anon`:

- `UPDATE` **diizinkan** pada `total_xp`, `level_score`, `stages_count`, `pvp_score`, `pvp_rank`, `pvp_wins`, `pvp_losses`, `gold`, `potions`, `hp`, `max_hp`, `armor`, `weapon_name`, `weapon_atk`, `current_streak`, `character_name`, `selected_hero`, `equipped_weapon`, `equipped_armor`, `cleared_stages`, `defeated_monsters`, `preferred_lang`, `primary_track`, `updated_at`.
- `UPDATE` **ditolak** pada `id`, `username`, `email`, `role`, `created_at`, `password_hash`.

Policy `Allow public update pixelcoder` memakai `USING (true)` tanpa pembatasan baris.

| Laporan | Kolom yang disentuh | Hasil | Status |
| :--- | :--- | :--- | :--- |
| Abdi, Ujang | `total_xp` | `204` | **Benar** |
| Agus | profil (kemungkinan `role`/`username`/`email`) dan `select=*` | `401` | **Benar untuk kolom itu** |
| Agus | `select=id` | lolos | Konsisten dengan grant per kolom |

`select=*` gagal karena `password_hash` tidak di-grant untuk `SELECT`; PostgREST menolak seluruh proyeksi. Jadi hasil Agus bukan bukti bahwa skor aman.

**Konsekuensi:** klaim "leaderboard bisa dipalsukan lewat `UPDATE`" **tetap berlaku**. Siapa pun dengan anon key dapat menaikkan `total_xp`/`pvp_score` akun mana pun.

Bukti probe yang bisa diulang (filter `id` dijamin tidak ada, jadi tidak ada baris berubah):

```bash
ZERO=00000000-0000-0000-0000-000000000000
# 204 → grant UPDATE ada
curl -s -o /dev/null -w '%{http_code}\n' -X PATCH \
  "$SUPABASE_URL/rest/v1/pixelcoder_profiles?id=eq.$ZERO" \
  -H "apikey: $SUPABASE_ANON_KEY" -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" -H "Prefer: return=minimal" \
  -d '{"total_xp":123456}'

# 401 → username tidak di-grant untuk UPDATE
curl -s -o /dev/null -w '%{http_code}\n' -X PATCH \
  "$SUPABASE_URL/rest/v1/pixelcoder_profiles?id=eq.$ZERO" \
  -H "apikey: $SUPABASE_ANON_KEY" -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" -H "Prefer: return=minimal" \
  -d '{"username":"zzz"}'

# 200 → email/role terbaca
curl -s -o /dev/null -w '%{http_code}\n' \
  "$SUPABASE_URL/rest/v1/pixelcoder_profiles?select=username,email,role&limit=1" \
  -H "apikey: $SUPABASE_ANON_KEY" -H "Authorization: Bearer $SUPABASE_ANON_KEY"

# 401 → password_hash membuat select=* ditolak seluruhnya
curl -s -o /dev/null -w '%{http_code}\n' \
  "$SUPABASE_URL/rest/v1/pixelcoder_profiles?select=*&limit=1" \
  -H "apikey: $SUPABASE_ANON_KEY" -H "Authorization: Bearer $SUPABASE_ANON_KEY"
```

Hasil 2026-12-04: `204`, `401`, `200`, `401` — berurutan sesuai prediksi. Klaim bahwa `204` berasal dari tabel lain **tidak benar**: ia berasal dari `pixelcoder_profiles` dengan kolom skor, dan `401` muncul hanya saat kolom yang tidak di-grant ikut dikirim.

### 3.2 Apakah `register_account` melakukan upsert (risiko takeover)?

**Verdict: tidak. Dugaan takeover gugur.**

Isi fungsi live:

1. Tolak username < 2 atau > 32 karakter.
2. Tolak password < 4 karakter.
3. `IF EXISTS (lower(username)) THEN RAISE 'Username sudah terdaftar'`.
4. `IF email <> '' AND EXISTS (lower(email)) THEN RAISE 'Email sudah terdaftar'`.
5. `INSERT` baris baru dan kembalikan profil.

Tidak ada `ON CONFLICT`, tidak ada update baris lama. Fungsi juga tidak menerima password akun lama, jadi tidak ada jalur menimpa kredensial.

### 3.3 Apakah `UNIQUE(username)` tidak ada?

**Verdict: ada.** Constraint `pixelcoder_profiles_username_key UNIQUE (username)` dan `pixelcoder_profiles_email_key UNIQUE (email)` terpasang, dan tidak ada username duplikat di data saat ini. Rencana "tambah `UNIQUE(username)`" **dibatalkan** — sudah ada.

Sisa celah kecil: constraint bersifat case-sensitive, sedangkan pengecekan RPC memakai `lower()`. Dua pendaftaran bersamaan `Alice` dan `alice` secara teori bisa lolos constraint. Perbaikannya `UNIQUE (lower(username))`, bukan menambah constraint baru yang sama.

---

## 4. Koreksi terhadap ringkasan bersama

| Klaim sebelumnya | Kenyataan |
| :--- | :--- |
| "Register menerima username duplikat" | Ditolak oleh RPC dan constraint |
| "Tidak ada `UNIQUE(username)`" | Ada |
| "Butuh dedupe sebelum memasang `UNIQUE(username)`" | Tidak perlu; tidak ada duplikat username. Untuk `stage_clears` (kini 6 baris) cek duplikat tetap wajib |
| "`pixelcoder_profiles` dibuat oleh migrasi 000002" | Dibuat di luar repo; 000002 hanya `ALTER` |
| "Migrasi 000001 terpasang" | Tidak; ketiga tabel legacy dan `submit_verified_stage_clear` tidak ada |
| "Username register dibatasi 3–20 `[A-Za-z0-9_.-]`" | Hanya berlaku di `update_credentials`; register menerima 2–32 karakter apa pun |
| "`email` sudah dicabut" | Belum; `email` dan `role` masih bisa dibaca anon |
| "`DELETE` profil 401" | Konsisten: tidak ada policy `DELETE` dan tidak ada grant `DELETE` di profil |
| "PATCH `pvp_matches.player1_hp` 204 = bypass RPC" | Benar; `anon` punya `UPDATE` penuh di tabel itu |

---

## 5. Temuan yang tetap berlaku

| # | Temuan | Tingkat | Bukti |
| :--- | :--- | :--- | :--- |
| 1 | Anon bisa mengubah XP/skor/emas profil mana pun | **P1** | Grant `UPDATE` + policy `USING(true)`; probe `204` |
| 2 | Anon bisa membaca `email` + `role` semua profil | **P1** | Grant `SELECT` kolom |
| 3 | Tidak ada identitas server (tanpa JWT) | **P1** | `auth.users` = 0; parameter `username`/`p_user_id` dari body |
| 4 | Progres stage tidak tersimpan dan UI tetap bilang "synced" | **P1** | `PATCH` memakai `.eq('username')`, error tidak dicek |
| 5 | Login tanpa rate limit + pesan membedakan akun tidak ada vs password salah | **P1** | Isi `pixelcoder_login_account` |
| 6 | PvP bisa difarm solo; `p_is_crit` dari client | **P2** | Isi `pixelcoder_resolve_pvp_strike` |
| 7 | `stage_clears` tanpa unique dan tanpa index → replay tanpa batas | **P2** | `pg_constraint`, `pg_indexes` |
| 8 | Matchmaking race: baca `waiting` lalu `UPDATE` tanpa guard status | **P2** | `createOrJoinPvpMatch` |
| 9 | Admin gate hanya `state.role` di `localStorage` | **P2** | `App.jsx` / `AdminPanel.jsx` |
| 10 | Anti-cheat client-only: salt hardcoded, FNV-1a 32-bit | **P3** | `src/lib/supabase.js` |
| 11 | Sandbox `new Function` tidak terisolasi | **P3** | `src/lib/codeEvaluator.js`; probe `setTimeout` |
| 12 | Guest limit 2 stage hanya di client | **P3** | Hapus `localStorage` = akses penuh |

Catatan: #10–#12 perlu dampak yang terukur sebelum masuk backlog. Untuk #11, belum ada bukti sandbox bisa membaca token atau DOM parent.

---

## 6. Catatan data

- `asdasd` (`dup@test.dev`) adalah baris sisa probe QA. **Jangan hapus tanpa persetujuan pemilik**; baris ini juga satu-satunya bukti insiden.
- `lieyrism` ber-role `admin` adalah akun admin resmi (dikonfirmasi pemilik 2026-12-04).
- `lieyrism` sekarang `total_xp = 970`, `level_score = 6`, `stages_count = 6`, dengan 6 baris `stage_clears` dan 6 telemetry. Baseline bukan nol lagi; perubahan ke delta XP harus memakai clear log atau rekonsiliasi satu kali.
- `stage_clears` tidak lagi kosong. Sebelum memasang `UNIQUE (username, track_id, stage_number)`, jalankan cek duplikat (`GROUP BY ... HAVING count(*) > 1`) dan bersihkan bila ada. Dengan 6 baris, dedupe murah.
- User yang main sebagai tamu tetap kehilangan progres saat mendaftar (lihat temuan frontend).

---

## 7. Urutan perbaikan (revisi)

Urutan ini menggantikan [`AUDIT-FIX-ORDER.md`](./AUDIT-FIX-ORDER.md) yang sudah sebagian dieksekusi.

| Fase | Tindakan | Alasan urutan | Risiko |
| :--- | :--- | :--- | :--- |
| 0 | Dump DDL live menjadi baseline migration; hapus seed `admin`/`Raffli`/`asdasd` dari migrasi | Tanpa ini semua fix tidak bisa diuji ulang dari nol | Rendah |
| 1 | Buat view `leaderboard_public` (tanpa email/role/password); arahkan client ke view | Bisa dicabut grant-nya tanpa mematikan UI | Sedang: ubah query dulu, baru revoke |
| 2 | `REVOKE UPDATE (total_xp, level_score, pvp_score, ...)` dari anon; ganti policy `USING(true)` dengan `auth.uid()` | Menutup pemalsuan skor | Tinggi bila dilakukan sebelum auth: `syncVerifiedStageClear` akan gagal total |
| 3 | Perbaiki `syncVerifiedStageClear`: cek `error`, kirim delta, lewat RPC; tampilkan status "belum tersimpan". Rekonsiliasi baseline 970 XP / 6 clear lebih dulu | Progres adalah janji utama produk | Sedang: tanpa baseline, XP hilang/berlipat |
| 4 | Pindah ke Supabase Auth; `auth.uid()` menggantikan `username`/`p_user_id`; RLS per pemilik | Akar dari #1, #3, #9 | Tinggi: semua RPC berubah, butuh periode transisi |
| 5 | Kunci RPC PvP: validasi giliran, `is_crit` dihitung server, `LEAST(weapon_atk, 60)` | Menutup farm solo | Sedang |
| 6 | `UNIQUE (username, track_id, stage_number)` + index; RPC `join_match` atomik; kode room dari server | Replay & race | Rendah: 6 baris, cek duplikat dulu |
| 7 | Rate limit login, pesan generik, password min 8, reset password | Akun | Rendah |
| 8 | Perbaiki jalur deploy Vercel + env; header keamanan; cache immutable | Agar perbaikan terlihat user | Sedang |
| 9 | Dokumentasi: `API.md`, `DB-SCHEMA.md`, `README`, `.env.example`, indeks `docs/` | **Selesai 2026-12-04** (lihat [`../CHANGELOG.md`](../CHANGELOG.md)) | — |

**Aturan verifikasi:** satu fix dianggap selesai hanya bila ada bukti "sebelum" dan "sesudah" dengan request yang identik. Untuk perubahan grant, jalankan `select=email` dan `PATCH total_xp` sebelum/sesudah.

---

## 8. Pertanyaan terbuka

| Pertanyaan | Butuh |
| :--- | :--- |
| Deployment Vercel mana yang benar-benar aktif? | Ujang |
| Apakah sandbox `new Function` bisa mencapai token/DOM parent? | Joko |
| Siapa menyediakan password DB untuk `supabase link`/reset? | Pemilik project |
| Apakah `asdasd` boleh dihapus dan `lieyrism` adalah admin resmi? | Pemilik project |
| Kapan migrasi ke GoTrue dijadwalkan? | Lead |
| Perilaku < 400px dan halaman setelah login | QA |

---

## 9. Yang belum diperiksa

- Tidak ada eksekusi tulis ke database untuk dokumen ini; semua bukti grant berasal dari introspeksi.
- Tidak ada uji beban, uji replay migrasi dari DB kosong, atau uji end-to-end.
- Tidak ada pemeriksaan runtime mobile, Lighthouse, atau axe.
- Isi `dist/` dan deployment produksi tidak disentuh.

---

## 10. Dokumen terkait

- [`API.md`](./API.md) — 5 RPC, parameter, error, contoh `curl`
- [`DB-SCHEMA.md`](./DB-SCHEMA.md) — kolom, constraint, index, RLS, grant
- [`AUDIT-FIX-ORDER.md`](./AUDIT-FIX-ORDER.md) — riwayat perbaikan 2026-12-02
- [`../security_api.md`](../security_api.md) — model keamanan yang sebenarnya
