# PixelCoder v5.0 — Live Supabase Backend, 1v1 By1 Engine, Class-Lock & Security Spec

**Author:** Abdi (Backend Developer)  
**Supabase Cloud Project:** `eqqelabmsvwmvwrpamjc` (`ap-southeast-1`, `ACTIVE_HEALTHY`)  
**Migration File:** [`supabase/migrations/20261122000002_pixelcoder_v5_live_schema.sql`](../supabase/migrations/20261122000002_pixelcoder_v5_live_schema.sql)

---

## 1. Live Supabase Database Schema & Real Score Architecture (Zero Dummy Data)

Seluruh penyimpanan skor Campaign Level, peringkat duel **1v1 (By1)**, autentikasi akun, dan telemetri keamanan kini terhubung langsung ke PostgreSQL live di project Supabase `eqqelabmsvwmvwrpamjc` tanpa menggunakan data dummy (`SEEDED_PLAYERS` dihapus):

### 1.1 Tabel Produksi (`public.pixelcoder_*`)
- **`public.pixelcoder_profiles`**:
  - Menyimpan akun nyata (`id`, `username`, `email`, `password_hash` bcrypt, `role` `user`/`admin`).
  - **Campaign Level Score:** `total_xp`, `level_score`, `stages_count`, `cleared_stages` (JSONB), `defeated_monsters` (JSONB).
  - **1v1 (By1) Rank Score:** `pvp_score` (ELO/RP default `1000`), `pvp_rank`, `pvp_wins`, `pvp_losses`.
  - **Class-Locked Loadout & Bahasa:** `selected_hero`, `equipped_weapon`, `equipped_armor`, `preferred_lang` (`id`/`en`).
- **`public.pixelcoder_pvp_matches`** (serta tabel kompatibilitas `public.pvp_rooms`, `public.pvp_matches`, `public.by1_matches`):
  - Menyimpan state room matchmaking 1v1 real-time (`room_code`, `status` `waiting`/`active`/`completed`, `track_id`, `stage_number`, `round_number`, HP/ATK/DEF kedua pemain, `last_strike_by`, `last_strike_damage`, `winner_username`, `elo_delta`).
- **`public.pixelcoder_stage_clears` & `public.pixelcoder_telemetry`**:
  - Mencatat penyelesaian tiap stage dan log audit anti-cheat secara real-time untuk Admin Panel.

---

## 2. Server-Side RPC Endpoints & Payload Contracts

### 2.1 `public.pixelcoder_register_account`
Mendaftarkan pemain baru dengan enkripsi password `crypt(p_password, gen_salt('bf'))` dan senjata *starter* sesuai kelas karakter.
- **Request:**
  ```json
  {
    "p_username": "KnightAria",
    "p_email": "aria@example.com",
    "p_password": "****",
    "p_hero": "hero_reaper",
    "p_lang": "id"
  }
  ```
- **Response:** Profil JSON terverifikasi tanpa `password_hash`, lengkap dengan `equipped_weapon: "weapon_iron_scythe"`, `pvp_score: 1000`, `pvp_rank: "Iron Oath"`.

### 2.2 `public.pixelcoder_login_account`
Autentikasi menggunakan `username` atau `email` serta memverifikasi hash bcrypt/legacy di sisi server.
- **Request:** `{ "p_identifier": "admin", "p_password": "****" }`
- **Error Responses:** `"Akun tidak ditemukan"`, `"Password tidak valid"`.

### 2.3 `public.pixelcoder_resolve_pvp_strike`
Menghitung serangan **1v1 By1** secara atomik (`FOR UPDATE` row lock) ketika salah satu pemain menyelesaikan kode lebih cepat:
- **Formula Damage Server:** `Damage = GREATEST(12, ROUND((WeaponATK - OpponentDEF * 0.35) * CritMult))`
- Jika HP lawan mencapai `0`, fungsi otomatis menetapkan pemenang, menambah `+32 RP` (`+120 XP`) bagi pemenang, mengurangi `-20 RP` bagi yang kalah, dan memperbarui `pvp_rank` memakai `public.pixelcoder_calculate_rank(pvp_score)`.

---

## 3. Dark Fantasy Rank System (6 Tiers & Custom Emblems)

| Tier | Rank Name | Rentang Skor By1 (RP) | Emblem Sprite (`48x48`) |
| :---: | :--- | :--- | :--- |
| 1 | **Ash Squire** | `0 – 999 RP` | `/assets/custom/ranks/rank_ash_squire.png` |
| 2 | **Iron Oath** | `1000 – 1399 RP` | `/assets/custom/ranks/rank_iron_oath.png` |
| 3 | **Blood Knight** | `1400 – 1799 RP` | `/assets/custom/ranks/rank_blood_knight.png` |
| 4 | **Shadow Warden** | `1800 – 2199 RP` | `/assets/custom/ranks/rank_shadow_warden.png` |
| 5 | **Dread Lord** | `2200 – 2599 RP` | `/assets/custom/ranks/rank_dread_lord.png` |
| 6 | **Abyssal Sovereign** | `2600+ RP` | `/assets/custom/ranks/rank_abyssal_sovereign.png` |

---

## 4. Strict Class-Weapon Affinity Lock & Python Stage 7 Bug Resolution

1. **Class-Weapon Lock (`canHeroEquipWeapon` di `supabase.js` & `gameCatalog.js`):**
   - Setiap kelas karakter dikunci ketat hanya ke kategori senjatanya sendiri (`hero_coder -> sword`, `hero_reaper -> scythe`, `hero_mage / hero_necromancer -> staff`, `hero_ranger -> bow`, `hero_rogue -> dagger`, `hero_knight -> halberd`, `hero_paladin -> greatsword`).
   - Validator state otomatis menolak dan mereset senjata lintas-kelas.
2. **Perbaikan Bug Python Stage 7 & Sinkronisasi 45/45 HintCode:**
   - Regex Python Stage 7 menerima `print(hero["hp"])`, variabel perantara `hero_hp = hero["hp"]\nprint(hero_hp)`, serta urutan key terbalik (`hp` sebelum `name`).
   - Diagnostik sintaks bilingual di `codeEvaluator.js` memberikan pesan spesifik apabila pemain menulis `hero[hp]` tanpa tanda kutip (`"hp"`) atau lupa menyertakan deklarasi dictionary `hero`.
   - Seluruh **45/45 `hintCode`** telah disinkronkan dan diuji lulus 100% terhadap `evaluateStageCode`.
