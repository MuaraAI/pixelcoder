# PixelCoder 🎮👾

A 2D pixel-art educational web game focused on teaching coding (Python, C++, JavaScript) with w3schools-style curriculum, Neobrutalism design, interactive code editor, canvas sprite animations, and anti-cheat security.

## 🌟 Key Features
- **3 Language Tracks:** Python, C++, JavaScript (15 stages each, 45 stages total).
- **2D Pixel Art Canvas View:** Real platformer sprites (Idle, Run, Victory) integrated into the Neobrutalist UI.
- **Interactive Code Runner:** Live feedback, simulated AST assertion, hints, and error diagnostics.
- **Anti-Cheat Engine:** Client entropy logging, monotonic stage unlocks, server-side authoritative RPC validation (`security_api.md`).
- **Global Leaderboard & Admin Hub:** Track XP, streaks, user progress, and suspicious payload audit logs.

## 🎨 Color Palette & Neobrutalism UI
- **Primary Canvas:** `#F3F6F4` (Off-white / Pale Sage Crisp White)
- **Secondary Accent:** `#7D8D39` (Olive Green)
- **Ink Borders:** `#1E2522` (3-4px bold borders with 4-6px hard drop shadows)

## 📚 Architectural & Technical Documentation
1. [`docs/dark-fantasy-rpg-v5-spec.md`](./docs/dark-fantasy-rpg-v5-spec.md) - **Baru (v5.0 Master Spec):** Spesifikasi lengkap Dark Fantasy RPG, afinitas eksklusif senjata per kelas (Swordman, Reaper, Mage, Ranger, Rogue), mode By1 duel speed coding online, 7 tingkat rank dark fantasy, lokalisasi dwi-bahasa (ID/EN), dialog lore NPC overworld, progresi latar kastil, dan autentikasi Supabase dengan skor riil.
2. [`docs/arcade-and-animation-spec.md`](./docs/arcade-and-animation-spec.md) - Panduan gaya animasi senjata per kelas (tongkat sihir, belati, sabit maut, katana, busur), progresi monster per stage (Slime -> Goblin -> Boss), tema arcade pixel UI/UX, dan standar penulisan hint kurikulum (penjelasan + pola kode).
3. [`docs/adventure-turnbased-ux-spec.md`](./docs/adventure-turnbased-ux-spec.md) - Spesifikasi arsitektur dual-state: 2D Adventure Overworld (WASD) dan Turn-Based Coding Battle.
4. [`design.md`](./design.md) - UI/UX Neobrutalism & Arcade styling guide, React component architecture, dan asset management strategy.
5. [`architecture.md`](./architecture.md) - Complete system architecture, Supabase PostgreSQL schema with RLS policies, and Auth/Role flow.
6. [`security_api.md`](./security_api.md) - API endpoints, anti-cheat validation, payload injection defenses, and Supabase Edge Functions.

## 🚀 Deployment
- Frontend: Deployed to Vercel
- Backend & Database: Supabase PostgreSQL + Edge Functions
