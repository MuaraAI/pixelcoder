# PixelCoder DevOps, Build Optimization & Deployment Guide

Dokumen arsitektur operasional dan panduan deployment untuk aplikasi **PixelCoder 2.0 (Arcade Pixel Battle)**.

---

## 1. Ikhtisar Komponen Operasional

```
[ Developer / CI Runner ]
          │
          ├──> 1. Oxlint (Static Analysis & Syntax Lint)
          ├──> 2. Arcade Pipeline Verification (scripts/verify-arcade-pipeline.mjs)
          │       - Asset sprite check (44 custom pixel files)
          │       - Weapon archetype & animation anchors verification
          │       - Stage monster progression check (Slime, Goblin, Bats -> Boss)
          │       - Syllabus checks & hint code snippet audit (45 stages)
          └──> 3. Vite + Rolldown Build with Vendor Chunk-Splitting
                  │
                  ▼
          [ dist/ Static Bundle ] (<220 kB max chunk)
                  │
                  ▼
          [ Docker Container: Nginx Alpine-Slim ]
                  ├── /healthz (Liveness / Readiness Probe)
                  ├── Immutable Caching for Pixel Art Assets (/assets/ & *.png)
                  └── SPA Fallback Routing (try_files $uri /index.html)
```

---

## 2. Optimasi Build & Bundle Chunking (`vite.config.js`)

Untuk mencegah *bundle bloat* (>500 kB) dan memastikan aset pixel-art serta game logic termuat secara instan di browser desktop maupun mobile, Vite dikonfigurasi dengan modular chunk splitting:

| Chunk Output | Ukuran Minified | Gzip Size | Deskripsi |
| :--- | :--- | :--- | :--- |
| `dist/assets/index-*.js` | ~127.5 kB | ~33.7 kB | Application logic, game state, battle kinematics |
| `dist/assets/vendor-react-*.js` | ~218.7 kB | ~68.3 kB | React 19 Core & React-DOM |
| `dist/assets/vendor-supabase-*.js` | ~216.0 kB | ~55.7 kB | Supabase client & auth engine |
| `dist/assets/vendor-ui-*.js` | ~20.9 kB | ~8.2 kB | Lucide icons & Canvas confetti |
| `dist/assets/index-*.css` | ~31.8 kB | ~6.8 kB | Neobrutalism Tailwind v4 arcade styling |

---

## 3. Skrip Otomasi & Verifikasi Mandiri

Jalankan perintah berikut di terminal:

```powershell
# 1. Jalankan audit pipeline aset & stage integrity
npm.cmd run test:pipeline

# 2. Jalankan rangkaian validasi lengkap (Lint + Pipeline Check + Production Build)
npm.cmd run validate
```

### Logika Pemeriksaan Pipeline (`scripts/verify-arcade-pipeline.mjs`)
1. **Pemeriksaan Aset 2D:** Memastikan semua file sprite karakter (`idle1`, `idle2`, `attack1`), armor, senjata (pedang, dagger, tongkat sihir, scythe, busur, halberd), monster (idle, hit, boss 48x48), dan partikel VFX (`slash_arc`, `coin_xp`, `proj_magic`, dsb.) benar-benar ada di disk.
2. **Pemeriksaan Progresi Monster:** Memverifikasi variasi monster per stage (Stage 1 Slime, Stage 2 Goblin, dst.) agar tidak monoton.
3. **Pemeriksaan Hint & Kode Soal:** Mengaudit 45 stage kurikulum (Python, JavaScript, C++) untuk memastikan setiap stage memiliki solusi valid, regex checks, dan kelengkapan referensi kode pada *hint*.

---

## 4. Deployment Menggunakan Docker

### A. Build Image
```bash
docker build -t pixelcoder:2.0.0 .
```

### B. Menjalankan Container
```bash
docker run -d \
  --name pixelcoder-web \
  -p 8080:80 \
  --restart unless-stopped \
  pixelcoder:2.0.0
```

### C. Menjalankan Menggunakan Docker Compose
```bash
docker compose up -d --build
```

### D. Endpoint Health Check
Container dilengkapi dengan health check otomatis:
- **URL:** `http://localhost:8080/healthz`
- **Respons:** `200 OK` (`healthy`)

---

## 5. Konfigurasi Nginx & Caching Pixel Art

File `nginx.conf` dirancang khusus untuk game web 2D pixel:
1. **Asset Caching Immutable:** File `.png`, `.svg`, `.ico`, dan file hash di `/assets/` diberi header `Cache-Control: public, max-age=31536000, immutable` sehingga sprite di-cache permanen dan tidak membebani server saat pemain berganti stage.
2. **SPA Routing:** Rute client diarahkan kembali ke `/index.html` dengan header `Cache-Control: no-cache, no-store, must-revalidate` agar update frontend langsung diterima pemain.
3. **Hardened Security Headers:** Dilengkapi `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Content-Security-Policy`.
4. **Unprivileged User:** Berjalan di bawah user `nginx` (UID/GID non-root) untuk keamanan VPS/Cloud.

---

## 6. GitHub Actions CI/CD (`.github/workflows/ci-cd.yml`)

Pipeline CI/CD otomatis berjalan di setiap `push` dan `pull_request`:
- **Job 1 (quality-and-build):** Node 22 setup -> `npm ci` -> `npm run lint` -> `node scripts/verify-arcade-pipeline.mjs` -> `npm run build`.
- **Job 2 (docker-build):** Setup Docker Buildx -> Build image -> Run test container -> Ping `http://localhost:8080/healthz`.
