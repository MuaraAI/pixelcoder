# Atribusi & Lisensi Aset — PixelCoder

Snapshot: 2026-12-04. Dokumen ini mencatat lisensi aset pihak ketiga di `public/assets/` dan dependensi yang membawa aset (font, ikon).

**Bukan nasihat hukum.** Sebelum distribusi komersial, cocokkan setiap berkas dengan lisensi sumbernya. Beberapa folder belum punya berkas lisensi.

---

## 1. Aset gambar

| Path | Isi | Lisensi | Bukti |
| :--- | :--- | :--- | :--- |
| `public/assets/horror/Pixel Horror Starter Pack/` | Sprite horror, slices | **MIT** | `MIT License.txt` — Copyright (c) 2026 Morbidember (Asset Store Content Creator) |
| `public/assets/rpg/` | Sprite RPG | **MIT** | `MIT License.txt` — Copyright (c) 2026 Morbidember (Asset Store Content Creator) |
| `public/assets/platformer/` | Tileset, karakter, objek | **MIT** | `license.txt` — Copyright (c) 2026 Alkurt |
| `public/assets/platformer/Tileset/Objects/Jump_pad/` | Animasi jump pad + `Read_me.txt` (durasi animasi, bukan lisensi) | **Belum jelas** | `Read_me.txt` tidak menyebut lisensi; kemungkinan penulis berbeda dari Alkurt |
| `public/assets/custom/` | `armors`, `characters`, `fx`, `monsters`, `npcs`, `ranks`, `weapons` (mayoritas `.aseprite` + `.png`) | **Belum ada berkas lisensi** | Diasumsikan dibuat/dipesan khusus untuk proyek. Perlu konfirmasi pemilik |
| `public/assets/screens/` | Tangkapan layar / materi promosi | **Belum ada berkas lisensi** | Baru ditambahkan; berisi render game sendiri atau materi pihak ketiga — perlu konfirmasi |

Total: 348 PNG, 26 Aseprite, 5 JPG, 2 GIF, 2 SVG, 2 TSX, 1 TMX, 1 JSON.

Istilah "MIT" di atas berlaku untuk paket aset tersebut sebagaimana disediakan penulisnya. Teks lengkap ada di berkas masing-masing dan **harus dipertahankan** saat redistribusi.

---

## 2. Font

Dimuat dari Google Fonts melalui `index.html`:

| Font | Pemakaian | Lisensi |
| :--- | :--- | :--- |
| Press Start 2P | Judul | SIL Open Font License 1.1 (Google Fonts) |
| Space Grotesk | UI | SIL Open Font License 1.1 |
| JetBrains Mono | Kode | SIL Open Font License 1.1 |

Verifikasi ulang di halaman masing-masing familia bila perlu menyertakan berkas font secara lokal. Saat ini font diambil runtime dari `fonts.googleapis.com`, jadi tidak ada berkas font di repo.

---

## 3. Ikon & audio

| Sumber | Lisensi | Catatan |
| :--- | :--- | :--- |
| `lucide-react` | ISC | Ikon UI |
| `canvas-confetti` | ISC | Efek konfeti |
| Audio | — | Tidak ada berkas audio di `public/`; `src/lib/soundEngine.js` membangkitkan suara lewat Web Audio API |

---

## 4. Dependensi build

`package.json` memakai React 19, Vite 8, Tailwind CSS 4, `@supabase/supabase-js`, oxlint. Semuanya lisensi permisif (MIT/ISC/Apache-2.0). Jalankan `npm ls --all` dan periksa `LICENSE` di `node_modules` bila akan menyusun NOTICE resmi.

---

## 5. Aset yang perlu dibereskan

1. `custom/` — tambahkan `LICENSE` atau pernyataan kepemilikan (mis. "dibuat untuk proyek ini, all rights reserved").
2. `screens/` — pastikan tidak memuat merek/aset pihak ketiga yang tidak boleh didistribusikan.
3. `platformer/Tileset/Objects/Jump_pad/` — telusuri sumber asli; jika dari paket Alkurt, cukup merujuk `platformer/license.txt`.
4. Simpan salinan teks MIT untuk `horror/`, `rpg/`, dan `platformer/` di build produksi bila aset ikut dikirim (saat ini ikut, karena berada di `public/`).
