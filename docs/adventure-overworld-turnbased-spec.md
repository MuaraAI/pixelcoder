# PixelCoder - 2D Adventure Overworld & Turn-Based Combat Blueprint (v4.0)

**Architect:** Bagas (System Architect & Tech Planner)  
**Target:** UX Overhaul, WASD 2D Overworld Movement, Interactive Shrines, & Turn-Based Coding Combat  
**Status:** Architecture Validated & Ready for Phased Execution  

---

## 1. Architectural Verdict & UX Rationalization

### Masalah UX Saat Ini (Dashboard Cognitive Overload)
- Layar dipadati puluhan tombol statis (Stage Selector Drawer, Armory Drawer, Next/Prev Stage buttons, Test Strike, Potions, Tab tracks).
- Pengguna merasa seperti mengisi formulir administratif alih-alih memainkan game arcade.
- Teori dan soal coding dijejalkan bersamaan di layar sempit di samping canvas pertarungan.

### Solusi Paradigma Baru: Dual-State RPG Adventure
Pemisahan tegas menjadi dua state utama:
1. **Mode Eksplorasi Overworld (WASD / Arrow Keys):**
   - Karakter pixel menjelajahi map 2D retro secara bertahap.
   - Navigasi stage dilakukan secara spasial (berjalan ke area berikutnya), bukan mengklik dropdown/drawer.
   - **Coding Shrines / Monoliths (Pelajaran di Jalan):** Monolith batu bersinar di sepanjang jalan yang jika didekati dan ditekan \[E]\ akan membuka dialog interaktif materi pelajaran (if-else, loop, array) tanpa beban editor kode.
2. **Mode Pertarungan Turn-Based (Coding Encounter):**
   - Bertabrakan dengan monster penjaga memicu transisi layar (*battle flash & swirl*).
   - Layar bertransformasi menjadi **Battle Stage Bersih**:
     - **Atas:** Arena 2D Turn-Based (Hero vs Monster, HP Bar, Turn Banner, VFX Animasi Senjata Khas).
     - **Bawah:** Editor Kode terfokus + Hint Tab (Penjelasan & Contoh Pola) + Tombol tunggal \EXECUTE TURN [Ctrl+Enter]\.

\\\mermaid
stateDiagram-v2
    [*] --> OVERWORLD: Start Game / Load Save
    state OVERWORLD {
        [*] --> EXPLORING: Movement (WASD / Arrows)
        EXPLORING --> SHRINE_DIALOG: Proximity + Press [E]
        SHRINE_DIALOG --> EXPLORING: Close Dialog [Esc / Space]
    }
    OVERWORLD --> ENCOUNTER_TRANSITION: Collide with Monster / Gate
    state TURNBASE_BATTLE {
        [*] --> PLAYER_TURN: Coding Prompt & Editor
        PLAYER_TURN --> CODE_EVALUATION: Submit [Ctrl+Enter]
        CODE_EVALUATION --> HERO_ATTACK: Code Valid (Pass)
        HERO_ATTACK --> VICTORY_CHECK
        VICTORY_CHECK --> STAGE_CLEAR: Monster HP <= 0
        VICTORY_CHECK --> PLAYER_TURN: Monster HP > 0 (Multi-turn boss)
        CODE_EVALUATION --> MONSTER_COUNTER: Code Error / Syntax Bug
        MONSTER_COUNTER --> DEFEAT_CHECK
        DEFEAT_CHECK --> GAME_OVER: Hero HP <= 0
        DEFEAT_CHECK --> PLAYER_TURN: Hero HP > 0 (Retry with hint)
    }
    ENCOUNTER_TRANSITION --> TURNBASE_BATTLE
    STAGE_CLEAR --> OVERWORLD: Open Next Waypoint + Reward XP
    GAME_OVER --> OVERWORLD: Respawn at Nearest Checkpoint
\\\

---

## 2. Finite State Machine & Data Contracts

\\\	ypescript
export type GameMode = 
  | 'OVERWORLD'           // 2D tilemap exploration via WASD
  | 'INTERACTION_DIALOG'  // Reading lesson / shrine theory
  | 'BATTLE_TRANSITION'   // Screen wipe / sound chime
  | 'BATTLE_PLAYER_TURN'  // Writing code solution
  | 'BATTLE_HERO_ACTION'  // Executing attack animation
  | 'BATTLE_ENEMY_TURN'   // Monster counter-attacks on bug
  | 'STAGE_VICTORY';      // Loot / XP / gate unlocked

export interface OverworldEntity {
  id: string;
  type: 'player' | 'monster' | 'shrine' | 'chest' | 'gate';
  x: number;
  y: number;
  width: number;
  height: number;
  stageNumber?: number;
  data?: {
    title?: string;
    theory?: string;
    monsterId?: string;
    isCleared?: boolean;
  };
}
\\\

---

## 3. Keyboard & Input Handling Mapping

| Game Mode | Key Bindings | Action |
|:---|:---|:---|
| **OVERWORLD** | \W\ / \A\ / \S\ / \D\ or Arrows | 2D Continuous Walk (8-direction velocity & tile collisions) |
| **OVERWORLD** | \E\ or \Space\ | Interact with nearest Shrine / Signpost / Chest |
| **OVERWORLD** | \1\ .. \6\ or \Tab\ | Quick Switch Active Hero Class (Coder, Mage, Ranger, etc.) |
| **BATTLE** | Typing in CodeEditor | Writing Solution Code |
| **BATTLE** | \Ctrl+Enter\ / \Cmd+Enter\ | Execute Coding Strike (Player Turn) |
| **BATTLE** | \H\ | Toggle Dual-Part Hint (Explanation + Code Snippet) |
| **BATTLE** | \Esc\ | Flee back to Overworld checkpoint |

---

## 4. Phased Implementation Breakdown for Team

1. **Phase 1: Overworld Engine & Player Controller (Sugeng - Frontend)**
   - Buat modul \src/lib/overworldEngine.js\ untuk menangani loop pergerakan 2D WASD, kamera yang mengikuti pemain (*camera follow*), dan deteksi *bounding box collision*.
   - Render tilemap jalur petualangan dari Stage 1 (Hutan Slime) hingga Stage 15 (Sanctum Dragon).

2. **Phase 2: Interactive Theory Shrines (Sugeng & Rina - UI/UX)**
   - Buat komponen modal dialog retro arcade \ShrineDialog.jsx\ yang muncul ketika pemain mendekati tugu pelajaran dan menekan tombol \[E]\.
   - Mengambil konten teori dan konsep dari \syllabus.js\.

3. **Phase 3: Turn-Based Encounter & Clean Battle Stage (Sugeng & Abdi - Backend)**
   - Pemicu benturan: Karakter bersentuhan dengan sprite monster di peta memicu status \BATTLE_TRANSITION\.
   - Modus Battle menyembunyikan elemen overworld dan fokus menampilkan Arena Pertarungan (atas) dan Code Editor (bawah).
   - Pertarungan bersifat giliran (*turn-based*): Solusi benar menyerang monster, kode salah memicu serangan balik monster.

4. **Phase 4: QA, Collision, and Regression Verification (Asep & Ujang)**
   - Verifikasi smooth 60 FPS pada pergerakan WASD.
   - Pastikan seluruh 45 stage kurikulum dapat diakses berurutan melalui pos perjalanan tanpa bug terjebak (*stuck collision*).
