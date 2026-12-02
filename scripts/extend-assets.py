import json
import os
from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUSTOM = os.path.join(REPO, "public", "assets", "custom")

INK = (30, 37, 34, 255)
TRANSPARENT = (0, 0, 0, 0)


def check16(rows):
    for i, r in enumerate(rows):
        assert len(r) == 16, f"Row {i} len {len(r)}: {r!r}"
    return rows


def make_grid(grid, palette, scale=2):
    h = len(grid)
    w = len(grid[0])
    img = Image.new("RGBA", (w * scale, h * scale), TRANSPARENT)
    px = img.load()
    for y, row in enumerate(grid):
        for x, ch in enumerate(row):
            if ch == "." or ch == " ":
                continue
            col = palette[ch]
            for dy in range(scale):
                for dx in range(scale):
                    px[x * scale + dx, y * scale + dy] = col
    return img


def save_sprite(rel_path, img):
    full = os.path.join(CUSTOM, rel_path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    img.save(full)
    return "/assets/custom/" + rel_path.replace("\\", "/")


# 1. Hero Class: hero_ranger (strictly aligned with Rina's 16x16x2 hero grid)
RANGER_PAL = {
    "#": INK,
    "H": (44, 94, 59, 255),     # Forest hood
    "h": (74, 148, 92, 255),    # Hood highlight
    "S": (246, 206, 173, 255),  # Skin
    "W": (255, 255, 255, 255),  # Eye white
    "G": (88, 101, 38, 255),    # Olive cloak/tunic
    "g": (125, 141, 57, 255),   # Olive highlight
    "B": (120, 74, 42, 255),    # Leather boots
    "A": (245, 158, 11, 255),   # Amber clasp
    "P": (51, 65, 85, 255),     # Trousers
}

ranger_idle1 = check16([
    "....######......",
    "...#hHHHHh#.....",
    "..#hHHHHHHh#....",
    "..#HSSSSSSH#....",
    "..#SSW#SW#S#....",
    "..#SS##S##S#....",
    "..#SSSSSSSS#....",
    "...########.....",
    "..#gGGGGGGg#....",
    ".#SGGGGGGGGS#...",
    ".#SGGGAAAGGS#...",
    "..#gGGGGGGg#....",
    "...#PP##PP#.....",
    "...#PP##PP#.....",
    "...#BB##BB#.....",
    "...########.....",
])

ranger_idle2 = check16([
    "................",
    "....######......",
    "...#hHHHHh#.....",
    "..#hHHHHHHh#....",
    "..#HSSSSSSH#....",
    "..#SSW#SW#S#....",
    "..#SS##S##S#....",
    "..#SSSSSSSS#....",
    "...########.....",
    "..#gGGGGGGg#....",
    ".#SGGGGGGGGS#...",
    ".#SGGGAAAGGS#...",
    "..#gGGGGGGg#....",
    "...#PP##PP#.....",
    "...#BB##BB#.....",
    "...########.....",
])

ranger_attack1 = check16([
    "....######......",
    "...#hHHHHh#.....",
    "..#hHHHHHHh#....",
    "..#HSSSSSSH#....",
    "..#SSW#SW#S#....",
    "..#SS##S##S#....",
    "..#SSSSSSSS#....",
    "...########.....",
    "..#gGGGGGGg##...",
    ".#SGGGGGGGGGSS#.",
    "..#gGGGGGGGGG##.",
    "..#gGGGGGGg#....",
    "..#PP#..#PP#....",
    "..#PP#..#PP#....",
    "..#BB#..#BB#....",
    "..####..####....",
])

save_sprite("characters/hero_ranger_idle1.png", make_grid(ranger_idle1, RANGER_PAL))
save_sprite("characters/hero_ranger_idle2.png", make_grid(ranger_idle2, RANGER_PAL))
save_sprite("characters/hero_ranger_attack1.png", make_grid(ranger_attack1, RANGER_PAL))

# 2. Two New Weapons (16x16 at 2x = 32x32, grip near [4, 24])
VOID_DAGGER_PAL = {
    "#": INK,
    "V": (109, 40, 217, 255),
    "v": (196, 181, 253, 255),
    "M": (148, 163, 184, 255),
    "G": (245, 158, 11, 255),
    "H": (51, 65, 85, 255),
}
void_dagger = check16([
    "...........#####",
    "..........#vvvv#",
    ".........#vVVVv#",
    "........#vVVVv#.",
    ".......#vVVVv#..",
    "......#vVVVv#...",
    ".....#vVVVv#....",
    "....#MMVVv#.....",
    "...#MM##v#......",
    "..#HH#..#.......",
    ".#HH#...........",
    "#GG#............",
    "#G#.............",
    ".#..............",
    "................",
    "................",
])

FLAME_CLAYMORE_PAL = {
    "#": INK,
    "R": (220, 38, 38, 255),
    "O": (249, 115, 22, 255),
    "Y": (253, 224, 71, 255),
    "M": (71, 85, 105, 255),
    "G": (245, 158, 11, 255),
    "H": (120, 53, 15, 255),
}
flame_claymore = check16([
    "............####",
    "...........#YYO#",
    "..........#YORO#",
    ".........#YOROY#",
    "........#YOROY#.",
    ".......#YOROY#..",
    "......#YOROY#...",
    ".....#YOROY#....",
    "....#YOROY#.....",
    "..###MMGM#......",
    ".#GGMMM##.......",
    "..##HH#.........",
    "..#HH#..........",
    ".#GG#...........",
    ".###............",
    "................",
])

save_sprite("weapons/weapon_void_dagger.png", make_grid(void_dagger, VOID_DAGGER_PAL))
save_sprite("weapons/weapon_flame_claymore.png", make_grid(flame_claymore, FLAME_CLAYMORE_PAL))

# 3. Three New Monsters (facing LEFT, 16x16 at 2x = 32x32)
BAT_PAL = {
    "#": INK,
    "P": (126, 34, 206, 255),
    "p": (168, 85, 247, 255),
    "D": (59, 7, 100, 255),
    "R": (239, 68, 68, 255),
    "W": (255, 255, 255, 255),
}
bat_idle1 = check16([
    "................",
    ".###........###.",
    "#ppP#......#Ppp#",
    "#pPP#..##..#PPp#",
    "#PPPD#PPPP#DPPP#",
    ".#PP#PPPPPP#PP#.",
    "..###PRRPRR###..",
    "....#PPPPPP#....",
    "....#PWPPWP#....",
    ".....#DDDD#.....",
    "......####......",
    "................",
    "................",
    "................",
    "................",
    "................",
])
bat_idle2 = check16([
    "................",
    "................",
    "................",
    ".....######.....",
    "....#PPPPPP#....",
    "..###PRRPRR###..",
    ".#pp#PPPPPP#pp#.",
    "#pPP#PWPPWP#PPp#",
    "#PPD##DDDD##DPP#",
    ".###..####..###.",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
])
bat_hit = make_grid(bat_idle1, {
    "#": (220, 38, 38, 255),
    "P": (255, 255, 255, 255),
    "p": (254, 202, 202, 255),
    "D": (254, 226, 226, 255),
    "R": (220, 38, 38, 255),
    "W": (255, 255, 255, 255),
})

SPIDER_PAL = {
    "#": INK,
    "B": (30, 41, 59, 255),
    "b": (71, 85, 105, 255),
    "T": (20, 184, 166, 255),
    "R": (239, 68, 68, 255),
}
spider_idle1 = check16([
    "................",
    "................",
    "................",
    ".....######.....",
    "....#bBBBBb#....",
    "..###BTTTBB###..",
    ".#BB#BRRBRB#BB#.",
    "#B#B#BBBBBB#B#B#",
    "#B##B#BBBB#B##B#",
    ".#..#B####B#..#.",
    "...#B#....#B#...",
    "..#B#......#B#..",
    "..##........##..",
    "................",
    "................",
    "................",
])
spider_idle2 = check16([
    "................",
    "................",
    "....######......",
    "...#bBBBBb#.....",
    ".###BTTTBB###...",
    "#BB#BRRBRB#BB#..",
    "#B#B#BBBB#B##B#.",
    ".#.#B#BB#B#..#..",
    "..#B#.##.#B#....",
    ".#B#......#B#...",
    ".##........##...",
    "................",
    "................",
    "................",
    "................",
    "................",
])
spider_hit = make_grid(spider_idle1, {
    "#": (220, 38, 38, 255),
    "B": (255, 255, 255, 255),
    "b": (254, 226, 226, 255),
    "T": (254, 202, 202, 255),
    "R": (220, 38, 38, 255),
})

WRAITH_PAL = {
    "#": INK,
    "C": (30, 58, 138, 255),
    "c": (59, 130, 246, 255),
    "K": (15, 23, 42, 255),
    "E": (34, 211, 238, 255),
    "S": (148, 163, 184, 255),
}
wraith_idle1 = check16([
    "....######......",
    "...#cCCCCc#.....",
    "..#CCKKKKCC#....",
    "..#CKEKKEKC#....",
    "..#CCKKKKCC#....",
    ".#SSCCCCCCSS#...",
    ".#SSCcCCcCSS#...",
    "..#CCCCCCCC#....",
    "..#CcCCCCcC#....",
    "..#CCCCCCCC#....",
    ".#CCC#CC#CCC#...",
    ".#CC#.##.#CC#...",
    ".#C#......#C#...",
    "..#........#....",
    "................",
    "................",
])
wraith_idle2 = check16([
    "................",
    "....######......",
    "...#cCCCCc#.....",
    "..#CCKKKKCC#....",
    "..#CKEKKEKC#....",
    "..#CCKKKKCC#....",
    ".#SSCCCCCCSS#...",
    ".#SSCcCCcCSS#...",
    "..#CCCCCCCC#....",
    "..#CcCCCCcC#....",
    "..#CC#CC#CC#....",
    "..#C#.##.#C#....",
    "...#......#.....",
    "................",
    "................",
    "................",
])
wraith_hit = make_grid(wraith_idle1, {
    "#": (220, 38, 38, 255),
    "C": (255, 255, 255, 255),
    "c": (224, 242, 254, 255),
    "K": (254, 202, 202, 255),
    "E": (220, 38, 38, 255),
    "S": (254, 226, 226, 255),
})

save_sprite("monsters/bat_bitflip_idle1.png", make_grid(bat_idle1, BAT_PAL))
save_sprite("monsters/bat_bitflip_idle2.png", make_grid(bat_idle2, BAT_PAL))
save_sprite("monsters/bat_bitflip_hit.png", bat_hit)

save_sprite("monsters/spider_infiniteloop_idle1.png", make_grid(spider_idle1, SPIDER_PAL))
save_sprite("monsters/spider_infiniteloop_idle2.png", make_grid(spider_idle2, SPIDER_PAL))
save_sprite("monsters/spider_infiniteloop_hit.png", spider_hit)

save_sprite("monsters/wraith_segfault_idle1.png", make_grid(wraith_idle1, WRAITH_PAL))
save_sprite("monsters/wraith_segfault_idle2.png", make_grid(wraith_idle2, WRAITH_PAL))
save_sprite("monsters/wraith_segfault_hit.png", wraith_hit)

# 4. Extra FX (16x16 at 2x = 32x32)
ARROW_PAL = {
    "#": INK,
    "W": (146, 64, 14, 255),
    "S": (226, 232, 240, 255),
    "F": (220, 38, 38, 255),
}
proj_arrow = check16([
    "................",
    "................",
    "................",
    "................",
    "...........###..",
    "..##......#SS#..",
    ".#FF######WWWW#.",
    "#FFWWWWWWWWWWSS#",
    ".#FF######WWWW#.",
    "..##......#SS#..",
    "...........###..",
    "................",
    "................",
    "................",
    "................",
    "................",
])

MAGIC_PAL = {
    "#": INK,
    "B": (37, 99, 235, 255),
    "C": (6, 182, 212, 255),
    "W": (224, 242, 254, 255),
}
proj_magic = check16([
    "................",
    "................",
    "................",
    "......####......",
    "....##CCCC##....",
    "...#CCWWWWCC#...",
    "..#CBWWWWWWBC#..",
    "..#CWWWWWWWWC#..",
    "..#CBWWWWWWBC#..",
    "...#CCWWWWCC#...",
    "....##CCCC##....",
    "......####......",
    "................",
    "................",
    "................",
    "................",
])

SHIELD_PAL = {
    "#": INK,
    "O": (125, 141, 57, 255),
    "L": (231, 238, 219, 255),
    "G": (245, 158, 11, 255),
}
shield_block = check16([
    "................",
    "...##########...",
    "..#GGGGGGGGGG#..",
    "..#GOOOOOOOOG#..",
    "..#GOLLLLLLOG#..",
    "..#GOLOOOOOLG#..",
    "..#GOLLLLLLOG#..",
    "...#GOOOOOOG#...",
    "...#GGOOOOGG#...",
    "....#GGOOGG#....",
    ".....#GGGG#.....",
    "......####......",
    "................",
    "................",
    "................",
    "................",
])

save_sprite("fx/proj_arrow.png", make_grid(proj_arrow, ARROW_PAL))
save_sprite("fx/proj_magic.png", make_grid(proj_magic, MAGIC_PAL))
save_sprite("fx/shield_block.png", make_grid(shield_block, SHIELD_PAL))

# 5. Update manifest.json cleanly
manifest_path = os.path.join(CUSTOM, "manifest.json")
with open(manifest_path, "r", encoding="utf-8") as f:
    manifest = json.load(f)

manifest["characters"]["hero_ranger"] = {
    "idle": [
        "/assets/custom/characters/hero_ranger_idle1.png",
        "/assets/custom/characters/hero_ranger_idle2.png",
    ],
    "attack": [
        "/assets/custom/characters/hero_ranger_attack1.png",
    ],
}

existing_weapon_ids = {w["id"] for w in manifest["weapons"]}
for w in manifest["weapons"]:
    if w["id"] == "weapon_iron_katana":
        w["unlockXp"] = 100
    if w["id"] == "weapon_pixel_bow":
        w["gripPivot"] = [10, 15]
        w["flipHorizontal"] = True

if "weapon_void_dagger" not in existing_weapon_ids:
    manifest["weapons"].append({
        "id": "weapon_void_dagger",
        "name": "Twin Void Dagger",
        "tier": 2,
        "unlockXp": 350,
        "atk": 28,
        "critBonus": 0.25,
        "style": "melee",
        "sprite": "/assets/custom/weapons/weapon_void_dagger.png",
    })
if "weapon_flame_claymore" not in existing_weapon_ids:
    manifest["weapons"].append({
        "id": "weapon_flame_claymore",
        "name": "Compiler Flame Claymore",
        "tier": 5,
        "unlockXp": 1600,
        "atk": 64,
        "style": "melee",
        "sprite": "/assets/custom/weapons/weapon_flame_claymore.png",
    })

monster_meta = {
    "slime_bug": ("Variables, Types & Output", "Gelatinous runtime blob that mutates untyped values if unchecked."),
    "goblin_glitch": ("Conditionals & Branching", "Mischievous scavenger hiding behind broken if-else branches."),
    "skeleton_loop": ("Loops & Iteration", "Endless bone sentinel raised by off-by-one loop bounds."),
    "golem_memory": ("Pointers, Classes & Objects", "Heavy stone construct powered by unfreed heap allocations."),
    "dragon_stack": ("Boss Mastery & Architecture", "Ancient guardian of the Obsidian Sanctum who tests full-stack logic."),
}
for m in manifest["monsters"]:
    if m["id"] in monster_meta:
        m["weakness"], m["lore"] = monster_meta[m["id"]]
    if m["id"] == "slime_bug":
        m["stageRange"] = "1-2"
    elif m["id"] == "goblin_glitch":
        m["stageRange"] = "4-5"
    elif m["id"] == "skeleton_loop":
        m["stageRange"] = "6-7"
    elif m["id"] == "golem_memory":
        m["stageRange"] = "10"

existing_monster_ids = {m["id"] for m in manifest["monsters"]}
new_monsters = [
    {
        "id": "bat_bitflip",
        "name": "Bit-Flip Bat",
        "stageRange": "3",
        "hp": 85,
        "isBoss": False,
        "width": 32,
        "height": 32,
        "weakness": "Operators & Booleans",
        "lore": "Swoops from shadowed caves flipping boolean truths into falsehoods.",
        "frames": {
            "idle": [
                "/assets/custom/monsters/bat_bitflip_idle1.png",
                "/assets/custom/monsters/bat_bitflip_idle2.png",
            ],
            "hit": "/assets/custom/monsters/bat_bitflip_hit.png",
        },
    },
    {
        "id": "spider_infiniteloop",
        "name": "Infinite-Loop Spider",
        "stageRange": "8-9",
        "hp": 195,
        "isBoss": False,
        "width": 32,
        "height": 32,
        "weakness": "Functions, Lambdas & Arrays",
        "lore": "Spins recursive silk webs that trap careless functions without return bases.",
        "frames": {
            "idle": [
                "/assets/custom/monsters/spider_infiniteloop_idle1.png",
                "/assets/custom/monsters/spider_infiniteloop_idle2.png",
            ],
            "hit": "/assets/custom/monsters/spider_infiniteloop_hit.png",
        },
    },
    {
        "id": "wraith_segfault",
        "name": "Segfault Wraith",
        "stageRange": "11-12",
        "hp": 290,
        "isBoss": False,
        "width": 32,
        "height": 32,
        "weakness": "Exceptions, Sets & Inheritance",
        "lore": "Phases straight through unguarded null checks and invalid memory offsets.",
        "frames": {
            "idle": [
                "/assets/custom/monsters/wraith_segfault_idle1.png",
                "/assets/custom/monsters/wraith_segfault_idle2.png",
            ],
            "hit": "/assets/custom/monsters/wraith_segfault_hit.png",
        },
    },
]
for nm in new_monsters:
    if nm["id"] not in existing_monster_ids:
        manifest["monsters"].append(nm)

manifest["fx"]["projArrow"] = "/assets/custom/fx/proj_arrow.png"
manifest["fx"]["projMagic"] = "/assets/custom/fx/proj_magic.png"
manifest["fx"]["shieldBlock"] = "/assets/custom/fx/shield_block.png"

with open(manifest_path, "w", encoding="utf-8", newline="\n") as f:
    json.dump(manifest, f, indent=2)

print("ASSETS_EXTENDED_OK")
