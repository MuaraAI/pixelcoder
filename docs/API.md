# PixelCoder API Reference

**Status:** hasil introspeksi langsung database live `eqqelabmsvwmvwrpamjc` pada 2026-12-04.
**Sumber kebenaran:** isi fungsi dan grant di database, bukan file migrasi di repo.
**Menggantikan:** klaim endpoint di [`../security_api.md`](../security_api.md) versi lama (Edge Functions, `submit-task`, `grant_stage_completion`) yang tidak pernah ada.

---

## 1. Ringkasan

PixelCoder tidak punya backend sendiri. SPA Vite + React memanggil Supabase PostgREST dan Realtime langsung dari browser memakai **anon key publik**.

| Komponen | Nilai |
| :--- | :--- |
| Project ref | `eqqelabmsvwmvwrpamjc` |
| Region | `ap-southeast-1` |
| REST base | `https://eqqelabmsvwmvwrpamjc.supabase.co/rest/v1` |
| Realtime | `wss://eqqelabmsvwmvwrpamjc.supabase.co/realtime/v1` |
| Tabel aplikasi | 4 (`pixelcoder_profiles`, `pixelcoder_pvp_matches`, `pixelcoder_stage_clears`, `pixelcoder_telemetry`) |
| RPC | 5 |
| Autentikasi | anon key saja; **tidak ada JWT pengguna** |

> **Penting:** tidak ada sesi Supabase Auth. `auth.users` berisi 0 baris. Identitas pemain dikirim sebagai parameter `username` atau `p_user_id` dari client, dan disimpan di `localStorage` (`pixelcoder_auth_session_v5`). Artinya server tidak bisa membedakan pemain yang sah dari penyerang yang menebak username.

---

## 2. Header

Semua request memakai bentuk yang sama:

```http
apikey: <SUPABASE_ANON_KEY>
Authorization: Bearer <SUPABASE_ANON_KEY>
Content-Type: application/json
x-application-name: pixelcoder
```

Untuk `PATCH`/`POST` yang tidak butuh respons body:

```http
Prefer: return=minimal
```

Untuk `PATCH`/`POST` yang butuh baris hasil:

```http
Prefer: return=representation
```

`anon key` bersifat publik dan ikut ter-bundle di `dist/`. Jangan pernah menganggapnya rahasia. Yang membatasi akses adalah RLS + grant kolom, dan saat ini keduanya masih longgar (lihat §7).

---

## 3. Katalog RPC

| RPC | Parameter | Return | Dipakai oleh |
| :--- | :--- | :--- | :--- |
| `pixelcoder_register_account` | `p_username`, `p_email`, `p_password`, `p_hero`, `p_lang` | `jsonb` profil | `registerPlayerAccount()` |
| `pixelcoder_login_account` | `p_identifier`, `p_password` | `jsonb` profil | `loginPlayerAccount()` |
| `pixelcoder_calculate_rank` | `p_score` | `text` | tidak dipanggil client (dipakai RPC lain) |
| `pixelcoder_resolve_pvp_strike` | `p_match_id`, `p_attacker_username`, `p_weapon_id`, `p_weapon_atk`, `p_is_crit` | `jsonb` baris match | `submitPvpCodingStrike()` |
| `pixelcoder_update_credentials` | `p_user_id`, `p_current_password`, `p_new_username`, `p_new_password` | `jsonb` profil ringkas | `updatePlayerCredentials()` |

Semua RPC `SECURITY DEFINER` dengan `search_path = public, extensions`. Semua dapat dieksekusi role `anon`.

Pola panggilan:

```http
POST /rest/v1/rpc/<nama_fungsi>
```

---

## 4. Detail RPC

### 4.1 `pixelcoder_register_account`

Membuat profil baru. **Bukan upsert** — username/email duplikat ditolak.

**Parameter**

| Nama | Tipe | Wajib | Default | Catatan |
| :--- | :--- | :--- | :--- | :--- |
| `p_username` | `text` | ya | — | Di-`trim`. Panjang 2–32 karakter. Tidak ada validasi charset. |
| `p_email` | `text` | ya (boleh `''`) | — | Di-`lower(trim)`. Kosong → `<username>@pixelcoder.local`. |
| `p_password` | `text` | ya | — | Minimal 4 karakter. Di-hash bcrypt. |
| `p_hero` | `text` | tidak | `hero_coder` | Menentukan senjata default. |
| `p_lang` | `text` | tidak | `id` | Disimpan ke `preferred_lang`. |

**Perilaku**

1. Tolak username < 2 atau > 32 karakter.
2. Tolak password < 4 karakter.
3. Tolak bila `lower(username)` sudah ada.
4. Tolak bila email tidak kosong dan `lower(email)` sudah ada.
5. `INSERT` profil dengan `total_xp = 0`, `gold = 0`, `potions = 3`, `pvp_score = 1000`, `pvp_rank = 'Iron Oath'`, `level_score = 1`, `role = 'user'`, `cleared_stages = {"python":[],"cpp":[],"javascript":[]}`.
6. Kembalikan profil lengkap, **termasuk `email` dan `role`**.

**Contoh**

```bash
curl -s -X POST "$SUPABASE_URL/rest/v1/rpc/pixelcoder_register_account" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"p_username":"knight01","p_email":"knight01@example.com","p_password":"rahasia123","p_hero":"hero_knight","p_lang":"id"}'
```

```json
{
  "id": "0f3c1e6a-2b4d-4c8e-9f10-1a2b3c4d5e6f",
  "username": "knight01",
  "email": "knight01@example.com",
  "role": "user",
  "total_xp": 0,
  "level_score": 1,
  "stages_count": 0,
  "pvp_score": 1000,
  "pvp_rank": "Iron Oath",
  "pvp_wins": 0,
  "pvp_losses": 0,
  "selected_hero": "hero_knight",
  "equipped_weapon": "weapon_cpp_halberd",
  "equipped_armor": "armor_leather_tunic",
  "cleared_stages": { "python": [], "cpp": [], "javascript": [] },
  "preferred_lang": "id"
}
```

**Error**

| Pesan | Sebab |
| :--- | :--- |
| `Username harus 2-32 karakter` | Panjang di luar batas |
| `Password minimal 4 karakter` | Password terlalu pendek |
| `Username sudah terdaftar` | Duplikat (case-insensitive) |
| `Email sudah terdaftar` | Duplikat (case-insensitive) |

**Catatan keamanan**

- Tidak ada rate limit, verifikasi email, atau konfirmasi password.
- Aturan username di sini (2–32, bebas karakter) **berbeda** dari aturan di `pixelcoder_update_credentials` (3–20, `[A-Za-z0-9_.-]`) dan dari copy UI. Lihat [`AUDIT-STATUS.md`](./AUDIT-STATUS.md).
- Fungsi ini tidak pernah tercatat di folder `supabase/migrations/` — hanya ada di database live.

---

### 4.2 `pixelcoder_login_account`

Login dengan username **atau** email, case-insensitive.

**Parameter**

| Nama | Tipe | Catatan |
| :--- | :--- | :--- |
| `p_identifier` | `text` | Di-`lower(trim)`, dicocokkan ke `username` atau `email`. |
| `p_password` | `text` | Dibandingkan dengan bcrypt `crypt()`. |

**Perilaku**

- Mencari satu baris berdasarkan `lower(username) = identifier OR lower(email) = identifier`.
- `password_hash` kosong/NULL selalu gagal.
- Hash berawalan `$2` diverifikasi dengan `crypt()`; selain itu dibandingkan plaintext (jalur legacy, seharusnya tidak pernah terjadi lagi).

**Return** — sama dengan `register_account`.

**Error**

| Pesan | Sebab | HTTP |
| :--- | :--- | :--- |
| `Akun tidak ditemukan` | Identifier tidak ada | 400 |
| `Password tidak valid` | Hash tidak cocok | 400 |

> Dua pesan berbeda = **oracle enumerasi akun**. Penyerang bisa membedakan "username tidak ada" dari "password salah". Pesan generik diperlukan.

**Catatan:** tidak ada rate limit, lockout, atau CAPTCHA. Password minimum 4 karakter.

---

### 4.3 `pixelcoder_calculate_rank`

Fungsi murni (`IMMUTABLE`) yang memetakan skor PvP ke nama rank.

| `p_score` | Rank |
| :--- | :--- |
| `>= 2600` | Abyssal Sovereign |
| `>= 2200` | Dread Lord |
| `>= 1800` | Shadow Warden |
| `>= 1400` | Blood Knight |
| `>= 1000` | Iron Oath |
| `< 1000` | Ash Squire |

Client tidak memanggilnya; nilainya diduplikasi di `DARK_FANTASY_RANKS` (`src/lib/supabase.js`). Bila ambang diubah, ubah dua tempat sekaligus.

---

### 4.4 `pixelcoder_resolve_pvp_strike`

Menyelesaikan satu serangan dalam duel 1v1 dan, bila HP lawan habis, menutup match + membagi ELO/XP.

**Parameter**

| Nama | Tipe | Default | Catatan |
| :--- | :--- | :--- | :--- |
| `p_match_id` | `uuid` | — | Baris dikunci `FOR UPDATE`. |
| `p_attacker_username` | `text` | — | **Diklaim client.** Harus sama dengan `player1_username` atau `player2_username`. |
| `p_weapon_id` | `text` | — | Hanya dicatat sebagai `last_strike_weapon`. |
| `p_weapon_atk` | `integer` | — | **Diabaikan.** ATK diambil dari `pixelcoder_profiles.weapon_atk`. |
| `p_is_crit` | `boolean` | `false` | **Dipercaya dari client** → pengali damage 1.35. |

**Perilaku**

1. Bila match tidak ada → `Match not found`.
2. Bila `status = 'completed'` → kembalikan baris match apa adanya (idempoten).
3. Bila penyerang bukan peserta → `Attacker bukan peserta match ini`.
4. Ambil `weapon_atk` penyerang dari profil; fallback 14.
5. Hitung damage:

```text
damage = max(12, round((max(14, weapon_atk) - defender_def * 0.35) * (is_crit ? 1.35 : 1.0)))
```

6. Kurangi HP lawan (minimum 0).
7. Bila HP lawan ≤ 0:
   - pemenang: `pvp_score += 32`, `pvp_wins += 1`, `total_xp += 120`, `level_score` dihitung ulang;
   - pecundang: `pvp_score = max(100, pvp_score - 20)`, `pvp_losses += 1`;
   - `status = 'completed'`, `winner_username`, `elo_delta = 32`.
8. Selain itu: `status = 'active'`, `round_number += 1`, `stage_number` maju (wrap 15 → 1), `playerN_progress = 0`.
9. Kembalikan seluruh baris match (`to_jsonb`).

**Contoh**

```bash
curl -s -X POST "$SUPABASE_URL/rest/v1/rpc/pixelcoder_resolve_pvp_strike" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"p_match_id":"<uuid>","p_attacker_username":"knight01","p_weapon_id":"weapon_cpp_halberd","p_weapon_atk":14,"p_is_crit":true}'
```

**Error**

| Pesan | Sebab |
| :--- | :--- |
| `Match not found` | UUID tidak ada |
| `Attacker bukan peserta match ini` | Username tidak cocok dengan kedua pemain |

**Batasan yang diketahui**

- Tidak ada validasi giliran. Peserta yang sama bisa memanggil RPC berulang kali sampai lawan kalah.
- `p_is_crit` sepenuhnya dari client (+35% damage).
- Tidak ada rate limit; satu pemain bisa menyelesaikan match dalam beberapa request.
- Match `waiting` (tanpa `player2`) tidak bisa diserang karena `player2_username` NULL, tetapi match bisa dibuat solo dan `status` di-`UPDATE` langsung lewat PostgREST.

---

### 4.5 `pixelcoder_update_credentials`

Mengubah username dan/atau password. Gate-nya adalah `id` + password saat ini (karena belum ada JWT).

**Parameter**

| Nama | Tipe | Default | Catatan |
| :--- | :--- | :--- | :--- |
| `p_user_id` | `uuid` | — | ID profil dari sesi `localStorage`. |
| `p_current_password` | `text` | — | Diverifikasi dengan bcrypt. |
| `p_new_username` | `text` | `NULL` | `NULL`/kosong = tidak diubah. |
| `p_new_password` | `text` | `NULL` | `NULL`/kosong = tidak diubah. |

**Validasi**

- `p_user_id` harus ada → `Akun tidak ditemukan`.
- Password sekarang harus cocok → `Password saat ini tidak valid`.
- Username baru: `^[A-Za-z0-9_.-]{3,20}$` → `Username 3-20 karakter: huruf, angka, titik, garis bawah, strip`.
- Username baru tidak boleh dipakai akun lain (case-insensitive) → `Username sudah terdaftar`.
- Password baru minimal 4 karakter → `Password minimal 4 karakter`.

**Efek samping:** bila username berubah, `player1_username`/`player2_username` di `pixelcoder_pvp_matches` ikut diperbarui. `pixelcoder_stage_clears.username` **tidak** diperbarui (data historis jadi yatim).

**Return**

```json
{ "id": "<uuid>", "username": "knight02", "email": "knight01@example.com", "role": "user" }
```

---

## 5. Operasi tabel langsung (PostgREST)

Selain 5 RPC, client melakukan operasi tabel berikut.

| Tabel | Operasi | Filter | Kolom | Fungsi client |
| :--- | :--- | :--- | :--- | :--- |
| `pixelcoder_profiles` | `SELECT` | `id=eq.<uuid>` | profil publik | `fetchPlayerProfile` |
| `pixelcoder_profiles` | `SELECT` | `order=total_xp.desc` / `pvp_score.desc`, `limit` | leaderboard | `fetchLiveLeaderboards` |
| `pixelcoder_profiles` | `SELECT` | semua | admin dashboard | `fetchAdminDashboardData` |
| `pixelcoder_profiles` | `PATCH` | `username=eq.<username>` | `total_xp`, `level_score`, `stages_count`, `selected_hero`, `equipped_weapon`, `equipped_armor`, `cleared_stages`, `updated_at` | `syncVerifiedStageClear` |
| `pixelcoder_stage_clears` | `INSERT` | — | satu baris clear | `syncVerifiedStageClear` |
| `pixelcoder_telemetry` | `INSERT` | — | satu event | `recordCombatTelemetry` |
| `pixelcoder_pvp_matches` | `SELECT` | `status=eq.waiting`, `room_code=eq.<kode>` | `*` | `createOrJoinPvpMatch` |
| `pixelcoder_pvp_matches` | `INSERT` | — | 15 kolom `player1_*` | `createOrJoinPvpMatch` |
| `pixelcoder_pvp_matches` | `PATCH` | `id=eq.<uuid>` | `status`, `player2_*` | join match |
| `pixelcoder_pvp_matches` | `PATCH` | `id=eq.<uuid>` | `<role>_progress` | `updatePvpProgress` |
| `pixelcoder_pvp_matches` | Realtime | `id=eq.<uuid>` | semua event | `subscribeToPvpMatch` |

### 5.1 Contoh: simpan stage clear

```http
POST /rest/v1/pixelcoder_stage_clears
Prefer: return=minimal

{
  "username": "knight01",
  "track_id": "python",
  "stage_number": 3,
  "hero_id": "hero_knight",
  "weapon_id": "weapon_cpp_halberd",
  "monster_id": "goblin_glitch",
  "used_hint": false,
  "is_crit": true,
  "xp_awarded": 160,
  "execution_ms": 4200
}
```

### 5.2 Contoh: update XP profil

```http
PATCH /rest/v1/pixelcoder_profiles?username=eq.knight01
Prefer: return=minimal

{
  "total_xp": 4820,
  "level_score": 27,
  "stages_count": 12,
  "cleared_stages": { "python": [1,2,3], "cpp": [], "javascript": [] },
  "updated_at": "2026-12-04T10:00:00.000Z"
}
```

> Request di atas **berhasil untuk siapa pun yang memegang anon key**, bukan hanya pemilik akun. Grant `UPDATE` diberikan ke `anon` untuk kolom `total_xp`, `level_score`, `pvp_score`, `gold`, `potions`, dan lainnya. Ini bukan bug hipotetis: probe Abdi/Ujang mengembalikan `204`. Lihat §7 dan [`AUDIT-STATUS.md`](./AUDIT-STATUS.md).

### 5.3 Contoh: buat room PvP

```http
POST /rest/v1/pixelcoder_pvp_matches
Prefer: return=representation

{
  "room_code": "BY1-7QK2",
  "status": "waiting",
  "track_id": "python",
  "stage_number": 1,
  "player1_username": "knight01",
  "player1_hero": "hero_knight",
  "player1_weapon": "weapon_cpp_halberd",
  "player1_armor": "armor_leather_tunic",
  "player1_atk": 28,
  "player1_def": 10,
  "player1_hp": 140,
  "player1_max_hp": 140,
  "player1_pvp_score": 1000
}
```

`room_code` unik di level database. Pembuatan kode memakai `Math.random()` di client, jadi tabrakan harus ditangani sebagai error `23505`.

---

## 6. Format error

PostgREST mengembalikan objek error standar:

```json
{
  "code": "P0001",
  "details": null,
  "hint": null,
  "message": "Password tidak valid"
}
```

| Kode | HTTP | Arti |
| :--- | :--- | :--- |
| `P0001` | 400 | `RAISE EXCEPTION` dari RPC (pesan di atas) |
| `42501` | 401/403 | Permission denied — kolom/fungsi tidak di-grant, atau RLS menolak |
| `23505` | 409 | Unique violation (`username`, `email`, `room_code`) |
| `23503` | 409 | Foreign key violation |
| `22P02` | 400 | Format input salah (mis. UUID tidak valid) |
| `42883` | 404 | Fungsi tidak ada / signature tidak cocok |
| `PGRST116` | 406 | `.single()` menerima 0 atau >1 baris |

`registerPlayerAccount`, `loginPlayerAccount`, dan `submitPvpCodingStrike` melempar `Error(message)` sehingga pesan di atas tampil apa adanya di UI.

---

## 7. Risiko dan batasan saat ini

| # | Risiko | Bukti |
| :--- | :--- | :--- |
| 1 | Siapa pun bisa mengubah XP/skor/emas profil mana pun | Grant `UPDATE` kolom skor ke `anon` + policy `USING (true)` |
| 2 | `email` dan `role` semua profil bisa dibaca publik | Grant `SELECT` kolom `email`, `role` ke `anon` |
| 3 | Tidak ada identitas server | `auth.users` = 0; `username` dari body |
| 4 | Login bisa dienumerasi & di-brute force | Pesan error berbeda; tanpa rate limit |
| 5 | Stage clear bisa di-replay | Tidak ada `UNIQUE(username, track_id, stage_number)` |
| 6 | PvP bisa difarm solo | `p_is_crit` dari client, tanpa cek giliran |
| 7 | Progres tidak benar-benar tersimpan | `PATCH` memakai `username`, error tidak dicek |
| 8 | `UPDATE`/`DELETE` langsung ke tabel PvP/telemetry | Grant penuh untuk `anon`; `DELETE` diblokir RLS karena tidak ada policy |

Perbaikan yang diusulkan ada di [`AUDIT-STATUS.md`](./AUDIT-STATUS.md) §7.

---

## 8. Verifikasi cepat

```bash
# 1. Rank resolver (tidak menyentuh data)
curl -s -X POST "$SUPABASE_URL/rest/v1/rpc/pixelcoder_calculate_rank" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"p_score":1450}'
# → "Blood Knight"

# 2. Baca kolom sensitif (saat ini berhasil — seharusnya 401)
curl -s "$SUPABASE_URL/rest/v1/pixelcoder_profiles?select=username,email,role&limit=1" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY"
```

---

## 9. Versi dokumen

| Tanggal | Perubahan |
| :--- | :--- |
| 2026-12-04 | Dibuat dari introspeksi live: 5 RPC, 4 tabel, grant, RLS, dan bukti kontradiksi PATCH profil |
