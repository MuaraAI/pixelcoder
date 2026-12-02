# PixelCoder - Architecture Blueprint: Homepage, Player Dashboard & Dual-Currency Economy (v6.0)

**Architect:** Bagas (System Architect & Tech Planner)  
**Target:** Clean UX Hierarchy, Root Homepage (`http://localhost:5173/`), Player Dashboard, Gold & EXP Hero Unlocks, & W3Schools Pedagogy  
**Status:** Implemented & Verified in Production Build  

---

## 1. Navigasi & Arsitektur Hierarki Tampilan (View Routing)

Menjawab masalah kebingungan pengguna (*cognitive overload*) akibat layar yang langsung dipenuhi tombol pertempuran saat membuka aplikasi, sistem kini membagi alur menjadi **4 Tampilan Utama Terpisah**:

```mermaid
flowchart TD
    ROOT["Root URL (http://localhost:5173/)"] --> HOME["1. Landing Homepage (LandingHomeView.jsx)"]
    
    HOME -->|Klik 'Mulai Petualangan'| ADV["2. Mode Game 2D (OverworldView / BattleScene)"]
    HOME -->|Klik 'Player Dashboard'| DASH["3. Dashboard Pemain (PlayerDashboardView.jsx)"]
    HOME -->|Klik 'Arena 1v1'| PVP["4. Arena Duel 1v1 By1 (PvpArenaView.jsx)"]

    NAVBAR["Top Bar Navigasi Tetap"] -->|Tab [BERANDA]| HOME
    NAVBAR -->|Tab [MAIN]| ADV
    NAVBAR -->|Tab [DASHBOARD]| DASH
    NAVBAR -->|Tab [MENU [ESC]]| MODALS["Modal Sekunder (Auth, Roadmap, Leaderboard)"]
```

### Rincian Tampilan:
1. **Landing Homepage (`LandingHomeView.jsx`):**
   - Halaman utama saat membuka `http://localhost:5173/`.
   - Mengedukasi pemain baru mengenai 3 langkah gameplay:
     1. *Jalan & Dialog:* Eksplorasi 2D WASD menyusuri jalan dan dialog konsep dengan Mentor NPC.
     2. *Pertarungan Giliran:* Hadapi monster dan kalahkan menggunakan kode sintaks nyata.
     3. *Adu Kecepatan By1:* Tantang pemain lain secara real-time untuk naik rank *Abyssal Sovereign*.
   - Menyediakan tombol CTA raksasa yang jelas: `[START ADVENTURE (PLAY)]`, `[PLAYER DASHBOARD]`, dan `[1v1 ARENA (BY1)]`.
2. **Dashboard Pemain (`PlayerDashboardView.jsx`):**
   - Kartu profil pemain (nama pengguna, status sesi online Supabase/Guest).
   - Atribut tempur aktif pahlawan yang digunakan (HP, ATK, DEF, Crit %).
   - Ringkasan 4 saldo metrik: **Saldo Koin Emas (🪙 Gold)**, **Level Koding (✨ XP)**, **Rank Dark Fantasy By1 (Trophy RP)**, dan **Total Stage Selesai (Python, C++, JS)**.
   - Toko & Koleksi Karakter: Beli karakter dengan Emas atau buka dengan akumulasi EXP.
3. **Petualangan Spasial 2D & Arena Giliran (`OverworldView` & `BattleScene`):**
   - Menghilangkan tombol bertumpuk; kontrol menggunakan `WASD` / Panah, tekan `[E]` untuk berinteraksi dengan NPC.
4. **Arena Duel 1v1 By1 (`PvpArenaView.jsx`):**
   - Duel real-time kecepatan koding antar-pemain dengan sinkronisasi damage senjata.

---

## 2. Model Ekonomi Ganda & Perekrutan Pahlawan (Gold & EXP)

| ID Karakter | Nama Karakter | Kategori Senjata | Tipe Pembukaan | Biaya / Syarat | Peran & Gaya Bertarung |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `hero_coder` | **Syntax Swordsman** | `sword` (Pedang) | **Free Starter** | 0 Gold / 0 XP | Duelist Iaido tebasan berbayang |
| `hero_mage` | **Python Sage** | `staff` (Tongkat) | **Free Starter** | 0 Gold / 0 XP | Penyihir proyektil bola mana |
| `hero_ranger` | **Regex Ranger** | `bow` (Busur) | **Merit EXP** | **400 XP** | Pemanah jitu tembakan kipas |
| `hero_knight` | **Systems Knight** | `halberd` (Tombak) | **Merit EXP** | **1,000 XP** | Vanguard berdaya dorong jauh |
| `hero_paladin` | **Dawn Paladin** | `greatsword` (Pedang Besar) | **Merit EXP** | **2,000 XP** | Crusader berat bantingan gempa |
| `hero_rogue` | **Void Rogue** | `dagger` (Belati) | **Gold Purchase** | **🪙 250 Gold** | Assassin teleportasi silang |
| `hero_necromancer` | **Abyss Necromancer** | `staff` (Tongkat) | **Gold Purchase** | **🪙 600 Gold** | Pengendali kutukan jiwa & komet |
| `hero_reaper` | **Kernel Reaper** | `scythe` (Sabit) | **Gold Purchase** | **🪙 1,200 Gold** | Penuai sabit bulan darah memutar |

### Sumber Pendapatan Koin Emas (Gold Inflow):
- Menyelesaikan stage baru: **+50 Gold** per stage.
- Menyelesaikan stage ulang (latihan): **+15 Gold**.
- Kemenangan duel 1v1 By1: **+75 Gold** (+20 Gold jika kalah/partisipasi).

---

## 3. Standarisasi Materi Kurikulum Berstandar W3Schools

Mengubah materi teori dari satu baris singkat menjadi penjelasan fungsi komprehensif ala W3Schools:
1. **Definisi & Alasan Penggunaan (Why & What):** Menjelaskan mengapa fitur bahasa tersebut diciptakan (misal: membedakan tipe data teks dan angka, atau mengapa memakai kamus label daripada nomor indeks array).
2. **Anatomi Sintaks:** Bedah struktur kode (seperti penggunaan kurung kurawal `{}` dan titik dua `:` pada dictionary).
3. **Relevansi Game Dunia Nyata:** Bagaimana fitur tersebut dipakai di game nyata (menyimpan HP musuh, status buff, inventaris item).
4. **Jebakan Pemula (Common Pitfalls):** Peringatan tegas mengenai kesalahan umum seperti mengakses key teks tanpa tanda kutip (`hero[hp]` vs `hero["hp"]`).

---

## 4. Hasil Verifikasi & Kualitas

- `oxlint`: **0 Errors, 0 Warnings** (seluruh unused imports dan parameter telah dibersihkan).
- `vite build`: **Sukses 100% dalam 2.63s** (semua 2124 modul terkompilasi rapi ke dalam bundle produksi `dist/`).
- `verify-arcade-pipeline.mjs`: **100/100 sprite aset terverifikasi di disk**, 8 Hero, 30 Senjata, 11 Monster, 45/45 stage petunjuk valid.
