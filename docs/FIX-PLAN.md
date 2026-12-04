# Rencana Perbaikan & Matriks "Bisa / Tidak Bisa" — PixelCoder

**Status:** draft diskusi, 2026-12-04. Belum ada perubahan database atau deploy yang dijalankan.
**Pertanyaan yang dijawab:** "Bisa tidak semuanya diperbaiki? Kalau ada yang tidak bisa, kenapa?"

---

## 1. Jawaban singkat

**Bisa, hampir semua — tetapi tidak semuanya, dan tidak sekaligus.**

Dari 12 temuan audit ditambah masalah deploy dan migrasi:

| Kategori | Jumlah | Arti |
| :--- | ---: | :--- |
| **A. Bisa dikerjakan sekarang** (kode/dokumen, tanpa izin DB) | 6 | Tidak ada blocker, tinggal eksekusi dan review |
| **B. Bisa, butuh izin tulis ke database produksi** | 7 | SQL-nya jelas, risikonya pada urutan dan data bersama |
| **C. Bisa, butuh keputusan produk dulu** | 5 | Bukan masalah teknis; aturannya belum didefinisikan |
| **D. Bisa, butuh akses/kredensial/pihak ketiga** | 4 | Deploy, domain, email, project terpisah |
| **E. Tidak bisa "aman 100%" karena arsitektur** | 5 | Bukan bug yang bisa ditambal; perlu ubah model kepercayaan |
| **F. Bukan bug** | 1 | Dugaan takeover `register_account` — sudah gugur |

Kesimpulan jujur: ** kita bisa menutup semua lubang yang bisa ditutup, tapi tidak bisa menjadikan aplikasi ini "anti-cheat" selama skor masih boleh ditulis dari browser tanpa identitas server.** Itu bukan kurang usaha; itu definisi dari arsitektur yang sekarang.

---

## 2. Kategori A — bisa dikerjakan sekarang

| Hal | Status | Catatan |
| :--- | :--- | :--- |
| Perbaikan UI/a11y/kontras/tap target | Sebagian sudah di kode | Rina, Asep, Sugeng sudah mengerjakan |
| Sesi tamu tidak dihapus sebelum login sukses | Sudah di kode | Perlu review + test |
| `syncVerifiedStageClear` cek error | Sudah sebagian | Masih kirim `total_xp` absolut dan `.eq('username')` |
| Dokumen akurat (API, skema, audit, indeks) | Selesai | Lihat [`INDEX.md`](./INDEX.md) |
| Baseline migration dari DDL live | **Bisa ditulis sekarang** | Hanya membaca DB; menerapkannya butuh kategori B |
| Hapus klaim anti-cheat palsu dari UI/dokumen | Bisa | Ganti dengan status jujur, bukan "terlindungi" |
| Header keamanan di `vercel.json`/`nginx.conf` | Bisa ditulis | Aktifnya butuh deploy (kategori D) |
| Contract test 5 RPC + 1 E2E | Bisa ditulis | Menjalankannya butuh environment (kategori D) |

**Kenapa ini aman:** tidak menyentuh data produksi. Paling jauh menulis file dan `dist/`.

---

## 3. Kategori B — bisa, butuh izin tulis DB produksi

Semua ini **secara teknis bisa saya/Abdi/Joko eksekusi** lewat Management API. Yang kurang bukan kemampuan, tapi izin dan jaring pengaman.

| # | Perbaikan | Kenapa butuh izin | Risiko utama |
| :--- | :--- | :--- | :--- |
| B1 | `REVOKE SELECT (email, role)` + view `leaderboard_public` | Mengubah hak akses project bersama | Dashboard admin rusak bila kode belum diubah lebih dulu |
| B2 | `REVOKE UPDATE` kolom skor dari `anon` | Sama | Progres berhenti tersimpan bila sync belum diperbaiki |
| B3 | Ganti policy `USING(true)` → berbasis pemilik | Sama | Semua tulisan client gagal sampai auth ada |
| B4 | `UNIQUE (lower(username))` | Sama | Gagal bila ada `Alice`/`alice`; perlu cek |
| B5 | `UNIQUE (username, track_id, stage_number)` | Sama | Gagal bila 6 baris existing mengandung duplikat |
| B6 | Kunci RPC `resolve_pvp_strike` (giliran, crit server) | Mengubah logika permainan | Butuh aturan produk (kategori C) |
| B7 | XP delta lewat RPC + rekonsiliasi baseline 970 XP | Menulis skor user nyata | Salah baseline = XP hilang/berlipat |

**Syarat yang saya minta sebelum B1–B7 dijalankan:**

1. **Backup dulu.** Data kecil: 2 profil, 6 `stage_clears`, 6 telemetry, 0 match. Ekspor JSON lewat REST + simpan DDL. Kurang dari satu menit.
2. **Urutan tidak boleh dibalik:** ubah kode → uji di lokal → baru revoke. Bukan sebaliknya.
3. **Rollback SQL disiapkan** untuk setiap perubahan grant/policy/constraint.
4. **Satu jendela waktu** yang disetujui pemilik; tidak ada deploy lain di tengahnya.
5. **Bukti sebelum/sesudah** dengan request identik (status code + body), seperti yang sudah kita pakai untuk kontradiksi 204/401.

Tanpa 5 syarat itu, saya tidak menyarankan menyentuh produksi bersama — bukan karena takut, tapi karena tidak ada cara membuktikan hasilnya benar dan tidak ada jalan pulang.

---

## 4. Kategori C — butuh keputusan produk, bukan kode

| Hal | Kenapa belum bisa difix | Yang harus diputuskan |
| :--- | :--- | :--- |
| C1 | PvP "turn-based" tapi tidak ada giliran | Benarkah bergantian? Kalau ya, perlu kolom giliran + validasi. Kalau real-time, hapus label "turn-based" |
| C2 | `p_is_crit` dari client | Crit ditentukan apa? Performa (waktu/error), RNG server, atau kombinasi? Tanpa aturan, server tidak bisa menghitungnya |
| C3 | Tiga rumus level (`/180`, `(xp+120)/180`, `level_score`) | Pilih satu. Saya sarankan yang ada di DB, lalu client mengikuti |
| C4 | Leaderboard global vs per-track | Skor per track disimpan di mana? Tetap satu `total_xp`, atau tabel progress per track? |
| C5 | Batas tamu 2 stage | Batas ini produk atau anti-abuse? Kalau produk, cukup di client; kalau anti-abuse, harus di server |
| C6 | Istilah "By1" (40+ string) | Diganti "1v1" serentak atau dipertahankan? Ini keputusan merek |

Ini bukan pekerjaan teknis yang bisa ditebak. Kalau saya pilih sendiri, hasilnya akan jadi aturan baru yang tidak Anda inginkan.

---

## 5. Kategori D — butuh akses/kredensial/pihak ketiga

| Hal | Blocker | Bisa diselesaikan bila |
| :--- | :--- | :--- |
| Deploy perbaikan ke user | Tidak jelas domain produksi: `pixelcoder.muaraai.com` (deploy 3 Des) vs `pixelcoder.vercel.app` (masih template Vite 459 byte) | Pemilik menunjuk domain + memberi akses Vercel/env |
| Verifikasi email & reset password | Auth kustom tidak punya SMTP; GoTrue belum dipakai | Pindah ke Supabase Auth + penyedia email |
| Rate limit login/register | Supabase tidak punya rate limit per-RPC bawaan | Edge Function + tabel percobaan, atau WAF Cloudflare/Vercel |
| Project Supabase terpisah | Project sekarang dipakai 34–38 tabel aplikasi lain; tidak boleh reset | Pemilik membuat project baru + kredensial |
| Environment uji yang bisa di-reset | Tidak ada password DB, `supabase link` tidak bisa | Kredensial DB atau project terpisah |

**Catatan penting soal rate limit:** ini sering dianggap "tinggal tambah kode". Tidak. Tanpa backend, tidak ada tempat menyimpan hitungan percobaan selain database (tabel + trigger/RPC) atau lapisan luar (WAF). Keduanya menambah komponen baru, bukan satu baris.

---

## 6. Kategori E — tidak bisa "aman 100%" karena arsitektur

Ini yang perlu kita sepakati bersama, karena tidak akan hilang dengan patch.

| Hal | Kenapa tidak bisa ditambal | Yang realistis dilakukan |
| :--- | :--- | :--- |
| E1 | Anti-cheat client (salt hardcoded, FNV-1a 32-bit) | Selama algoritmanya ada di bundle, selalu bisa dihitung ulang. | Hapus klaim keamanan; jadikan deteksi bug, bukan proteksi |
| E2 | Menyembunyikan anon key | Anon key memang publik dan harus ada di browser. | Amankan lewat RLS/grant, bukan dengan menyembunyikan key |
| E3 | Otoritas progres tamu | `localStorage` bisa diedit; tamu tidak punya identitas server. | Tamu = percobaan lokal; progres hanya sah setelah akun |
| E4 | Admin gate `state.role` | Nilai di `localStorage` bisa diubah siapa pun. | Pindah ke klaim server (`auth.uid()` + tabel role) |
| E5 | Sandbox `new Function` | Realm yang sama tidak bisa diisolasi dari global scope. | Worker/iframe origin terpisah; Worker sudah aktif dan `localStorage` = `undefined` di dalamnya (Asep), tapi fallback main-thread harus dihapus |
| E6 | Skor tidak bisa dipalsukan | Selama anon punya `UPDATE` skor, pemalsuan mungkin. | Cabut grant (B2) + auth (B3) → baru bisa diklaim |

**Konsekuensi yang harus diterima:** setelah semua fix, klaim yang jujur adalah **"skor tidak bisa diubah tanpa login, dan perubahan hanya lewat RPC yang tervalidasi"** — bukan "100% anti-cheat". Tidak ada game web yang bisa menjanjikan yang terakhir tanpa server otoritatif.

---

## 7. Kategori F — bukan bug

| Hal | Kenyataan |
| :--- | :--- |
| Register duplikat = account takeover | **Gugur.** `register_account` menolak duplikat via `RAISE`, tidak ada `ON CONFLICT`, dan `UNIQUE(username)`/`UNIQUE(email)` sudah ada. Tidak perlu difix |

---

## 8. Kenapa tidak bisa sekaligus (urutan wajib)

```text
Backup + baseline DDL
        │
        ├─► Ubah kode dulu (sync delta, view leaderboard, admin fetch)
        │        │
        │        ├─► Uji lokal (contract test + E2E)
        │        │        │
        │        │        └─► Baru REVOKE grant + ganti policy  ← jangan dibalik
        │        │
        │        └─► Deploy (butuh domain/env)               ← tanpa ini user tak lihat hasil
        │
        └─► Migrasi auth (breaking, semua RPC berubah)       ← fase terpisah
```

Contoh kerusakan bila dibalik:

- Revoke `SELECT email` sebelum `fetchAdminDashboardData` diubah → dashboard admin langsung 401.
- Revoke `UPDATE` skor sebelum sync diperbaiki → semua progres berhenti, user mengira game rusak.
- Delta XP sebelum rekonsiliasi → 970 XP `lieyrism` hilang atau berlipat.
- `UNIQUE(stage)` sebelum cek duplikat → migrasi gagal di tengah.
- Auth sebelum RPC baru siap → semua client lama berhenti.

---

## 9. Definisi "selesai"

Satu perbaikan baru boleh disebut selesai bila:

1. Ada bukti **sebelum** dan **sesudah** dengan request/perintah identik.
2. Ada **rollback** yang sudah diuji atau minimal ditulis dan direview.
3. Tidak menambah klaim yang belum dibuktikan ke dokumen/UI.
4. Untuk perubahan DB: backup diambil dan jumlah baris sebelum/sesudah sama (kecuali memang menambah data uji yang dihapus lagi).
5. Untuk perubahan UI: dicek minimal di 320/375/768/1440 dan lolos `npm run build`.

---

## 10. Keputusan yang saya butuhkan dari Anda

1. **Izin DB:** boleh saya/Abdi/Joko menjalankan SQL B1–B7 di project bersama, dengan backup + rollback, atau tunggu project Supabase terpisah?
2. **Domain produksi:** mana yang benar, `pixelcoder.muaraai.com` atau `pixelcoder.vercel.app`?
3. **Aturan PvP:** bergiliran atau real-time? Crit ditentukan oleh apa?
4. **Rumus level:** pakai yang mana sebagai satu-satunya sumber?
5. **Data & merek:** `asdasd` dihapus atau disimpan? "By1" diganti "1v1"?

Setelah lima ini dijawab, saya bisa mengubah rencana ini menjadi daftar tugas per orang dengan urutan yang tidak saling merusak.
