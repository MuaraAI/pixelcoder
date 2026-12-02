# PixelCoder - Full System Blueprint & Architecture Specification (v5.0)

**Architect:** Bagas (System Architect & Tech Planner)  
**Target:** Strict Weapon Affinity, 1v1 PvP By1 Duel Engine, Dark Fantasy Ranks, Real Supabase Auth, Bilingual i18n, NPC Dialogues, & Progressive Biome Canvas  
**Status:** Architecture Validated & Team Execution Assigned  

---

## 1. System Topology & Data Flow

\\\mermaid
flowchart TD
    subgraph CLIENT ["React Client (PixelCoder v5.0)"]
        AUTH_UI["Auth Module (Login / Register Modal)"]
        OVERWORLD["2D Overworld (WASD / NPC Dialogue Engine)"]
        PVE_BATTLE["Turn-Based PvE Battle Scene"]
        PVP_BATTLE["Realtime 1v1 By1 Duel Arena"]
        I18N["Bilingual Engine (ID / EN Toggle)"]
        ADMIN["Admin Dashboard (Live Supabase Telemetry)"]
    end

    subgraph ENGINE ["Game & Animation Engine"]
        CLASS_LOCK["Strict Weapon-Class Binder (Sword/Scythe/Staff/Bow/Dagger/Polearm)"]
        CANVAS["GameCanvas (Dynamic Biome Backdrops 1-15 + Weapon VFX Auras)"]
        EVAL["codeEvaluator (AST / Regex / WebWorker Sandbox)"]
    end

    subgraph BACKEND ["Supabase Cloud (eqqelabmsvwmvwrpamjc)"]
        SB_AUTH["Supabase Auth (GoTrue JWT)"]
        DB_PROFILES["Table: profiles (XP, Level, PvP Rating, Rank)"]
        DB_LEADERBOARD["Table: leaderboard (PvE Scores & PvP By1 ELO)"]
        REALTIME["Supabase Realtime Broadcast (By1 Speed Dueling)"]
    end

    AUTH_UI -->|JWT Session| SB_AUTH
    OVERWORLD -->|Interact [E]| I18N
    OVERWORLD -->|Encounter| PVE_BATTLE
    PVE_BATTLE -->|Run Code| EVAL
    PVP_BATTLE <-->|Sync Rounds & Damage| REALTIME
    PVP_BATTLE -->|Update Rank MMR| DB_PROFILES
    CLASS_LOCK --> CANVAS
    DB_PROFILES --> ADMIN
    DB_LEADERBOARD --> ADMIN
\\\

---

## 2. Strict Character-Weapon Affinity & Expanded Arsenal

Setiap kelas karakter memiliki **kunci eksklusif** (*strict archetype lock*) sehingga karakter hanya dapat menggunakan jenis senjata miliknya sendiri:

| Karakter ID | Nama Karakter | Archetype Senjata | Daftar Senjata Tersedia (Multi-Tier) | VFX & Efek Aura Spesial |
|:---|:---|:---|:---|:---|
| \hero_coder\ | **Syntax Coder** | \sword\ | Starter Wood Blade, Refactor Katana, Flame Claymore, Async Thunderblade, Obsidian Void Sword | Kilatan Iaijutsu, Tebasan Api Jingga, Petir Vertikal Cyan, Aura Bayangan |
| \hero_reaper\ | **Kernel Reaper** | \scythe\ | Apprentice Sickle, Bone Harvester, Nether Scythe, Null-Pointer Scythe (Apex) | Putaran Sabit Bulan Merah Darah 360°, Partikel Jiwa Melayang |
| \hero_mage\ | **Python Sage** | \staff\ | Pythonic Arcane Staff, Crystal Rod, Void Star Scepter, Eldritch Scepter | Lingkaran Rune Mantra di Kaki, Bola Sihir Bergelombang |
| \hero_ranger\ | **Regex Ranger** | \ow\ | Oak Shortbow, Regex Longbow, Shadow Windrunner, Dragonpiercer Bow | Tarikan Tali Busur Mundur, Tembakan Panah Kipas Tri-Volley |
| \hero_rogue\ | **Void Rogue** | \dagger\ | Iron Dagger, Twin Void Dagger, Shadow Stiletto, Phantom Dirk | Teleportasi Blink ke Belakang Musuh, Tebasan Silang X-Slash Ungu |
| \hero_knight\ | **Systems Knight** | \polearm\ | Soldier Pike, Pointer Halberd, Vanguard Lance, Celestial Glaive | Tusukan Tombak Jarak Jauh Mendorong Musuh Mundur |

### Sistem Rarity Senjata:
- **Common / Rare:** Swing standar, jejak garis warna.
- **Epic / Mythic ("Luar Biasa"):** Layar bergetar (*screen shake* 8px), pendaran partikel neon, efek suara chiptune multi-layer, dan partikel benturan bertingkat.

---

## 3. Sistem Armor Fantasi (Termasuk Dragon Armor)

| Armor ID | Nama Armor | Tier | Base DEF | HP Bonus | Efek Estetika / Lore |
|:---|:---|:---:|:---:|:---:|:---|
| \rmor_leather_tunic\ | **Coder Leather Vest** | 1 | 5 | +10 HP | Jahitan rompi dasar awal petualangan |
| \rmor_iron_plate\ | **Syntax Steel Plate** | 2 | 12 | +25 HP | Baju zirah besi pelindung crypt awal |
| \rmor_olive_knight\ | **Olive Sentinel Mail** | 3 | 20 | +45 HP | Rantai zirah hijau zaitun khas pelindung |
| \rmor_shadow_cloak\ | **Async Shadow Cloak** | 4 | 28 | +65 HP | Jubah ungu gelap meningkatkan kelincahan |
| \rmor_abyssal_dreadplate\| **Abyssal Dreadplate** | 5 | 45 | +110 HP | Baju zirah hitam tempaan jurang kegelapan |
| \rmor_cyber_aegis\ | **Kernel Gold Aegis** | 5 | 55 | +140 HP | Perisai emas bercahaya suci |
| \rmor_dragon_scale\ | **Dragon Scale Armor** | 6 (Mythic) | 80 | +220 HP | Sisik naga merah tahan api dengan aura bara menyala |

---

## 4. Mode 1v1 Online PvP ("By1") & Sistem Dark Fantasy Rank

### 4.1 Mekanisme Duel By1:
1. **Matchmaking & Room Lobby:** Pemain masuk lobi 1v1 (kode ruangan acak atau Quick Match) yang disinkronisasi melalui Supabase Realtime Channel.
2. **Synchronized Problem:** Kedua pemain menerima soal coding yang sama secara bersamaan.
3. **Speed Hit Calculation:** Pemain pertama yang berhasil mengeksekusi kode lolos verifikasi langsung melancarkan serangan (*hit*):
   \text{Damage Dihasilkan} = \text{Weapon ATK Pemukul} \times (1 + \text{Speed Bonus}) - \text{Armor DEF Lawan}
4. **Penyelesaian Laga:** Pemain yang berhasil menghabiskan HP lawan memenangkan duel dan memperoleh poin **PvP Rating (MMR)**.

### 4.2 Tingkatan Dark Fantasy Rank:
| Peringkat Rank | Rentang MMR | Nama Gelar Dark Fantasy | Icon Visual |
|:---:|:---:|:---|:---|
| **Rank 1** | 0 – 999 | **Ashborn Wanderer** | Abu Bara Api Redup |
| **Rank 2** | 1000 – 1199 | **Crypt Initiate** | Belati Tulang Berlumut |
| **Rank 3** | 1200 – 1399 | **Bloodsworn Vanguard** | Perisai Baja Bernoda Darah |
| **Rank 4** | 1400 – 1599 | **Dread Knight** | Helm Bertanduk Hitam |
| **Rank 5** | 1600 – 1799 | **Void Archon** | Mahkota Runic Ungu Gelap |
| **Rank 6** | 1800 – 1999 | **Eclipse Sovereign** | Gerhana Bulan Sabit Merah |
| **Rank 7** | 2000+ | **Nether Titan** | Kepala Naga Api Bersayap Obsidian |

---

## 5. Progresi Latar Panggung / Biome Tiap Stage

Pemandangan arena latar canvas berganti secara bertahap mendekati istana dark fantasy:
- **Stage 1–3 (Emerald Verge):** Rimba belantara lebat, kabut tipis, pilar reruntuhan batu berlumut.
- **Stage 4–6 (Gloomwood Ruins):** Hutan gelap berduri, jamur ungu bercahaya, siluet benteng kerajaan mulai terlihat di kejauhan langit.
- **Stage 7–9 (Castle Outskirts):** Gerbang luar istana, patung gargoyle, jalan setapak batu kastil gotik.
- **Stage 10–12 (Obsidian Citadel):** Menara benteng megah, obor api merah menyala, langit malam gerhana merah.
- **Stage 13–15 (Dragon Sanctum Throne):** Aula mahkota utama tahta naga, celah lahar membara, singgasana Stack-Overflow Dragon.

---

## 6. Integrasi Supabase Nyata (Bebas Dummy Data)

- **Instansi Aktif:** \https://eqqelabmsvwmvwrpamjc.supabase.co\
- **Fitur Otentikasi Penuh:**
  - Halaman / Modal **Login & Register** terhubung ke \supabase.auth.signUp()\ dan \signInWithPassword()\.
  - Tabel \profiles\: Menyimpan \id\, \username\, \ole\ (user/admin), \pve_xp\, \pve_level\, \pvp_rating\, \pvp_rank\, \equipped_weapon\, \equipped_armor\.
  - Tabel \leaderboard\: Leaderboard PvE dan PvP By1 tersinkronisasi otomatis dari database cloud.
  - Dashboard Admin: Menampilkan metrik nyata audit log, daftar pemain terdaftar, dan data duel online.

---

## 7. Sistem Bahasa Ganda (Bilingual i18n) & Mentor NPC

- Tombol sakelar bahasa di Top Bar: \[ ID | EN ]\.
- Mengubah bahasa antarmuka, penjelasan kurikulum, dan dialog NPC secara instan tanpa memuat ulang halaman.
- **Mentor NPC di Peta Overworld (Pengganti Tugu Statis):**
  - **Mentor Byte:** Memandu Dasar Variabel & Tipe Data.
  - **Sage Ada:** Memandu Percabangan & Logika Boolean.
  - **Blacksmith Turing:** Memandu Struktur Data & Kamus (Dictionary).
  - **Archmage Dijkstra:** Memandu Fungsi & Pengulangan Tingkat Lanjut.
  - **Vanguard Lovelace:** Penjaga Gerbang Menuju Naga Terakhir.

---

## 8. Perbaikan Bug Validator Python Stage 7 (Dictionary)

Penyebab kesalahan: Regex \pattern\ di Stage 7 terlalu kaku terhadap spasi, urutan kunci, dan gaya tanda kutip.
Solusi perbaikan:
\\\javascript
// Pola Regex Fleksibel & Kuat:
pattern: "hero\\s*=\\s*\\{[^}]*([\"']name[\"']\\s*:\\s*[\"']Pixel[\"'])[^}]*([\"']hp[\"']\\s*:\\s*100)[^}]*\\}"
\\\
Mendukung deklarasi kamus dalam satu atau beberapa baris serta variasi spasi tanpa menggugurkan solusi yang benar.

---

## 9. Pembagian Tugas Eksekusi Tim

- **Abdi (Backend Developer):**
  - Konfigurasi tabel Supabase (\profiles\, \pvp_rooms\, \pvp_matches\, \leaderboard\) di \eqqelabmsvwmvwrpamjc\.
  - Hubungkan endpoint Login, Register, dan Session Auth.
  - Siapkan Realtime Channel untuk sinkronisasi HP dan ronde mode By1.
- **Sugeng (Frontend Developer):**
  - Pasang kunci senjata eksklusif per karakter di \ArmoryDrawer\ & loadout state.
  - Tambahkan armor baru (Dragon Scale, Abyssal Dreadplate) dan senjata-senjata baru.
  - Implementasikan arena duel 1v1 By1, pergantian background stage 1–15, serta sakelar bahasa (ID/EN).
  - Perbaiki regex validator Python Stage 7 di \syllabus.js\.
- **Rina (UI/UX Designer):**
  - Desain ikon 7 Rank Dark Fantasy (Ashborn s/d Nether Titan).
  - Desain modal Login/Register dan layout lobi By1 bernuansa arcade dark fantasy.
- **Sari (Technical Writer):**
  - Terjemahkan konten teori 45 stage dan dialog 5 NPC ke format bilingual (ID & EN).
- **Asep (QA/QC Specialist):**
  - Validasi uji coba perbaikan Python Stage 7, pencegahan senjata lintas-kelas, dan uji koneksi auth live.
