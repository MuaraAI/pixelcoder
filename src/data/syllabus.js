export const SYLLABUS_TRACKS = {
  "python": {
    "id": "python",
    "name": "Python",
    "badgeCode": "PY",
    "tagline": "Clean, dynamic scripting for logic mages and automation.",
    "color": "#3B82F6",
    "badgeClass": "bg-[#1E3A8A]/70 text-[#93C5FD] border-[#3B82F6]",
    "stages": [
      {
        "stageNumber": 1,
        "title": "Variables & Print",
        "xp": 100,
        "concept": "w3schools: Python Variables",
        "theory": "Variables store values on assignment without explicit type declarations.\n\nhero = \"Aria\"\nlevel = 1\nprint(hero)\nprint(level)",
        "question": "Create hero_name = \"Aria\" and hero_level = 1, then print both on separate lines using print().",
        "hint": "Penjelasan: Deklarasikan hero_name sebagai string dan hero_level sebagai integer, lalu panggil print() dua kali.\nContoh pola:\nhero_name = \"Aria\"\nhero_level = 1\nprint(hero_name)\nprint(hero_level)",
        "starterCode": "# Create hero_name and hero_level below:\n\n",
        "solution": "hero_name = \"Aria\"\nhero_level = 1\nprint(hero_name)\nprint(hero_level)",
        "expectedOutput": "Aria\n1",
        "checks": [
          {
            "name": "Assign hero_name = \"Aria\"",
            "type": "regex",
            "pattern": "hero_name\\s*=\\s*[\"']Aria[\"']"
          },
          {
            "name": "Assign hero_level = 1",
            "type": "regex",
            "pattern": "hero_level\\s*=\\s*1\\b"
          },
          {
            "name": "Print both variables",
            "type": "regex",
            "pattern": "print\\s*\\(\\s*hero_name\\s*\\)[\\s\\S]*print\\s*\\(\\s*hero_level\\s*\\)"
          }
        ],
        "hintExplanation": "Deklarasikan hero_name sebagai string dan hero_level sebagai integer, lalu panggil print() dua kali.",
        "hintCode": "hero_name = \"Aria\"\nhero_level = 1\nprint(hero_name)\nprint(hero_level)"
      },
      {
        "stageNumber": 2,
        "title": "Numbers & Casting",
        "xp": 120,
        "concept": "w3schools: Python Casting",
        "theory": "Use int(), float(), and str() to convert between numeric and text types.\n\nscore_str = \"250\"\nscore = int(score_str) + 50\nprint(score)  # 300",
        "question": "Convert mana_str = \"80\" to an integer, multiply by 2, store in total_mana, and print total_mana.",
        "hint": "Penjelasan: Konversi mana_str ke integer memakai int(), kalikan 2, lalu simpan ke total_mana.\nContoh pola:\nmana_str = \"80\"\ntotal_mana = int(mana_str) * 2\nprint(total_mana)",
        "starterCode": "mana_str = \"80\"\n# Convert and double it:\n",
        "solution": "mana_str = \"80\"\ntotal_mana = int(mana_str) * 2\nprint(total_mana)",
        "expectedOutput": "160",
        "checks": [
          {
            "name": "Cast mana_str with int()",
            "type": "regex",
            "pattern": "int\\s*\\(\\s*mana_str\\s*\\)"
          },
          {
            "name": "Compute total_mana",
            "type": "regex",
            "pattern": "total_mana\\s*="
          },
          {
            "name": "Print total_mana",
            "type": "regex",
            "pattern": "print\\s*\\(\\s*total_mana\\s*\\)"
          }
        ],
        "hintExplanation": "Konversi mana_str ke integer memakai int(), kalikan 2, lalu simpan ke total_mana.",
        "hintCode": "mana_str = \"80\"\ntotal_mana = int(mana_str) * 2\nprint(total_mana)"
      },
      {
        "stageNumber": 3,
        "title": "Operators & Booleans",
        "xp": 150,
        "concept": "w3schools: Python Operators",
        "theory": "Comparison operators (==, !=, >, <, >=, <=) evaluate to True or False.\n\ngold = 40\ncan_buy = gold >= 50  # False",
        "question": "Given player_gold = 150 and sword_cost = 120, compute remaining_gold = player_gold - sword_cost and can_afford_potion = remaining_gold >= 50. Print both.",
        "hint": "Penjelasan: Hitung remaining_gold dengan pengurangan, lalu bandingkan remaining_gold >= 50.\nContoh pola:\nplayer_gold = 150\nsword_cost = 120\nremaining_gold = player_gold - sword_cost\ncan_afford_potion = remaining_gold >= 50\nprint(remaining_gold)\nprint(can_afford_potion)",
        "starterCode": "player_gold = 150\nsword_cost = 120\n# Calculate and check:\n",
        "solution": "player_gold = 150\nsword_cost = 120\nremaining_gold = player_gold - sword_cost\ncan_afford_potion = remaining_gold >= 50\nprint(remaining_gold)\nprint(can_afford_potion)",
        "expectedOutput": "30\nFalse",
        "checks": [
          {
            "name": "Calculate remaining_gold",
            "type": "regex",
            "pattern": "remaining_gold\\s*=\\s*player_gold\\s*-\\s*sword_cost"
          },
          {
            "name": "Check remaining_gold >= 50",
            "type": "regex",
            "pattern": "can_afford_potion\\s*=\\s*remaining_gold\\s*>=\\s*50"
          },
          {
            "name": "Print both values",
            "type": "regex",
            "pattern": "print\\s*\\(\\s*remaining_gold\\s*\\)[\\s\\S]*print\\s*\\(\\s*can_afford_potion\\s*\\)"
          }
        ],
        "hintExplanation": "Hitung remaining_gold dengan pengurangan, lalu bandingkan remaining_gold >= 50.",
        "hintCode": "player_gold = 150\nsword_cost = 120\nremaining_gold = player_gold - sword_cost\ncan_afford_potion = remaining_gold >= 50\nprint(remaining_gold)\nprint(can_afford_potion)"
      },
      {
        "stageNumber": 4,
        "title": "If...Else Branching",
        "xp": 180,
        "concept": "w3schools: Python If...Else",
        "theory": "Python uses indentation to delimit if, elif, and else blocks.\n\nif hp <= 0:\n    return \"Defeated\"\nelif hp < 30:\n    return \"Danger\"\nelse:\n    return \"Safe\"",
        "question": "Implement evaluate_boss(boss_hp): return \"Defeated\" if <= 0, \"Enraged\" if <= 50, else \"Fighting\". Print evaluate_boss(35).",
        "hint": "Penjelasan: Buat percabangan if, elif, dan else mengecek nilai boss_hp secara berurutan.\nContoh pola:\ndef evaluate_boss(boss_hp):\n    if boss_hp <= 0:\n        return \"Defeated\"\n    elif boss_hp <= 50:\n        return \"Enraged\"\n    else:\n        return \"Fighting\"\n\nprint(evaluate_boss(35))",
        "starterCode": "def evaluate_boss(boss_hp):\n    # Write logic here\n    pass\n\nprint(evaluate_boss(35))\n",
        "solution": "def evaluate_boss(boss_hp):\n    if boss_hp <= 0:\n        return \"Defeated\"\n    elif boss_hp <= 50:\n        return \"Enraged\"\n    else:\n        return \"Fighting\"\n\nprint(evaluate_boss(35))",
        "expectedOutput": "Enraged",
        "checks": [
          {
            "name": "Define evaluate_boss(boss_hp)",
            "type": "regex",
            "pattern": "def\\s+evaluate_boss\\s*\\(\\s*boss_hp\\s*\\)"
          },
          {
            "name": "Handle <= 0 and <= 50 branches",
            "type": "regex",
            "pattern": "if\\s+boss_hp\\s*<=\\s*0[\\s\\S]*elif\\s+boss_hp\\s*<=\\s*50"
          },
          {
            "name": "Return all three states",
            "type": "regex",
            "pattern": "Defeated[\\s\\S]*Enraged[\\s\\S]*Fighting"
          }
        ],
        "hintExplanation": "Buat percabangan if, elif, dan else mengecek nilai boss_hp secara berurutan.",
        "hintCode": "def evaluate_boss(boss_hp):\n    if boss_hp <= 0:\n        return \"Defeated\"\n    elif boss_hp <= 50:\n        return \"Enraged\"\n    else:\n        return \"Fighting\"\n\nprint(evaluate_boss(35))"
      },
      {
        "stageNumber": 5,
        "title": "Loops with Range",
        "xp": 200,
        "concept": "w3schools: Python For Loops",
        "theory": "range(start, stop, step) generates integers from start up to stop - 1.\n\nfor i in range(1, 4):\n    print(i)  # 1, 2, 3",
        "question": "Use a for loop with range() to print all even numbers from 2 to 10 inclusive on separate lines.",
        "hint": "Penjelasan: Gunakan range(start, stop, step) dengan langkah 2 agar mencakup 2 sampai 10.\nContoh pola:\nfor i in range(2, 11, 2):\n    print(i)",
        "starterCode": "# Loop even numbers 2 to 10:\n",
        "solution": "for i in range(2, 11, 2):\n    print(i)",
        "expectedOutput": "2\n4\n6\n8\n10",
        "checks": [
          {
            "name": "Use for ... in range",
            "type": "regex",
            "pattern": "for\\s+[a-zA-Z_]\\w*\\s+in\\s+range\\s*\\(\\s*2\\s*,\\s*1[12]\\s*,\\s*2\\s*\\)"
          },
          {
            "name": "Print loop variable",
            "type": "regex",
            "pattern": "print\\s*\\(\\s*[a-zA-Z_]\\w*\\s*\\)"
          }
        ],
        "hintExplanation": "Gunakan range(start, stop, step) dengan langkah 2 agar mencakup 2 sampai 10.",
        "hintCode": "for i in range(2, 11, 2):\n    print(i)"
      },
      {
        "stageNumber": 6,
        "title": "Lists & Methods",
        "xp": 220,
        "concept": "w3schools: Python Lists",
        "theory": "Lists hold ordered mutable items and grow with .append().\n\nbag = [\"key\", \"map\"]\nbag.append(\"torch\")\nprint(bag)",
        "question": "Given inventory = [\"potion\", \"shield\"], append \"sword\" using .append() and print inventory.",
        "hint": "Penjelasan: Tambahkan \"sword\" ke inventory memakai .append(), lalu cetak inventory.\nContoh pola:\ninventory = [\"potion\", \"shield\"]\ninventory.append(\"sword\")\nprint(inventory)",
        "starterCode": "inventory = [\"potion\", \"shield\"]\n# Append \"sword\" and print:\n",
        "solution": "inventory = [\"potion\", \"shield\"]\ninventory.append(\"sword\")\nprint(inventory)",
        "expectedOutput": "['potion', 'shield', 'sword']",
        "checks": [
          {
            "name": "Use inventory.append(\"sword\")",
            "type": "regex",
            "pattern": "inventory\\.append\\s*\\(\\s*[\"']sword[\"']\\s*\\)"
          },
          {
            "name": "Print inventory",
            "type": "regex",
            "pattern": "print\\s*\\(\\s*inventory\\s*\\)"
          }
        ],
        "hintExplanation": "Tambahkan \"sword\" ke inventory memakai .append(), lalu cetak inventory.",
        "hintCode": "inventory = [\"potion\", \"shield\"]\ninventory.append(\"sword\")\nprint(inventory)"
      },
      {
        "stageNumber": 7,
        "title": "Dictionaries & Keys",
        "xp": 240,
        "concept": "w3schools: Python Dictionaries",
        "theory": "Dictionaries map keys to values for fast lookup.\n\nstats = {\"name\": \"Nyx\", \"atk\": 45}\nprint(stats[\"atk\"])",
        "question": "Create hero = {\"name\": \"Pixel\", \"hp\": 100} and print hero[\"hp\"].",
        "hint": "Penjelasan: Buat dictionary hero dengan name dan hp, lalu akses value key \"hp\" memakai hero[\"hp\"].\nContoh pola:\nhero = {\"name\": \"Pixel\", \"hp\": 100}\nprint(hero[\"hp\"])",
        "starterCode": "# Define hero dict with name and hp, then print hero[\"hp\"]:\nhero = {\"name\": \"Pixel\", \"hp\": 100}\n\n",
        "solution": "hero = {\"name\": \"Pixel\", \"hp\": 100}\nprint(hero[\"hp\"])",
        "expectedOutput": "100",
        "checks": [
          {
            "name": "Define hero dictionary with name and hp",
            "type": "regex",
            "pattern": "hero\\s*=\\s*\\{[\\s\\S]*?([\"']name[\"']\\s*:\\s*[\"']Pixel[\"'][\\s\\S]*?[\"']hp[\"']\\s*:\\s*100|[\"']hp[\"']\\s*:\\s*100[\\s\\S]*?[\"']name[\"']\\s*:\\s*[\"']Pixel[\"'])"
          },
          {
            "name": "Print hero[\"hp\"]",
            "type": "regex",
            "pattern": "(print\\s*\\(\\s*hero\\[\\s*[\\\"']hp[\\\"']\\s*\\]\\s*\\)|([a-zA-Z_]\\w*)\\s*=\\s*hero\\[\\s*[\\\"']hp[\\\"']\\s*\\][\\s\\S]*?print\\s*\\(\\s*\\2\\s*\\))"
          }
        ],
        "hintExplanation": "Buat dictionary hero dengan name dan hp, lalu akses value key \"hp\" memakai hero[\"hp\"].",
        "hintCode": "hero = {\"name\": \"Pixel\", \"hp\": 100}\nprint(hero[\"hp\"])"
      },
      {
        "stageNumber": 8,
        "title": "Functions & *args",
        "xp": 260,
        "concept": "w3schools: Python Functions",
        "theory": "*args collects any number of positional arguments into a tuple.\n\ndef total(*vals):\n    return sum(vals)",
        "question": "Define sum_all(*nums) returning sum(nums). Print sum_all(10, 20, 30).",
        "hint": "Penjelasan: Definisikan parameter *nums pada fungsi sum_all, lalu kembalikan sum(nums).\nContoh pola:\ndef sum_all(*nums):\n    return sum(nums)\n\nprint(sum_all(10, 20, 30))",
        "starterCode": "# Define sum_all(*nums):\n\nprint(sum_all(10, 20, 30))\n",
        "solution": "def sum_all(*nums):\n    return sum(nums)\n\nprint(sum_all(10, 20, 30))",
        "expectedOutput": "60",
        "checks": [
          {
            "name": "Define sum_all(*nums)",
            "type": "regex",
            "pattern": "def\\s+sum_all\\s*\\(\\s*\\*nums\\s*\\)"
          },
          {
            "name": "Return sum(nums)",
            "type": "regex",
            "pattern": "return\\s+sum\\s*\\(\\s*nums\\s*\\)"
          },
          {
            "name": "Call sum_all(10, 20, 30)",
            "type": "regex",
            "pattern": "sum_all\\s*\\(\\s*10\\s*,\\s*20\\s*,\\s*30\\s*\\)"
          }
        ],
        "hintExplanation": "Definisikan parameter *nums pada fungsi sum_all, lalu kembalikan sum(nums).",
        "hintCode": "def sum_all(*nums):\n    return sum(nums)\n\nprint(sum_all(10, 20, 30))"
      },
      {
        "stageNumber": 9,
        "title": "Lambda & Map",
        "xp": 280,
        "concept": "w3schools: Python Lambda",
        "theory": "lambda defines concise single-expression functions, often paired with map().\n\ndoubled = list(map(lambda n: n * 2, [2, 4]))",
        "question": "Given nums = [1, 2, 3], use map() with a lambda to double each number, convert with list(), and print it.",
        "hint": "Penjelasan: Gunakan fungsi map bersama lambda x: x * 2, lalu bungkus dengan list().\nContoh pola:\nnums = [1, 2, 3]\nresult = list(map(lambda x: x * 2, nums))\nprint(result)",
        "starterCode": "nums = [1, 2, 3]\n# Double values using lambda and map:\n",
        "solution": "nums = [1, 2, 3]\nresult = list(map(lambda x: x * 2, nums))\nprint(result)",
        "expectedOutput": "[2, 4, 6]",
        "checks": [
          {
            "name": "Use lambda expression",
            "type": "regex",
            "pattern": "lambda\\s+[a-zA-Z_]\\w*\\s*:\\s*[a-zA-Z_]\\w*\\s*\\*\\s*2"
          },
          {
            "name": "Use list(map(...))",
            "type": "regex",
            "pattern": "list\\s*\\(\\s*map\\s*\\("
          },
          {
            "name": "Print result",
            "type": "regex",
            "pattern": "print\\s*\\("
          }
        ],
        "hintExplanation": "Gunakan fungsi map bersama lambda x: x * 2, lalu bungkus dengan list().",
        "hintCode": "nums = [1, 2, 3]\nresult = list(map(lambda x: x * 2, nums))\nprint(result)"
      },
      {
        "stageNumber": 10,
        "title": "Classes & __init__",
        "xp": 300,
        "concept": "w3schools: Python Classes",
        "theory": "Classes bundle state and methods. __init__(self) runs when instantiating an object.\n\nclass Mage:\n    def __init__(self):\n        self.mana = 80",
        "question": "Create class Knight with __init__(self) setting self.atk = 50. Instantiate knight = Knight() and print(knight.atk).",
        "hint": "Penjelasan: Definisikan konstruktor __init__(self, name) yang menyimpan self.name = name.\nContoh pola:\nclass Knight:\n    def __init__(self):\n        self.atk = 50\n\nknight = Knight()\nprint(knight.atk)",
        "starterCode": "# Define Knight class:\n\n",
        "solution": "class Knight:\n    def __init__(self):\n        self.atk = 50\n\nknight = Knight()\nprint(knight.atk)",
        "expectedOutput": "50",
        "checks": [
          {
            "name": "Define class Knight",
            "type": "regex",
            "pattern": "class\\s+Knight\\b"
          },
          {
            "name": "Set self.atk = 50 in __init__",
            "type": "regex",
            "pattern": "def\\s+__init__\\s*\\(\\s*self\\s*\\)[\\s\\S]*self\\.atk\\s*=\\s*50"
          },
          {
            "name": "Instantiate and print .atk",
            "type": "regex",
            "pattern": "Knight\\s*\\(\\s*\\)[\\s\\S]*print\\s*\\(.*\\.atk\\s*\\)"
          }
        ],
        "hintExplanation": "Definisikan konstruktor __init__(self, name) yang menyimpan self.name = name.",
        "hintCode": "class Knight:\n    def __init__(self):\n        self.atk = 50\n\nknight = Knight()\nprint(knight.atk)"
      },
      {
        "stageNumber": 11,
        "title": "Inheritance & Super",
        "xp": 320,
        "concept": "w3schools: Python Inheritance",
        "theory": "A child class inherits attributes and methods from a parent class via class Child(Parent).\n\nclass Unit:\n    def tag(self): return \"Unit\"\nclass Hero(Unit):\n    pass",
        "question": "Define class Entity with class Hero(Entity) inheriting from it. Print \"Inherited\" after instantiating Hero().",
        "hint": "Penjelasan: Definisikan class Hero(Entity):, instansiasi h = Hero(), lalu print(\"Inherited\").\nContoh pola:\nclass Entity:\n    hp = 100\n\nclass Hero(Entity):\n    pass\n\nhero = Hero()\nprint(\"Inherited\")",
        "starterCode": "class Entity:\n    hp = 100\n\n# Subclass Hero from Entity:\n",
        "solution": "class Entity:\n    hp = 100\n\nclass Hero(Entity):\n    pass\n\nhero = Hero()\nprint(\"Inherited\")",
        "expectedOutput": "Inherited",
        "checks": [
          {
            "name": "Inherit Hero from Entity",
            "type": "regex",
            "pattern": "class\\s+Hero\\s*\\(\\s*Entity\\s*\\)"
          },
          {
            "name": "Instantiate Hero()",
            "type": "regex",
            "pattern": "Hero\\s*\\(\\s*\\)"
          },
          {
            "name": "Print Inherited",
            "type": "regex",
            "pattern": "print\\s*\\(\\s*[\"']Inherited[\"']\\s*\\)"
          }
        ],
        "hintExplanation": "Definisikan class Hero(Entity):, instansiasi h = Hero(), lalu print(\"Inherited\").",
        "hintCode": "class Entity:\n    hp = 100\n\nclass Hero(Entity):\n    pass\n\nhero = Hero()\nprint(\"Inherited\")"
      },
      {
        "stageNumber": 12,
        "title": "Generators & Yield",
        "xp": 350,
        "concept": "w3schools: Python Generators",
        "theory": "Generators pause between outputs using yield, conserving memory.\n\ndef pulses():\n    yield 1\n    yield 2",
        "question": "Write generator yield_mana() yielding 10 then 20. Loop over yield_mana() and print each value.",
        "hint": "Penjelasan: Gunakan yield dua kali di dalam fungsi yield_mana(), lalu iterasi dengan for.\nContoh pola:\ndef yield_mana():\n    yield 10\n    yield 20\n\nfor m in yield_mana():\n    print(m)",
        "starterCode": "# Define generator yield_mana():\n\n",
        "solution": "def yield_mana():\n    yield 10\n    yield 20\n\nfor m in yield_mana():\n    print(m)",
        "expectedOutput": "10\n20",
        "checks": [
          {
            "name": "Define yield_mana()",
            "type": "regex",
            "pattern": "def\\s+yield_mana\\s*\\(\\s*\\)"
          },
          {
            "name": "Yield 10 and 20",
            "type": "regex",
            "pattern": "yield\\s+10[\\s\\S]*yield\\s+20"
          },
          {
            "name": "Iterate and print",
            "type": "regex",
            "pattern": "for\\s+\\w+\\s+in\\s+yield_mana\\s*\\(\\s*\\)"
          }
        ],
        "hintExplanation": "Gunakan yield dua kali di dalam fungsi yield_mana(), lalu iterasi dengan for.",
        "hintCode": "def yield_mana():\n    yield 10\n    yield 20\n\nfor m in yield_mana():\n    print(m)"
      },
      {
        "stageNumber": 13,
        "title": "Strings & Formatting",
        "xp": 380,
        "concept": "w3schools: Python F-Strings",
        "theory": "f-strings embed expressions cleanly inside strings.\n\nslot = 3\nprint(f\"SAVE_SLOT_{slot}\")",
        "question": "Given checkpoint = \"SAVE_POINT\" and stage = 13, build label = f\"{checkpoint}_{stage}\" and print label.",
        "hint": "Penjelasan: Format string dengan awalan f sebelum tanda petik dan letakkan variabel di dalam kurung kurawal.\nContoh pola:\ncheckpoint = \"SAVE_POINT\"\nstage = 13\nlabel = f\"{checkpoint}_{stage}\"\nprint(label)",
        "starterCode": "checkpoint = \"SAVE_POINT\"\nstage = 13\n# Format and print label:\n",
        "solution": "checkpoint = \"SAVE_POINT\"\nstage = 13\nlabel = f\"{checkpoint}_{stage}\"\nprint(label)",
        "expectedOutput": "SAVE_POINT_13",
        "checks": [
          {
            "name": "Use f-string formatting",
            "type": "regex",
            "pattern": "f[\"'].*\\{checkpoint\\}.*\\{stage\\}[\"']"
          },
          {
            "name": "Print label",
            "type": "regex",
            "pattern": "print\\s*\\(\\s*label\\s*\\)"
          }
        ],
        "hintExplanation": "Format string dengan awalan f sebelum tanda petik dan letakkan variabel di dalam kurung kurawal.",
        "hintCode": "checkpoint = \"SAVE_POINT\"\nstage = 13\nlabel = f\"{checkpoint}_{stage}\"\nprint(label)"
      },
      {
        "stageNumber": 14,
        "title": "Try...Except Safety",
        "xp": 400,
        "concept": "w3schools: Python Try...Except",
        "theory": "Catch runtime exceptions with try/except blocks so crashes do not stop execution.\n\ntry:\n    val = 10 / 0\nexcept ZeroDivisionError:\n    print(\"Handled\")",
        "question": "Wrap x = 10 / 0 in try, catch ZeroDivisionError in except, and print \"Shield Protected\".",
        "hint": "Penjelasan: Tangani pembagian nol di blok except ZeroDivisionError lalu cetak pesan aman.\nContoh pola:\ntry:\n    x = 10 / 0\nexcept ZeroDivisionError:\n    print(\"Shield Protected\")",
        "starterCode": "# Guard division by zero:\n",
        "solution": "try:\n    x = 10 / 0\nexcept ZeroDivisionError:\n    print(\"Shield Protected\")",
        "expectedOutput": "Shield Protected",
        "checks": [
          {
            "name": "Use try block",
            "type": "regex",
            "pattern": "try\\s*:"
          },
          {
            "name": "Catch ZeroDivisionError",
            "type": "regex",
            "pattern": "except\\s+ZeroDivisionError\\s*:"
          },
          {
            "name": "Print Shield Protected",
            "type": "regex",
            "pattern": "print\\s*\\(\\s*[\"']Shield Protected[\"']\\s*\\)"
          }
        ],
        "hintExplanation": "Tangani pembagian nol di blok except ZeroDivisionError lalu cetak pesan aman.",
        "hintCode": "try:\n    x = 10 / 0\nexcept ZeroDivisionError:\n    print(\"Shield Protected\")"
      },
      {
        "stageNumber": 15,
        "title": "Boss: Stack-Overflow Dragon",
        "xp": 500,
        "concept": "Python Boss Battle",
        "theory": "Combine list aggregation, conditionals, and function calls to defeat the final boss.",
        "question": "Given attacks = [40, 60, 80] and boss_hp = 180, check if sum(attacks) >= boss_hp and print \"Boss Defeated\".",
        "hint": "Penjelasan: Jumlahkan attacks memakai sum(attacks) dan periksa apakah >= boss_hp.\nContoh pola:\nattacks = [40, 60, 80]\nboss_hp = 180\nif sum(attacks) >= boss_hp:\n    print(\"Boss Defeated\")",
        "starterCode": "attacks = [40, 60, 80]\nboss_hp = 180\n# Strike the Dragon:\n",
        "solution": "attacks = [40, 60, 80]\nboss_hp = 180\nif sum(attacks) >= boss_hp:\n    print(\"Boss Defeated\")",
        "expectedOutput": "Boss Defeated",
        "checks": [
          {
            "name": "Compare sum(attacks) >= boss_hp",
            "type": "regex",
            "pattern": "if\\s+sum\\s*\\(\\s*attacks\\s*\\)\\s*>=\\s*boss_hp"
          },
          {
            "name": "Print Boss Defeated",
            "type": "regex",
            "pattern": "print\\s*\\(\\s*[\"']Boss Defeated[\"']\\s*\\)"
          }
        ],
        "hintExplanation": "Jumlahkan attacks memakai sum(attacks) dan periksa apakah >= boss_hp.",
        "hintCode": "attacks = [40, 60, 80]\nboss_hp = 180\nif sum(attacks) >= boss_hp:\n    print(\"Boss Defeated\")"
      }
    ]
  },
  "cpp": {
    "id": "cpp",
    "name": "C++",
    "badgeCode": "C++",
    "tagline": "High-speed systems, references, pointers, and STL containers.",
    "color": "#6366F1",
    "badgeClass": "bg-[#312E81]/70 text-[#C7D2FE] border-[#6366F1]",
    "stages": [
      {
        "stageNumber": 1,
        "title": "Syntax & Cout",
        "xp": 100,
        "concept": "w3schools: C++ Output",
        "theory": "C++ programs begin in main(). Use std::cout with << to print output.\n\n#include <iostream>\nusing namespace std;\nint main() {\n    cout << \"Pixel Arena\" << endl;\n    return 0;\n}",
        "question": "Print \"Ready Player 1\" using cout followed by endl inside main().",
        "hint": "Penjelasan: Cetak teks \"Ready Player 1\" diikuti std::endl menggunakan cout sebelum return 0;.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Ready Player 1\" << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Output here:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Ready Player 1\" << endl;\n    return 0;\n}",
        "expectedOutput": "Ready Player 1",
        "checks": [
          {
            "name": "Define int main()",
            "type": "regex",
            "pattern": "int\\s+main\\s*\\(\\s*\\)"
          },
          {
            "name": "Output Ready Player 1 via cout",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*\"Ready Player 1\"(\\s*<<\\s*(endl|\"\\\\n\"))?"
          }
        ],
        "hintExplanation": "Cetak teks \"Ready Player 1\" diikuti std::endl menggunakan cout sebelum return 0;.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Ready Player 1\" << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 2,
        "title": "Types & Arithmetic",
        "xp": 120,
        "concept": "w3schools: C++ Data Types",
        "theory": "C++ requires explicit variable types: int, double, char, string, bool.\n\nint health = 100;\ndouble ratio = 1.75;",
        "question": "Declare int shields = 50; and double shieldMultiplier = 1.5; then output shields * shieldMultiplier.",
        "hint": "Penjelasan: Kalikan shields dengan shieldMultiplier lalu kirim ke stream cout.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int shields = 50;\n    double shieldMultiplier = 1.5;\n    cout << shields * shieldMultiplier << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Declare and output:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int shields = 50;\n    double shieldMultiplier = 1.5;\n    cout << shields * shieldMultiplier << endl;\n    return 0;\n}",
        "expectedOutput": "75",
        "checks": [
          {
            "name": "Declare int shields = 50",
            "type": "regex",
            "pattern": "int\\s+shields\\s*=\\s*50\\s*;"
          },
          {
            "name": "Declare double shieldMultiplier = 1.5",
            "type": "regex",
            "pattern": "double\\s+shieldMultiplier\\s*=\\s*1\\.5\\s*;"
          },
          {
            "name": "Print product via cout",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*shields\\s*\\*\\s*shieldMultiplier"
          }
        ],
        "hintExplanation": "Kalikan shields dengan shieldMultiplier lalu kirim ke stream cout.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int shields = 50;\n    double shieldMultiplier = 1.5;\n    cout << shields * shieldMultiplier << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 3,
        "title": "Operators & Expressions",
        "xp": 150,
        "concept": "w3schools: C++ Operators",
        "theory": "Store computed values in typed variables and chain << operators in cout.\n\nint total = a + b;\ncout << \"Total: \" << total << endl;",
        "question": "Given baseAtk = 20 and buff = 15, store their sum in int finalAtk and print \"Attack: \" followed by finalAtk.",
        "hint": "Penjelasan: Hitung finalAtk = baseAtk + buff; lalu cetak \"Attack: \" diikuti nilainya.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int baseAtk = 20;\n    int buff = 15;\n    int finalAtk = baseAtk + buff;\n    cout << \"Attack: \" << finalAtk << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int baseAtk = 20;\n    int buff = 15;\n    // Write code:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int baseAtk = 20;\n    int buff = 15;\n    int finalAtk = baseAtk + buff;\n    cout << \"Attack: \" << finalAtk << endl;\n    return 0;\n}",
        "expectedOutput": "Attack: 35",
        "checks": [
          {
            "name": "Compute int finalAtk = baseAtk + buff",
            "type": "regex",
            "pattern": "int\\s+finalAtk\\s*=\\s*baseAtk\\s*\\+\\s*buff\\s*;"
          },
          {
            "name": "Print \"Attack: \" << finalAtk",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*\"Attack:\\s*\"\\s*<<\\s*finalAtk"
          }
        ],
        "hintExplanation": "Hitung finalAtk = baseAtk + buff; lalu cetak \"Attack: \" diikuti nilainya.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int baseAtk = 20;\n    int buff = 15;\n    int finalAtk = baseAtk + buff;\n    cout << \"Attack: \" << finalAtk << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 4,
        "title": "If...Else Conditions",
        "xp": 180,
        "concept": "w3schools: C++ Conditions",
        "theory": "Use if, else if, and else for multi-branch control flow.\n\nif (score >= 90) cout << \"Rank S\";\nelse cout << \"Keep Going\";",
        "question": "Given int durability = 25, print \"Pristine\" if > 50, else if >= 20 print \"Worn\", else print \"Broken\".",
        "hint": "Penjelasan: Buat rantai percabangan if, else if, dan else mengecek durability > 50 dan >= 20.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int durability = 25;\n    if (durability > 50) cout << \"Pristine\";\n    else if (durability >= 20) cout << \"Worn\";\n    else cout << \"Broken\";\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int durability = 25;\n    // Conditional check:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int durability = 25;\n    if (durability > 50) cout << \"Pristine\";\n    else if (durability >= 20) cout << \"Worn\";\n    else cout << \"Broken\";\n    return 0;\n}",
        "expectedOutput": "Worn",
        "checks": [
          {
            "name": "Check if (durability > 50)",
            "type": "regex",
            "pattern": "if\\s*\\(\\s*durability\\s*>\\s*50\\s*\\)[\\s\\S]*Pristine"
          },
          {
            "name": "Check else if (durability >= 20)",
            "type": "regex",
            "pattern": "else\\s+if\\s*\\(\\s*durability\\s*>=\\s*20\\s*\\)[\\s\\S]*Worn"
          },
          {
            "name": "Fallback else Broken",
            "type": "regex",
            "pattern": "else[\\s\\S]*Broken"
          }
        ],
        "hintExplanation": "Buat rantai percabangan if, else if, dan else mengecek durability > 50 dan >= 20.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int durability = 25;\n    if (durability > 50) cout << \"Pristine\";\n    else if (durability >= 20) cout << \"Worn\";\n    else cout << \"Broken\";\n    return 0;\n}"
      },
      {
        "stageNumber": 5,
        "title": "For Loops & Sums",
        "xp": 200,
        "concept": "w3schools: C++ For Loop",
        "theory": "for (int i = 1; i <= 5; i++) repeats a block deterministically.\n\nsum += i; // accumulates i into sum",
        "question": "Use a for loop from 1 to 5 inclusive to add into totalSum, then print totalSum.",
        "hint": "Penjelasan: Gunakan perulangan for dari 1 sampai 5 untuk menambahkan nilai ke totalSum.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int totalSum = 0;\n    for (int i = 1; i <= 5; i++) {\n        totalSum += i;\n    }\n    cout << totalSum << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int totalSum = 0;\n    // Loop and add:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int totalSum = 0;\n    for (int i = 1; i <= 5; i++) {\n        totalSum += i;\n    }\n    cout << totalSum << endl;\n    return 0;\n}",
        "expectedOutput": "15",
        "checks": [
          {
            "name": "For loop from 1 to 5",
            "type": "regex",
            "pattern": "for\\s*\\(\\s*int\\s+i\\s*=\\s*1\\s*;\\s*i\\s*<=\\s*5\\s*;\\s*(\\+\\+i|i\\+\\+|i\\s*\\+=\\s*1)\\s*\\)"
          },
          {
            "name": "Accumulate into totalSum",
            "type": "regex",
            "pattern": "totalSum\\s*(\\+=|=\\s*totalSum\\s*\\+)\\s*i"
          },
          {
            "name": "Output totalSum",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*totalSum"
          }
        ],
        "hintExplanation": "Gunakan perulangan for dari 1 sampai 5 untuk menambahkan nilai ke totalSum.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int totalSum = 0;\n    for (int i = 1; i <= 5; i++) {\n        totalSum += i;\n    }\n    cout << totalSum << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 6,
        "title": "Arrays & Indexing",
        "xp": 220,
        "concept": "w3schools: C++ Arrays",
        "theory": "Arrays use zero-based indexing: arr[0] is the first element, arr[1] is the second.\n\nint vals[3] = {5, 10, 15};\ncout << vals[1];",
        "question": "Declare int gems[3] = {10, 20, 30}; and print gems[1] using cout.",
        "hint": "Penjelasan: Akses elemen indeks ke-1 dari array gems (indeks berbasis 0).\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int gems[3] = {10, 20, 30};\n    cout << gems[1] << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Declare gems array and print gems[1]:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int gems[3] = {10, 20, 30};\n    cout << gems[1] << endl;\n    return 0;\n}",
        "expectedOutput": "20",
        "checks": [
          {
            "name": "Declare gems array",
            "type": "regex",
            "pattern": "int\\s+gems\\s*\\[\\s*3?\\s*\\]\\s*=\\s*\\{\\s*10\\s*,\\s*20\\s*,\\s*30\\s*\\}"
          },
          {
            "name": "Print gems[1]",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*gems\\s*\\[\\s*1\\s*\\]"
          }
        ],
        "hintExplanation": "Akses elemen indeks ke-1 dari array gems (indeks berbasis 0).",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int gems[3] = {10, 20, 30};\n    cout << gems[1] << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 7,
        "title": "References & Aliases",
        "xp": 240,
        "concept": "w3schools: C++ References",
        "theory": "A reference variable (&) aliases an existing variable in memory.\n\nint hp = 100;\nint& alias = hp;",
        "question": "Create int mana = 100; and a reference int& ref = mana;. Output ref.",
        "hint": "Penjelasan: Deklarasikan referensi integer int& ref = mana; lalu cetak ref.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int mana = 100;\n    int& ref = mana;\n    cout << ref << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int mana = 100;\n    // Bind reference ref and print:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int mana = 100;\n    int& ref = mana;\n    cout << ref << endl;\n    return 0;\n}",
        "expectedOutput": "100",
        "checks": [
          {
            "name": "Bind reference int& ref = mana",
            "type": "regex",
            "pattern": "int\\s*&\\s*ref\\s*=\\s*mana\\s*;"
          },
          {
            "name": "Output ref",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*ref\\b"
          }
        ],
        "hintExplanation": "Deklarasikan referensi integer int& ref = mana; lalu cetak ref.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int mana = 100;\n    int& ref = mana;\n    cout << ref << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 8,
        "title": "Pointers & Dereference",
        "xp": 260,
        "concept": "w3schools: C++ Pointers",
        "theory": "Pointers (*) store memory addresses (&var). Dereference with *ptr to read the value.\n\nint x = 10;\nint* p = &x;\ncout << *p;",
        "question": "Given int hp = 50;, store &hp in int* ptr and output *ptr.",
        "hint": "Penjelasan: Buat pointer int* ptr = &hp; lalu dereferensikan dengan *ptr ke cout.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int hp = 50;\n    int* ptr = &hp;\n    cout << *ptr << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int hp = 50;\n    // Point to hp and dereference:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int hp = 50;\n    int* ptr = &hp;\n    cout << *ptr << endl;\n    return 0;\n}",
        "expectedOutput": "50",
        "checks": [
          {
            "name": "Store &hp in int* ptr",
            "type": "regex",
            "pattern": "int\\s*\\*\\s*ptr\\s*=\\s*&hp\\s*;"
          },
          {
            "name": "Dereference *ptr in cout",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*\\*ptr\\b"
          }
        ],
        "hintExplanation": "Buat pointer int* ptr = &hp; lalu dereferensikan dengan *ptr ke cout.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int hp = 50;\n    int* ptr = &hp;\n    cout << *ptr << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 9,
        "title": "Pass by Reference",
        "xp": 280,
        "concept": "w3schools: C++ Functions",
        "theory": "Passing a parameter by reference (int& target) lets a function mutate the caller variable directly.",
        "question": "Write void heal(int& hp) adding 25 to hp. Call heal(p) on int p = 75 and output p.",
        "hint": "Penjelasan: Tambahkan 25 pada hp di fungsi heal(int& hp), lalu panggil heal(p) di main.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nvoid heal(int& hp) {\n    hp += 25;\n}\n\nint main() {\n    int p = 75;\n    heal(p);\n    cout << p << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\n// Define void heal(int& hp):\n\nint main() {\n    int p = 75;\n    // Call heal(p) and print p:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nvoid heal(int& hp) {\n    hp += 25;\n}\n\nint main() {\n    int p = 75;\n    heal(p);\n    cout << p << endl;\n    return 0;\n}",
        "expectedOutput": "100",
        "checks": [
          {
            "name": "Define void heal(int& hp)",
            "type": "regex",
            "pattern": "void\\s+heal\\s*\\(\\s*int\\s*&\\s*hp\\s*\\)"
          },
          {
            "name": "Mutate hp += 25",
            "type": "regex",
            "pattern": "hp\\s*(\\+=|=\\s*hp\\s*\\+)\\s*25"
          },
          {
            "name": "Call heal(p) and output p",
            "type": "regex",
            "pattern": "heal\\s*\\(\\s*p\\s*\\)[\\s\\S]*cout\\s*<<\\s*p\\b"
          }
        ],
        "hintExplanation": "Tambahkan 25 pada hp di fungsi heal(int& hp), lalu panggil heal(p) di main.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nvoid heal(int& hp) {\n    hp += 25;\n}\n\nint main() {\n    int p = 75;\n    heal(p);\n    cout << p << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 10,
        "title": "Classes & Methods",
        "xp": 300,
        "concept": "w3schools: C++ Classes",
        "theory": "Classes group data and public member functions.\n\nclass Unit {\npublic:\n    int dmg() { return 25; }\n};",
        "question": "Create class Hero with a public method int attack() returning 40. Instantiate Hero h; and print h.attack().",
        "hint": "Penjelasan: Tambahkan label akses public: pada class Hero dan panggil method attack().\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nclass Hero {\npublic:\n    int attack() { return 40; }\n};\n\nint main() {\n    Hero h;\n    cout << h.attack() << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\n// Define class Hero:\n\nint main() {\n    // Create Hero and print attack():\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nclass Hero {\npublic:\n    int attack() { return 40; }\n};\n\nint main() {\n    Hero h;\n    cout << h.attack() << endl;\n    return 0;\n}",
        "expectedOutput": "40",
        "checks": [
          {
            "name": "Define class Hero with public:",
            "type": "regex",
            "pattern": "class\\s+Hero[\\s\\S]*public\\s*:"
          },
          {
            "name": "Define int attack() returning 40",
            "type": "regex",
            "pattern": "int\\s+attack\\s*\\(\\s*\\)[\\s\\S]*return\\s+40"
          },
          {
            "name": "Call .attack() in cout",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*\\w+\\.attack\\s*\\(\\s*\\)"
          }
        ],
        "hintExplanation": "Tambahkan label akses public: pada class Hero dan panggil method attack().",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nclass Hero {\npublic:\n    int attack() { return 40; }\n};\n\nint main() {\n    Hero h;\n    cout << h.attack() << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 11,
        "title": "Constructors",
        "xp": 320,
        "concept": "w3schools: C++ Constructors",
        "theory": "A constructor shares the class name and initializes fields automatically when created.",
        "question": "Add a constructor Game() in class Game that sets score = 999. Instantiate Game g; and print g.score.",
        "hint": "Penjelasan: Buat konstruktor Game() di bawah public: yang mengisi score = 999;.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nclass Game {\npublic:\n    int score;\n    Game() { score = 999; }\n};\n\nint main() {\n    Game g;\n    cout << g.score << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nclass Game {\npublic:\n    int score;\n    // Add constructor Game():\n    \n};\n\nint main() {\n    Game g;\n    cout << g.score << endl;\n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nclass Game {\npublic:\n    int score;\n    Game() { score = 999; }\n};\n\nint main() {\n    Game g;\n    cout << g.score << endl;\n    return 0;\n}",
        "expectedOutput": "999",
        "checks": [
          {
            "name": "Define constructor Game()",
            "type": "regex",
            "pattern": "Game\\s*\\(\\s*\\)"
          },
          {
            "name": "Initialize score to 999",
            "type": "regex",
            "pattern": "(score\\s*=\\s*999|score\\s*\\(\\s*999\\s*\\))"
          },
          {
            "name": "Output g.score",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*g\\.score"
          }
        ],
        "hintExplanation": "Buat konstruktor Game() di bawah public: yang mengisi score = 999;.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nclass Game {\npublic:\n    int score;\n    Game() { score = 999; }\n};\n\nint main() {\n    Game g;\n    cout << g.score << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 12,
        "title": "Virtual & Override",
        "xp": 350,
        "concept": "w3schools: C++ Polymorphism",
        "theory": "virtual methods enable dynamic dispatch when a subclass overrides a base behavior.",
        "question": "Override virtual void strike() in Paladin to print \"Virtual Sword Attack\" and call it.",
        "hint": "Penjelasan: Implementasikan method strike() override di class Paladin lalu panggil p.strike();.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nclass Fighter {\npublic:\n    virtual void strike() { cout << \"Basic\"; }\n};\n\nclass Paladin : public Fighter {\npublic:\n    void strike() override { cout << \"Virtual Sword Attack\"; }\n};\n\nint main() {\n    Paladin p;\n    p.strike();\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nclass Fighter {\npublic:\n    virtual void strike() { cout << \"Basic\"; }\n};\n\nclass Paladin : public Fighter {\npublic:\n    // Override strike():\n    \n};\n\nint main() {\n    Paladin p;\n    p.strike();\n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nclass Fighter {\npublic:\n    virtual void strike() { cout << \"Basic\"; }\n};\n\nclass Paladin : public Fighter {\npublic:\n    void strike() override { cout << \"Virtual Sword Attack\"; }\n};\n\nint main() {\n    Paladin p;\n    p.strike();\n    return 0;\n}",
        "expectedOutput": "Virtual Sword Attack",
        "checks": [
          {
            "name": "Define strike() in Paladin",
            "type": "regex",
            "pattern": "class\\s+Paladin[\\s\\S]*void\\s+strike\\s*\\(\\s*\\)"
          },
          {
            "name": "Print Virtual Sword Attack",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*\"Virtual Sword Attack\""
          }
        ],
        "hintExplanation": "Implementasikan method strike() override di class Paladin lalu panggil p.strike();.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nclass Fighter {\npublic:\n    virtual void strike() { cout << \"Basic\"; }\n};\n\nclass Paladin : public Fighter {\npublic:\n    void strike() override { cout << \"Virtual Sword Attack\"; }\n};\n\nint main() {\n    Paladin p;\n    p.strike();\n    return 0;\n}"
      },
      {
        "stageNumber": 13,
        "title": "Vectors & push_back",
        "xp": 380,
        "concept": "w3schools: C++ Vectors",
        "theory": "std::vector<T> resizes dynamically with .push_back() and tracks count with .size().",
        "question": "Create vector<int> v;, push_back(1) and push_back(2), then print v.size().",
        "hint": "Penjelasan: Tambahkan elemen ke vector v menggunakan push_back lalu cetak ukurannya dengan .size().\nContoh pola:\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> v;\n    v.push_back(1);\n    v.push_back(2);\n    cout << v.size() << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> v;\n    // Push 1 and 2, then print v.size():\n    \n    return 0;\n}",
        "solution": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> v;\n    v.push_back(1);\n    v.push_back(2);\n    cout << v.size() << endl;\n    return 0;\n}",
        "expectedOutput": "2",
        "checks": [
          {
            "name": "Use v.push_back(1) and v.push_back(2)",
            "type": "regex",
            "pattern": "v\\.push_back\\s*\\(\\s*1\\s*\\)[\\s\\S]*v\\.push_back\\s*\\(\\s*2\\s*\\)"
          },
          {
            "name": "Output v.size()",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*v\\.size\\s*\\(\\s*\\)"
          }
        ],
        "hintExplanation": "Tambahkan elemen ke vector v menggunakan push_back lalu cetak ukurannya dengan .size().",
        "hintCode": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> v;\n    v.push_back(1);\n    v.push_back(2);\n    cout << v.size() << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 14,
        "title": "Templates & Generics",
        "xp": 400,
        "concept": "w3schools: C++ Templates",
        "theory": "template <typename T> lets one function operate safely across multiple types.",
        "question": "Write template <typename T> T maxVal(T a, T b) returning the larger value. Print maxVal(15, 25).",
        "hint": "Penjelasan: Pada fungsi template maxVal, kembalikan nilai lebih besar menggunakan operator ternary.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\ntemplate <typename T>\nT maxVal(T a, T b) {\n    return (a > b) ? a : b;\n}\n\nint main() {\n    cout << maxVal(15, 25) << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\n// Define template maxVal:\n\nint main() {\n    cout << maxVal(15, 25) << endl;\n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\ntemplate <typename T>\nT maxVal(T a, T b) {\n    return (a > b) ? a : b;\n}\n\nint main() {\n    cout << maxVal(15, 25) << endl;\n    return 0;\n}",
        "expectedOutput": "25",
        "checks": [
          {
            "name": "Declare template <typename T>",
            "type": "regex",
            "pattern": "template\\s*<\\s*(typename|class)\\s+T\\s*>"
          },
          {
            "name": "Implement maxVal(T a, T b)",
            "type": "regex",
            "pattern": "T\\s+maxVal\\s*\\(\\s*T\\s+a\\s*,\\s*T\\s+b\\s*\\)"
          },
          {
            "name": "Call maxVal(15, 25)",
            "type": "regex",
            "pattern": "maxVal\\s*\\(\\s*15\\s*,\\s*25\\s*\\)"
          }
        ],
        "hintExplanation": "Pada fungsi template maxVal, kembalikan nilai lebih besar menggunakan operator ternary.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\ntemplate <typename T>\nT maxVal(T a, T b) {\n    return (a > b) ? a : b;\n}\n\nint main() {\n    cout << maxVal(15, 25) << endl;\n    return 0;\n}"
      },
      {
        "stageNumber": 15,
        "title": "Boss: Stack-Overflow Dragon",
        "xp": 500,
        "concept": "C++ Systems Boss",
        "theory": "Pair smart RAII ownership or clean heap cleanup with explicit bounds safety.",
        "question": "Allocate int* buf = new int(64);, delete buf;, and output \"Memory Secure\".",
        "hint": "Penjelasan: Buat alokasi memori dinamis dengan new dan bebaskan segera dengan delete.\nContoh pola:\n#include <iostream>\nusing namespace std;\n\nint main() {\n    int* buf = new int(64);\n    delete buf;\n    cout << \"Memory Secure\" << endl;\n    return 0;\n}",
        "starterCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Allocate, delete, and confirm:\n    \n    return 0;\n}",
        "solution": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int* buf = new int(64);\n    delete buf;\n    cout << \"Memory Secure\" << endl;\n    return 0;\n}",
        "expectedOutput": "Memory Secure",
        "checks": [
          {
            "name": "Allocate with new",
            "type": "regex",
            "pattern": "new\\s+int"
          },
          {
            "name": "Release with delete",
            "type": "regex",
            "pattern": "delete\\s+buf\\s*;"
          },
          {
            "name": "Print Memory Secure",
            "type": "regex",
            "pattern": "cout\\s*<<\\s*\"Memory Secure\""
          }
        ],
        "hintExplanation": "Buat alokasi memori dinamis dengan new dan bebaskan segera dengan delete.",
        "hintCode": "#include <iostream>\nusing namespace std;\n\nint main() {\n    int* buf = new int(64);\n    delete buf;\n    cout << \"Memory Secure\" << endl;\n    return 0;\n}"
      }
    ]
  },
  "javascript": {
    "id": "javascript",
    "name": "JavaScript",
    "badgeCode": "JS",
    "tagline": "Event-driven web mastery with real live browser sandbox execution.",
    "color": "#22D3EE",
    "badgeClass": "bg-[#164E63]/70 text-[#67E8F9] border-[#22D3EE]",
    "stages": [
      {
        "stageNumber": 1,
        "title": "Console, Let & Const",
        "xp": 100,
        "concept": "w3schools: JS Variables",
        "theory": "Use const for bindings that stay constant and let for values that change.\n\nconst name = \"Pixel\";\nlet score = 0;\nconsole.log(name, score);",
        "question": "Declare const gameTitle = \"Pixel Quest\" and let stage = 1, then call console.log(gameTitle, stage).",
        "hint": "Penjelasan: Kirim kedua variabel yang dipisahkan tanda koma ke dalam console.log(gameTitle, stage).\nContoh pola:\nconst gameTitle = \"Pixel Quest\";\nlet stage = 1;\nconsole.log(gameTitle, stage);",
        "starterCode": "// Declare gameTitle and stage below:\n",
        "solution": "const gameTitle = \"Pixel Quest\";\nlet stage = 1;\nconsole.log(gameTitle, stage);",
        "expectedOutput": "Pixel Quest 1",
        "checks": [
          {
            "name": "Declare const gameTitle",
            "type": "regex",
            "pattern": "const\\s+gameTitle\\s*=\\s*[\"']Pixel Quest[\"']"
          },
          {
            "name": "Declare let stage = 1",
            "type": "regex",
            "pattern": "let\\s+stage\\s*=\\s*1\\b"
          },
          {
            "name": "Console stdout matches",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Kirim kedua variabel yang dipisahkan tanda koma ke dalam console.log(gameTitle, stage).",
        "hintCode": "const gameTitle = \"Pixel Quest\";\nlet stage = 1;\nconsole.log(gameTitle, stage);"
      },
      {
        "stageNumber": 2,
        "title": "Template Literals",
        "xp": 120,
        "concept": "w3schools: JS Template Strings",
        "theory": "Backtick template strings embed JS expressions with ${expr}.\n\nconst hero = \"Aria\";\nconsole.log(`Hero: ${hero.toUpperCase()}`);",
        "question": "Given quest = \"dragon hunt\" and reward = 500, create const summary = `Quest: ${quest.toUpperCase()} | Reward: ${reward} Gold` and log it.",
        "hint": "Penjelasan: Gunakan backticks `` dengan interpolasi variabel ${quest.toUpperCase()} dan ${reward}.\nContoh pola:\nconst quest = \"dragon hunt\";\nconst reward = 500;\nconst summary = `Quest: ${quest.toUpperCase()} | Reward: ${reward} Gold`;\nconsole.log(summary);",
        "starterCode": "const quest = \"dragon hunt\";\nconst reward = 500;\n// Create summary template:\n",
        "solution": "const quest = \"dragon hunt\";\nconst reward = 500;\nconst summary = `Quest: ${quest.toUpperCase()} | Reward: ${reward} Gold`;\nconsole.log(summary);",
        "expectedOutput": "Quest: DRAGON HUNT | Reward: 500 Gold",
        "checks": [
          {
            "name": "Use template literal backticks",
            "type": "regex",
            "pattern": "`[^`]*\\$\\{"
          },
          {
            "name": "Use .toUpperCase()",
            "type": "regex",
            "pattern": "\\.toUpperCase\\s*\\(\\s*\\)"
          },
          {
            "name": "Console stdout matches",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Gunakan backticks `` dengan interpolasi variabel ${quest.toUpperCase()} dan ${reward}.",
        "hintCode": "const quest = \"dragon hunt\";\nconst reward = 500;\nconst summary = `Quest: ${quest.toUpperCase()} | Reward: ${reward} Gold`;\nconsole.log(summary);"
      },
      {
        "stageNumber": 3,
        "title": "Arrow Functions",
        "xp": 150,
        "concept": "w3schools: JS Arrow Function",
        "theory": "Arrow functions provide concise syntax with implicit return.\n\nconst add = (a, b) => a + b;",
        "question": "Define const calculateXP = (base, multiplier) => base * multiplier; then log calculateXP(100, 2.5).",
        "hint": "Penjelasan: Deklarasikan arrow function calculateXP dengan parameter base dan multiplier.\nContoh pola:\nconst calculateXP = (base, multiplier) => base * multiplier;\nconsole.log(calculateXP(100, 2.5));",
        "starterCode": "// Define calculateXP:\n\nconsole.log(calculateXP(100, 2.5));\n",
        "solution": "const calculateXP = (base, multiplier) => base * multiplier;\nconsole.log(calculateXP(100, 2.5));",
        "expectedOutput": "250",
        "checks": [
          {
            "name": "Use arrow function =>",
            "type": "regex",
            "pattern": "calculateXP\\s*=\\s*\\([^)]*\\)\\s*=>"
          },
          {
            "name": "Console stdout matches 250",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Deklarasikan arrow function calculateXP dengan parameter base dan multiplier.",
        "hintCode": "const calculateXP = (base, multiplier) => base * multiplier;\nconsole.log(calculateXP(100, 2.5));"
      },
      {
        "stageNumber": 4,
        "title": "Array Filter",
        "xp": 180,
        "concept": "w3schools: JS Array Filter",
        "theory": ".filter() returns a new array keeping elements where the predicate returns true.\n\nconst big = [5, 12, 8].filter(n => n >= 10);",
        "question": "Given inventory = [12, 5, 20, 8, 30], use .filter() to keep items >= 10 in rareItems and log JSON.stringify(rareItems).",
        "hint": "Penjelasan: Saring array menggunakan inventory.filter(x => x >= 10) lalu ubah ke JSON string.\nContoh pola:\nconst inventory = [12, 5, 20, 8, 30];\nconst rareItems = inventory.filter((x) => x >= 10);\nconsole.log(JSON.stringify(rareItems));",
        "starterCode": "const inventory = [12, 5, 20, 8, 30];\n// Filter items >= 10:\n",
        "solution": "const inventory = [12, 5, 20, 8, 30];\nconst rareItems = inventory.filter((x) => x >= 10);\nconsole.log(JSON.stringify(rareItems));",
        "expectedOutput": "[12,20,30]",
        "checks": [
          {
            "name": "Use inventory.filter(...)",
            "type": "regex",
            "pattern": "inventory\\.filter\\s*\\("
          },
          {
            "name": "Console stdout matches [12,20,30]",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Saring array menggunakan inventory.filter(x => x >= 10) lalu ubah ke JSON string.",
        "hintCode": "const inventory = [12, 5, 20, 8, 30];\nconst rareItems = inventory.filter((x) => x >= 10);\nconsole.log(JSON.stringify(rareItems));"
      },
      {
        "stageNumber": 5,
        "title": "Object Destructuring",
        "xp": 200,
        "concept": "w3schools: JS Destructuring",
        "theory": "Destructuring unpacks object properties directly into constants.\n\nconst { name, level } = hero;",
        "question": "Destructure name and weapon from character = { name: \"Byte\", health: 100, weapon: \"Pixel Blade\" } and log them.",
        "hint": "Penjelasan: Gunakan destrukturisasi objek { name, weapon } = character lalu cetak nilainya.\nContoh pola:\nconst character = { name: \"Byte\", health: 100, weapon: \"Pixel Blade\" };\nconst { name, weapon } = character;\nconsole.log(name, weapon);",
        "starterCode": "const character = { name: \"Byte\", health: 100, weapon: \"Pixel Blade\" };\n// Destructure and log:\n",
        "solution": "const character = { name: \"Byte\", health: 100, weapon: \"Pixel Blade\" };\nconst { name, weapon } = character;\nconsole.log(name, weapon);",
        "expectedOutput": "Byte Pixel Blade",
        "checks": [
          {
            "name": "Destructure { name, weapon }",
            "type": "regex",
            "pattern": "\\{\\s*name\\s*,\\s*weapon\\s*\\}\\s*=\\s*character"
          },
          {
            "name": "Console stdout matches",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Gunakan destrukturisasi objek { name, weapon } = character lalu cetak nilainya.",
        "hintCode": "const character = { name: \"Byte\", health: 100, weapon: \"Pixel Blade\" };\nconst { name, weapon } = character;\nconsole.log(name, weapon);"
      },
      {
        "stageNumber": 6,
        "title": "Spread Operator",
        "xp": 220,
        "concept": "w3schools: JS Spread",
        "theory": "The spread operator (...) expands array elements into a new array.\n\nconst all = [...partA, ...partB];",
        "question": "Combine arr1 = [1, 2] and arr2 = [3, 4] using spread (...) into merged and log merged.",
        "hint": "Penjelasan: Gabungkan kedua array memakai spread operator [...arr1, ...arr2].\nContoh pola:\nconst arr1 = [1, 2];\nconst arr2 = [3, 4];\nconst merged = [...arr1, ...arr2];\nconsole.log(merged);",
        "starterCode": "const arr1 = [1, 2];\nconst arr2 = [3, 4];\n// Merge with spread and log:\n",
        "solution": "const arr1 = [1, 2];\nconst arr2 = [3, 4];\nconst merged = [...arr1, ...arr2];\nconsole.log(merged);",
        "expectedOutput": "[1,2,3,4]",
        "checks": [
          {
            "name": "Use spread operator (...)",
            "type": "regex",
            "pattern": "\\.\\.\\.arr1[\\s\\S]*\\.\\.\\.arr2"
          },
          {
            "name": "Console stdout matches [1,2,3,4]",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Gabungkan kedua array memakai spread operator [...arr1, ...arr2].",
        "hintCode": "const arr1 = [1, 2];\nconst arr2 = [3, 4];\nconst merged = [...arr1, ...arr2];\nconsole.log(merged);"
      },
      {
        "stageNumber": 7,
        "title": "Promises",
        "xp": 240,
        "concept": "w3schools: JS Promises",
        "theory": "Promises represent asynchronous values resolved in .then().\n\nPromise.resolve(\"Ready\").then((msg) => console.log(msg));",
        "question": "Resolve a Promise with \"Loaded\" and log the resolved value with .then().",
        "hint": "Penjelasan: Selesaikan Promise dengan teks \"Loaded\" dan cetak hasilnya di blok .then().\nContoh pola:\nPromise.resolve(\"Loaded\").then((msg) => console.log(msg));",
        "starterCode": "// Resolve a Promise with \"Loaded\":\n",
        "solution": "Promise.resolve(\"Loaded\").then((msg) => console.log(msg));",
        "expectedOutput": "Loaded",
        "checks": [
          {
            "name": "Use Promise",
            "type": "regex",
            "pattern": "Promise\\b"
          },
          {
            "name": "Chain .then()",
            "type": "regex",
            "pattern": "\\.then\\s*\\("
          },
          {
            "name": "Console stdout matches Loaded",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Selesaikan Promise dengan teks \"Loaded\" dan cetak hasilnya di blok .then().",
        "hintCode": "Promise.resolve(\"Loaded\").then((msg) => console.log(msg));"
      },
      {
        "stageNumber": 8,
        "title": "Async / Await Flow",
        "xp": 260,
        "concept": "w3schools: JS Async/Await",
        "theory": "async functions always return a Promise and allow await inside.\n\nasync function load() { return \"OK\"; }",
        "question": "Write async function loadGame() returning \"Game Active\". Await or .then() it and log the result.",
        "hint": "Penjelasan: Definisikan fungsi async loadGame(), lalu tangani return valuenya dengan .then().\nContoh pola:\nasync function loadGame() {\n  return \"Game Active\";\n}\nloadGame().then((msg) => console.log(msg));",
        "starterCode": "// Define async function loadGame():\n",
        "solution": "async function loadGame() {\n  return \"Game Active\";\n}\nloadGame().then((msg) => console.log(msg));",
        "expectedOutput": "Game Active",
        "checks": [
          {
            "name": "Declare async function loadGame",
            "type": "regex",
            "pattern": "async\\s+function\\s+loadGame\\s*\\("
          },
          {
            "name": "Console stdout matches Game Active",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Definisikan fungsi async loadGame(), lalu tangani return valuenya dengan .then().",
        "hintCode": "async function loadGame() {\n  return \"Game Active\";\n}\nloadGame().then((msg) => console.log(msg));"
      },
      {
        "stageNumber": 9,
        "title": "JSON Serialization",
        "xp": 280,
        "concept": "w3schools: JS JSON",
        "theory": "JSON.stringify() converts objects to portable strings for storage or APIs.\n\nconst raw = JSON.stringify({ xp: 50 });",
        "question": "Given save = { stage: 9, saved: true }, serialize it with JSON.stringify(save) and log it.",
        "hint": "Penjelasan: Serialisasikan objek save ke format string menggunakan JSON.stringify(save).\nContoh pola:\nconst save = { stage: 9, saved: true };\nconsole.log(JSON.stringify(save));",
        "starterCode": "const save = { stage: 9, saved: true };\n// Serialize and log:\n",
        "solution": "const save = { stage: 9, saved: true };\nconsole.log(JSON.stringify(save));",
        "expectedOutput": "{\"stage\":9,\"saved\":true}",
        "checks": [
          {
            "name": "Use JSON.stringify(save)",
            "type": "regex",
            "pattern": "JSON\\.stringify\\s*\\(\\s*save\\s*\\)"
          },
          {
            "name": "Console stdout matches JSON",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Serialisasikan objek save ke format string menggunakan JSON.stringify(save).",
        "hintCode": "const save = { stage: 9, saved: true };\nconsole.log(JSON.stringify(save));"
      },
      {
        "stageNumber": 10,
        "title": "Event Payload Pattern",
        "xp": 300,
        "concept": "w3schools: JS Events & Callbacks",
        "theory": "Callback handlers process event payloads cleanly.\n\nfunction onClick(xp) { return `XP +${xp}`; }",
        "question": "Write function triggerStrike(bonus) returning `Button Clicked: XP +${bonus}`. Log triggerStrike(50).",
        "hint": "Penjelasan: Kembalikan objek payload dengan type \"CRITICAL_HIT\" dan damage dari fungsi triggerStrike.\nContoh pola:\nfunction triggerStrike(bonus) {\n  return `Button Clicked: XP +${bonus}`;\n}\nconsole.log(triggerStrike(50));",
        "starterCode": "// Define triggerStrike(bonus):\n",
        "solution": "function triggerStrike(bonus) {\n  return `Button Clicked: XP +${bonus}`;\n}\nconsole.log(triggerStrike(50));",
        "expectedOutput": "Button Clicked: XP +50",
        "checks": [
          {
            "name": "Define triggerStrike",
            "type": "regex",
            "pattern": "triggerStrike"
          },
          {
            "name": "Console stdout matches",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Kembalikan objek payload dengan type \"CRITICAL_HIT\" dan damage dari fungsi triggerStrike.",
        "hintCode": "function triggerStrike(bonus) {\n  return `Button Clicked: XP +${bonus}`;\n}\nconsole.log(triggerStrike(50));"
      },
      {
        "stageNumber": 11,
        "title": "Array Map & Reduce",
        "xp": 320,
        "concept": "w3schools: JS Array Reduce",
        "theory": ".reduce((acc, item) => acc + item, 0) folds an array into a single total.",
        "question": "Given hits = [25, 35, 40], compute total damage with .reduce() and log it.",
        "hint": "Penjelasan: Akumulasikan seluruh damage dengan array method .reduce((sum, dmg) => sum + dmg, 0).\nContoh pola:\nconst hits = [25, 35, 40];\nconst total = hits.reduce((sum, dmg) => sum + dmg, 0);\nconsole.log(total);",
        "starterCode": "const hits = [25, 35, 40];\n// Sum with reduce and log:\n",
        "solution": "const hits = [25, 35, 40];\nconst total = hits.reduce((sum, dmg) => sum + dmg, 0);\nconsole.log(total);",
        "expectedOutput": "100",
        "checks": [
          {
            "name": "Use .reduce()",
            "type": "regex",
            "pattern": "hits\\.reduce\\s*\\("
          },
          {
            "name": "Console stdout matches 100",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Akumulasikan seluruh damage dengan array method .reduce((sum, dmg) => sum + dmg, 0).",
        "hintCode": "const hits = [25, 35, 40];\nconst total = hits.reduce((sum, dmg) => sum + dmg, 0);\nconsole.log(total);"
      },
      {
        "stageNumber": 12,
        "title": "Set Unique Collections",
        "xp": 350,
        "concept": "w3schools: JS Sets",
        "theory": "A Set automatically deduplicates values and exposes .size.\n\nconst unique = new Set([1, 1, 2]);  // size 2",
        "question": "Create const uniqueIds = new Set([1, 1, 2, 3]); and log uniqueIds.size.",
        "hint": "Penjelasan: Hapus nilai duplikat dengan instansiasi new Set([1, 1, 2, 3]) lalu cetak .size.\nContoh pola:\nconst uniqueIds = new Set([1, 1, 2, 3]);\nconsole.log(uniqueIds.size);",
        "starterCode": "// Create Set and log its size:\n",
        "solution": "const uniqueIds = new Set([1, 1, 2, 3]);\nconsole.log(uniqueIds.size);",
        "expectedOutput": "3",
        "checks": [
          {
            "name": "Instantiate new Set(...)",
            "type": "regex",
            "pattern": "new\\s+Set\\s*\\("
          },
          {
            "name": "Read .size property",
            "type": "regex",
            "pattern": "\\.size\\b"
          },
          {
            "name": "Console stdout matches 3",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Hapus nilai duplikat dengan instansiasi new Set([1, 1, 2, 3]) lalu cetak .size.",
        "hintCode": "const uniqueIds = new Set([1, 1, 2, 3]);\nconsole.log(uniqueIds.size);"
      },
      {
        "stageNumber": 13,
        "title": "Regular Expressions",
        "xp": 380,
        "concept": "w3schools: JS RegExp",
        "theory": "/pattern/i.test(str) checks case-insensitive regex matching.\n\nconsole.log(/hero/i.test(\"Heroic\"));  // true",
        "question": "Test /pixel/i against \"PixelCoder\" using .test() and log the boolean result.",
        "hint": "Penjelasan: Uji kecocokan kata \"PixelCoder\" menggunakan method regex /pixel/i.test(...).\nContoh pola:\nconsole.log(/pixel/i.test(\"PixelCoder\"));",
        "starterCode": "// Test regex /pixel/i on \"PixelCoder\":\n",
        "solution": "console.log(/pixel/i.test(\"PixelCoder\"));",
        "expectedOutput": "true",
        "checks": [
          {
            "name": "Use /pixel/i regex literal",
            "type": "regex",
            "pattern": "/pixel/i"
          },
          {
            "name": "Call .test()",
            "type": "regex",
            "pattern": "\\.test\\s*\\("
          },
          {
            "name": "Console stdout matches true",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Uji kecocokan kata \"PixelCoder\" menggunakan method regex /pixel/i.test(...).",
        "hintCode": "console.log(/pixel/i.test(\"PixelCoder\"));"
      },
      {
        "stageNumber": 14,
        "title": "Classes & Sprites",
        "xp": 400,
        "concept": "w3schools: JS Classes",
        "theory": "ES6 classes structure game entities with constructors and methods.\n\nclass Sprite { constructor(fps) { this.fps = fps; } }",
        "question": "Create class Renderer with render(fps) returning `Canvas Render ${fps}FPS`. Log new Renderer().render(60).",
        "hint": "Penjelasan: Buat method render(fps) di dalam class Renderer yang mengembalikan teks canvas.\nContoh pola:\nclass Renderer {\n  render(fps) {\n    return `Canvas Render ${fps}FPS`;\n  }\n}\nconsole.log(new Renderer().render(60));",
        "starterCode": "// Define class Renderer:\n",
        "solution": "class Renderer {\n  render(fps) {\n    return `Canvas Render ${fps}FPS`;\n  }\n}\nconsole.log(new Renderer().render(60));",
        "expectedOutput": "Canvas Render 60FPS",
        "checks": [
          {
            "name": "Define class Renderer",
            "type": "regex",
            "pattern": "class\\s+Renderer"
          },
          {
            "name": "Console stdout matches",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Buat method render(fps) di dalam class Renderer yang mengembalikan teks canvas.",
        "hintCode": "class Renderer {\n  render(fps) {\n    return `Canvas Render ${fps}FPS`;\n  }\n}\nconsole.log(new Renderer().render(60));"
      },
      {
        "stageNumber": 15,
        "title": "Boss: Stack-Overflow Dragon",
        "xp": 500,
        "concept": "JavaScript Boss Battle",
        "theory": "Combine pure functions, array math, and deterministic execution to clear the final stage.",
        "question": "Write function gameLoop(strikes) returning \"Victory: Coding Master!\" when total damage >= 200. Log gameLoop([80, 70, 60]).",
        "hint": "Penjelasan: Jumlahkan strikes dengan .reduce() lalu kembalikan pesan kemenangan bila >= 200.\nContoh pola:\nfunction gameLoop(strikes) {\n  const total = strikes.reduce((a, b) => a + b, 0);\n  return total >= 200 ? \"Victory: Coding Master!\" : \"Retry\";\n}\nconsole.log(gameLoop([80, 70, 60]));",
        "starterCode": "function gameLoop(strikes) {\n  // Compute total and defeat the boss:\n}\nconsole.log(gameLoop([80, 70, 60]));\n",
        "solution": "function gameLoop(strikes) {\n  const total = strikes.reduce((a, b) => a + b, 0);\n  return total >= 200 ? \"Victory: Coding Master!\" : \"Retry\";\n}\nconsole.log(gameLoop([80, 70, 60]));",
        "expectedOutput": "Victory: Coding Master!",
        "checks": [
          {
            "name": "Define function gameLoop",
            "type": "regex",
            "pattern": "function\\s+gameLoop"
          },
          {
            "name": "Console stdout matches Victory",
            "type": "stdout"
          }
        ],
        "hintExplanation": "Jumlahkan strikes dengan .reduce() lalu kembalikan pesan kemenangan bila >= 200.",
        "hintCode": "function gameLoop(strikes) {\n  const total = strikes.reduce((a, b) => a + b, 0);\n  return total >= 200 ? \"Victory: Coding Master!\" : \"Retry\";\n}\nconsole.log(gameLoop([80, 70, 60]));"
      }
    ]
  }
};
