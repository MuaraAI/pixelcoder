# PixelCoder — Model Keamanan & Anti-Cheat

**Status:** ditulis ulang 2026-12-04 berdasarkan kode dan database live.
**Versi sebelumnya** mendokumentasikan komponen yang tidak pernah ada (Edge Functions, `submit-task`, `grant_stage_completion`, `security_audit_logs`, DOMPurify, WebAssembly sandbox). Jangan pakai salinan lama sebagai acuan.

Dokumen pendamping:

- [`docs/API.md`](./docs/API.md) — kontrak 5 RPC dan operasi tabel
- [`docs/DB-SCHEMA.md`](./docs/DB-SCHEMA.md) — grant, RLS, constraint
- [`docs/AUDIT-STATUS.md`](./docs/AUDIT-STATUS.md) — bukti dan urutan perbaikan

---

## 1. Model keamanan saat ini

```text
Browser (React SPA)
   │  anon key publik (ikut ter-bundle)
   ├── PostgREST  → 4 tabel + 5 RPC
   └── Realtime   → subscribe pixelcoder_pvp_matches
```

| Aspek | Kenyataan |
| :--- | :--- |
| Autentikasi | Tidak ada. `auth.users` = 0. Login adalah RPC yang membandingkan bcrypt lalu mengembalikan baris profil. |
| Sesi | `localStorage["pixelcoder_auth_session_v5"]` berisi JSON profil (id, username, email, role). Tidak ada token, tidak ada tanda tangan. |
| Otorisasi | RLS `USING (true)` + grant kolom. Server tidak tahu siapa pemanggil. |
| Identitas di RPC | `p_username`, `p_attacker_username`, atau `p_user_id` dari body request. |
| Rahasia | Anon key publik. Tidak ada service role key di client. |

Konsekuensi langsung: **semua yang dikirim client harus dianggap dapat dipalsukan**, dan client tidak dapat dipercaya untuk menegakkan aturan.

---

## 2. Yang benar-benar diterapkan

| Kontrol | Status | Bukti |
| :--- | :--- | :--- |
| Password di-hash bcrypt | Ya | `crypt(p_password, gen_salt('bf'))`; migrasi juga meng-hash hash legacy |
| Hash kosong tidak menerima password apa pun | Ya | Hash NULL/kosong selalu gagal |
| `password_hash` tidak bisa dibaca client | Ya | Tidak di-grant `SELECT` |
| `username` dan `email` unik | Ya | Dua unique constraint |
| Register menolak duplikat | Ya | Pengecekan `lower()` di RPC |
| RLS aktif di 4 tabel | Ya | `relrowsecurity = true` |
| RPC PvP menolak non-peserta | Ya | Dicek terhadap `player1_username`/`player2_username` |
| ATK PvP dari profil, bukan body | Ya | `SELECT weapon_atk` diabaikan bila tidak ada, fallback 14 |
| `p_weapon_atk` diabaikan | Ya | Parameter hanya dicatat |
| Hash state client (anti-tamper) | Sebagian | Salt hardcoded, FNV-1a 32-bit, mudah dipalsukan |
| Guest limit 2 stage | Tidak | Hanya di client; hapus `localStorage` = akses penuh |

---

## 3. Yang tidak ada (jangan diklaim)

- Edge Functions / Deno sandbox
- `POST /functions/v1/submit-task`
- `submit_stage_clear()` / `grant_stage_completion()`
- Tabel `security_audit_logs`, `user_progress`, `profiles`, `stages`
- DOMPurify / sanitasi HTML di server
- Nonce anti-replay, timestamp server, signing request
- Rate limiter (login, register, strike, telemetry)
- Verifikasi email, reset password, MFA
- JWT pengguna / `auth.uid()`
- WebAssembly atau isolated VM untuk menjalankan kode user
- Pengecekan prasyarat stage di server
- Retensi/cleanup telemetry

---

## 4. Ancaman vs status

| Ancaman | Status | Penjelasan |
| :--- | :--- | :--- |
| Ubah XP/skor sendiri | **Terbuka** | Grant `UPDATE` kolom skor ke `anon`; policy `USING(true)` |
| Ubah XP/skor pemain lain | **Terbuka** | Tidak ada filter kepemilikan; `.eq('username')` hanya filter query |
| Baca email/role semua pemain | **Terbuka** | Grant `SELECT` kolom `email`, `role` |
| Enumerasi akun | **Terbuka** | Pesan `Akun tidak ditemukan` vs `Password tidak valid` |
| Brute force password | **Terbuka** | Tanpa rate limit/lockout; password minimum 4 |
| Replay stage clear | **Terbuka** | `stage_clears` tanpa unique; XP dikirim absolut dari client |
| Farm PvP solo | **Terbuka** | Tanpa cek giliran; `p_is_crit` dari client |
| Baca/ubah match PvP langsung | **Terbuka** | `anon` punya `SELECT`/`INSERT`/`UPDATE` penuh |
| SQL injection | Rendah | PostgREST memakai parameter binding; tidak ada SQL string dari client |
| XSS tersimpan | Belum dinilai | Username dibatasi panjang tetapi tidak disanitasi; React meng-escape by default |
| RCE di sandbox kode | **Terbuka sebagian** | `new Function` di realm halaman; `setTimeout` berhasil |
| Akses admin | **Terbuka** | Gate hanya `state.role` di `localStorage` |

---

## 5. Anti-cheat sisi client

Lokasi: `src/lib/supabase.js`.

```text
INTEGRITY_SALT = "pc-arcade-v3-integrity-guard"   // hardcoded di bundle
signature      = FNV-1a 32-bit(salt | xp | hero | weapon | armor | stages)
```

- `computeStateSignature()` menghasilkan `sig-<hex>` dan disimpan bersama state.
- `validateAndSanitizeGameState()` meng-clamp XP bila signature tidak cocok atau XP melebihi estimasi `clearedStages * 550 + 1500`.
- Clamp memakai `total_xp` profil sebagai plafon bila tersedia.

**Mengapa ini bukan kontrol keamanan:** salt, algoritma, dan logika clamp semuanya ada di bundle. Penyerang dapat menghitung signature yang valid atau memanggil RPC/tabel langsung. FNV-1a 32-bit juga mudah ditabrakkan.

Nilainya hanya sebagai **deteksi tidak sengaja** (bug client, edit `localStorage` iseng) dan untuk menampilkan log `STATE_TAMPER_DETECTED` di UI admin.

---

## 6. Sandbox evaluator kode

`src/lib/codeEvaluator.js` menjalankan jawaban user dengan `new Function(...)` di realm halaman yang sama.

- Tidak ada iframe, Worker terisolasi, atau WebAssembly.
- Probe `setTimeout("window.__pwn=1", 0)` berhasil, membuktikan akses ke global scope.
- Belum dibuktikan apakah kode user dapat membaca `localStorage`, cookie, atau DOM parent; secara desain **bisa**, karena tidak ada pembatas.

Rekomendasi: pindahkan eksekusi ke Web Worker tanpa akses DOM, atau iframe `sandbox="allow-scripts"` pada origin terpisah, dengan timeout dan pembatasan API. Sampai itu ada, jangan sebut evaluator sebagai "sandbox".

---

## 7. RLS dan grant

Ringkas (detail di [`docs/DB-SCHEMA.md`](./docs/DB-SCHEMA.md)):

| Tabel | SELECT | INSERT | UPDATE | DELETE |
| :--- | :--- | :--- | :--- | :--- |
| `pixelcoder_profiles` | publik | — | publik | — |
| `pixelcoder_pvp_matches` | publik | publik | publik | — |
| `pixelcoder_stage_clears` | publik | publik | — | — |
| `pixelcoder_telemetry` | publik | publik | — | — |

`profiles` memakai grant per kolom: `password_hash` tidak pernah bisa dibaca, tetapi `email`/`role` bisa. Kolom skor bisa di-`UPDATE` oleh siapa pun.

---

## 8. Hardening RPC yang sudah ada

| RPC | Hardening | Sisa masalah |
| :--- | :--- | :--- |
| `register_account` | Duplikat ditolak; bcrypt; panjang dicek | Tanpa rate limit; aturan username longgar; tidak ada verifikasi email |
| `login_account` | Hash kosong ditolak; bcrypt | Pesan membedakan akun/password; tanpa rate limit |
| `resolve_pvp_strike` | Peserta dicek; ATK dari profil | `is_crit` dari client; tanpa cek giliran; bisa dipanggil berulang |
| `update_credentials` | Password lama diverifikasi; regex username | `p_user_id` dari client; stage clear lama tidak ikut di-rename |
| `calculate_rank` | Murni | — |

---

## 9. Prioritas

1. Cabut `SELECT (email, role)` dan `UPDATE` kolom skor; sajikan leaderboard lewat view.
2. Pindah ke Supabase Auth; ganti identitas body dengan `auth.uid()`; RLS per pemilik.
3. Perbaiki penyimpanan progres (delta + error handling + RPC).
4. Kunci RPC PvP (giliran, crit server, rate limit).
5. Rate limit login/register, pesan generik, password minimum 8.
6. Ganti evaluator dengan isolasi nyata sebelum menyebutnya sandbox.

Urutan lengkap dan alasan per fase: [`docs/AUDIT-STATUS.md`](./docs/AUDIT-STATUS.md) §7.
