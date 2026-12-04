# Skema Database Live — PixelCoder

**Snapshot:** 2026-12-04, project `eqqelabmsvwmvwrpamjc` (`ap-southeast-1`).
**Metode:** introspeksi `information_schema`, `pg_constraint`, `pg_indexes`, `pg_policies`, `pg_proc`.
**Sifat:** dokumen referensi. File migrasi di repo **tidak** mereproduksi keadaan ini; lihat §8.

> Project ini dipakai bersama aplikasi lain (34 tabel publik). Jangan pernah `DROP`, `TRUNCATE`, atau reset schema dari sini. Tabel PixelCoder berawalan `pixelcoder_`.

---

## 1. Peta tabel

```mermaid
erDiagram
    pixelcoder_profiles ||--o{ pixelcoder_stage_clears : "profile_id (opsional)"
    pixelcoder_profiles ||--o{ pixelcoder_pvp_matches : "player1_id/player2_id (tidak pernah diisi)"
    pixelcoder_profiles {
        uuid id PK
        varchar username UK
        varchar email UK
        text password_hash
        int total_xp
        int level_score
        int pvp_score
        jsonb cleared_stages
    }
    pixelcoder_stage_clears {
        uuid id PK
        uuid profile_id FK
        text username
        text track_id
        int stage_number
        int xp_awarded
    }
    pixelcoder_pvp_matches {
        uuid id PK
        text room_code UK
        text status
        text player1_username
        text player2_username
        int player1_hp
        int player2_hp
    }
    pixelcoder_telemetry {
        uuid id PK
        text username
        text event_type
        text severity
    }
```

**Catatan relasi:** `stage_clears.profile_id` selalu `NULL` karena client tidak pernah mengisinya; `pvp_matches.player1_id`/`player2_id` juga selalu `NULL`. Tidak ada foreign key dari username, jadi rename username memutus relasi logis.

---

## 2. Isi tabel saat snapshot

Diperbarui 2026-12-04 01:44 UTC. Angka berubah dari snapshot audit pagi hari karena ada pemakaian nyata setelahnya.

| Tabel | Baris |
| :--- | ---: |
| `pixelcoder_profiles` | 2 |
| `pixelcoder_pvp_matches` | 0 |
| `pixelcoder_stage_clears` | 6 |
| `pixelcoder_telemetry` | 6 |
| `auth.users` | 0 |

Dua profil:

| Username | Role | `total_xp` | `level_score` | `stages_count` | `pvp_score` |
| :--- | :--- | ---: | ---: | ---: | ---: |
| `lieyrism` | admin | 970 | 6 | 6 | 1000 |
| `asdasd` | user | 0 | 1 | 0 | 1000 |

`lieyrism` adalah akun admin resmi (dikonfirmasi pemilik). `asdasd` berasal dari probe QA (`dup@test.dev`) dan tidak boleh dihapus tanpa izin. Lihat [`AUDIT-STATUS.md`](./AUDIT-STATUS.md) §6.

> **Implikasi untuk perbaikan XP:** baseline `total_xp` tidak lagi 0. Migrasi dari XP absolut ke delta harus memakai `pixelcoder_stage_clears` sebagai sumber kebenaran atau melakukan rekonsiliasi satu kali; jika tidak, 970 XP yang ada akan hilang atau berlipat. Detail di [`FIX-PLAN.md`](./FIX-PLAN.md).

---

## 3. `pixelcoder_profiles`

Profil pemain sekaligus identitas login (custom auth, bukan Supabase Auth).

| Kolom | Tipe | Null | Default | Catatan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | no | `gen_random_uuid()` | PK, dipakai sebagai identitas sesi |
| `username` | `varchar` | no | — | **UNIQUE** (case-sensitive) |
| `email` | `varchar` | yes | — | **UNIQUE** |
| `password_hash` | `text` | yes | — | bcrypt; tidak pernah di-grant ke client |
| `total_xp` | `integer` | yes | `0` | |
| `current_streak` | `integer` | yes | `1` | |
| `hp` | `integer` | yes | `100` | |
| `max_hp` | `integer` | yes | `100` | |
| `armor` | `integer` | yes | `20` | Nilai numerik, bukan ID armor |
| `weapon_name` | `varchar` | yes | `'Pixel Blade'` | |
| `weapon_atk` | `integer` | yes | `25` | Dipakai RPC PvP sebagai ATK otoritatif |
| `gold` | `integer` | yes | `100` | |
| `potions` | `integer` | yes | `3` | |
| `cleared_stages` | `jsonb` | yes | `{"cpp":[1],"python":[1],"javascript":[1]}` | Default lama, jangan diandalkan |
| `role` | `varchar` | yes | `'user'` | `admin` hanya dicek di client |
| `character_name` | `varchar` | yes | `'Royal Soldier'` | |
| `created_at` | `timestamptz` | yes | `now()` | |
| `updated_at` | `timestamptz` | yes | `now()` | |
| `selected_hero` | `text` | no | `'hero_coder'` | |
| `equipped_weapon` | `text` | no | `'weapon_wood_sword'` | |
| `equipped_armor` | `text` | no | `'armor_leather_tunic'` | |
| `level_score` | `integer` | no | `1` | |
| `stages_count` | `integer` | no | `0` | |
| `pvp_score` | `integer` | no | `1000` | |
| `pvp_rank` | `text` | no | `'Iron Oath'` | |
| `pvp_wins` | `integer` | no | `0` | |
| `pvp_losses` | `integer` | no | `0` | |
| `preferred_lang` | `text` | no | `'id'` | |
| `primary_track` | `text` | no | `'Python'` | |
| `defeated_monsters` | `jsonb` | no | `'{}'` | |

**Constraint**

| Nama | Definisi |
| :--- | :--- |
| `pixelcoder_profiles_pkey` | `PRIMARY KEY (id)` |
| `pixelcoder_profiles_username_key` | `UNIQUE (username)` |
| `pixelcoder_profiles_email_key` | `UNIQUE (email)` |

Tidak ada `CHECK` panjang username, tidak ada `CHECK` nilai XP/skor, tidak ada `user_id` ke `auth.users`.

---

## 4. `pixelcoder_pvp_matches`

Satu baris = satu duel. Denormalisasi 30+ kolom `player1_*` / `player2_*`.

| Kolom | Tipe | Null | Default |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | no | `gen_random_uuid()` |
| `room_code` | `text` | no | — (**UNIQUE**) |
| `status` | `text` | no | `'waiting'` (`waiting`/`active`/`completed`/`cancelled`) |
| `track_id` | `text` | no | `'python'` (`python`/`cpp`/`javascript`) |
| `stage_number` | `integer` | no | `1` (1–15) |
| `player1_id` | `uuid` | yes | — (selalu NULL) |
| `player1_username` | `text` | no | — |
| `player1_hero` | `text` | no | `'hero_coder'` |
| `player1_weapon` | `text` | no | `'weapon_wood_sword'` |
| `player1_armor` | `text` | no | `'armor_leather_tunic'` |
| `player1_atk` | `integer` | no | `25` |
| `player1_def` | `integer` | no | `10` |
| `player1_hp` | `integer` | no | `140` |
| `player1_max_hp` | `integer` | no | `140` |
| `player1_pvp_score` | `integer` | no | `1000` |
| `player1_progress` | `integer` | no | `0` |
| `player2_id` | `uuid` | yes | — (selalu NULL) |
| `player2_username` | `text` | yes | — |
| `player2_hero` | `text` | yes | `'hero_reaper'` |
| `player2_weapon` | `text` | yes | `'weapon_iron_scythe'` |
| `player2_armor` | `text` | yes | `'armor_leather_tunic'` |
| `player2_atk` | `integer` | yes | `28` |
| `player2_def` | `integer` | yes | `10` |
| `player2_hp` | `integer` | yes | `140` |
| `player2_max_hp` | `integer` | yes | `140` |
| `player2_pvp_score` | `integer` | yes | `1000` |
| `player2_progress` | `integer` | yes | `0` |
| `round_number` | `integer` | no | `1` |
| `last_strike_by` | `text` | yes | — |
| `last_strike_damage` | `integer` | no | `0` |
| `last_strike_weapon` | `text` | yes | — |
| `last_strike_crit` | `boolean` | no | `false` |
| `last_strike_at` | `timestamptz` | yes | — |
| `winner_username` | `text` | yes | — |
| `elo_delta` | `integer` | no | `0` |
| `created_at` | `timestamptz` | no | `now()` |
| `updated_at` | `timestamptz` | no | `now()` |

**Constraint:** PK `id`; `UNIQUE (room_code)`; `CHECK` status, track, stage 1–15.

---

## 5. `pixelcoder_stage_clears`

Log klaim clear dari client.

| Kolom | Tipe | Null | Default |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | no | `gen_random_uuid()` |
| `profile_id` | `uuid` | yes | — FK → `pixelcoder_profiles(id)` `ON DELETE CASCADE` |
| `username` | `text` | no | — |
| `track_id` | `text` | no | — (`python`/`cpp`/`javascript`) |
| `stage_number` | `integer` | no | — (1–15) |
| `hero_id` | `text` | no | `'hero_coder'` |
| `weapon_id` | `text` | no | `'weapon_wood_sword'` |
| `monster_id` | `text` | no | `'slime_bug'` |
| `used_hint` | `boolean` | no | `false` |
| `is_crit` | `boolean` | no | `false` |
| `xp_awarded` | `integer` | no | `100` |
| `execution_ms` | `integer` | no | `1` |
| `cleared_at` | `timestamptz` | no | `now()` |

**Constraint:** PK; FK `profile_id`; `CHECK` track dan stage.

> **Tidak ada** `UNIQUE (username, track_id, stage_number)` dan **tidak ada index** selain PK. Baris yang sama bisa dimasukkan berulang tanpa batas.

---

## 6. `pixelcoder_telemetry`

Event tempur untuk dashboard admin.

| Kolom | Tipe | Null | Default |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | no | `gen_random_uuid()` |
| `username` | `text` | no | `'PixelKnight'` |
| `track_id` | `text` | no | `'python'` |
| `stage_number` | `integer` | no | `1` |
| `hero_id` | `text` | no | `'hero_coder'` |
| `weapon_id` | `text` | no | `'weapon_wood_sword'` |
| `anim_style` | `text` | no | `'sword_basic'` |
| `monster_id` | `text` | no | `'slime_bug'` |
| `event_type` | `text` | no | `'VERIFIED_STRIKE'` |
| `severity` | `text` | no | `'OK'` (`OK`/`HIGH`/`CRITICAL`) |
| `detail` | `text` | yes | — |
| `passed` | `boolean` | no | `true` |
| `is_crit` | `boolean` | no | `false` |
| `damage` | `integer` | no | `0` |
| `execution_ms` | `integer` | no | `1` |
| `created_at` | `timestamptz` | no | `now()` |

Tidak ada batas panjang `detail`, tidak ada dedupe, tidak ada retensi/pembersihan otomatis.

---

## 7. Index

| Tabel | Index | Kolom |
| :--- | :--- | :--- |
| `profiles` | `pixelcoder_profiles_pkey` | `id` (unique) |
| `profiles` | `pixelcoder_profiles_username_key` | `username` (unique) |
| `profiles` | `pixelcoder_profiles_email_key` | `email` (unique) |
| `profiles` | `idx_pixelcoder_profiles_xp` | `total_xp DESC, level_score DESC` |
| `profiles` | `idx_pixelcoder_profiles_pvp` | `pvp_score DESC, pvp_wins DESC` |
| `pvp_matches` | `pixelcoder_pvp_matches_pkey` | `id` (unique) |
| `pvp_matches` | `pixelcoder_pvp_matches_room_code_key` | `room_code` (unique) |
| `pvp_matches` | `idx_pixelcoder_pvp_matches_status` | `status, created_at DESC` |
| `stage_clears` | `pixelcoder_stage_clears_pkey` | `id` (unique) |
| `telemetry` | `pixelcoder_telemetry_pkey` | `id` (unique) |

---

## 8. RLS

Semua tabel `ENABLE ROW LEVEL SECURITY` (tidak `FORCE`).

| Tabel | SELECT | INSERT | UPDATE | DELETE |
| :--- | :--- | :--- | :--- | :--- |
| `profiles` | `true` | — | `USING (true)` | — |
| `pvp_matches` | `true` | `true` | `USING (true) WITH CHECK (true)` | — |
| `stage_clears` | `true` | `true` | — | — |
| `telemetry` | `true` | `true` | — | — |

Tidak ada policy `DELETE`, sehingga `DELETE` lewat PostgREST tidak menghapus baris. `TRUNCATE` tidak tunduk pada RLS, tetapi PostgREST tidak mengekspos `TRUNCATE`.

---

## 9. Grant kolom `pixelcoder_profiles`

`REVOKE ALL` lalu grant per kolom ke `anon` dan `authenticated`.

| Privilege | Kolom |
| :--- | :--- |
| `SELECT` | semua **kecuali** `password_hash` — termasuk `email`, `role`, `id`, `username`, skor, gold, potions, `cleared_stages` |
| `UPDATE` | `total_xp`, `level_score`, `stages_count`, `pvp_score`, `pvp_rank`, `pvp_wins`, `pvp_losses`, `gold`, `potions`, `hp`, `max_hp`, `armor`, `weapon_name`, `weapon_atk`, `current_streak`, `character_name`, `selected_hero`, `equipped_weapon`, `equipped_armor`, `cleared_stages`, `defeated_monsters`, `preferred_lang`, `primary_track`, `updated_at` |
| `UPDATE` (ditolak) | `id`, `username`, `email`, `role`, `created_at`, `password_hash` |

**Konsekuensi:** `PATCH` ke `total_xp`/`pvp_score` mengembalikan `204` untuk baris mana pun. `PATCH` ke `username`/`email`/`role` mengembalikan `401/403`. Ini menjelaskan hasil probe yang saling bertentangan (lihat [`AUDIT-STATUS.md`](./AUDIT-STATUS.md) §3).

Tabel `pvp_matches`, `stage_clears`, dan `telemetry` di-grant penuh (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER`) ke `anon`; RLS yang membatasi operasi efektif.

---

## 10. Fungsi

| Fungsi | Signature | Security | Grant |
| :--- | :--- | :--- | :--- |
| `pixelcoder_register_account` | `(text, text, text, text, text)` | `DEFINER` | `PUBLIC`, `anon`, `authenticated` |
| `pixelcoder_login_account` | `(text, text)` | `DEFINER` | `PUBLIC`, `anon`, `authenticated` |
| `pixelcoder_calculate_rank` | `(integer)` | `INVOKER`, `IMMUTABLE` | `PUBLIC`, `anon`, `authenticated` |
| `pixelcoder_resolve_pvp_strike` | `(uuid, text, text, integer, boolean)` | `DEFINER` | `PUBLIC`, `anon`, `authenticated` |
| `pixelcoder_update_credentials` | `(uuid, text, text, text)` | `DEFINER` | `anon`, `authenticated` |

Tidak ada trigger pada tabel PixelCoder.

Dokumentasi parameter dan error: [`API.md`](./API.md).

---

## 11. Drift repo vs live

| Hal | Repo | Live |
| :--- | :--- | :--- |
| Tabel `player_profiles`, `stage_clears`, `combat_telemetry` (migrasi `20261122000001`) | didefinisikan | **tidak ada** |
| `submit_verified_stage_clear()` | didefinisikan | **tidak ada** |
| `pixelcoder_profiles` | tidak pernah dibuat oleh migrasi mana pun | ada, dibuat di luar repo |
| `pixelcoder_register_account` | tidak ada di `migrations/` | ada |
| Migrasi `20261122000002` | `ALTER TABLE pixelcoder_profiles` | gagal bila dijalankan dari DB kosong |
| Seed `admin`/`Raffli`/`asdasd` | ada di migrasi | baris tersebut tidak ada (tinggal `lieyrism`, `asdasd`) |
| `pixelcoder_update_credentials` | ada (`20261202000002`) | cocok |

**Akibat:** `supabase db reset` dari repo tidak akan menghasilkan schema yang sama dengan produksi. Baseline migration masih menjadi pekerjaan terbuka (lihat [`AUDIT-STATUS.md`](./AUDIT-STATUS.md) §7).

---

## 12. Peringatan operasional

- Project dipakai 34 tabel lain (Order, Product, LicenseKey, accounts, affiliates, WithdrawalRequest, dst.). Jangan `DROP SCHEMA`, jangan reset.
- Tidak ada password database di repo, jadi `supabase link`/`db push` belum bisa dipakai. Akses saat ini lewat Management API dengan access token.
- `pixelcoder_profiles.email` berisi PII dan dapat dibaca anon. Perlakukan snapshot/export sebagai data sensitif.
