# PixelCoder — Design Recipes v4.0 (Arcade 2D Adventure + Turn-Based RPG)

Single Source of Truth untuk Rina (UI/UX), Bagas (Architect), dan Sugeng (Frontend).

---

## 1. Layout Rhythm & Minimal Chrome Budget
- **Top HUD Bar:** Tinggi tetap `h-12` (`48px`), 1 baris (`flex-nowrap`), maksimal **4 elemen**:
  1. Brand ringkas (`PIXELCODER`)
  2. Track Selector dropdown/compact pill (`PY` / `C++` / `JS`)
  3. Player Status strip (`LV`, `HP`, `XP`)
  4. Tombol tunggal `MENU [ESC]` (membuka overlay: Armory, Map, Rankings, Audio, Admin)
- **Main Stage Container:** `h-[calc(100vh-48px)] max-w-6xl mx-auto p-3 sm:p-4 flex flex-col gap-3` — **zero vertical page scroll** pada desktop (`1280x720+`).

---

## 2. Color Tokens (Arcade Pixel Dark — Dipertahankan & Disederhanakan)
| Token | Hex | Tailwind Class | Kegunaan |
| :--- | :--- | :--- | :--- |
| `cabinet-bg` | `#0B0F19` | `bg-[#0B0F19]` | Latar luar kabinet |
| `panel-bg` | `#141B2D` | `bg-[#141B2D]` | Dialog RPG, Command Box, Pause Menu |
| `code-bg` | `#090D16` | `bg-[#090D16]` | Code Editor & Hint Snippet |
| `border-base` | `#334155` | `border-[#334155]` | Bingkai pixel standar `border-[3px]` |
| `ink-main` | `#F8FAFC` | `text-[#F8FAFC]` | Teks utama (WCAG AAA) |
| `ink-sub` | `#94A3B8` | `text-[#94A3B8]` | Petunjuk tombol (`[WASD] Move`, `[E] Read`) |
| `cta-lime` | `#A3E635` | `bg-[#A3E635] text-[#0B0F19]` | `CODE ATTACK`, `EXECUTE STRIKE`, `YOUR TURN` |
| `gold-accent` | `#FACC15` | `text-[#FACC15] border-[#FACC15]` | Prompt `[E]`, Shrine, Hint, XP |
| `danger-red` | `#F43F5E` | `bg-[#F43F5E] text-white` | `ENEMY TURN`, Monster HP, Error |
| `cyan-info` | `#22D3EE` | `text-[#22D3EE] border-[#22D3EE]` | Focus ring, Dialog Mentor, Magic |

---

## 3. Six Interactive Component States (v4.0 Adventure & Turn-Based)

| Component | Default | Hover / Focus | Active (Pressed) | Disabled | Loading / Transition | Empty / Error |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Overworld `[E]` Prompt** | Floating badge `bg-[#0B0F19] border-2 border-[#FACC15] text-[#FACC15] font-pixel text-[9px]` | Muncul otomatis saat hero dalam radius `48px` dari Shrine/Chest/NPC | Press `E` / tap → buka RPG Dialogue Box | Hilang saat hero menjauh | — | — |
| **RPG Dialogue Box (Lesson)** | `bg-[#141B2D] border-[3px] border-[#22D3EE] p-4` (teks konsep + 1 snippet kode mini + `NEXT [ENTER]`) | Tombol `NEXT` highlight `bg-[#22D3EE] text-[#0B0F19]` | Tutup dialog & tandai Shrine sebagai `READ ✓` | — | Typewriter cepat (bisa di-skip 1 klik/Space) | — |
| **Battle Command Button (3 Aksi)** | `bg-[#1E293B] border-[3px] border-[#334155] text-[#F8FAFC] shadow-[0_4px_0_#05080F]` | `border-[#A3E635] text-[#A3E635] -translate-y-0.5` + kursor segitiga `▶` | `translate-y-1 shadow-none bg-[#A3E635] text-[#0B0F19]` | Saat `ENEMY TURN`: `opacity-45 cursor-not-allowed pointer-events-none` | Banner giliran `ENEMY TURN...` selama monster menyerang | — |
| **Code Attack Panel** | Split bersih: kiri Soal + Dual-Part Hint, kanan Editor `#090D16` + `EXECUTE STRIKE` | Focus editor `border-[#22D3EE]` | Submit `Ctrl+Enter` → jalankan evaluasi & tutup panel ke animasi jurus | Non-aktif saat evaluasi/animasi berjalan | `EXECUTING...` (max 1.5s Web Worker) | Border `#F43F5E` + 1 baris pesan error jelas → langsung lanjut `ENEMY TURN` |
