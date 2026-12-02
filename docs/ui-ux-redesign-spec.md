# PixelCoder v2.0 — UI/UX Redesign & 2D Asset Handoff Spec

**Author:** Rina (UI/UX Designer)  
**Target Collaboration:** Sugeng (Frontend), Agus (Lead), Bagas (Architect), Asep (QA)

---

## 1. Audit Kondisi Saat Ini (Apa yang Bagus vs Kurang)

### Sudah Bagus (Pertahankan)
- Identitas visual **Neobrutalism × Pixel Art** (`#F3F6F4`, `#7D8D39`, `#1E2522`) unik dan tidak generik.
- Struktur 3 track bahasa (`Python`, `C++`, `JavaScript`) × 15 stage + validasi progres lokal sudah berjalan.
- Folder `public/assets/` sebenarnya sudah memuat 64 ikon RPG (`katana`, `bow`, `mace`, `potion`, `chest`) dan animasi platformer lengkap (`idle1..6`, `run1..5`, `jump1..3`, `dust_vfx`), namun belum dimanfaatkan.

### Kurang / AI-Slop (Wajib Dirombak)
1. **Tipografi patah:** `index.html` memuat `Space Grotesk`, `Press Start 2P`, dan `JetBrains Mono`, tetapi `src/index.css` menimpa `body` dengan system font polos.
2. **GameCanvas masih diorama pasif:** Belum ada monster, HP bar, pertarungan, damage popup, maupun visual senjata/armor yang sedang dipakai karakter.
3. **Scroll vertikal terlalu panjang:** Banner + GameCanvas + Grid 15 Stage + CodePlayground ditumpuk vertikal sehingga pemain harus bolak-balik scroll antara Arena dan Editor.
4. **Elemen dekoratif & duplikat (Slop):**
   - Lampu lalu-lintas macOS palsu di header `GameCanvas.jsx`.
   - Badge `Streak` muncul dobel (di `Navbar` dan di `GameCanvas`).
   - Emoji mentah (`🎮`, `🐍`, `⚡`, `✨`) dan ikon `Sparkles` untuk XP di `Navbar.jsx`.

---

## 2. Arsitektur Layar Baru (Gray Wireframe — 1 Viewport Fokus)

### Desktop (`>= 1024px`) — Split Arena-First Workspace
```text
+---------------------------------------------------------------------------------+
| [PIXELCODER]   [Python | C++ | JS]      [Roadmap 3/15] [Armory] [XP] [Streak]   |
+---------------------------------------------------------------------------------+
| +---------------------------------------------+ +-----------------------------+ |
| | 2D BATTLE ARENA (Canvas 720x240)            | | THEORY & MISSION (Compact)  | |
| | [HERO HP 100/100]  VS  [MONSTER HP 110/110] | | Concept Badge + Short Spec  | |
| |                                             | | [Hint Toggle]               | |
| |   [Hero + Armor + Weapon] ----> [Monster]   | +-----------------------------+ |
| |   (Slash VFX + -34 CRIT! popup)             | | CODE EDITOR (Dark #161B19)  | |
| |---------------------------------------------| | 1 | def greet():            | |
| | Quick Loadout Bar:                          | | 2 |   print("Hello")        | |
| | [Hero Class] [Weapon Slot] [Armor Slot]     | |                             | |
| +---------------------------------------------+ | [Reset]    [RUN & ATTACK >] | |
| | BATTLE CONSOLE / STDOUT                     | +-----------------------------+ |
| | > Output & combat log                       |                                 |
| +---------------------------------------------+                                 |
+---------------------------------------------------------------------------------+
```
- **Stage Roadmap (15 level)** dipindah ke **Slide-over Drawer / Modal** dari tombol `Roadmap 3/15` di Navbar + tombol `Prev / Next` kecil di header Arena.
- **Armory & Loadout** bisa dibuka cepat lewat **Quick Loadout Bar** tepat di bawah Canvas atau tombol `Armory` di Navbar.
- **Mobile (`< 1024px`):** Arena 2D tetap sticky/ringkas di atas (`aspect-[3/1]`), di bawahnya tab switch `[Code & Mission | Loadout | Console]` agar tidak ada scroll panjang.

---

## 3. Sistem Aset 2D & Render Senjata/Armor Terpasang (`public/assets/custom/`)

Semua aset 2D kustom sudah dibuat dengan outline pixel `#1E2522` dan terdaftar di `public/assets/custom/manifest.json`:

- **3 Hero Classes (`characters/`):** `hero_coder`, `hero_mage`, `hero_knight` (`idle1`, `idle2`, `attack1`).
- **5 Armor Overlays (`armors/`):** `armor_leather_tunic`, `armor_iron_plate`, `armor_olive_knight`, `armor_shadow_cloak`, `armor_cyber_aegis` — di-render langsung menimpa tubuh karakter di offset `(0, 0)`.
- **8 Equipped Weapons (`weapons/`):** `weapon_wood_sword`, `weapon_iron_katana`, `weapon_olive_greatsword`, `weapon_python_staff`, `weapon_cpp_halberd`, `weapon_js_thunderblade`, `weapon_pixel_bow`, `weapon_boss_scythe`.
- **5 Tier Monster & Boss (`monsters/`):**
  - Stage 1–3: `slime_bug` (Syntax Slime, 60 HP)
  - Stage 4–6: `goblin_glitch` (Null Goblin, 110 HP)
  - Stage 7–9: `skeleton_loop` (Loop Skeleton, 170 HP)
  - Stage 10–12: `golem_memory` (Memory-Leak Golem, 250 HP)
  - Stage 13–15: `dragon_stack` (Stack-Overflow Dragon **BOSS 48×48**, 420 HP)
- **FX (`fx/`):** `slash_arc.png` (ayunan tebasan), `coin_xp.png` (ikon XP/loot).

### Aturan Render Senjata Terlihat Dipakai di `GameCanvas.jsx`
1. Gambar sprite **Hero** (`32×32` diskalakan `2.5x`–`3x` dengan `ctx.imageSmoothingEnabled = false`).
2. Gambar sprite **Armor Overlay** tepat di atas posisi Hero (`offset [0, 0]`).
3. Gambar sprite **Equipped Weapon** di titik tangan Hero (`handAnchor`: idle `[22, 18]`, attack `[26, 15]`, dengan pivot gagang senjata di `[4, 24]`):
   - Saat **Idle:** senjata ikut bobbing ±1px mengikuti napas hero dengan sudut istirahat `-15°`.
   - Saat **Run & Attack (kode benar):** hero dash maju ke monster → senjata berayun dari `-45°` ke `+35°` → tampilkan `slash_arc.png` + monster berkedip `*_hit.png` + screen shake 4px + floating damage number (`-34 CRIT!`) → monster kalah & drop `coin_xp.png`.
   - Saat **Error (kode salah):** monster melakukan counter-attack lunge ke hero → armor memicu blokir/damage tereduksi sesuai stat `DEF`.

---

## 4. Rekomendasi Fitur Tambahan Profesional

1. **Keyboard Shortcut `Ctrl + Enter` / `Cmd + Enter`** untuk langsung `Run & Attack` tanpa melepas keyboard.
2. **Real-Time Loadout Preview & Unlock Progression:** Setiap XP membuka senjata/armor baru dengan indikator progres (`320 / 500 XP`) dan tombol `Equip` 1-klik.
3. **Combo & Critical Hit System:** Menyelesaikan stage tanpa membuka Hint atau lolos di percobaan pertama memberi multiplier `1.5x CRIT DMG` & bonus XP.
4. **8-Bit Web Audio SFX Toggle (Mute/Unmute di Navbar):** Bunyi retro ringan (Web Audio API tanpa file MP3 berat) untuk *sword slash*, *monster hit*, *level up*, dan *syntax error buzz*.
5. **Bestiary / Monster Codex Tab** di dalam Armory Drawer untuk melihat monster yang sudah dikalahkan, HP, dan kelemahan konsep coding-nya.
