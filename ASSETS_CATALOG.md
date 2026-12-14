# The Legend of Social Studies Heroes｜遊戲素材圖片總覽（`ASSETS_CATALOG.md`）

線上視覺化圖片一覽網頁：[assets-gallery.html](https://ted710317-cloud.github.io/social6a-u3-arpg/assets-gallery.html)

資料來源：`js/art_manifest.js`、`data/world_content.js`（共 258 項 PNG 清單登錄資源 ＋ 遊戲封面 `assets/cover.jpg`）。

---

## 1. 遊戲封面（Cover）

| 名稱 | 規格 | 相對路徑 |
|---|---|---|
| 遊戲標題封面圖 | JPG (`1280×720`) | `assets/cover.jpg` |

---

## 2. 3 位可出戰主角（Heroes）

每位主角皆包含 1 張高解析立繪與 3 向（`down` / `up` / `right`，`left` 由程式水平翻轉產生）192×192 透明紙娃娃基底。

| ID | 角色名稱 | 定位 | 立繪（Portrait） | 紙娃娃基底（down / up / right） |
|---|---|---|---|---|
| `zhen` | 朕老師 | ⚖️ 均衡領隊型 | `assets/portraits/hero-zhen-portrait.png` | `assets/sprites/heroes/zhen-down.png`<br>`assets/sprites/heroes/zhen-up.png`<br>`assets/sprites/heroes/zhen-right.png` |
| `boy` | 男學生・阿凱 | ⚡ 疾風先鋒型 | `assets/portraits/hero-boy-portrait.png` | `assets/sprites/heroes/boy-down.png`<br>`assets/sprites/heroes/boy-up.png`<br>`assets/sprites/heroes/boy-right.png` |
| `girl` | 女學生・小蓮 | 🛡️ 韌性探索型 | `assets/portraits/hero-girl-portrait.png` | `assets/sprites/heroes/girl-down.png`<br>`assets/sprites/heroes/girl-up.png`<br>`assets/sprites/heroes/girl-right.png` |

### 2.1 三位主角專屬「黑龍重甲」一體成形造型（穿戴 `eq_cape_dragon_armor` 時自動切換）

| ID | 角色造型 | 規格 | 紙娃娃三向圖（down / up / right） |
|---|---|---|---|
| `zhen_dragon` | 朕老師（黑龍重甲） | 192×192 RGBA | `assets/sprites/heroes/zhen_dragon-down.png`<br>`assets/sprites/heroes/zhen_dragon-up.png`<br>`assets/sprites/heroes/zhen_dragon-right.png` |
| `boy_dragon` | 男學生・阿凱（黑龍重甲） | 192×192 RGBA | `assets/sprites/heroes/boy_dragon-down.png`<br>`assets/sprites/heroes/boy_dragon-up.png`<br>`assets/sprites/heroes/boy_dragon-right.png` |
| `girl_dragon` | 女學生・小蓮（黑龍重甲） | 192×192 RGBA | `assets/sprites/heroes/girl_dragon-down.png`<br>`assets/sprites/heroes/girl_dragon-up.png`<br>`assets/sprites/heroes/girl_dragon-right.png` |

---

## 3. 武器與裝備（23 件裝備 ＋ 1 把初始武器圖示／揮砍）

### 3.1 初始預設武器（未裝備商店武器時）

| ID | 名稱 | 圖示（64×64） | 揮砍武器圖（96×96） |
|---|---|---|---|
| `starter` | 數位初心短劍（預設武器） | `assets/sprites/icons/starter.png` | `assets/sprites/weapons/wpn_starter_sword.png` |

### 3.2 武器類（11 把）

| ID | 名稱 | 取得方式 | 圖示（64×64） | 紙娃娃穿戴圖層（192×192） | 揮砍武器圖（96×96） |
|---|---|---|---|---|---|
| `eq_wpn_bamboo_brush` | 文墨竹筆 | 商店 90 金幣 | `assets/sprites/icons/eq_wpn_bamboo_brush.png` | `assets/sprites/equip/eq_wpn_bamboo_brush-{down,up,right}.png` | `assets/sprites/weapons/wpn_bamboo_brush.png` |
| `eq_wpn_ai_saber` | AI 思辨光劍 | 商店 140 金幣 | `assets/sprites/icons/eq_wpn_ai_saber.png` | `assets/sprites/equip/eq_wpn_ai_saber-{down,up,right}.png` | `assets/sprites/weapons/wpn_ai_saber.png` |
| `eq_wpn_wave_blade` | 極光波紋聖劍 | 商店 540 金幣 | `assets/sprites/icons/eq_wpn_wave_blade.png` | `assets/sprites/equip/eq_wpn_wave_blade-{down,up,right}.png` | `assets/sprites/weapons/wpn_wave_blade.png` |
| `eq_wpn_crimson_blade` | 烈焰科技重劍 | 商店 850 金幣 | `assets/sprites/icons/eq_wpn_crimson_blade.png` | `assets/sprites/equip/eq_wpn_crimson_blade-{down,up,right}.png` | `assets/sprites/weapons/wpn_crimson_blade.png` |
| `eq_wpn_magnifier` | 事實查核放大鏡錘 | 商店 280 金幣 | `assets/sprites/icons/eq_wpn_magnifier.png` | `assets/sprites/equip/eq_wpn_magnifier-{down,up,right}.png` | `assets/sprites/weapons/wpn_magnifier.png` |
| `eq_wpn_star_wand` | 星願數據魔法杖 | 商店 320 金幣 | `assets/sprites/icons/eq_wpn_star_wand.png` | `assets/sprites/equip/eq_wpn_star_wand-{down,up,right}.png` | `assets/sprites/weapons/wpn_star_wand.png` |
| `eq_wpn_bow` | 精準獵鷹神弓 | 商店 480 金幣 | `assets/sprites/icons/eq_wpn_bow.png` | `assets/sprites/equip/eq_wpn_bow-{down,up,right}.png` | `assets/sprites/weapons/wpn_bow.png` |
| `eq_wpn_fire_wand` | 熾焰熱能魔法杖 | 商店 620 金幣 | `assets/sprites/icons/eq_wpn_fire_wand.png` | `assets/sprites/equip/eq_wpn_fire_wand-{down,up,right}.png` | `assets/sprites/weapons/wpn_fire_wand.png` |
| `eq_wpn_ice_wand` | 極地冰晶魔法杖 | 商店 620 金幣 | `assets/sprites/icons/eq_wpn_ice_wand.png` | `assets/sprites/equip/eq_wpn_ice_wand-{down,up,right}.png` | `assets/sprites/weapons/wpn_ice_wand.png` |
| `eq_wpn_wind_tornado_staff` | **蒼藍旋風魔導杖**（傳說限定） | 商店 1000 金幣 | `assets/sprites/icons/eq_wpn_wind_tornado_staff.png` | `assets/sprites/equip/eq_wpn_wind_tornado_staff-{down,up,right}.png` | `assets/sprites/weapons/wpn_wind_tornado_staff.png` |
| `eq_wpn_black_dragon_sword` | **黑龍炎魔劍** | **🔥 第 5 區魔王「失衡科技巨龍」限定掉落（商店買不到）** | `assets/sprites/icons/eq_wpn_black_dragon_sword.png` | `assets/sprites/equip/eq_wpn_black_dragon_sword-{down,up,right}.png` | `assets/sprites/weapons/wpn_black_dragon_sword.png` |

### 3.3 頭部／頭盔類（5 件）

| ID | 名稱 | 取得方式 | 圖示（64×64） | 紙娃娃穿戴圖層（192×192） |
|---|---|---|---|---|
| `eq_head_ar` | AR 藍綠極光風鏡 | 商店 110 金幣 | `assets/sprites/icons/eq_head_ar.png` | `assets/sprites/equip/eq_head_ar-{down,up,right}.png` |
| `eq_head_knight_helm` | 數位勇者頭盔 | 商店 450 金幣 | `assets/sprites/icons/eq_head_knight_helm.png` | `assets/sprites/equip/eq_head_knight_helm-{down,up,right}.png` |
| `eq_head_star_beret` | 櫻粉星徽貝雷帽 | 商店 220 金幣 | `assets/sprites/icons/eq_head_star_beret.png` | `assets/sprites/equip/eq_head_star_beret-{down,up,right}.png` |
| `eq_head_wind_wizard_hat` | **蒼藍魔導尖帽**（傳說限定） | 商店 1000 金幣 | `assets/sprites/icons/eq_head_wind_wizard_hat.png` | `assets/sprites/equip/eq_head_wind_wizard_hat-{down,up,right}.png` |
| `eq_head_dragon_helm` | **黑龍角戰盔** | **🔥 第 5 區魔王「失衡科技巨龍」限定掉落（商店買不到）** | `assets/sprites/icons/eq_head_dragon_helm.png` | `assets/sprites/equip/eq_head_dragon_helm-{down,up,right}.png` |

### 3.4 副手盾牌類（2 件）

| ID | 名稱 | 取得方式 | 圖示（64×64） | 紙娃娃穿戴圖層（192×192） |
|---|---|---|---|---|
| `eq_off_shield` | 雙重驗證聖盾 | 商店 250 金幣 | `assets/sprites/icons/eq_off_shield.png` | `assets/sprites/equip/eq_off_shield-{down,up,right}.png` |
| `eq_off_wing_shield` | 天使羽翼守護盾 | 商店 560 金幣 | `assets/sprites/icons/eq_off_wing_shield.png` | `assets/sprites/equip/eq_off_wing_shield-{down,up,right}.png` |

### 3.5 背部披風／鎧甲類（4 件）

| ID | 名稱 | 取得方式 | 圖示（64×64） | 紙娃娃穿戴圖層（192×192） |
|---|---|---|---|---|
| `eq_cape_ethics` | 數位足跡倫理披風 | 商店 280 金幣 | `assets/sprites/icons/eq_cape_ethics.png` | `assets/sprites/equip/eq_cape_ethics-{down,up,right}.png` |
| `eq_cape_pink_ribbon` | 櫻粉星願輕披風 | 商店 300 金幣 | `assets/sprites/icons/eq_cape_pink_ribbon.png` | `assets/sprites/equip/eq_cape_pink_ribbon-{down,up,right}.png` |
| `eq_cape_wind_mage` | **蒼藍疾風披風**（傳說限定） | 商店 1000 金幣 | `assets/sprites/icons/eq_cape_wind_mage.png` | `assets/sprites/equip/eq_cape_wind_mage-{down,up,right}.png` |
| `eq_cape_dragon_armor` | **黑龍翼鎧甲** | **🔥 第 5 區魔王「失衡科技巨龍」限定掉落（商店買不到）** | `assets/sprites/icons/eq_cape_dragon_armor.png` | `assets/sprites/equip/eq_cape_dragon_armor-{down,up,right}.png` |

### 3.6 光環類（1 件）

| ID | 名稱 | 取得方式 | 圖示（64×64） | 紙娃娃穿戴圖層（192×192） |
|---|---|---|---|---|
| `eq_aura_drone` | 斷聯永續浮游晶片 | 商店 780 金幣 | `assets/sprites/icons/eq_aura_drone.png` | `assets/sprites/equip/eq_aura_drone-{down,up,right}.png` |

---

## 4. 怪物與 5 區魔王（12 種一般／試煉怪 ＋ 5 區 Boss）

### 4.1 五大關卡守護魔王（Bosses）

| 所屬分區 | ID | 魔王名稱 | 地圖貼圖（Sprite） | 戰鬥立繪（Portrait） |
|---|---|---|---|---|
| 1區・能源動力谷 | `boss_energy_golem` | 能源失衡雙子巨像 | `assets/sprites/monsters/boss_energy_golem.png` (192×192) | `assets/portraits/boss_energy_golem-portrait.png` (512×512) |
| 2區・生技實驗園區 | `boss_biotech_golem` | 失控生技傀儡 | `assets/sprites/monsters/boss_biotech_golem.png` (256×256) | `assets/portraits/boss_biotech_golem-portrait.png` (256×256) |
| 3區・資訊迷霧街區 | `boss_clickfarm_hydra` | 農場文九頭蛇 | `assets/sprites/monsters/boss_clickfarm_hydra.png` (256×256) | `assets/portraits/boss_clickfarm_hydra-portrait.png` (256×256) |
| 4區・AI 資安要塞 | `boss_ai_core` | 失控 AI 核心 | `assets/sprites/monsters/boss_ai_core.png` (256×256) | `assets/portraits/boss_ai_core-portrait.png` (256×256) |
| 5區・未來共生聖殿 | `boss_tech_dragon` | **失衡科技巨龍**（地圖 2× 巨龍） | `assets/sprites/monsters/boss_tech_dragon.png` (512×512) | `assets/portraits/boss_tech_dragon-portrait.png` (512×512) |

### 4.2 10 隻答題試煉怪物 ＋ 2 種免答題一般巡邏怪

| 類型／分區 | ID | 名稱 | 地圖貼圖（Sprite） | 戰鬥立繪（Portrait） |
|---|---|---|---|---|
| 1區試煉怪 | `mon_power_slime` | 跳電史萊姆 | `assets/sprites/monsters/mon_power_slime.png` | `assets/portraits/mon_power_slime-portrait.png` |
| 1區試煉怪 | `mon_carbon_smog` | 碳排放煙霧怪 | `assets/sprites/monsters/mon_carbon_smog.png` | `assets/portraits/mon_carbon_smog-portrait.png` |
| 2區試煉怪 | `mon_gene_vine` | 基因變異藤蔓 | `assets/sprites/monsters/mon_gene_vine.png` | `assets/portraits/mon_gene_vine-portrait.png` |
| 2區試煉怪 | `mon_food_monster` | 匿名食安怪 | `assets/sprites/monsters/mon_food_monster.png` | `assets/portraits/mon_food_monster-portrait.png` |
| 3區試煉怪 | `mon_fake_bat` | 假新聞蝙蝠 | `assets/sprites/monsters/mon_fake_bat.png` | `assets/portraits/mon_fake_bat-portrait.png` |
| 3區試煉怪 | `mon_clickbait_crow` | 標題黨烏鴉 | `assets/sprites/monsters/mon_clickbait_crow.png` | `assets/portraits/mon_clickbait_crow-portrait.png` |
| 4區試煉怪 | `mon_phishing_goblin` | 釣魚連結哥布林 | `assets/sprites/monsters/mon_phishing_goblin.png` | `assets/portraits/mon_phishing_goblin-portrait.png` |
| 4區試煉怪 | `mon_deepfake_chameleon` | 深偽變色龍 | `assets/sprites/monsters/mon_deepfake_chameleon.png` | `assets/portraits/mon_deepfake_chameleon-portrait.png` |
| 5區試煉怪 | `mon_ewaste_golem` | 電子垃圾石像 | `assets/sprites/monsters/mon_ewaste_golem.png` | `assets/portraits/mon_ewaste_golem-portrait.png` |
| 5區試煉怪 | `mon_screen_ghost` | 螢幕沉迷幽靈 | `assets/sprites/monsters/mon_screen_ghost.png` | `assets/portraits/mon_screen_ghost-portrait.png` |
| 免答題小怪 | `mon_basic_slime` | 草地小史萊姆 | `assets/sprites/monsters/mon_basic_slime.png` | （免答題無須立繪） |
| 免答題小怪 | `mon_goblin_archer` | 箭手小哥布林 | `assets/sprites/monsters/mon_goblin_archer.png` | （免答題無須立繪） |

---

## 5. 9 位地圖 NPC

| ID | 名稱 | 地圖貼圖（192×192） | 對話立繪（Portrait） |
|---|---|---|---|
| `npc_supplier` | 補給商阿福 | `assets/sprites/npcs/npc_supplier.png` | `assets/portraits/npc-supplier-portrait.png` |
| `npc_guard` | 關卡守衛阿勇 | `assets/sprites/npcs/npc_guard.png` | `assets/portraits/npc-guard-portrait.png` |
| `npc_farmer` | 科技農夫林伯伯 | `assets/sprites/npcs/npc_farmer.png` | `assets/portraits/npc-farmer-portrait.png` |
| `npc_herdboy` | 保育牧童小安 | `assets/sprites/npcs/npc_herdboy.png` | `assets/portraits/npc-herdboy-portrait.png` |
| `npc_child` | 校園小記者小宇 | `assets/sprites/npcs/npc_child.png` | `assets/portraits/npc-child-portrait.png` |
| `npc_friend` | 小蓮的好友・小樂 | `assets/sprites/npcs/npc_friend.png` | `assets/portraits/npc-friend-portrait.png` |
| `hero_dufu` | 詩聖・杜甫 | `assets/sprites/npcs/hero_dufu.png` | `assets/portraits/hero-dufu-portrait.png` |
| `hero_meng` | 山水詩人・孟浩然 | `assets/sprites/npcs/hero_meng.png` | `assets/portraits/hero-meng-portrait.png` |
| `npc_wife` | 永續生活家美芬阿姨 | `assets/sprites/npcs/npc_wife.png` | `assets/portraits/npc-wife-portrait.png` |

---

## 6. 14 座課本知識地標（Landmarks）

| 分區 | ID | 地標名稱 | 圖片路徑 |
|---|---|---|---|
| 1區・能源動力谷 | `lm_hydro` | 水力發電廠 | `assets/sprites/landmarks/lm_hydro.png` |
| 1區・能源動力谷 | `lm_thermal` | 火力發電廠 | `assets/sprites/landmarks/lm_thermal.png` |
| 1區・能源動力谷 | `lm_nuclear` | 核能發電廠 | `assets/sprites/landmarks/lm_nuclear.png` |
| 1區・能源動力谷 | `lm_green_energy` | 太陽能與風力示範站 | `assets/sprites/landmarks/lm_green_energy.png` |
| 2區・生技實驗園區 | `lm_dolly` | 複製羊「桃莉」牧欄 | `assets/sprites/landmarks/lm_dolly.png` |
| 2區・生技實驗園區 | `lm_ferret` | 複製「黑足雪貂」保育站 | `assets/sprites/landmarks/lm_ferret.png` |
| 2區・生技實驗園區 | `lm_biotech_lab` | 基改與生醫實驗室 | `assets/sprites/landmarks/lm_biotech_lab.png` |
| 3區・資訊迷霧街區 | `lm_factcheck` | 事實查核公告欄 | `assets/sprites/landmarks/lm_factcheck.png` |
| 3區・資訊迷霧街區 | `lm_echo_tower` | 同溫層喇叭塔與數位學習站 | `assets/sprites/landmarks/lm_echo_tower.png` |
| 4區・AI 資安要塞 | `lm_vault` | 個資密碼保險庫 | `assets/sprites/landmarks/lm_vault.png` |
| 4區・AI 資安要塞 | `lm_cc_museum` | 創用 CC 博物館 | `assets/sprites/landmarks/lm_cc_museum.png` |
| 4區・AI 資安要塞 | `lm_ai_terminal` | AI 互動與深偽終端機 | `assets/sprites/landmarks/lm_ai_terminal.png` |
| 5區・未來共生聖殿 | `lm_ewaste` | 電子廢棄物回收站 | `assets/sprites/landmarks/lm_ewaste.png` |
| 5區・未來共生聖殿 | `lm_digital_detox` | 科技斷聯靜心亭 | `assets/sprites/landmarks/lm_digital_detox.png` |

---

## 7. 9 項互動物件與掉落物（Props）

| Key | 用途 | 規格 | 路徑 |
|---|---|---|---|
| `bush` | 可砍草叢 | 80×80 | `assets/sprites/props/bush.png` |
| `crate` | 可砍木箱 | 80×80 | `assets/sprites/props/crate.png` |
| `chest_closed` | 知識寶箱（未開） | 80×80 | `assets/sprites/props/chest_closed.png` |
| `chest_open` | 知識寶箱（已開） | 80×80 | `assets/sprites/props/chest_open.png` |
| `heart_full` | 滿顆愛心掉落物 | 64×64 | `assets/sprites/props/heart_full.png` |
| `heart_half` | 半顆愛心掉落物 | 64×64 | `assets/sprites/props/heart_half.png` |
| `coin_0` | 知識金幣（影格 0） | 64×64 | `assets/sprites/props/coin_0.png` |
| `coin_1` | 知識金幣（影格 1） | 64×64 | `assets/sprites/props/coin_1.png` |
| `enemy_arrow` | 箭手小哥布林箭矢 | 48×48 | `assets/sprites/props/enemy_arrow.png` |

---

## 8. 五大關卡像素磚片（5 區 × 12 張 = 60 張，80×80 PNG）

各分區（`zone_1_energy`、`zone_2_biotech`、`zone_3_media`、`zone_4_ai_sec`、`zone_5_future`）皆包含以下 12 種磚片，路徑格式為 `assets/tiles/{zoneId}_{tileKey}.png`：

- `ground_0`、`ground_1`、`ground_2`（地面變化）
- `path`（道路）
- `wall_top`、`wall_face`（立體牆頂與牆面）
- `water_0`、`water_1`（水域影格 0/1）
- `bridge`（橋面）
- `tree`（樹木／科技植栽）
- `portal`（分區傳送點）
- `stall`（攤位／設施底座）
