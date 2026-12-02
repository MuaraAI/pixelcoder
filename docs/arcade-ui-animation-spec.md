# PixelCoder v3.0 — Arcade Pixel UI/UX & Combat Animation Spec

**Author:** Rina (UI/UX Designer)  
**Single Source of Truth:** `.deslop/recipes.md` & `.deslop/taste.md`  
**Target Team:** Sugeng (Frontend), Bagas (Architect), Agus (Lead), Asep (QA)

---

## 1. Redesign UI/UX: Retro Arcade Pixel Theme

### Mengapa Perlu Pindah dari Light Paper ke Arcade Pixel?
Tema terang sebelumnya terasa seperti dashboard SaaS/dokumentasi. Dengan **Arcade Pixel Theme** (`#0B0F19` bezel, `#141B2D` panel, aksen `#A3E635` lime / `#FACC15` gold / `#22D3EE` cyan / `#F43F5E` crimson), arena pertarungan menjadi pusat perhatian dengan nuansa mesin arcade klasik (*fighting game / action RPG*).

### Wireframe Desktop (`>= 1024px`)
```text
+=================================================================================+
| [ARCADE MARQUEE: PIXELCODER] [PY|C++|JS]  [STAGE 02/15] [HEROES] [SCORE 001450] |
+=================================================================================+
| +---------------------------------------------+ +-----------------------------+ |
| | P1 [BYTE LV.2]  [========--]  VS  [====----] | | MISSION BRIEF // STAGE 02   | |
| | COMBO x3! [CRIT READY]       [NULL GOBLIN]  | | Penjelasan konsep ringkas   | |
| |---------------------------------------------| | [? HINT: KODE + PENJELASAN] | |
| | (CRT 6% Scanline Overlay — Arena Only)      | |   > Penjelasan: ...         | |
| |                                             | |   > Pola Kode:              | |
| |   [Hero + Armor + Signature Weapon]         | |     for i in range(5): ...  | |
| |         === AFTERIMAGE / VFX ===> [Monster] | |     [Copy Pattern]          | |
| |                                             | +-----------------------------+ |
| |---------------------------------------------| | CODE CONSOLE (#090D16)      | |
| | ARCADE LOADOUT DECK (1-Click Swap):         | | 1 | ...                     | |
| | [Class] [Weapon Style] [Armor] [TEST ART]   | | 2 | ...                     | |
| +---------------------------------------------+ |                             | |
| | > BATTLE LOG: Refactor Katana -> IAIJUTSU!  | | [RESET]  [RUN & ATTACK >>]  | |
| +---------------------------------------------+ +-----------------------------+ |
+=================================================================================+
```
- **Aturan Anti-Slop:** Scanline CRT (`opacity: 0.06`) HANYA di atas Canvas Arena 2D, **dilarang** menutupi Code Editor atau teks Hint agar kontras baca tetap WCAG AAA.
- **Tombol Arcade Tactile:** Semua tombol aksi utama menggunakan *bottom lip shadow* (`shadow-[0_4px_0_#05080F]`) yang turun `translate-y-1` saat ditekan seperti tombol fisik kabinet arcade.

---

## 2. Per-Character Signature Weapons (Bukan Pedang Semua!)

Setiap kelas Hero langsung membawa **senjata signature yang berbeda** sejak dipilih (terbuka untuk dicoba di Armory / Character Select):

| Hero Class | Sprite ID | Signature Weapon | Tipe Serangan | Gaya Utama |
| :--- | :--- | :--- | :--- | :--- |
| **Syntax Coder** | `hero_coder` | `Refactor Katana` / `Wood Blade` | Blade / Sword | Iaijutsu dash-slash cepat |
| **Python Sage** | `hero_mage` | `Pythonic Arcane Staff` | Magic Staff | Rune circle + homing energy beam |
| **Regex Ranger** | `hero_ranger` | `Regex Longbow` | Ranged Bow | Tarikan busur + 3-arrow fan volley |
| **Void Rogue (NEW)** | `hero_rogue` | `Twin Void Dagger` | Dual Dagger | Teleport blink belakang musuh + 3x X-slash |
| **Systems Knight** | `hero_knight` | `Pointer Halberd` | Polearm / Heavy | Lunge thrust + ground shockwave |
| **Kernel Reaper (NEW)** | `hero_reaper` | `Null-Pointer Scythe` | Scythe | Boomerang crimson crescent wave |

---

## 3. Per-Weapon Unique Combat Animation Choreography

Semua animasi wajib menerapkan prinsip **Anticipation (wind-up) → Active Motion → Hitstop (3–5 frame freeze saat kena!) → VFX Smear + Particle Burst → Squash & Stretch → Recovery**:

| Weapon | Anim Style ID | Koreografi Frame-by-Frame (60 FPS, ~55–68 frames) | VFX Asset & Partikel |
| :--- | :--- | :--- | :--- |
| **Starter Wood Blade** | `sword_basic` | Wind-up `-55°` (8f) → dash maju (10f) → tebasan horizontal `+45°` + hitstop 3f → mundur. | `slash_arc.png` + percikan kayu cokelat/kuning. |
| **Refactor Katana** | `katana_iaijutsu` | Crouch rendah (10f) → **teleport dash menembus monster** meninggalkan 3 *afterimage* transparan → garis kilat horizontal tipis muncul → **delay 6f lalu tebasan merah meledak!** | `vfx_katana_flash.png` + 3 ghost silhouette + slash sparks merah/putih. |
| **Brutalist Greatsword** | `greatsword_slam` | Lompat naik sambil mengangkat pedang ke `-110°` (14f) → banting vertikal keras ke `+85°` → **hitstop 6f + screen shake 8px** + debu kejut tanah. | `slash_arc.png` (skala 1.8x olive) + pixel shockwave dust. |
| **Flame Claymore** | `claymore_flame` | Ayunan bawah-ke-atas membentuk busur api lebar (16f) → gelombang api menyapu monster → bara api melayang ke atas selama 25f. | `vfx_fire_slash.png` + partikel ember oranye/kuning naik. |
| **Async Thunderblade** | `blade_thunder` | Angkat pedang ke langit (10f) → **petir cyan menyambar vertikal dari atas layar** tepat ke monster + kilatan layar putih 2f + hitstop 5f. | `vfx_lightning_bolt.png` + percikan listrik `#22D3EE`. |
| **Pythonic Arcane Staff** | `staff_arcane` | Tongkat diangkat ke atas + **`vfx_rune_circle.png` berputar di bawah kaki hero** (14f) → menembakkan 3 bola sihir beruntun (`proj_magic.png`) yang meledak di monster. | `vfx_rune_circle.png` + `proj_magic.png` + ledakan bintang biru/emas. |
| **Regex Longbow** | `bow_volley` | Hero mundur 12px sambil menarik busur (12f) → menembakkan **3 panah kipas (fan volley)** dengan garis angin kecepatan → kena beruntun 3x hit-flash. | `proj_arrow.png` (×3 sudut `-10°`, `0°`, `+10°`) + speed lines putih. |
| **Twin Void Dagger** | `dagger_blink` | Hero menghilang dalam asap ungu (6f) → **blink muncul di belakang monster** → 3 tebasan silang cepat beruntun (`X-slash`, tiap 5f) → blink kembali ke posisi awal! | `vfx_x_slash.png` (×3) + asap ungu `#A855F7` + `CRIT` flare. |
| **Pointer Halberd** | `halberd_thrust` | Mundur ancang-ancang horizontal (10f) → tusukan lurus panjang (*lunge thrust*) menembus monster dengan ring kejut + knockback monster 14px. | `slash_arc.png` (horizontal stretch) + ring putih/indigo. |
| **Null-Pointer Scythe** | `scythe_boomerang` | Ayunan memutar 360° (10f) → melempar **gelombang sabit merah berputar (`vfx_scythe_wave.png`)** yang mengenai monster saat pergi DAN saat memantul kembali (2x hit!). | `vfx_scythe_wave.png` (rotasi cepat) + partikel *soul-drain* kembali ke hero. |

---

## 4. Variasi Monster per Stage (Tidak Slime Semua!)

Setiap stage 1–15 harus memunculkan monster yang berbeda secara bertahap (naik ukuran, HP, dan aura):

| Stage | Monster | Sprite Base | Tier | Catatan Visual |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Syntax Slime | `slime_bug` | Common | Slime hijau pemula |
| **2** | Null Goblin | `goblin_glitch` | Common | Goblin cepat bermata merah |
| **3** | Bitflip Bat | `bat_bitflip` | Common | Kelelawar terbang (bobbing tinggi) |
| **4** | Infinite Spider | `spider_infiniteloop` | Common | Laba-laba dungeon |
| **5** | **Corrupted Orc** | `orc_corrupt` (NEW) | **Mini-Boss** | Skala 1.25x + badge `MINI-BOSS` |
| **6** | Loop Skeleton | `skeleton_loop` | Uncommon | Tengkorak mata cyan |
| **7** | Segfault Wraith | `wraith_segfault` | Uncommon | Roh melayang semi-transparan |
| **8** | Memory-Leak Golem | `golem_memory` | Rare | Golem batu inti amber |
| **9** | Crimson Slime King | `slime_bug` (tint/scale 1.3x) | Rare | Varian elit cepat |
| **10** | **Deadlock Hydra** | `hydra_deadlock` (NEW) | **Mini-Boss** | Boss 48×48 berkepala dua |
| **11** | Void Goblin Raider | `goblin_glitch` (aura ungu) | Epic | Varian bersenjata cepat |
| **12** | Abyssal Lich | `lich_abyss` (NEW) | Epic | Penyihir tulang bermahkota emas |
| **13** | Obsidian Golem | `golem_memory` (skala 1.25x) | Epic | Tank ber-HP tinggi |
| **14** | Phantom Wraith Lord | `wraith_segfault` (skala 1.3x) | Epic | Guard sebelum final boss |
| **15** | **Stack-Overflow Dragon** | `dragon_stack` | **FINAL BOSS** | Naga 48×48 + aura api & screen entrance |

---

## 5. Spesifikasi Dual-Part Hint UX (Penjelasan + Kode)

Saat tombol `Hint` dibuka di `CodePlayground.jsx`:
1. **Blok 1 — Penjelasan Konsep (`text-xs text-[#F8FAFC]`):** 1–2 kalimat singkat tentang apa yang harus dilakukan dan mengapa.
2. **Blok 2 — Contoh Pola Kode (`bg-[#090D16] border-2 border-[#FACC15] font-mono text-xs`):** Snippet kode nyata sesuai bahasa aktif (`Python`, `C++`, atau `JavaScript`) + tombol `Copy Pattern` (memberi feedback `COPIED!` selama 1.5 detik).
3. Data di `syllabus.js` wajib memiliki struktur `{ hint: "...", hintCode: "..." }` (atau fallback otomatis dari `solution` yang di-mask tipis jika belum terisi).
