# PixelCoder — System Architecture

**Version:** 2.0.0 (rewritten 2026-12-04)
**Runtime:** Vite 8 + React 19 SPA, no server-side render
**Data:** Supabase PostgreSQL (project `eqqelabmsvwmvwrpamjc`), PostgREST + Realtime
**Auth:** custom RPC login, **no GoTrue session, no JWT, no Edge Functions**

> **Kenapa dokumen ini ditulis ulang:** versi 1.0.0 menggambarkan stack yang tidak ada di repo maupun di database — React 18, GoTrue, Edge Functions (Deno), tabel `profiles`/`stages`/`user_progress`/`task_submissions`, view `global_leaderboard`, enum `user_role`/`language_track`/`task_status`. Semua itu **tidak pernah dibuat**. Skema nyata ada di [`docs/DB-SCHEMA.md`](./docs/DB-SCHEMA.md); kontrak API nyata ada di [`docs/API.md`](./docs/API.md).

---

## 1. Topologi nyata

```text
                        Browser (React 19 SPA)
        ┌──────────────────────────────────────────────────┐
        │  App.jsx (state + routing)                       │
        │  ├─ components/*  (18 komponen)                  │
        │  ├─ data/*        (katalog stage + syllabus)     │
        │  └─ lib/*         (supabase, evaluator, i18n, …) │
        └───────────────┬──────────────────────────────────┘
                        │  anon key publik (ikut ter-bundle)
            ┌───────────┴────────────┐
            ▼                        ▼
    PostgREST /rest/v1        Realtime /realtime/v1
    4 tabel + 5 RPC           subscribe pixelcoder_pvp_matches
            │
            ▼
    PostgreSQL (Supabase, ap-southeast-1)
    RLS aktif, policy USING (true)
```

Tidak ada lapisan server milik aplikasi. Tidak ada `functions/`, tidak ada `api/`, tidak ada Edge Function. Browser berbicara langsung ke Supabase.

| Lapisan | Teknologi | Catatan |
| :--- | :--- | :--- |
| Build | Vite 8, `@vitejs/plugin-react` | `npm run build` → `dist/` |
| UI | React 19.3, Tailwind CSS 4 (`@tailwindcss/vite`) | CSS-first, tanpa `tailwind.config.js` |
| Ikon/animasi | `lucide-react`, `canvas-confetti` | |
| Data client | `@supabase/supabase-js` 2.119 | `persistSession: false` |
| Lint | `oxlint` | `npm run lint` |
| Verifikasi pipeline | `scripts/verify-arcade-pipeline.mjs` | dijalankan juga di Dockerfile |
| Deploy | Vercel (`vercel.json`) atau Docker + nginx | lihat §6 |

---

## 2. Struktur direktori

```text
pixelcoder/
├── index.html                 # font, favicon, <div id="root">
├── vite.config.js             # manualChunks: vendor-react/supabase/ui
├── vercel.json                # SPA rewrite, kecuali /assets/*
├── Dockerfile / nginx.conf    # alternatif deploy
├── src/
│   ├── main.jsx
│   ├── App.jsx                # ±43 KB: state global, routing, alur game
│   ├── index.css              # tema, variabel, animasi
│   ├── components/            # 18 komponen JSX
│   ├── data/                  # gameCatalog, syllabus, syllabusTranslations
│   └── lib/                   # supabase, codeEvaluator, economy, i18n,
│                              # overworldEngine, combatAnimator, router, …
├── public/assets/             # 392 file: PNG sprite, TMX/TSX, Aseprite, audio
├── docs/                      # spesifikasi + referensi hasil audit
└── supabase/migrations/       # 4 file, TIDAK mereproduksi schema live
```

`src/App.jsx` memegang sebagian besar state. Tidak ada state library (Redux/Zustand/Context provider terpusat); props dan callback diteruskan dari `App.jsx`.

---

## 3. Skema data (ringkas)

Empat tabel, semuanya berawalan `pixelcoder_`:

| Tabel | Fungsi | Baris saat snapshot |
| :--- | :--- | ---: |
| `pixelcoder_profiles` | Profil + kredensial + skor | 2 |
| `pixelcoder_pvp_matches` | Satu baris per duel 1v1 | 0 |
| `pixelcoder_stage_clears` | Log klaim clear dari client | 0 |
| `pixelcoder_telemetry` | Event tempur untuk admin | 0 |

Kolom, constraint, index, RLS, dan grant lengkap: [`docs/DB-SCHEMA.md`](./docs/DB-SCHEMA.md).

Poin arsitektural yang penting:

- `pixelcoder_profiles.username` dan `email` **UNIQUE**; `id` UUID adalah identitas sesi.
- `password_hash` bcrypt, **tidak** di-grant `SELECT` ke client.
- `email`, `role`, dan seluruh kolom skor **bisa dibaca** anon.
- Kolom skor (`total_xp`, `pvp_score`, `gold`, …) **bisa di-`UPDATE`** anon lewat PostgREST.
- `stage_clears.profile_id` dan `pvp_matches.playerN_id` selalu `NULL`; relasi ke profil hanya lewat string username.
- Tidak ada trigger, tidak ada foreign key dari username.

---

## 4. Alur auth & sesi

```text
Register
  AuthGate → pixelcoder_register_account(p_username, p_email, p_password, …)
           → INSERT profil (bcrypt) → kembalikan JSON profil
           → simpan ke localStorage["pixelcoder_auth_session_v5"]

Login
  AuthGate → pixelcoder_login_account(p_identifier, p_password)
           → cocokkan lower(username) ATAU lower(email)
           → bandingkan bcrypt → kembalikan JSON profil
           → simpan ke localStorage

Setiap request berikutnya
  tidak ada token; RPC menerima username / p_user_id dari body
```

Konsekuensi:

1. **Tidak ada otorisasi server.** Server tidak tahu siapa pemanggil. `auth.users` berisi 0 baris.
2. **Role admin hanya dicek di client** (`state.role === 'admin'`), sehingga bisa dipalsukan dengan mengedit `localStorage`.
3. **Logout = hapus localStorage.** Tidak ada revoke token karena tidak ada token.
4. Ganti username lewat `pixelcoder_update_credentials` tidak memperbarui `pixelcoder_stage_clears.username`.

Rencana migrasi ke Supabase Auth dibahas di [`docs/AUDIT-STATUS.md`](./docs/AUDIT-STATUS.md) §7 fase 4. Itu belum dikerjakan.

---

## 5. Alur data utama

### 5.1 Stage clear

```text
CodePlayground / BattleScene
  → codeEvaluator (new Function di realm halaman)
  → hasil benar
  → updateState lokal + signature FNV-1a
  → syncVerifiedStageClear():
        INSERT pixelcoder_stage_clears
        PATCH pixelcoder_profiles?username=eq.<username>   ← total_xp absolut
        (error PATCH tidak dicek)
```

### 5.2 PvP

```text
PvpArenaView
  → INSERT pixelcoder_pvp_matches (room_code dari Math.random)
  → lawan PATCH baris yang sama (player2_*, status=active)
  → subscribe Realtime ke baris itu
  → setiap serangan: pixelcoder_resolve_pvp_strike(...)
        → damage, HP, bila HP habis: ELO +32 / −20, XP +120, status=completed
```

Tidak ada pengecekan giliran dan `p_is_crit` berasal dari client.

### 5.3 Leaderboard & admin

```text
LeaderboardView  → SELECT pixelcoder_profiles ORDER BY total_xp DESC / pvp_score DESC
AdminPanel       → SELECT seluruh profil + telemetry
                   gate hanya state.role === 'admin'
```

---

## 6. Build & deploy

| Jalur | Konfigurasi | Catatan |
| :--- | :--- | :--- |
| Vercel | `vercel.json`: `framework: vite`, output `dist`, rewrite SPA kecuali `/assets/*` | URL produksi belum terverifikasi |
| Docker | multi-stage `node:22-alpine` → `nginx:alpine-slim` | `npm run lint && node scripts/verify-arcade-pipeline.mjs && npm run build` |
| nginx | CSP, `X-Frame-Options`, `X-Content-Type-Options`, cache immutable untuk asset, `/healthz` | CSP mengizinkan `'unsafe-eval'` karena evaluator memakai `new Function` |

Environment variable yang dibaca: hanya `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (lihat `.env.example`). Bila tidak diset, `src/lib/supabase.js` jatuh ke URL + anon key live yang di-hardcode di baris 4–5. Artinya build tanpa env tetap menulis ke database produksi bersama.

---

## 7. Batasan arsitektur yang diketahui

| # | Batasan | Dampak |
| :--- | :--- | :--- |
| 1 | Tidak ada server / Edge Function | Semua aturan yang butuh rahasia tidak bisa ditegakkan |
| 2 | Identitas dari body request | Skor & progres dapat dipalsukan |
| 3 | `App.jsx` monolitik (±43 KB) | Sulit diuji; perubahan berisiko regresi |
| 4 | Tidak ada state library | Prop drilling dalam; susah memisah logika game dari UI |
| 5 | Evaluator `new Function` di realm halaman | Bukan sandbox; akses global scope |
| 6 | Migrasi repo ≠ schema live | `supabase db reset` tidak menghasilkan produksi |
| 7 | Project database dipakai bersama 34 tabel lain | Tidak boleh drop/reset |

---

## 8. Dokumen terkait

- [`docs/API.md`](./docs/API.md) — 5 RPC + operasi PostgREST
- [`docs/DB-SCHEMA.md`](./docs/DB-SCHEMA.md) — skema, grant, RLS
- [`docs/AUDIT-STATUS.md`](./docs/AUDIT-STATUS.md) — temuan terbukti + urutan perbaikan
- [`security_api.md`](./security_api.md) — model keamanan aktual
- [`docs/INDEX.md`](./docs/INDEX.md) — indeks seluruh dokumen
