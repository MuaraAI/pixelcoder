# PixelCoder v4.0 — 2D Arcade Adventure & Turn-Based Coding RPG UX Spec

**Author:** Rina (UI/UX Designer)  
**Target Team:** Bagas (System Architect), Sugeng (Frontend Developer), Agus (Lead), Asep (QA)

---

## 1. Perbandingan Kepadatan UI (Kenapa v4.0 Jauh Lebih Rapi)

| Aspek UX | Layout v3.0 (Sebelumnya) | Layout v4.0 (Adventure + Turn-Based) |
| :--- | :--- | :--- |
| **Tombol aktif bersamaan di layar** | **26+ tombol/badge** (Navbar 10 + Arena 11 + Editor 5) | **4–5 kontrol per mode** (*Progressive Disclosure*) |
| **Cara belajar materi** | Kotak teks statis bertumpuk di sebelah editor | **Coding Shrine / Mentor NPC** di sepanjang jalan (baca `if/else`, loop, fungsi secara natural sebelum duel) |
| **Cara bertemu monster** | Klik tombol `Prev / Next` atau drawer daftar | **Jalan pakai `WASD` / Arrow** di peta 2D pixel hingga bertemu monster penjaga jalur |
| **Alur pertarungan** | Langsung ngetik sambil banyak tombol distraksi | **Turn-Based RPG** (`YOUR TURN` → pilih `CODE ATTACK` / `BAG` / `FLEE` → animasi jurus → `ENEMY TURN`) |

---

## 2. Wireframe Mode 1: Overworld Exploration (WASD)

```text
+=============================================================================+
| PIXELCODER   [Track: PYTHON v]    HP [======--] 85/100   LV.2 240XP  [MENU] |
+=============================================================================+
|                                                                             |
|   [OVERWORLD 2D PIXEL MAP — FULL FOCUS VIEWPORT]                            |
|                                                                             |
|     [Shrine: IF/ELSE]          [Chest: Armory]           [Monster: Goblin]  |
|          [E] Baca                                           (!) LV.2        |
|             \                                                               |
|     =====(Hero + Armor + Weapon)===================================> Gate   |
|       Jalan pakai WASD / Panah                                              |
|                                                                             |
|   +---------------------------------------------------------------------+   |
|   | (Muncul HANYA saat tekan [E] di Shrine)                             |   |
|   | MENTOR BYTE: "Percabangan if/else memilih aksi berdasar kondisi:"   |   |
|   |   if hp < 20: use_potion()                                          |   |
|   |   else: attack()                                    [TUTUP / ENTER] |   |
|   +---------------------------------------------------------------------+   |
|                                                                             |
|   Footer Hint Tipis: [W/A/S/D] Jalan   [E] Interaksi   [ESC] Menu           |
+=============================================================================+
```
- **Mobile (`< 768px`):** Tampilkan **Virtual D-Pad** transparan di kiri bawah dan tombol bundar **`[E]`** di kanan bawah hanya saat di Overworld.

---

## 3. Wireframe Mode 2: Turn-Based Coding Battle

Saat karakter menyentuh Monster di Overworld → *Encounter Flash (300ms)* → masuk layar Battle bersih:

```text
+=============================================================================+
| PIXELCODER   [STAGE 02: IF/ELSE]      TURN: [YOUR TURN]              [MENU] |
+=============================================================================+
| +-------------------------------------------------------------------------+ |
| |  P1 BYTE [LV.2]  [========--] 85/100       NULL GOBLIN [====----] 60/110| |
| |                                                                         | |
| |        [Hero + Armor + Weapon]   ==== VFX ====>   [Monster]             | |
| |                                                                         | |
| +-------------------------------------------------------------------------+ |
|                                                                             |
|  STATE A — COMMAND MENU (Default saat giliran pemain):                      |
| +-----------------------------------+ +-----------------------------------+ |
| | Null Goblin siap menerjang!       | |  ▶ [1] CODE ATTACK  (Jurus Kode)  | |
| | Gunakan logika if/else untuk      | |    [2] BAG / GEAR   (Potion/Swap) | |
| | melancarkan Refactor Katana.      | |    [3] FLEE         (Ke Peta)     | |
| +-----------------------------------+ +-----------------------------------+ |
|                                                                             |
|  STATE B — CODE ATTACK PANEL (Saat pilih [1] CODE ATTACK):                  |
| +-------------------------------+ +---------------------------------------+ |
| | SOAL: Cek jika power >= 10    | | 1 | power = 15                        | |
| | print("CRIT") else "HIT"      | | 2 | if power >= 10:                   | |
| |                               | | 3 |     print("CRIT")                 | |
| | [? HINT: Penjelasan + Kode]   | |                                       | |
| | [<- Kembali ke Menu]          | |         [EXECUTE STRIKE (Ctrl+Enter)] | |
| +-------------------------------+ +---------------------------------------+ |
+=============================================================================+
```

### Aturan Turn-Based Loop
1. **`YOUR TURN`:** Pilih `CODE ATTACK` → tulis kode → `EXECUTE STRIKE`.
2. **Evaluasi & Animasi Jurus:**
   - **Kode Benar:** Panel kode melipat sebentar agar panggung 100% terlihat → animasi jurus unik senjata (10 koreografi v3.0: Iaijutsu, Staff Barrage, Dagger Blink, Scythe Boomerang, dll.) berjalan → HP Monster berkurang.
   - **Kode Salah:** Muncul 1 baris error jelas di bawah editor → giliran berpindah ke **`ENEMY TURN`**.
3. **`ENEMY TURN`:** Jika Monster masih hidup → Monster menyerang balik → Armor mengurangi damage → kembali ke **`YOUR TURN`** (untuk Boss/Elite yang butuh 2–3 soal, soal giliran berikutnya otomatis berganti ke sub-tantangan/stage berikutnya).
4. **`VICTORY`:** Monster tumbang → popup `+XP` & loot → otomatis kembali ke **Overworld**, monster tersebut lenyap dari jalur, dan jalan menuju Shrine/Monster berikutnya terbuka!

---

## 4. Pemindahan Fitur Sekunder ke `MENU [ESC]` (Zero Clutter)
Semua fitur yang tadinya memenuhi Navbar dipindahkan rapi ke 1 overlay **Pause / System Menu (`Esc`)**:
- **Armory & Hero Select** (juga bisa diakses lewat Chest/Campfire di Overworld atau `[2] BAG/GEAR` saat battle).
- **World Map / 15-Stage Quick Jump** (untuk melompat cepat ke area/stage yang sudah terbuka).
- **Rankings (Leaderboard)**, **Audio SFX On/Off**, dan **Admin / Telemetry**.
