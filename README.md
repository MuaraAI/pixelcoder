# PixelCoder 🎮👾

Game edukasi coding 2D pixel-art untuk Python, C++, dan JavaScript. 45 stage (15 per track), editor kode interaktif, pertarungan turn-based, duel PvP 1v1, leaderboard, dan panel admin.

**Status jujur:** aplikasi berjalan, tetapi lapisan keamanannya belum seperti yang diklaim dokumen lama. Belum ada autentikasi server, skor dapat diubah lewat API publik, dan penyimpanan progres punya bug. Ringkasan temuan dan urutan perbaikan ada di [`docs/AUDIT-STATUS.md`](./docs/AUDIT-STATUS.md).

---

## ✨ Fitur

- **3 track bahasa:** Python, C++, JavaScript — 15 stage masing-masing.
- **Overworld 2D + battle turn-based:** gerak WASD, shrine, dialog NPC, animasi serangan per kelas senjata.
- **Editor kode + evaluator:** feedback langsung, hint dua bahasa (ID/EN), diagnostik error.
- **PvP "By1" 1v1:** room code, sinkronisasi Realtime, ELO dan rank dark fantasy.
- **Leaderboard & admin hub:** XP, stage count, skor PvP, telemetry tempur.
- **Mode tamu:** 2 stage percobaan tanpa akun (batas hanya di client).

## 🎨 Palet

Tema gelap arcade, bukan neobrutalisme terang.

| Peran | Warna |
| :--- | :--- |
| Latar utama | `#0B0F19` (dan `#05080F` untuk kedalaman) |
| Panel | `#141B2D` / `#1E293B` |
| Aksen utama | `#A3E635` (lime) |
| Aksen sekunder | `#22D3EE` (cyan) |
| Teks | `#F8FAFC`, muted `#94A3B8` |

Font: `Press Start 2P` (judul), `Space Grotesk` (UI), `JetBrains Mono` (kode).

---

## 🚀 Menjalankan

```bash
npm ci
cp .env.example .env      # isi URL + anon key project Supabase
npm run dev
```

Tanpa `.env`, `src/lib/supabase.js` memakai URL dan anon key live yang di-hardcode, jadi aplikasi tetap jalan **tetapi menulis ke database produksi bersama**. Jangan biarkan itu terjadi saat eksperimen.

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Vite dev server |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Pratinjau hasil build |
| `npm run lint` | oxlint |
| `npm run test:pipeline` | Verifikasi katalog stage + aset |
| `npm run validate` | lint + pipeline + build |
| `npm run docker:build` / `docker:run` | Image nginx di port 8080 |

Node 22 (lihat `Dockerfile` dan CI).

---

## 🧱 Stack

- React 19 + Vite 8, Tailwind CSS 4 (CSS-first)
- `@supabase/supabase-js` 2 — PostgREST + Realtime
- oxlint, GitHub Actions, Vercel / Docker+nginx

Tidak ada backend sendiri, tidak ada Edge Functions, tidak ada Supabase Auth session. Detail: [`architecture.md`](./architecture.md).

---

## 📚 Dokumentasi

Mulai dari indeks: [`docs/INDEX.md`](./docs/INDEX.md).

**Referensi yang akurat (hasil audit 2026-12-04):**

1. [`docs/API.md`](./docs/API.md) — 5 RPC live, parameter, error, contoh `curl`, operasi tabel.
2. [`docs/DB-SCHEMA.md`](./docs/DB-SCHEMA.md) — kolom, constraint, index, RLS, grant kolom.
3. [`docs/AUDIT-STATUS.md`](./docs/AUDIT-STATUS.md) — kontradiksi yang sudah diselesaikan, temuan terbukti, urutan perbaikan.
4. [`security_api.md`](./security_api.md) — model keamanan & anti-cheat aktual.
5. [`architecture.md`](./architecture.md) — topologi, alur data, batasan.

**Spesifikasi desain (aspirasional, bukan deskripsi kode saat ini):**

- [`docs/dark-fantasy-rpg-v5-spec.md`](./docs/dark-fantasy-rpg-v5-spec.md) — spesifikasi master v5.
- [`docs/arcade-and-animation-spec.md`](./docs/arcade-and-animation-spec.md) — gaya animasi & progresi monster.
- [`docs/adventure-turnbased-ux-spec.md`](./docs/adventure-turnbased-ux-spec.md) — UX overworld + battle.
- [`docs/adventure-overworld-turnbased-spec.md`](./docs/adventure-overworld-turnbased-spec.md) — blueprint teknis terkait.
- [`design.md`](./design.md) — panduan styling lama (masih menyebut neobrutalisme; palet aktual ada di atas).

Dokumen lain di `docs/` belum diverifikasi terhadap kode. Lihat catatan status di [`docs/INDEX.md`](./docs/INDEX.md).

---

## 🗄️ Database

Project Supabase `eqqelabmsvwmvwrpamjc` (`ap-southeast-1`).

- 4 tabel aplikasi: `pixelcoder_profiles`, `pixelcoder_pvp_matches`, `pixelcoder_stage_clears`, `pixelcoder_telemetry`.
- 5 RPC: `pixelcoder_register_account`, `pixelcoder_login_account`, `pixelcoder_calculate_rank`, `pixelcoder_resolve_pvp_strike`, `pixelcoder_update_credentials`.
- **Project ini dipakai bersama 34 tabel aplikasi lain. Jangan `DROP`, `TRUNCATE`, atau reset schema.**
- Migrasi di `supabase/migrations/` tidak mereproduksi schema live. Lihat [`docs/DB-SCHEMA.md`](./docs/DB-SCHEMA.md) §11.

---

## 🚢 Deploy

- **Vercel:** `vercel.json` sudah menyetel SPA rewrite. Set `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di dashboard.
- **Docker:** `npm run docker:build && npm run docker:run`, lalu buka `http://localhost:8080`. Health check di `/healthz`.
- **CI:** `.github/workflows/ci-cd.yml` menjalankan lint, cek pipeline aset, build, dan build container.

---

## 📝 Lisensi aset

Aset sprite/audio pihak ketiga memiliki lisensi masing-masing. Lihat [`ASSET-LICENSES.md`](./ASSET-LICENSES.md) sebelum memakai ulang.
