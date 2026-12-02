# PixelCoder Arcade & Combat Animation Specification (v2.1)

**Penulis:** Sari (Technical Writer)  
**Status:** Approved & Implemented  
**Target Komponen:** Canvas Pertarungan 2D, Kurikulum Stage 1–15, Komponen Editor, dan UI Neobrutalisme Arcade.

---

## 1. Ringkasan Eksekutif

Menindaklanjuti arahan bahwa animasi pertarungan dan tema UI/UX sebelumnya masih terasa kaku serta musuh awal terlalu monoton (hanya slime), dokumen ini menetapkan spesifikasi teknis dan desain menyeluruh:
1. **Diferensiasi Gaya Senjata & Kelas Karakter:** Tiap jenis senjata (tongkat sihir, belati, sabit maut, pedang besar, katana, busur panah, halberd) memiliki kurva gerak (*easing*), sudut ayunan (*swing angle*), efek proyektil, dan partikel jejak (*trail VFX*) yang unik.
2. **Distribusi Monster Bertingkat Tiap Stage:** Menghilangkan kemunculan slime beruntun. Stage 1 dimulai dengan *Syntax Slime*, langsung diikuti *Null Goblin* di Stage 2, *Bit-Flip Bat* di Stage 3, hingga *Stack-Overflow Dragon* di Stage 15.
3. **Standar Hint Kurikulum Dua Bagian (Penjelasan + Kode):** Seluruh 45 stage (Python, C++, JavaScript) kini menyertakan penjelasan konseptual **ditambah contoh pola sintaks kode konkret** dengan dukungan rendering multiline (`whitespace-pre-wrap`).
4. **Tema UI/UX Retro Arcade Pixel:** Pengayaan elemen arcade kabinet (indikator *1P Ready / Insert Coin*, *High Score Marquee*, *Combo Counter*, dan tekstur *Scanline* retro pixel).

---

## 2. Matriks Gaya Animasi Senjata & Karakter

Karakter tidak lagi hanya mengayunkan pedang generik. Setiap kategori senjata memiliki logika visual dan titik koordinat tumpu baku:

| ID Senjata | Nama Senjata | Kategori / Gaya | Karakter Afinitas | Pola Animasi & Sudut Ayun (*Deg*) | Efek Proyektil & VFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `weapon_python_staff` | **Pythonic Arcane Staff** | `magic` (Tongkat Sihir) | Arcane PyMage (`hero_mage`) | Tongkat terangkat ke atas `-60°`, berpendar terang, lalu menembakkan bola energi sihir. | Meluncurkan bola proyektil sihir biru (`FX_ASSETS.projMagic`) dengan jejak partikel cyan `#3B82F6`. |
| `weapon_void_dagger` | **Twin Void Dagger** | `melee` (Belati / Dagger) | Byte Coder / Assassin | Langkah maju kilat (*shadow dash*) disusul tusukan ganda cepat (`-15° → +20° → -10° → +30°`). | Kilatan tebasan ungu gelap `#A855F7` dengan bonus kritikal tertinggi (+25%). |
| `weapon_boss_scythe` | **Null-Pointer Scythe** | `melee` (Sabit Maut) | All End-Game Classes | Angkatan lambat ke belakang `-110°` disusul tebasan sabit memutar `+85°` melingkari musuh. | Tebasan bulan sabit merah darah `#DC2626` berputar 360° yang menghancurkan armor lawan. |
| `weapon_iron_katana` | **Refactor Katana** | `melee` (Katana) | Byte Coder (`hero_coder`) | Tarikan pedang kilat (*Iaido slash*) dari sarung `-60°` meluncur cepat membelah hingga `+40°`. | Sinar tebasan putih tajam `#E2E8F0` dengan efek *motion blur*. |
| `weapon_olive_greatsword` | **Brutalist Greatsword** | `melee` (Pedang Besar) | Olive Sentinel (`hero_knight`) | Ayunan dua tangan berat `-75°` menghantam tanah secara vertikal hingga `+45°`. | Gelombang kejut tanah hijau olive `#7D8D39` disertai partikel debu melayang. |
| `weapon_flame_claymore` | **Compiler Flame Claymore** | `melee` (Claymore Api) | Olive Sentinel (`hero_knight`) | Penebasan diagonal berat membakar target dengan hentakan kuat. | Percikan api jingga menyala `#F97316` saat benturan terjadi. |
| `weapon_pixel_bow` | **Regex Longbow** | `ranged` (Busur Panah) | Regex Ranger (`hero_ranger`) | Posisi busur ditarik mundur `-22°`, jeda penahanan tali busur, lalu hentakan lepas proyektil. | Anak panah pixel kuning amber (`FX_ASSETS.projArrow`) melesat lurus menusuk titik lemah musuh. |
| `weapon_cpp_halberd` | **Pointer Halberd** | `melee` (Tombak Halberd) | Vanguard Classes | Tusukan tombak lurus memanjang ke depan dilanjutkan tebasan kapak atas. | Garis tebasan lurus indigo `#6366F1` dengan jangkauan serangan terpanjang di arena. |

---

## 3. Matriks Progresi Monster per Stage

Tidak ada lagi kebosanan visual di mana monster tingkat awal selalu berupa slime. Distribusi musuh diatur dinamis berdasarkan tingkat kesulitan stage:

```
[Stage 1] Syntax Slime       --> Pengenalan variabel & output
[Stage 2] Null Goblin         --> Percabangan awal & casting
[Stage 3] Bit-Flip Bat        --> Logika boolean & operator
[Stage 4] Loop Skeleton       --> Rantai percabangan kondisional
[Stage 5] Infinite-Loop Spider--> Mini-Boss Dunia 1 (Perulangan)
[Stage 6] Memory-Leak Golem   --> Struktur data list & array
[Stage 7] Segfault Wraith     --> Pointer & referensi memori
[Stage 8] Veteran Null Goblin --> Fungsi & parameter dinamis
[Stage 9] Armored Skeleton    --> Class & instansiasi objek
[Stage 10] Memory Colossus    --> Dungeon Crypt Boss
[Stage 11] Dread Webweaver    --> Exception & struktur lanjutan
[Stage 12] Prime Segfault     --> Polimorfisme & inheritance
[Stage 13-15] Dragon Boss     --> Apex Boss Obsidian Sanctum
```

### Detail Statistik Monster per Stage:

| Stage | Monster ID | Nama Monster | Tipe | Base HP | ATK | Konsep Coding Kelemahan |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| **1** | `slime_bug` | **Syntax Slime** | Normal | 60 | 12 | Variables, Types & Output |
| **2** | `goblin_glitch` | **Null Goblin** | Normal | 110 | 18 | Casting & Arithmetic Operations |
| **3** | `bat_bitflip` | **Bit-Flip Bat** | Flying | 85 | 15 | Operators & Boolean Truths |
| **4** | `skeleton_loop` | **Loop Skeleton** | Undead | 165 | 22 | Conditional If...Else Chains |
| **5** | `spider_infiniteloop` | **Infinite-Loop Spider** | **Mini-Boss** | 195 | 25 | Loops, Iteration & Break Points |
| **6** | `golem_memory` | **Memory-Leak Golem** | Armored | 250 | 28 | Lists, Methods & Collection Indexing |
| **7** | `wraith_segfault` | **Segfault Wraith** | Ghost | 290 | 32 | Dictionaries, Keys & Pointer Safety |
| **8** | `goblin_glitch` | **Veteran Null Goblin** | Elite | 110 (+scale) | 18 (+scale) | Functions, Return Values & *args |
| **9** | `skeleton_loop` | **Armored Loop Skeleton** | Elite | 165 (+scale) | 22 (+scale) | Lambda Expressions & Array Mapping |
| **10** | `golem_memory` | **Memory Golem Colossus** | **Crypt Boss** | 250 (+scale) | 28 (+scale) | Class Constructors & Method Scopes |
| **11** | `spider_infiniteloop` | **Dread Webweaver Spider** | Elite | 195 (+scale) | 25 (+scale) | Inheritance, Overriding & Super Calls |
| **12** | `wraith_segfault` | **Prime Segfault Wraith** | Spectre | 290 (+scale) | 32 (+scale) | Generators, Yield & Memory Bounds |
| **13** | `dragon_stack` | **Stack-Overflow Dragon** | Boss Phase 1 | 420 | 38 | Strings Formatting, Vectors & Templates |
| **14** | `dragon_stack` | **Stack-Overflow Dragon** | Boss Phase 2 | 420 (+scale) | 38 (+scale) | Exception Handling & Dynamic Allocation |
| **15** | `dragon_stack` | **Stack-Overflow Dragon** | **Apex Boss** | 500 (+scale) | 40 (+scale) | Capstone Full-Stack Architecture Mastery |

---

## 4. Standar Hint Kurikulum: Penjelasan + Contoh Pola Kode

Sesuai permintaan pengguna, **hint tidak boleh hanya berbentuk kalimat narasi abstrak**. Setiap hint harus memiliki dua komponen yang jelas:

1. **Bagian Penjelasan (`Penjelasan:`):** Ringkasan langkah konseptual apa yang perlu dilakukan.
2. **Bagian Pola Kode (`Contoh pola:`):** Cuplikan kode mini yang memperlihatkan struktur penulisan sintaks yang valid tanpa merusak tujuan latihan.

### Contoh Format Baku:
```
Penjelasan: Deklarasikan hero_name sebagai string dan hero_level sebagai integer, lalu panggil print() dua kali.
Contoh pola:
hero_name = "Aria"
hero_level = 1
print(hero_name)
print(hero_level)
```

### Penanganan Frontend:
Komponen `src/components/CodePlayground.jsx` telah dilengkapi dengan kelas Tailwind `whitespace-pre-wrap leading-relaxed` pada wadah hint, sehingga format multiline dan indentasi kode tampil rapi di layar pengguna.

---

## 5. Panduan Desain UI/UX Retro Arcade Pixel

Untuk memperkuat identitas *retro arcade*, antarmuka PixelCoder mengadopsi prinsip desain berikut:

1. **Arcade Status Header:**
   - Menampilkan label arcade ikonik seperti `1P READY`, `CREDIT: 00`, dan `HIGH SCORE` di area navigasi dan arena pertempuran.
   - Pemanfaatan font retro `Press Start 2P` untuk badge angka dan status pertarungan.

2. **Overlay CRT Scanlines (Opsional / Terintegrasi):**
   - Efek garis pemindaian halus (`arcade-scanlines`) yang memberikan ilusi monitor tabung retro tanpa mengganggu keterbacaan teks kode editor.

3. **Efek Suara 8-Bit Web Audio:**
   - Nada sintetis square wave untuk ayunan senjata (slash), tembakan sihir (pew), serangan kritikal (high chime), dan kegagalan kompilasi (low buzz).

4. **Damage & Combo Popups:**
   - Angka damage melayang dengan pembesaran skala saat `CRIT!` dan hitungan kombo beruntun bertambah saat stage diselesaikan tanpa menggunakan hint.

---

## 6. Daftar Verifikasi & Handoff Tim

- [x] **Kurikulum (`src/data/syllabus.js`):** Seluruh 45 stage telah diperbarui dengan hint berkode dan lolos tes otomatis 45/45.
- [x] **Distribusi Monster (`src/data/gameCatalog.js`):** Pemetaan monster per stage telah diubah dari variasi slime berulang menjadi progresi bertingkat (Stage 1 Slime, Stage 2 Goblin, Stage 3 Bat, dst.).
- [x] **Rendering Hint (`src/components/CodePlayground.jsx`):** Penambahan `whitespace-pre-wrap` memastikan kode di dalam hint tidak terpotong atau menyatu.
- [x] **Kompilasi & Lint:** `npm run lint` dan `npm run build` lulus tanpa kesalahan (0 error, 0 warning).
