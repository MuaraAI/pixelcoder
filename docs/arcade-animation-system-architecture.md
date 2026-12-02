# PixelCoder - Technical Blueprint & System Architecture Spec (v2.2)

**Architect:** Bagas (System Architect & Tech Planner)  
**Target:** Combat Animation Engine, Weapon-Class Matrix, Dynamic Stage Scaling, Hint Schema, & Arcade UI/UX  
**Status:** Ready for Execution & Parallel Implementation  

---

## 1. System Topology & Data Flow

\\\mermaid
flowchart TD
    subgraph UI_UX ["Arcade UI / UX Layer (Neobrutalism)"]
        AC["Arcade HUD (CRT Scanlines, Marquee, Combo)"]
        AR["Stage Roadmap Drawer (Stages 1-15)"]
        AD["Armory & Loadout Drawer (Heroes, Armors, Weapons)"]
        CP["Code Playground & Hint Viewer (Explanation + Code)"]
    end

    subgraph ENGINE ["Combat Animation & State Machine (GameCanvas.jsx)"]
        FSM["Animation FSM (idle -> attack -> impact -> return / counter)"]
        WPA["Weapon Anchor & Trajectory Engine (Anchor/Pivot/Angle)"]
        VFX["VFX & Particle Engine (Slash, Magic Orbs, Blood/Sparks)"]
        SFX["8-bit Retro Audio Bus (soundEngine.js)"]
    end

    subgraph DATA ["Game Catalog & Curriculum Data Core"]
        GC["gameCatalog.js (Heroes, Armors, Weapons, Monsters)"]
        SY["syllabus.js (45 Stages: Code + Explanation Hints)"]
        SC["Stage Monster Scaling Engine (getMonsterForStage)"]
    end

    subgraph EVAL ["Sandbox & Evaluator"]
        CE["codeEvaluator.js (AST/Regex/JS Sandbox)"]
    end

    CP -->|Submit Code| CE
    CE -->|Pass/Fail Outcome| FSM
    FSM -->|Trigger SFX| SFX
    FSM -->|Query Anchors & Styles| GC
    AR -->|Select Stage| SC
    SC -->|Scale Monster HP/ATK| FSM
    CP -->|Fetch Hints| SY
\\\

---

## 2. Animation & Weapon Style State Machine

### 2.1 State Flow
1. **IDLE (Frames 0..N):** Breathing bob (+/-2px sinusoidal), weapon resting at \idle\ anchor \(22, 18)\ with natural resting tilt (-15Â°).
2. **WIND-UP (0.00 <= t < 0.25):** 
   - *Melee/Dagger/Katana/Greatsword/Scythe:* Forward dash or crouch prep.
   - *Staff/Magic:* Staff raised (-60Â°), glowing particle charge.
   - *Bow/Ranged:* Drawing bowstring (-22Â°), projectile arrow loaded.
3. **EXECUTION / RELEASE (0.25 <= t < 0.58):**
   - *Katana:* High-speed Iaido draw slash (-60Â° -> +40Â°).
   - *Dagger:* Rapid shadow dash and dual stabs.
   - *Greatsword:* Heavy overhead downward cleave (-75Â° -> +45Â°) + screen shake.
   - *Scythe:* Wide circular reaping arc (-110Â° -> +85Â°).
   - *Staff:* Cast forward, projectile magic orb launched horizontally.
   - *Bow:* Arrow projectile released with parabolic trajectory.
4. **IMPACT / HIT-STOP (0.50 <= t < 0.65):**
   - Monster flashes white (\monster.frames.hit\), horizontal knockback (+10px).
   - Popups: Floating damage numbers, CRIT text, XP coins.
5. **RECOVERY / RETURN (0.65 <= t <= 1.00):** Easing back to original coordinate \(132, groundY)\.

---

## 3. Weapon & Hero Class Affinity Matrix

| Weapon ID | Archetype | Affiliation Hero | Animation Style | Projectile / Trail VFX | Special Attribute |
|:---|:---|:---|:---|:---|:---|
| \weapon_wood_sword\ | Starter Melee | Byte Coder | Standard Slash | Brown Trail (\#B45309\) | Base 14 ATK |
| \weapon_iron_katana\ | Iaido Blade | Byte Coder | Quick Slash (-60Â° -> 40Â°) | Silver Slice (\#E2E8F0\) | +8% Crit |
| \weapon_void_dagger\ | Dual Dagger | Rogue / Coder | Rapid Double Stab | Purple Shadow (\#A855F7\) | +25% Crit |
| \weapon_olive_greatsword\ | Greatsword | Olive Sentinel | Overhead Slam (-75Â° -> 45Â°) | Olive Shockwave (\#7D8D39\) | Heavy impact |
| \weapon_flame_claymore\ | Flame Cleaver | Olive Sentinel | Heavy Diagonal Sweep | Orange Ember (\#F97316\) | +15% Crit |
| \weapon_python_staff\ | Arcane Staff | Arcane PyMage | Spell Cast (-60Â° hold) | Blue Magic Orb (\#3B82F6\) | Projectile Cast |
| \weapon_pixel_bow\ | Longbow | Regex Ranger | String Pull & Release | Piercing Arrow (\#F59E0B\) | +15% Crit |
| \weapon_cpp_halberd\ | Polearm | Vanguard | Thrust & Sweep | Indigo Slash (\#6366F1\) | Long Reach |
| \weapon_js_thunderblade\ | Runeblade | Arcane / Coder | Arcane Thrust | Cyan Lightning (\#06B6D4\) | +12% Crit |
| \weapon_boss_scythe\ | Dark Scythe | Endgame Reaper | 360Â° Reaping Cleave | Blood Red Arc (\#DC2626\) | +20% Crit |

---

## 4. Stage Monster Progression Model

| Stage | Monster ID | Name | Role | Base HP | ATK | Curriculum Difficulty |
|:---:|:---|:---|:---:|:---:|:---:|:---|
| 1 | \slime_bug\ | **Syntax Slime** | Normal | 60 | 12 | Basic Variables & Print |
| 2 | \goblin_glitch\ | **Null Goblin** | Normal | 110 | 18 | Types, Casting & Math |
| 3 | \at_bitflip\ | **Bit-Flip Bat** | Normal | 85 | 15 | Booleans & Comparators |
| 4 | \skeleton_loop\ | **Loop Skeleton** | Normal | 165 | 22 | Conditional Branches |
| 5 | \spider_infiniteloop\ | **Infinite-Loop Spider** | Mini-Boss | 195 | 25 | Loops & Iterations |
| 6 | \golem_memory\ | **Memory-Leak Golem** | Normal | 250 | 28 | Arrays & Collections |
| 7 | \wraith_segfault\ | **Segfault Wraith** | Normal | 290 | 32 | Pointers & References |
| 8 | \goblin_glitch\ | **Veteran Null Goblin** | Elite | 208 | 28 | Functions & Arguments |
| 9 | \skeleton_loop\ | **Armored Skeleton** | Elite | 277 | 34 | Objects & Classes |
| 10 | \golem_memory\ | **Memory Colossus** | Crypt Boss | 376 | 41 | Memory & Destruction |
| 11 | \spider_infiniteloop\| **Dread Webweaver** | Elite | 335 | 40 | Inheritance & Polymorphism |
| 12 | \wraith_segfault\ | **Prime Segfault** | Elite | 444 | 48 | Exception Safety |
| 13 | \dragon_stack\ | **Sanctum Wyrm** | Boss | 588 | 56 | Advanced Algorithms |
| 14 | \dragon_stack\ | **Elder Stack Dragon** | Boss | 602 | 57 | Complex Problem Solving |
| 15 | \dragon_stack\ | **Stack-Overflow Dragon** | Apex Boss | 696 | 59 | Capstone Synthesis |

---

## 5. Hint Contract (Explanation + Code Snippet)

Format hint baku:
\\\	ext
Penjelasan: <Penjelasan konsep ringkas & terarah>
Contoh pola:
<Snippet kode sintaks konkret 1-4 baris>
\\\
- Telah di-rollout ke seluruh **45 stage** (Python 1-15, C++ 1-15, JavaScript 1-15).
- Rendering di UI menggunakan \whitespace-pre-wrap\ dengan styling monospace arcade.

---

## 6. Team Phased Execution & Integration Plan

- **Frontend (Sugeng):** Implementasi kurva ayunan senjata unik di \GameCanvas.jsx\, efek scanline/CRT & marquee arcade di \App.jsx\ / \index.css\.
- **Backend / Data (Abdi):** Validasi integritas loadout state di Supabase / LocalStorage, sinkronisasi monster encounter telemetry.
- **Design (Rina):** Audit visual sprite alignment, frame pacing, dan verifikasi estetika arcade pixel neobrutalisme.
- **QA (Asep):** E2E validation 45 stage hints, weapon animation rendering di berbagai resolusi, combat scaling checks.
- **DevOps (Ujang):** Pipeline verification script (\erify-arcade-pipeline.mjs\) & production build check (\
pm run build\).
- **Security (Joko):** Client sandbox isolation on code evaluation & AST safety.
- **Lead (Agus):** Final milestone review & acceptance sign-off.
