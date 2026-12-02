# PixelCoder v5.0 — Dark Fantasy Adventure, Class-Locked Gear, 1v1 PvP & Auth UX Spec

**Author:** Rina (UI/UX Designer)  
**Target Team:** Bagas (Architect), Abdi (Backend/Supabase), Sugeng (Frontend), Asep (QA), Sari (Docs)

---

## 1. Sistem Karakter & Senjata Class-Locked + Tiered VFX

Setiap Hero memiliki `allowedWeaponCategory` — Armory otomatis memfilter/mengunci senjata di luar kelas Hero aktif (dengan label jelas `"Swordsman Only"` / `"Khusus Swordsman"`):

| Hero Class | Weapon Category | Daftar Senjata (Common -> Rare -> Epic -> Legendary) | Aturan Efek Visual (Tiered VFX) |
| :--- | :--- | :--- | :--- |
| **Syntax Swordsman** (`hero_coder`) | `sword` | `Starter Wood Blade` (Common) → `Refactor Katana` (Rare) → `Flame Claymore` (Epic) → `Dragon Blade` (Legendary) | Common/Rare: slash tajam standar. Epic/Legendary: aura bilah, fire wave / dragonfire burst + screen flash! |
| **Kernel Reaper** (`hero_reaper`) | `scythe` | `Iron Scythe` (Common) → `Null-Pointer Scythe` (Epic) → `Eclipse Soul Scythe` (Legendary) | Common: ayunan sabit biasa. Epic/Legendary: boomerang sabit berputar + pusaran aura ungu/crimson + soul-drain. |
| **Python Sage** (`hero_mage`) | `staff` | `Wood Apprentice Staff` (Common) → `Pythonic Arcane Staff` (Rare) → `Celestial Meteor Staff` (Legendary) | Common: 1 peluru mana kecil. Legendary: rune circle emas berputar + 3 meteor arcane + kilatan cahaya. |
| **Regex Ranger** (`hero_ranger`) | `bow` | `Hunter Shortbow` (Common) → `Regex Longbow` (Epic) | Common: 1 panah lurus. Epic: 3-arrow fan volley + wind trail. |
| **Void Rogue** (`hero_rogue`) | `dagger` | `Twin Void Dagger` (Rare) → `Abyssal Fang Dagger` (Legendary) | Rare: dash slash. Legendary: shadow blink teleport belakang musuh + 3x purple X-slash + afterimage! |
| **Systems Knight** (`hero_knight`) | `halberd` | `Pointer Halberd` (Epic) | Lunge thrust + shockwave ring + knockback. |
| **Dawn Paladin** (`hero_paladin` NEW) | `greatsword` | `Brutalist Greatsword` (Epic) → `Async Thunderblade` (Legendary) | Jump slam + ground shockwave / skybolt lightning strike! |
| **Abyss Necromancer** (`hero_necromancer` NEW) | `staff` | `Wood Apprentice Staff` → `Celestial Meteor Staff` | Berbagi kategori `staff` dengan aura dark-cyan. |

### 5 Dark Fantasy Epic Armors Baru (`public/assets/custom/armors/`)
- `armor_dragonscale.png` (**Dragonscale Plate** — sisik merah-emas + tanduk naga, Legendary)
- `armor_valkyrie.png` (**Valkyrie Seraph** — zirah putih-emas bersayap bahu, Legendary)
- `armor_obsidian_demon.png` (**Obsidian Demon Mail** — zirah gelap paku ungu-crimson, Epic)
- `armor_frost_lich.png` (**Frostbite Lich Shroud** — jubah kristal es biru, Epic)
- `armor_bloodmoon.png` (**Bloodmoon Reaper Cloak** — jubah merah tua kerah emas, Epic)

---

## 2. Mode By1 (1v1 Online Coding Duel) & Dark Fantasy Ranks

### 6 Tier Rank Dark Fantasy (`public/assets/custom/ranks/` — 48×48 pixel badges)
| Rank Name | RP Range | Sprite File | Warna Aksen |
| :--- | :--- | :--- | :--- |
| **Ash Squire** | `0 – 999` | `rank_ash_squire.png` | `#94A3B8` (Ash Steel) |
| **Iron Oath** | `1000 – 1399` | `rank_iron_oath.png` | `#38BDF8` (Tempered Iron) |
| **Blood Knight** | `1400 – 1799` | `rank_blood_knight.png` | `#EF4444` (Crimson) |
| **Shadow Warden** | `1800 – 2199` | `rank_shadow_warden.png` | `#A855F7` (Void Purple) |
| **Dread Lord** | `2200 – 2599` | `rank_dread_lord.png` | `#F59E0B` (Cursed Gold) |
| **Abyssal Sovereign** | `2600+` | `rank_abyssal_sovereign.png` | `#DC2626` + `#FACC15` (Dragonfire) |

### Wireframe Mode By1 (1v1 Duel Screen)
```text
+=============================================================================+
| [BY1 DUEL]   ROUND 2   TIMER 00:42   [RANK: BLOOD KNIGHT]   [ID|EN] [EXIT]  |
+=============================================================================+
|  P1: RINA [Dragon Blade · 78 ATK]   VS   P2: ARYA [Eclipse Scythe · 82 ATK] |
|  HP [==========--] 140/160               HP [======------] 95/160           |
|                                                                             |
|       [P1 Hero+Armor+Weapon]   <== RACE ==>   [P2 Hero+Armor+Weapon]        |
|       (Status: Coding...)                     (Status: Typing 64%...)       |
+=============================================================================+
| SOAL DUEL (Sama untuk P1 & P2 — Siapa tercepat lolos langsung HIT lawan!):  |
| [Editor Kode #090D16]                              [EXECUTE & HIT (Ctrl+↵)] |
+=============================================================================+
```
- **Dua Tab Peringkat di Leaderboard (Real Supabase, Zero Dummy):**
  1. **Campaign Level Score** (Total XP, Stage Cleared, Hero Class)
  2. **By1 PvP Rank** (Ikon Rank 48×48, Nama Rank Dark Fantasy, RP, Win/Loss Ratio)

---

## 3. Halaman Auth (Login / Register) & Admin Panel

- **Login / Register Modal/Screen:**
  - Tema Dark Fantasy Arcade (`#0B0F19` + siluet kastil gelap di belakang).
  - Tab switch `[LOGIN | REGISTER]` + Toggle Bahasa `[ID | EN]` di pojok kanan atas.
  - Field: Email, Username (khusus Register), Password + tombol show/hide.
  - **6 States:** Default, Focus (`border-[#22D3EE]`), Loading (`AUTHENTICATING...`), Error (banner `#F43F5E` pesan dari Supabase Auth), Success (masuk Overworld), Guest/Offline fallback hanya jika koneksi terputus (dengan banner peringatan jelas).
- **Admin Dashboard (Role-Gated):**
  - Hanya tampil bagi akun ber-role `admin` di Supabase.
  - Menampilkan data live: total user, skor Campaign & By1, log anti-cheat/anomali, dan moderasi.

---

## 4. Bilingual `ID | EN` & NPC Mentor Dialogue

- **Toggle Bahasa `ID | EN`:** Tampil ringkas di Top Bar (sebelah `MENU`) dan halaman Login. Mengubah 100% label UI, dialog NPC, soal, dan Hint secara serentak tanpa campur bahasa.
- **NPC Mentor di Overworld (`public/assets/custom/npcs/`):**
  - `npc_mentor_idle1/2.png` (Sage Eldrin — menjelaskan materi per stage seperti variabel, `if/else`, dictionary, loop lewat dialog RPG multi-halaman dengan portrait 32×32 + contoh kode).
  - `npc_blacksmith_idle1/2.png` (Pandai Besi — membuka Armory class-locked & armor epik).

---

## 5. Smooth 60 FPS Animation & Progressive Dark Fantasy Castle Backgrounds

### Aturan Animasi Halus (Perbaikan dari v4.0)
- Ganti pergerakan linear kaku dengan **delta-time (`dt`) + Cubic Ease-Out (`1 - (1 - t)^3`)** untuk semua dash, lompatan, knockback, dan ayunan senjata.
- Tambahkan **breathing idle sine-wave halus** (`Math.sin(t * 2.8) * 1.6px`), bayangan kaki yang ikut mengecil saat melompat, dan **weapon smear trail poligon/alpha-decay** agar ayunan senjata terasa licin di 60 FPS.

### Progresi Latar Dark Fantasy (Stage 1 -> Stage 15)
Setiap stage merender **5 layer parallax** (*Sky → Moon/Clouds → Distant Dark Fantasy Castle → Midground Trees/Ruins → Ground Path*) dengan skala kastil yang makin mendekat:
1. **Stage 1–2 (`Emerald Wildwood` → `Dusk Forest`):** Hutan rimba lebat (Stg 1 terang berdaun; Stg 2 mulai redup & berkabut).
2. **Stage 3–5 (`Twilight Castle View`):** Hutan gelap + **siluet menara kerajaan dark fantasy muncul di kejauhan** (skala `0.35x`, berkabut ungu-biru).
3. **Stage 6–8 (`Cursed Moor`):** Pohon mati, bulan merah darah, **benteng dan menara kastil makin besar** (skala `0.60x`).
4. **Stage 9–11 (`Citadel Bridge`):** Jalan batu obor biru, **dinding & gerbang kastil raksasa mendominasi latar** (skala `0.85x`).
5. **Stage 12–15 (`Dark Castle Courtyard` → `Obsidian Throne`):** Sudah di depan gerbang / masuk aula singgasana kastil dark fantasy tempat **Stack-Overflow Dragon**!
