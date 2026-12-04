# Indeks Dokumentasi PixelCoder

Snapshot: 2026-12-04. Dokumen dikelompokkan menurut **seberapa jauh isinya bisa dipercaya**, bukan menurut urutan pembuatannya.

Aturan pakai: bila dokumen bertentangan dengan [`API.md`](./API.md) atau [`DB-SCHEMA.md`](./DB-SCHEMA.md), yang terakhir menang — keduanya hasil introspeksi database live, bukan rencana.

---

## 1. Referensi terverifikasi (baca ini dulu)

| Dokumen | Isi | Sumber |
| :--- | :--- | :--- |
| [`API.md`](./API.md) | 5 RPC live: parameter, return, pesan error, grant, contoh `curl`; operasi PostgREST per tabel | `pg_proc` + `src/lib/supabase.js` |
| [`DB-SCHEMA.md`](./DB-SCHEMA.md) | Kolom, constraint, index, RLS, grant kolom, drift repo vs live | `information_schema`, `pg_*` |
| [`AUDIT-STATUS.md`](./AUDIT-STATUS.md) | Kontradiksi yang sudah diselesaikan, temuan terbukti + tingkat, urutan perbaikan | Gabungan audit 2026-12-02/04 |
| [`../security_api.md`](../security_api.md) | Model keamanan & anti-cheat aktual, daftar kontrol yang **tidak ada** | Kode + database |
| [`../architecture.md`](../architecture.md) | Topologi, struktur direktori, alur auth/data, build & deploy | `package.json`, `vite.config.js`, kode |

---

## 2. Laporan audit & QA

| Dokumen | Status | Catatan |
| :--- | :--- | :--- |
| [`FIX-PLAN.md`](./FIX-PLAN.md) | **Aktif (draft diskusi)** | Matriks bisa/tidak bisa, alasan blocker, urutan wajib, dan 5 keputusan yang dibutuhkan pemilik |
| [`AUDIT-STATUS.md`](./AUDIT-STATUS.md) | **Aktif** | Menggantikan `AUDIT-FIX-ORDER.md` |
| [`AUDIT-FIX-ORDER.md`](./AUDIT-FIX-ORDER.md) | **Usang sebagian** | Ditulis 2026-12-02. Beberapa klaimnya sudah terbukti salah (mis. "password plaintext", "tidak ada `UNIQUE(username)`"). Jangan dipakai sebagai daftar tugas; pakai `AUDIT-STATUS.md` §7 |
| [`QA-REPORT-2026-12-02.md`](./QA-REPORT-2026-12-02.md) | Historis | Hasil build/lint/harness saat itu; ukuran bundle sudah berubah |

---

## 3. Spesifikasi desain & produk

Dokumen di bawah ini menjelaskan **apa yang ingin dibangun**, bukan selalu apa yang sudah ada. Banyak yang menyebut Supabase Auth / GoTrue padahal auth live masih RPC kustom.

| Dokumen | Versi | Relevansi |
| :--- | :--- | :--- |
| [`dark-fantasy-rpg-v5-spec.md`](./dark-fantasy-rpg-v5-spec.md) | v5.0 | Spesifikasi master: kelas senjata, i18n, rank, PvP By1. Paling dekat dengan UI saat ini |
| [`v5-dark-fantasy-pvp-ux-spec.md`](./v5-dark-fantasy-pvp-ux-spec.md) | v5.0 | UX class-locked gear, VFX, alur PvP & auth |
| [`pixelcoder-v5-complete-system-spec.md`](./pixelcoder-v5-complete-system-spec.md) | v5.0 | Blueprint sistem; beberapa klaim auth tidak sesuai live |
| [`v6-homepage-dashboard-economy-spec.md`](./v6-homepage-dashboard-economy-spec.md) | v6.0 | Homepage, dashboard, ekonomi gold/EXP. Ditandai "implemented"; verifikasi manual diperlukan |
| [`backend-data-and-security-spec.md`](./backend-data-and-security-spec.md) | v5.0 | Skema Supabase versi penulis; **selalu cek `DB-SCHEMA.md`** karena migrasi tidak sama dengan live |
| [`arcade-and-animation-spec.md`](./arcade-and-animation-spec.md) | v2.1 | Animasi senjata, progresi monster, hint. Masih memakai istilah "neobrutalisme" |
| [`arcade-animation-system-architecture.md`](./arcade-animation-system-architecture.md) | v2.2 | Blueprint engine animasi, weapon matrix, scaling stage |
| [`arcade-ui-animation-spec.md`](./arcade-ui-animation-spec.md) | v3.0 | UI arcade pixel; sebagian sudah digantikan tema gelap v5 |
| [`adventure-overworld-turnbased-spec.md`](./adventure-overworld-turnbased-spec.md) | v4.0 | Blueprint overworld WASD + battle turn-based |
| [`adventure-turnbased-ux-spec.md`](./adventure-turnbased-ux-spec.md) | v4.0 | UX overworld + battle |
| [`ui-ux-redesign-spec.md`](./ui-ux-redesign-spec.md) | v2.0 | Redesign awal; palet sudah tidak dipakai |
| [`devops-deployment-guide.md`](./devops-deployment-guide.md) | — | CI, Docker, nginx. Sebagian besar masih akurat; cek `architecture.md` §6 untuk ringkasan terbaru |

---

## 4. Dokumen di luar folder ini

| Dokumen | Status |
| :--- | :--- |
| [`../README.md`](../README.md) | Diperbarui 2026-12-04: palet gelap, tanpa klaim Edge Functions |
| [`../architecture.md`](../architecture.md) | Ditulis ulang 2026-12-04 |
| [`../security_api.md`](../security_api.md) | Ditulis ulang 2026-12-04; versi lama fiktif |
| [`../design.md`](../design.md) | **Usang**: masih neobrutalisme terang. Palet aktual ada di `README.md` |
| [`../ASSET-LICENSES.md`](../ASSET-LICENSES.md) | Atribusi aset pihak ketiga |
| [`../CHANGELOG.md`](../CHANGELOG.md) | Riwayat perubahan dokumen & perbaikan |

---

## 5. Cara menjaga dokumen ini

1. Setelah mengubah RPC/tabel, jalankan introspeksi (`pg_proc`, `information_schema`) dan perbarui `API.md` + `DB-SCHEMA.md`. Jangan hanya mengedit file migrasi.
2. Setiap klaim keamanan harus punya bukti request/response atau definisi grant. Tanpa itu, tulis sebagai "belum diverifikasi".
3. Jika sebuah spesifikasi belum diimplementasikan, beri label **aspirasional** di bagian atas.
4. `AUDIT-FIX-ORDER.md` sengaja dipertahankan sebagai sejarah; jangan menambah instruksi baru di sana.
