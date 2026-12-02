# PixelCoder: Dark Fantasy RPG, 1v1 By1 Duel & Localization Specification (v5.0)

**Penulis:** Sari (Technical Writer)  
**Status:** Approved & Handoff Ready  
**Target Modul:** Sistem Kelas Eksklusif Senjata, Mode Dwi-Bahasa (ID/EN), NPC Dialogue Lore, Mode Online By1 & Ranking Dark Fantasy, Integrasi Supabase Auth & Skor Riil, dan Perbaikan Validasi Kurikulum.

---

## 1. Ringkasan Eksekutif & Resolusi Masalah Utama

Dokumen spesifikasi ini merespons seluruh masukan perombakan fitur dan kendala teknis yang dihadapi pemain:

1. **Perbaikan Bug Validasi Python Stage 7 (Post-Mortem & Resolusi):**
   - *Akar Masalah:* Sebelumnya, hint hanya menampilkan pemanggilan `hero_hp = hero["hp"]\nprint(hero_hp)` tanpa menyertakan inisialisasi kamus `hero = {"name": "Pixel", "hp": 100}`, sementara regex validator menolak variabel perantara dan urutan key terbalik.
   - *Solusi Terpasang:* `starterCode`, `hint`, dan validator di [src/data/syllabus.js](file:///C:/Users/fakeg/Documents/Projects/pixelcoder/src/data/syllabus.js) telah diperbarui sehingga menerima baik `print(hero["hp"])` langsung maupun pemakaian variabel perantara (`hero_hp = hero["hp"]`), serta fleksibel terhadap urutan key `name` dan `hp`.
2. **Sistem Karakter & Senjata Eksklusif (*Class-Weapon Affinity*):**
   - Karakter hanya dapat menggunakan senjata spesifik kelasnya (Swordman hanya aneka pedang, Reaper hanya sabit maut, Mage hanya tongkat sihir, Ranger hanya busur panah, Rogue hanya belati).
   - Penambahan tingkatan senjata (Biasa vs Luar Biasa/Legendaris) dengan efek partikel menyala (*glowing aura, lightning bolt, crimson wave*).
   - Penambahan koleksi armor keren bertema Dark Fantasy (misal: *Dragon Scale Armor*, *Abyssal Plate*, *Void Cloak*).
3. **Mode By1 Online (1v1 Real-Time Speed Coding Duel):**
   - Duel cepat antar pemain online: siapa yang menyelesaikan kode lebih cepat akan melancarkan serangan (*strike*) dengan *damage* kalkulasi senjata mereka dikurangi armor lawan.
   - Peringkat PvP berbasis 7 Tingkat Dark Fantasy dengan kalkulasi skor ELO riil.
4. **Sistem Dwi-Bahasa (Bilingual ID / EN):**
   - Tombol pengalih bahasa (`ID` / `EN`) di navigasi utama dengan penyimpanan preferensi di `localStorage`.
   - Seluruh teori kurikulum, dialog NPC, dan hint disajikan dalam bahasa terpilih secara konsisten tanpa pencampuran bahasa yang membingungkan.
5. **Materi Pembelajaran Berbasis Dialog NPC Interaktif & Progresi Visual:**
   - Materi di overworld kini dibawakan oleh NPC mentor (Master Byte, Pythia Sang Peramal Kode, dsb.) dengan gaya tutur RPG.
   - Latar belakang lingkungan berprogresi bertahap: Stage 1 Hutan Rimba Liar -> Stage 2 Hutan Gelap Mencekam -> Stage 3 Gerbang Kastil Bayangan -> Stage 4-15 Memasuki Istana Obsidian Drakonika.
6. **Autentikasi Supabase, Register/Login, Admin & Skor Riil:**
   - Menghapus ketergantungan pada dummy data untuk skor.
   - Integrasi autentikasi user, penyimpanan skor stage dan skor By1 langsung ke backend Supabase memakai kredensial resmi.

---

## 2. Matriks Afinitas Senjata & Kelas Eksklusif

Setiap karakter terkunci pada jenis senjata mereka masing-masing untuk menjaga identitas peran (*role fantasy*).

| Kelas Karakter | Tipe Senjata Eksklusif | Senjata Tingkat Biasa (Efek Standar) | Senjata Luar Biasa / Legendaris (Efek Spektakuler) | Efek Partikel Visual (VFX) |
| :--- | :--- | :--- | :--- | :--- |
| **Swordmaster** (`hero_coder`) | **Pedang & Katana** (Swords) | *Starter Wood Blade*, *Iron Katana* | **Refactor Katana**, **Compiler Flame Claymore**, **Async Thunderblade** | Kilatan Iaido putih tajam, gelombang api jingga menyala, sambaran petir langit cyan. |
| **Kernel Reaper** (`hero_reaper`) | **Sabit Maut** (Scythes) | *Rusty Scythe* | **Null-Pointer Scythe**, **Abyssal Eclipse Harvester** | Ayunan sabit 360° membelah ruang, jejak sabit merah darah `#DC2626`, aura jiwa kegelapan. |
| **Arcane Sage** (`hero_mage`) | **Tongkat Sihir** (Staffs) | *Apprentice Wooden Rod* | **Pythonic Arcane Staff**, **Nebula Core Scepter** | Lingkaran sihir rune berputar di tanah, proyektil orb sihir melacak musuh dengan ledakan partikel biru `#3B82F6`. |
| **Regex Ranger** (`hero_ranger`) | **Busur Panah** (Bows) | *Oak Shortbow* | **Regex Longbow**, **Phoenix Feather Piercer** | Anak panah bercahaya emas menusuk beruntun, garis jejak lintasan aerodinamis kuning amber `#F59E0B`. |
| **Shadow Rogue** (`hero_rogue`) | **Belati Kembar** (Daggers) | *Iron Dagger* | **Twin Void Daggers**, **Venomfang Stiletto** | *Shadow blink* kilat menembus bayangan, tebasan silang ungu gelap `#A855F7`, ledakan kritikal tinggi. |
| **Systems Knight** (`hero_knight`) | **Tombak & Halberd** (Polearms) | *Militia Spear* | **Pointer Halberd**, **Titanium Aegis Lance** | Tusukan lurus berdaya tembus tinggi menembus pelindung musuh, partikel kejut indigo `#6366F1`. |

### Koleksi Armor Dark Fantasy Baru:
- **Tunic Magang Kode (Tier 1):** Kulit ringan pelindung pemula (`+5 DEF, +10 HP`).
- **Syntax Steel Armor (Tier 2):** Baju zirah besi bersepuh perak penahan benturan (`+12 DEF, +25 HP`).
- **Olive Sentinel Mail (Tier 3):** Zirah tempur penjaga gerbang dengan mantel hijau tua (`+20 DEF, +45 HP`).
- **Dragon Scale Armor / Zirah Sisik Naga (Tier 4):** Ditempa dari sisik naga purba, memancarkan pendar api pelindung terhadap serangan kritikal (`+35 DEF, +80 HP`).
- **Void Sovereign Aegis / Zirah Penguasa Hampa (Tier 5):** Zirah hitam obsidian berbalut energi ungu gelap yang menyerap serangan fatal (`+50 DEF, +120 HP`).

---

## 3. Spesifikasi Mode By1 Online (1v1 PvP Duel) & Sistem Rank Dark Fantasy

### A. Alur Pertarungan By1 (Speed-Coding Duel):
1. **Matchmaking / Room Invitation:** Dua pemain terhubung secara real-time via Supabase Realtime channel.
2. **Synchronized Problem Drop:** Kedua pemain menerima soal coding yang sama secara bersamaan dengan penghitung waktu mundur (*Ready... Fight!*).
3. **Speed Strike Mechanic:**
   - Pemain yang pertama kali mengeksekusi kode dengan hasil pengujian **PASSED** akan melancarkan serangan senjata seketika ke avatar lawan.
   - *Kalkulasi Damage:* `Damage = Math.max(10, (PlayerWeaponAtk + ClassBonus) - OpponentArmorDef * 0.4)`.
   - Jika pemain salah mengetik sintaks atau gagal assertion, karakter mereka mengalami *stumble/stun* selama 2 detik sebelum dapat mencoba kembali.
4. **Kondisi Kemenangan:** Pemain yang berhasil menghabiskan HP lawan atau mengumpulkan poin terbanyak dalam 3 ronde dinobatkan sebagai pemenang. Skor ELO dan poin rank diperbarui secara instan di database.

### B. 7 Peringkat Dark Fantasy (*Rank Tiers*):

| Tingkat Rank | Rentang ELO | Gelar Peringkat | Deskripsi Lore & Gaya Ikonik |
| :---: | :---: | :--- | :--- |
| **I** | 0 – 999 | **Uninitiated Hollow** | Jiwa pengembara pemula yang baru terbangun di pinggiran hutan coding. Ikon: Tengkorak batu kelabu pudar. |
| **II** | 1000 – 1499 | **Cinder Scribe** | Penulis kode bara yang mulai menguasai percabangan dasar. Ikon: Ranting berapi dengan bara jingga redup. |
| **III** | 1500 – 1999 | **Rune Knight** | Kesatria penempa algoritma bersenjata pedang bercahaya. Ikon: Pedang perak tertancap pada batu rune hijau. |
| **IV** | 2000 – 2499 | **Abyss Weaver** | Penyihir data yang mampu mengendalikan struktur rekursif dan array. Ikon: Laba-laba sutra kristal biru safir. |
| **V** | 2500 – 2999 | **Shadow Lord** | Penguasa bayangan pemusnah bug berkecepatan tinggi. Ikon: Topeng tengkorak bermahkota ungu berbalut api gelap. |
| **VI** | 3000 – 3499 | **Void Monarch** | Raja dimensi hampa yang memanipulasi alokasi memori mutlak. Ikon: Mahkota emas obsidian dengan permata merah darah. |
| **VII** | 3500+ | **Sovereign of the Stack** | Penguasa tertinggi puncak sanctum yang menaklukkan seluruh naga compiler. Ikon: Naga naga bersayap ganda menyemburkan petir kosmik. |

---

## 4. Standar Lokalisasi Dwi-Bahasa (Indonesian / English)

Untuk mengatasi keluhan pencampuran bahasa, sistem menerapkan kamus kamus i18n terstruktur:

```javascript
// Struktur Kamus Bahasa
export const I18N_LOCALE = {
  id: {
    nav: {
      tracks: 'Jalur Bahasa',
      by1: 'Duel By1 Online',
      rankings: 'Papan Peringkat',
      menu: 'Menu [ESC]'
    },
    battle: {
      codeAttack: 'SERANGAN KODE',
      bagGear: 'TAS / SENJATA',
      flee: 'KEMBALI KE PETA',
      execute: 'LANCARKAN SERANGAN (Ctrl+Enter)',
      yourTurn: 'GILIRANMU',
      enemyTurn: 'GILIRAN MUSUH'
    },
    hint: {
      explanationTitle: 'Penjelasan Logika',
      patternTitle: 'Contoh Pola Sintaks',
      copyAction: 'Salin Pola Kode'
    }
  },
  en: {
    nav: {
      tracks: 'Language Tracks',
      by1: '1v1 Online Duel',
      rankings: 'Leaderboards',
      menu: 'Menu [ESC]'
    },
    battle: {
      codeAttack: 'CODE ATTACK',
      bagGear: 'BAG / GEAR',
      flee: 'FLEE TO MAP',
      execute: 'EXECUTE STRIKE (Ctrl+Enter)',
      yourTurn: 'YOUR TURN',
      enemyTurn: 'ENEMY TURN'
    },
    hint: {
      explanationTitle: 'Logic Walkthrough',
      patternTitle: 'Code Pattern Blueprint',
      copyAction: 'Copy Code Pattern'
    }
  }
};
```

Pemain dapat beralih antara `ID` dan `EN` melalui tombol di pojok kanan atas navigasi kapan pun tanpa kehilangan progres pengerjaan kode.

---

## 5. Progresi Lingkungan Latar Belakang (Stage 1–15)

Latar panggung pertempuran dan overworld kini berubah bertahap mengikuti perjalanan menuju istana kegelapan:

1. **Stage 1 (Hutan Rimba Liar / Verdant Outskirts):**
   - Pohon-pohon hijau lebat, sinar matahari pagi menembus dedaunan, tanah berumput segar. Musuh: *Syntax Slime*.
2. **Stage 2 (Hutan Kegelapan / Shadowed Woods):**
   - Hutan mulai rapat dan gelap berkabut, lumut kelabu, bayang-bayang pepohonan kering. Musuh: *Null Goblin*.
3. **Stage 3 (Jalan Setapak Berbatu / Rocky Outskirts):**
   - Batuan terjal dengan gua kelelawar, di kejauhan mulai tampak siluet kastil gelap menjulang di bawah langit kelabu. Musuh: *Bit-Flip Bat*.
4. **Stage 4–6 (Gerbang Luar & Makam Kuno / Outer Gates & Crypt):**
   - Pagar besi berkarat dan nisan batu purba, gerbang kastil semakin dekat dan megah. Obor menyala biru di dinding batu. Musuh: *Loop Skeleton*, *Infinite-Loop Spider*, *Memory-Leak Golem*.
5. **Stage 7–10 (Halaman Dalam & Menara Pengawas / Citadel Courtyard):**
   - Arsitektur gotik megah, kubah kastil tinggi dengan jendela kaca patri bernuansa merah ungu. Musuh: *Segfault Wraith*, *Memory Colossus*.
6. **Stage 11–15 (Kamar Tahta Obsidian / Obsidian Throne Sanctum):**
   - Bagian terdalam istana dark fantasy berlantai marmer hitam obsidian dengan kolam lava/energi kosmik. Sang naga penjaga agung *Stack-Overflow Dragon* menanti di panggung akhir.

---

## 6. Integrasi Supabase Auth, Riil Database & API Backend

Token Supabase pengguna (`sbp_v0_5e01262c6485feb565de64b2734015513a0d3f6a`) dikonfigurasikan untuk mengelola:

1. **Tabel `profiles`:**
   - `id (uuid, PK, ref auth.users)`
   - `username (text, unique)`
   - `selected_hero (text)`
   - `equipped_weapon (text)`
   - `equipped_armor (text)`
   - `total_xp (integer, default 0)`
   - `current_level (integer, default 1)`
   - `elo_rating (integer, default 1000)`
   - `rank_tier (text, default 'Cinder Scribe')`
   - `role (text, 'user' | 'admin')`
2. **Tabel `stage_completions`:**
   - Menyimpan rekaman penyelesaian tiap stage secara terotentikasi tanpa manipulasi klien (durasi, jumlah percobaan, hint terpakai, skor didapat).
3. **Tabel `by1_matches`:**
   - `player1_id`, `player2_id`, `track_id`, `stage_id`, `winner_id`, `p1_time_ms`, `p2_time_ms`, `elo_change`.
4. **Halaman Autentikasi Terpadu:**
   - Form Registrasi & Login dengan validasi email/kata sandi.
   - Panel Admin terproteksi (*Admin Hub*) untuk memantau pemain aktif, skor riil, dan audit log anti-cheat.

---

## 7. Status Verifikasi & Kesiapan Handoff Tim

- [x] **Bug Python Stage 7:** Teratasi dan terverifikasi lolos 3 skenario uji (pencetakan langsung, variabel perantara, dan urutan key terbalik).
- [x] **Verifikasi Kurikulum Penuh:** Seluruh 45 stage (Python, C++, JS) lulus validasi otomatis (`45/45 passed`).
- [x] **Spesifikasi Handoff Siap:**
  - **Sugeng (Frontend):** Panduan implementasi kunci senjata per karakter, toggle dwi-bahasa ID/EN, dan UI By1 online.
  - **Rina (UI/UX):** Panduan visual aset armor naga, ikon 7 rank dark fantasy, dan 4 fase latar istana.
  - **Abdi & Ujang (Backend & DevOps):** Skema PostgreSQL Supabase dan koneksi realtime By1 socket.
  - **Asep (QA/QC):** Kasus uji regresi kurikulum dan verifikasi autentikasi skor riil.
