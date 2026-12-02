/**
 * Bilingual translations (Indonesian & English) for all 45 curriculum stages + NPC dialogue pacing.
 * Selecting ID guarantees 100% pure Indonesian prose; selecting EN guarantees 100% pure English prose.
 */

const STAGE_ID_MAP = {
  python: {
    1: {
      title: 'Variabel & Cetak Output',
      theory: 'Variabel digunakan untuk menyimpan nilai data di memori program (seperti teks nama atau angka level pahlawan). Fungsi print() digunakan untuk mencetak dan menampilkan data tersebut ke layar konsol terminal sehingga pemain atau programmer dapat melihat hasilnya.',
      question: 'Buat variabel hero_name = "Aria" dan hero_level = 1, lalu cetak keduanya pada baris terpisah memakai print().',
      hintExplanation: 'Deklarasikan hero_name sebagai teks string dan hero_level sebagai angka bulat, lalu panggil print() dua kali.',
    },
    2: {
      title: 'Angka & Konversi Tipe',
      theory: 'Dalam pemrograman, komputer membedakan teks (string) dan angka (integer/float). Fungsi int() berguna mengubah teks angka seperti "80" menjadi bilangan bulat sejati agar dapat dioperasikan dengan perkalian atau penjumlahan matematika game.',
      question: 'Ubah mana_str = "80" menjadi bilangan bulat, kalikan 2, simpan ke total_mana, lalu cetak total_mana.',
      hintExplanation: 'Konversi mana_str menjadi integer memakai int(), kalikan 2, simpan di total_mana, lalu print(total_mana).',
    },
    3: {
      title: 'Operator & Nilai Boolean',
      theory: 'Operator perbandingan (==, !=, >, <, >=, <=) mengevaluasi kondisi logika matematika dan menghasilkan nilai boolean True atau False. Sangat penting dalam game logic untuk menentukan apakah pemain masih hidup atau koin cukup untuk membeli item.',
      question: 'Diketahui player_gold = 150 dan sword_cost = 120. Hitung remaining_gold = player_gold - sword_cost dan can_afford_potion = remaining_gold >= 50, lalu cetak keduanya.',
      hintExplanation: 'Kurangi player_gold dengan sword_cost untuk remaining_gold, cek remaining_gold >= 50, lalu cetak.',
    },
    4: {
      title: 'Percabangan If...Else',
      theory: 'Percabangan if, elif, dan else mengarahkan alur eksekusi logika kode berdasarkan kondisi tertentu (misal: jika HP <= 0 maka kalah, jika <= 50 maka marah). Blok kode di bawahnya wajib menjorok (indentasi spasi) agar dikenali sebagai bagian percabangan.',
      question: 'Buat fungsi evaluate_boss(boss_hp): kembalikan "Defeated" jika <= 0, "Enraged" jika <= 50, selain itu "Fighting". Cetak evaluate_boss(35).',
      hintExplanation: 'Susun blok if boss_hp <= 0, elif boss_hp <= 50, dan else di dalam fungsi evaluate_boss lalu cetak hasilnya.',
    },
    5: {
      title: 'Perulangan For & Range',
      theory: 'Fungsi range(awal, batas, langkah) membangkitkan urutan angka dari awal hingga batas - 1.',
      question: 'Gunakan perulangan for dengan range() untuk mencetak semua angka genap dari 2 sampai 10 pada baris terpisah.',
      hintExplanation: 'Pakai range(2, 11, 2) supaya loop berjalan dari 2 hingga 10 dengan loncatan 2.',
    },
    6: {
      title: 'List & Metode .append()',
      theory: 'List menyimpan daftar elemen berurutan yang dapat ditambah menggunakan metode .append().',
      question: 'Diketahui inventory = ["potion", "shield"], tambahkan "sword" memakai .append() lalu cetak inventory.',
      hintExplanation: 'Panggil inventory.append("sword") lalu jalankan print(inventory).',
    },
    7: {
      title: 'Dictionary & Key Akses',
      theory: 'Dictionary (kamus) berfungsi menyimpan data terstruktur dalam pasangan key:value. Berbeda dengan list yang memakai indeks angka, dictionary memakai label teks unik (seperti "name" atau "hp") sehingga ideal untuk memodelkan atribut pahlawan RPG. Key teks wajib diapit tanda kutip saat diakses: hero["hp"].',
      question: 'Buat hero = {"name": "Pixel", "hp": 100} lalu cetak hero["hp"].',
      hintExplanation: 'Definisikan hero = {"name": "Pixel", "hp": 100} lengkap di atas, lalu cetak nilainya memakai kutip: print(hero["hp"]) (bukan hero[hp]).',
    },
    8: {
      title: 'Fungsi & Parameter *args',
      theory: 'Parameter *args mengumpulkan berapa pun jumlah argumen posisi ke dalam sebuah tuple.',
      question: 'Definisikan sum_all(*nums) yang mengembalikan sum(nums). Cetak hasil sum_all(10, 20, 30).',
      hintExplanation: 'Buat fungsi def sum_all(*nums): dengan return sum(nums), lalu cetak sum_all(10, 20, 30).',
    },
    9: {
      title: 'Lambda & Fungsi Map',
      theory: 'lambda menulis fungsi singkat satu baris yang sering dipadukan dengan map() untuk memproses seluruh elemen list.',
      question: 'Diketahui nums = [1, 2, 3], gunakan map() dengan lambda untuk menggandakan setiap angka, ubah jadi list(), dan cetak.',
      hintExplanation: 'Pakai list(map(lambda x: x * 2, nums)) lalu cetak hasilnya.',
    },
    10: {
      title: 'Class & Konstruktor __init__',
      theory: 'Class membungkus atribut dan fungsi. Metode __init__(self) otomatis dijalankan saat objek dibuat.',
      question: 'Buat class Knight dengan __init__(self) yang mengisi self.atk = 50. Buat objek knight = Knight() lalu print(knight.atk).',
      hintExplanation: 'Definisikan class Knight dengan def __init__(self): self.atk = 50, lalu instansiasi knight = Knight().',
    },
    11: {
      title: 'Pewarisan Class (Inheritance)',
      theory: 'Class anak dapat mewarisi sifat class induk melalui penulisan class Child(Parent).',
      question: 'Buat class Hero(Entity) yang mewarisi Entity, buat objek Hero(), lalu cetak "Inherited".',
      hintExplanation: 'Tulis class Hero(Entity): pass, instansiasi Hero(), lalu panggil print("Inherited").',
    },
    12: {
      title: 'Generator & Kata Kunci Yield',
      theory: 'Fungsi generator menggunakan yield untuk menghasilkan nilai satu per satu tanpa memboroskan memori.',
      question: 'Tulis generator yield_mana() yang me-yield 10 lalu 20. Loop hasilnya dengan for dan cetak tiap nilai.',
      hintExplanation: 'Isi yield_mana() dengan yield 10 dan yield 20, lalu iterasi memakai perulangan for.',
    },
    13: {
      title: 'Format String F-String',
      theory: 'f-string menyisipkan nilai variabel langsung ke dalam teks memakai tanda kurung kurawal {}.',
      question: 'Diketahui checkpoint = "SAVE_POINT" dan stage = 13, susun label = f"{checkpoint}_{stage}" lalu cetak label.',
      hintExplanation: 'Tambahkan huruf f sebelum tanda kutip: label = f"{checkpoint}_{stage}" lalu cetak label.',
    },
    14: {
      title: 'Keamanan Try...Except',
      theory: 'Blok try dan except menangkap error runtime seperti pembagian nol agar program tidak langsung crash.',
      question: 'Bungkus x = 10 / 0 ke dalam blok try, tangkap ZeroDivisionError di except, dan cetak "Shield Protected".',
      hintExplanation: 'Letakkan x = 10 / 0 di try:, lalu tangani except ZeroDivisionError: print("Shield Protected").',
    },
    15: {
      title: 'Bos Akhir: Stack-Overflow Dragon',
      theory: 'Gabungkan penjumlahan list sum(), logika if, dan fungsi untuk menjatuhkan penjaga terakhir istana.',
      question: 'Diketahui attacks = [40, 60, 80] dan boss_hp = 180, cek jika sum(attacks) >= boss_hp lalu cetak "Boss Defeated".',
      hintExplanation: 'Periksa kondisi sum(attacks) >= boss_hp lalu cetak "Boss Defeated".',
    },
  },
  cpp: {
    1: {
      title: 'Sintaks Dasar & Cout',
      theory: 'Eksekusi C++ dimulai dari fungsi main(). Gunakan std::cout bersama << untuk menampilkan keluaran.',
      question: 'Cetak teks "Ready Player 1" diikuti endl menggunakan cout di dalam fungsi main().',
      hintExplanation: 'Tulis cout << "Ready Player 1" << endl; tepat sebelum return 0;.',
    },
    2: {
      title: 'Tipe Data & Aritmetika',
      theory: 'C++ mewajibkan deklarasi tipe variabel secara eksplisit seperti int, double, char, dan bool.',
      question: 'Deklarasikan int shields = 50; dan double shieldMultiplier = 1.5; lalu cetak hasil shields * shieldMultiplier.',
      hintExplanation: 'Kalikan shields dengan shieldMultiplier lalu tampilkan memakai cout << ... << endl;.',
    },
    3: {
      title: 'Operator & Ekspresi',
      theory: 'Simpan hasil operasi ke variabel bertipe jelas dan rangkai keluaran << pada cout.',
      question: 'Diketahui baseAtk = 20 dan buff = 15, simpan penjumlahannya di int finalAtk dan cetak "Attack: " diikuti finalAtk.',
      hintExplanation: 'Hitung int finalAtk = baseAtk + buff; lalu cetak cout << "Attack: " << finalAtk << endl;.',
    },
    4: {
      title: 'Percabangan If...Else',
      theory: 'Gunakan if, else if, dan else untuk mengatur percabangan kondisi program di C++.',
      question: 'Diketahui int durability = 25, cetak "Pristine" jika > 50, else if >= 20 cetak "Worn", selain itu "Broken".',
      hintExplanation: 'Susun rantai if (durability > 50) ... else if (durability >= 20) ... else ... lalu cetak.',
    },
    5: {
      title: 'Perulangan For & Total',
      theory: 'for (int i = 1; i <= 5; i++) menjalankan blok kode berulang kali secara pasti.',
      question: 'Gunakan loop for dari 1 sampai 5 untuk menjumlahkan ke totalSum, lalu cetak totalSum.',
      hintExplanation: 'Di dalam for (int i = 1; i <= 5; i++), lakukan totalSum += i; lalu cetak dengan cout.',
    },
    6: {
      title: 'Array & Indeks Nol',
      theory: 'Elemen array dimulai dari indeks ke-0 (arr[0] elemen pertama, arr[1] elemen kedua).',
      question: 'Deklarasikan int gems[3] = {10, 20, 30}; dan cetak gems[1] memakai cout.',
      hintExplanation: 'Ambil elemen kedua pada gems memakai indeks [1] lalu kirim ke cout.',
    },
    7: {
      title: 'Referensi & Alias Memori',
      theory: 'Tipe referensi (&) bertindak sebagai nama lain (alias) langsung dari variabel yang sudah ada.',
      question: 'Buat int mana = 100; dan referensi int& ref = mana;. Cetak nilai ref.',
      hintExplanation: 'Deklarasikan int& ref = mana; lalu cetak dengan cout << ref << endl;.',
    },
    8: {
      title: 'Pointer & Dereference',
      theory: 'Pointer (*) menyimpan alamat memori (&var). Gunakan *ptr untuk membaca nilai aslinya.',
      question: 'Diketahui int hp = 50;, simpan alamat &hp ke int* ptr dan cetak *ptr.',
      hintExplanation: 'Tulis int* ptr = &hp; lalu cetak nilai yang ditunjuk memakai *ptr.',
    },
    9: {
      title: 'Pass by Reference Fungsi',
      theory: 'Mengirim parameter sebagai int& target membuat fungsi dapat mengubah isi variabel pemanggil secara langsung.',
      question: 'Buat fungsi void heal(int& hp) yang menambah 25 ke hp. Panggil heal(p) pada int p = 75 lalu cetak p.',
      hintExplanation: 'Tulis hp += 25; di fungsi heal(int& hp), panggil heal(p); lalu cetak p.',
    },
    10: {
      title: 'Class & Method Publik',
      theory: 'Class menyatukan data serta fungsi anggota di bawah kontrol akses public:.',
      question: 'Buat class Hero dengan method publik int attack() yang mengembalikan 40. Buat Hero h; lalu cetak h.attack().',
      hintExplanation: 'Beri label public: pada class Hero, buat int attack() { return 40; }, lalu cetak h.attack().',
    },
    11: {
      title: 'Konstruktor Class',
      theory: 'Konstruktor bernama sama persis dengan class dan otomatis mengatur nilai awal objek.',
      question: 'Tambahkan konstruktor Game() pada class Game yang mengisi score = 999. Buat Game g; dan cetak g.score.',
      hintExplanation: 'Di bawah public: buat int score; dan Game() { score = 999; }.',
    },
    12: {
      title: 'Polimorfisme Virtual & Override',
      theory: 'Kata kunci virtual dan override mengizinkan class turunan menimpa perilaku class dasar.',
      question: 'Override virtual void strike() di class Paladin untuk mencetak "Virtual Sword Attack" lalu panggil.',
      hintExplanation: 'Tulis void strike() override { cout << "Virtual Sword Attack" << endl; } lalu panggil.',
    },
    13: {
      title: 'Vector Dinamis & push_back',
      theory: 'std::vector<T> dapat bertambah ukuran otomatis dengan .push_back() dan dihitung lewat .size().',
      question: 'Buat vector<int> v;, tambahkan push_back(1) dan push_back(2), lalu cetak v.size().',
      hintExplanation: 'Panggil v.push_back(1); dan v.push_back(2); lalu cetak v.size().',
    },
    14: {
      title: 'Template Generik C++',
      theory: 'template <typename T> memungkinkan satu fungsi bekerja untuk berbagai tipe data secara aman.',
      question: 'Tulis template <typename T> T maxVal(T a, T b) yang mengembalikan nilai lebih besar. Cetak maxVal(15, 25).',
      hintExplanation: 'Gunakan kondisi (a > b) ? a : b; di dalam template maxVal lalu cetak maxVal(15, 25).',
    },
    15: {
      title: 'Bos Akhir: Stack-Overflow Dragon',
      theory: 'Pengelolaan memori heap yang aman selalu memasangkan alokasi new dengan pembebasan delete.',
      question: 'Alokasikan int* buf = new int(64);, bebaskan dengan delete buf;, lalu cetak "Memory Secure".',
      hintExplanation: 'Tulis int* buf = new int(64); lalu delete buf; dan cetak "Memory Secure".',
    },
  },
  javascript: {
    1: {
      title: 'Console, Let & Const',
      theory: 'Gunakan const untuk nilai tetap yang tidak diubah ulang dan let untuk nilai yang bisa berubah.',
      question: 'Deklarasikan const gameTitle = "Pixel Quest" dan let stage = 1, lalu panggil console.log(gameTitle, stage).',
      hintExplanation: 'Buat kedua variabel tersebut lalu cetak sekaligus lewat console.log(gameTitle, stage).',
    },
    2: {
      title: 'Template Literal Backtick',
      theory: 'Teks berpagar backtick (`...`) mendukung penyisipan ekspresi JS langsung memakai ${ekspresi}.',
      question: 'Diketahui quest = "dragon hunt" dan reward = 500, buat const summary = `Quest: ${quest.toUpperCase()} | Reward: ${reward} Gold` dan cetak.',
      hintExplanation: 'Pakai backtick (`) beserta ${quest.toUpperCase()} dan ${reward}, lalu console.log(summary).',
    },
    3: {
      title: 'Arrow Function Ringkas',
      theory: 'Arrow function (a, b) => ... menulis fungsi ringkas dengan kembalian langsung.',
      question: 'Buat const calculateXP = (base, multiplier) => base * multiplier; lalu cetak calculateXP(100, 2.5).',
      hintExplanation: 'Definisikan fungsi panah calculateXP lalu cetak hasilnya ke console.log.',
    },
    4: {
      title: 'Penyaringan Array .filter()',
      theory: 'Metode .filter() menghasilkan array baru berisi item yang lolos kondisi bernilai true.',
      question: 'Diketahui inventory = [12, 5, 20, 8, 30], gunakan .filter() menyimpan angka >= 10 di rareItems dan cetak JSON.stringify(rareItems).',
      hintExplanation: 'Saring memakai inventory.filter(x => x >= 10) lalu bungkus console.log(JSON.stringify(rareItems)).',
    },
    5: {
      title: 'Destrukturisasi Objek',
      theory: 'Destrukturisasi { key1, key2 } membongkar properti objek langsung menjadi konstanta.',
      question: 'Ambil properti name dan weapon dari character = { name: "Byte", health: 100, weapon: "Pixel Blade" } lalu cetak keduanya.',
      hintExplanation: 'Tulis const { name, weapon } = character; kemudian panggil console.log(name, weapon);.',
    },
    6: {
      title: 'Operator Spread (...)',
      theory: 'Operator spread (...) menyebarkan isi array ke dalam array gabungan baru.',
      question: 'Gabungkan arr1 = [1, 2] dan arr2 = [3, 4] memakai spread (...) ke dalam merged lalu cetak merged.',
      hintExplanation: 'Susun const merged = [...arr1, ...arr2]; lalu panggil console.log(merged);.',
    },
    7: {
      title: 'Promise Asinkron',
      theory: 'Promise merepresentasikan hasil operasi asinkron yang dapat ditangani pada blok .then().',
      question: 'Selesaikan Promise dengan nilai "Loaded" dan cetak hasil akhirnya memakai .then().',
      hintExplanation: 'Jalankan Promise.resolve("Loaded").then((val) => console.log(val));.',
    },
    8: {
      title: 'Alur Async / Await',
      theory: 'Fungsi bertanda async selalu mengembalikan Promise yang bisa ditunggu hasilnya.',
      question: 'Buat async function loadGame() yang mengembalikan "Game Active". Tangani hasilnya dan cetak ke console.',
      hintExplanation: 'Tulis async function loadGame() { return "Game Active"; } lalu panggil .then(console.log).',
    },
    9: {
      title: 'Serialisasi JSON.stringify',
      theory: 'JSON.stringify() mengubah objek JavaScript menjadi string JSON siap simpan atau kirim ke API.',
      question: 'Diketahui save = { stage: 9, saved: true }, ubah ke JSON string dengan JSON.stringify(save) dan cetak.',
      hintExplanation: 'Panggil langsung console.log(JSON.stringify(save));.',
    },
    10: {
      title: 'Pola Event & Callback',
      theory: 'Fungsi handler event menerima data bonus dan mengembalikan payload atau teks terformat.',
      question: 'Buat function triggerStrike(bonus) yang mengembalikan `Button Clicked: XP +${bonus}`. Cetak triggerStrike(50).',
      hintExplanation: 'Kembalikan string template dari triggerStrike(bonus) lalu cetak triggerStrike(50).',
    },
    11: {
      title: 'Reduksi Total Array .reduce()',
      theory: 'Metode .reduce((acc, n) => acc + n, 0) melipat seluruh isi array menjadi satu nilai akhir.',
      question: 'Diketahui hits = [25, 35, 40], hitung total damage memakai .reduce() lalu cetak hasilnya.',
      hintExplanation: 'Gunakan hits.reduce((sum, dmg) => sum + dmg, 0) kemudian cetak totalnya.',
    },
    12: {
      title: 'Koleksi Unik Set',
      theory: 'Struktur Set otomatis membuang nilai duplikat dan memiliki properti .size untuk jumlah item.',
      question: 'Buat const uniqueIds = new Set([1, 1, 2, 3]); dan cetak uniqueIds.size.',
      hintExplanation: 'Instansiasi new Set([1, 1, 2, 3]) lalu panggil console.log(uniqueIds.size);.',
    },
    13: {
      title: 'Pencocokan Pola RegExp',
      theory: 'Ekspresi reguler /pola/i.test(teks) mengecek kecocokan pola tanpa membedakan huruf besar-kecil.',
      question: 'Uji pola /pixel/i terhadap "PixelCoder" memakai .test() lalu cetak hasil boolean-nya.',
      hintExplanation: 'Jalankan console.log(/pixel/i.test("PixelCoder"));.',
    },
    14: {
      title: 'Class ES6 & Renderer',
      theory: 'Class ES6 merapikan entitas game dengan konstruktor dan method.',
      question: 'Buat class Renderer dengan method render(fps) yang mengembalikan `Canvas Render ${fps}FPS`. Cetak new Renderer().render(60).',
      hintExplanation: 'Tulis method render(fps) di dalam class Renderer lalu cetak new Renderer().render(60).',
    },
    15: {
      title: 'Bos Akhir: Stack-Overflow Dragon',
      theory: 'Padukan fungsi murni, .reduce(), dan logika batas kerusakan untuk menjatuhkan boss terakhir.',
      question: 'Buat function gameLoop(strikes) yang mengembalikan "Victory: Coding Master!" bila total damage >= 200. Cetak gameLoop([80, 70, 60]).',
      hintExplanation: 'Hitung total array strikes dengan .reduce() dan kembalikan teks kemenangan saat >= 200.',
    },
  },
};

export function getLocalizedStage(stage, trackId, lang = 'id') {
  if (!stage) return stage;
  const code = lang === 'en' ? 'en' : 'id';
  if (code === 'en') {
    // Keep English stage text clean and convert any Indonesian hintExplanation to pure English
    const hintEnMap = {
      python: {
        1: 'Declare hero_name as a string and hero_level as an integer, then print both lines.',
        2: 'Cast mana_str with int(), multiply by 2, store in total_mana, and print it.',
        3: 'Subtract sword_cost from player_gold for remaining_gold, check >= 50, and print both.',
        4: 'Write an if / elif / else chain inside evaluate_boss(boss_hp) and print evaluate_boss(35).',
        5: 'Use range(2, 11, 2) with step 2 inside a for loop and print each value.',
        6: 'Call inventory.append("sword") then print(inventory).',
        7: 'Define hero = {"name": "Pixel", "hp": 100} and access the key with quotes: hero["hp"].',
        8: 'Use *nums in sum_all(*nums) to return sum(nums), then print sum_all(10, 20, 30).',
        9: 'Wrap map(lambda x: x * 2, nums) in list() and print the result.',
        10: 'Define class Knight with __init__(self) setting self.atk = 50, then print Knight().atk.',
        11: 'Create class Hero(Entity):, instantiate Hero(), and print("Inherited").',
        12: 'Use yield 10 and yield 20 inside yield_mana(), then iterate with a for loop.',
        13: 'Prefix the string with f and interpolate {checkpoint} and {stage}.',
        14: 'Put x = 10 / 0 inside try: and catch ZeroDivisionError to print "Shield Protected".',
        15: 'Check whether sum(attacks) >= boss_hp and print "Boss Defeated".',
      },
      cpp: {
        1: 'Stream "Ready Player 1" and endl into cout before return 0;.',
        2: 'Multiply shields by shieldMultiplier and print with cout.',
        3: 'Compute int finalAtk = baseAtk + buff; then stream "Attack: " << finalAtk << endl.',
        4: 'Chain if (durability > 50), else if (durability >= 20), and else branches.',
        5: 'Loop int i from 1 to 5 adding to totalSum, then output totalSum.',
        6: 'Access element at zero-based index 1 using gems[1].',
        7: 'Declare int& ref = mana; and print ref to cout.',
        8: 'Create int* ptr = &hp; and dereference *ptr to cout.',
        9: 'Mutate hp += 25 inside void heal(int& hp), call heal(p), and print p.',
        10: 'Add public: section in class Hero with int attack() returning 40.',
        11: 'Write public constructor Game() assigning score = 999.',
        12: 'Define void strike() override printing "Virtual Sword Attack".',
        13: 'Call v.push_back(1); and v.push_back(2); then print v.size().',
        14: 'Return (a > b) ? a : b; inside template maxVal<T>.',
        15: 'Allocate with new int(64), call delete buf;, and output "Memory Secure".',
      },
      javascript: {
        1: 'Pass both gameTitle and stage separated by a comma to console.log().',
        2: 'Use backticks with ${quest.toUpperCase()} and ${reward} inside summary.',
        3: 'Declare const calculateXP = (base, multiplier) => base * multiplier;.',
        4: 'Filter with inventory.filter(x => x >= 10) then log JSON.stringify(rareItems).',
        5: 'Destructure const { name, weapon } = character; and log both.',
        6: 'Combine [...arr1, ...arr2] into merged and log it.',
        7: 'Resolve Promise.resolve("Loaded") and log inside .then().',
        8: 'Declare async function loadGame() returning "Game Active" and log the resolved value.',
        9: 'Convert save object to text via JSON.stringify(save).',
        10: 'Return template literal from triggerStrike(bonus) and log triggerStrike(50).',
        11: 'Sum hits using .reduce((sum, dmg) => sum + dmg, 0).',
        12: 'Instantiate new Set([1, 1, 2, 3]) and log uniqueIds.size.',
        13: 'Call /pixel/i.test("PixelCoder") inside console.log().',
        14: 'Add render(fps) method inside class Renderer and log new Renderer().render(60).',
        15: 'Sum strikes with .reduce() and return "Victory: Coding Master!" when >= 200.',
      },
    };
    const [theoryDesc, theoryCode] = String(stage.theory || '').split('\n\n');
    return {
      ...stage,
      theoryExplanation: theoryDesc || stage.theory,
      theoryCode: theoryCode || stage.solution,
      hintExplanation: hintEnMap[trackId]?.[stage.stageNumber] || stage.hintExplanation,
    };
  }

  const tr = STAGE_ID_MAP[trackId]?.[stage.stageNumber];
  const [, theoryCode] = String(stage.theory || '').split('\n\n');
  if (!tr) {
    return {
      ...stage,
      theoryExplanation: stage.theory,
      theoryCode: theoryCode || stage.solution,
    };
  }

  return {
    ...stage,
    title: tr.title,
    theoryExplanation: tr.theory,
    theoryCode: theoryCode || stage.solution,
    theory: theoryCode ? `${tr.theory}\n\n${theoryCode}` : tr.theory,
    question: tr.question,
    hintExplanation: tr.hintExplanation,
  };
}

/**
 * Builds conversational 3-page NPC dialogue scripts for each Overworld stage.
 */
export function buildNpcDialogues(localizedStage, monster, lang = 'id') {
  const isEn = lang === 'en';
  const stageNum = localizedStage.stageNumber;
  const monName = monster.name;

  return {
    mentor: {
      npcKind: 'mentor',
      speaker: isEn ? 'Sage Eldrin' : 'Sage Eldrin',
      roleTitle: isEn ? `Master of Stage ${stageNum}` : `Guru Materi Stage ${stageNum}`,
      concept: localizedStage.title,
      pages: isEn
        ? [
            {
              text: `Welcome, traveler! Before facing ${monName} up ahead, let's talk about "${localizedStage.title}". ${localizedStage.theoryExplanation}`,
              codeSnippet: '',
            },
            {
              text: `Take a close look at how this syntax pattern looks in real code so your strike hits cleanly without counter-attacks:`,
              codeSnippet: localizedStage.theoryCode || localizedStage.hintCode,
            },
            {
              text: `Keep walking east past Blacksmith Torin's forge! When you meet ${monName}, solve the coding mission to unleash your class weapon's strike.`,
              codeSnippet: '',
            },
          ]
        : [
            {
              text: `Selamat datang, petualang! Sebelum menghadapi ${monName} di depan, mari kita pahami dulu materi "${localizedStage.title}". ${localizedStage.theoryExplanation}`,
              codeSnippet: '',
            },
            {
              text: `Perhatikan baik-baik pola penulisan kodenya di bawah ini supaya jurus senjatamu langsung menembus pertahanan lawan:`,
              codeSnippet: localizedStage.theoryCode || localizedStage.hintCode,
            },
            {
              text: `Lanjutkan perjalananmu ke kanan melewati Pandai Besi Torin! Saat bertemu ${monName}, selesaikan tantangan koding untuk melepaskan seranganmu.`,
              codeSnippet: '',
            },
          ],
    },
    blacksmith: {
      npcKind: 'blacksmith',
      speaker: isEn ? 'Blacksmith Torin' : 'Pandai Besi Torin',
      roleTitle: isEn ? 'Class-Locked Forge & Supply' : 'Penempa Senjata & Armor Epik',
      concept: isEn ? 'Weapons, Armor & Healing' : 'Perlengkapan Kelas & Bekal',
      pages: isEn
        ? [
            {
              text: `Need sharper steel or dark-fantasy Dragonscale armor? Remember: Swordsmen wield Swords, Reapers wield Scythes, Rangers wield Bows, and Mages channel Staffs!`,
              codeSnippet: '',
            },
            {
              text: `Common weapons deal clean crisp hits, while Rare, Epic & Legendary gear ignite fierce flames, lightning storms, and phantom strikes! First chat per stage restores +25 HP or packs 1 Potion.`,
              codeSnippet: '',
            },
          ]
        : [
            {
              text: `Butuh senjata tajam atau zirah sisik naga? Ingat aturan kesatria: tiap kelas hanya memakai senjatanya sendiri — Swordsman khusus Pedang, Reaper khusus Sabit, Ranger khusus Busur, dan Mage khusus Tongkat!`,
              codeSnippet: '',
            },
            {
              text: `Senjata Biasa menebas dengan bersih, sedangkan senjata Epik & Luar Biasa menyalakan efek api, petir, hingga ledakan gerhana! Bicara pertamamu di stage ini juga memulihkan +25 HP atau menambah Potion.`,
              codeSnippet: '',
            },
          ],
    },
    oracle: {
      npcKind: 'mentor',
      speaker: isEn ? 'Oracle Lyra' : 'Oracle Lyra',
      roleTitle: isEn ? 'Battle Scout' : 'Pengintai Taktik Lawan',
      concept: `${monName} · HP ${monster.maxHp}`,
      pages: isEn
        ? [
            {
              text: `Careful! ${monName} waits just ahead blocking the gate! Your battle mission will ask you to:`,
              codeSnippet: '',
            },
            {
              text: `${localizedStage.question}\n\nSecret tip: ${localizedStage.hintExplanation}`,
              codeSnippet: localizedStage.hintCode,
            },
          ]
        : [
            {
              text: `Hati-hati! ${monName} sedang menjaga jalur tepat di depanmu! Saat bertarung nanti, misimu adalah:`,
              codeSnippet: '',
            },
            {
              text: `${localizedStage.question}\n\nBocoran taktik: ${localizedStage.hintExplanation}`,
              codeSnippet: localizedStage.hintCode,
            },
          ],
    },
  };
}
