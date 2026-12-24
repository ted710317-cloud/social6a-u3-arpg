/**
 * 國小六上社會第三單元《迎向科技發展新挑戰》— 世界觀、角色、裝備、知識地標與怪物設定
 * 共用全域物件：window.U3_CONTENT
 */
(function (root) {
  "use strict";

  const ZONES = [
    {
      id: "zone_1_energy",
      order: 1,
      name: "3-1 能源動力谷",
      subtitle: "電力發展、再生能源與環境代價",
      softCapLv: 3,
      requiredLandmarks: 2,
      bossId: "boss_energy_golem",
      nextZoneId: "zone_2_biotech",
      themeColor: "#0284C7",
      portalDesc: "前往「生技實驗園區」，探索基因科技與物種複製的奧秘！"
    },
    {
      id: "zone_2_biotech",
      order: 2,
      name: "3-2 生技實驗園區",
      subtitle: "複製動物、基因改造與生命倫理",
      softCapLv: 5,
      requiredLandmarks: 2,
      bossId: "boss_biotech_golem",
      nextZoneId: "zone_3_media",
      themeColor: "#16A34A",
      portalDesc: "前往「資訊迷霧街區」，識破網路假訊息與演算法同溫層！"
    },
    {
      id: "zone_3_media",
      order: 3,
      name: "3-3 資訊迷霧街區",
      subtitle: "事實查核、媒體識讀與數位落差",
      softCapLv: 7,
      requiredLandmarks: 2,
      bossId: "boss_clickfarm_hydra",
      nextZoneId: "zone_4_ai_sec",
      themeColor: "#7C3AED",
      portalDesc: "前往「AI 資安要塞」，守護個人資料、著作權與 AI 倫理！"
    },
    {
      id: "zone_4_ai_sec",
      order: 4,
      name: "3-4 AI 資安要塞",
      subtitle: "帳號安全、智慧財產與人工智慧風險",
      softCapLv: 9,
      requiredLandmarks: 2,
      bossId: "boss_ai_core",
      nextZoneId: "zone_5_future",
      themeColor: "#EA580C",
      portalDesc: "前往「未來共生聖殿」，迎接淨零永續與科技斷聯的終極試煉！"
    },
    {
      id: "zone_5_future",
      order: 5,
      name: "3-5 未來共生聖殿",
      subtitle: "電子廢棄物回收、淨零排放與健康上網",
      softCapLv: 12,
      requiredLandmarks: 2,
      bossId: "boss_tech_dragon",
      nextZoneId: "zone_4_1_customs",
      themeColor: "#0F766E",
      portalDesc: "前往第四單元 4-1「風俗與信仰」，探索臺灣廟埕文化、生活規範與科技禮俗變遷！"
    },
    {
      id: "zone_4_1_customs",
      order: 6,
      name: "4-1 風俗與信仰",
      subtitle: "生活規範、風俗習慣、宗教信仰與科技變遷",
      softCapLv: 14,
      requiredLandmarks: 4,
      bossId: "boss_dark_tudigong",
      nextZoneId: "zone_4_2_law",
      themeColor: "#B45309",
      portalDesc: "前往第四單元 4-2「道德與法律」，走進秩序街區，守護兒少權益！"
    },
    {
      id: "zone_4_2_law",
      order: 7,
      name: "4-2 道德與法律",
      subtitle: "道德自律、法律強制力與兒少權益守護",
      softCapLv: 15,
      requiredLandmarks: 4,
      bossId: "boss_unbalanced_scale",
      nextZoneId: "zone_4_3_constitution",
      themeColor: "#1E40AF",
      portalDesc: "前往第四單元 4-3「憲法校園・平等與自由」，認識憲法如何保障每個人的權利！"
    },
    {
      id: "zone_4_3_constitution",
      order: 8,
      name: "4-3 憲法校園・平等與自由",
      subtitle: "憲法根本大法、平等權、自由權與參政權",
      softCapLv: 16,
      requiredLandmarks: 4,
      bossId: "boss_bias_shadow",
      nextZoneId: "zone_4_4_tax",
      themeColor: "#6D28D9",
      portalDesc: "前往第四單元 4-4「稅金築夢鎮・國民三大義務」，認識受國民教育、服兵役與納稅如何讓社會運轉！"
    },
    {
      id: "zone_4_4_tax",
      order: 9,
      name: "4-4 稅金築夢鎮・國民三大義務",
      subtitle: "受國民教育、服兵役與納稅：權利與義務的循環",
      softCapLv: 17,
      requiredLandmarks: 4,
      bossId: "boss_tax_blackhole",
      nextZoneId: "zone_4_5_democracy",
      themeColor: "#92400E",
      portalDesc: "前往第四單元 4-5「民主議事城・五院分工與公民行動」，認識五院如何分工、行人路權與防制酒駕！"
    },
    {
      id: "zone_4_5_democracy",
      order: 10,
      name: "4-5 民主議事城・五院分工與公民行動",
      subtitle: "五院分工、行人路權、防制酒駕與公民參與",
      softCapLv: 18,
      requiredLandmarks: 4,
      bossId: "boss_drunk_speedking",
      nextZoneId: "zone_final_corridor",
      themeColor: "#1D4ED8",
      portalDesc: "恭喜通過憲法與民主第三試煉！前方是「🏆 終極總複習傳送門」，通往暗黑知識的試煉長廊！"
    },
    {
      id: "zone_final_corridor",
      order: 11,
      name: "最終試煉・暗黑知識的試煉長廊",
      subtitle: "五段試煉・十隻魔王幻影・三四單元總複習",
      softCapLv: 20,
      requiredLandmarks: 5,
      bossId: "boss_dark_knowledge",
      nextZoneId: "zone_final_boss",
      themeColor: "#4C1D95",
      portalDesc: "穿越五段試煉長廊、擊敗十隻魔王幻影後，東側的「回歸之門」將通往魔王房間！"
    },
    {
      id: "zone_final_boss",
      order: 12,
      name: "最終決戰・回歸之門魔王房間",
      subtitle: "暗黑知識最終決戰・知識用來思考與解決問題",
      softCapLv: 20,
      requiredLandmarks: 0,
      bossId: "boss_dark_knowledge",
      nextZoneId: null,
      themeColor: "#7C2D12",
      portalDesc: "打敗暗黑知識，集滿智慧鑰匙，推開回歸之門回到現實教室！"
    }
  ];

  // 固定總點數池 20 ★：16 點角色基底 + 4 點可重骰自由配點（單項限制 [3, 8]；HP = 50 + pHp×10，1 顆心 = 20 HP）
  const HEROES = [
    {
      id: "zhen",
      name: "朕老師",
      fullName: "朕老師",
      title: "均衡領航導師",
      archetype: "⚖️ 均衡領隊型",
      color: "#0F766E",
      accentColor: "#EAB308",
      baseStats: { pAtk: 4, pHp: 4, pFocus: 5, pLuck: 3 },
      baseArray: [4, 4, 5, 3],
      desc: "熟悉課本脈絡的領航者，基礎 4.5 顆心、專注力穩定、攻守均衡，延續《田園詩勇者傳》經典手感。"
    },
    {
      id: "boy",
      name: "阿凱",
      fullName: "男學生・阿凱",
      title: "疾風先鋒少年",
      archetype: "⚡ 疾風先鋒型",
      color: "#2563EB",
      accentColor: "#F97316",
      baseStats: { pAtk: 5, pHp: 3, pFocus: 5, pLuck: 3 },
      baseArray: [5, 3, 5, 3],
      desc: "衝勁十足的陽光行動派，攻擊力強、快答判定寬裕（基礎 4 顆心起），適合喜歡一擊必殺破關的玩家。"
    },
    {
      id: "girl",
      name: "小蓮",
      fullName: "女學生・小蓮",
      title: "韌性探索少女",
      archetype: "🛡️ 韌性探索型",
      color: "#F43F5E",
      accentColor: "#14B8A6",
      baseStats: { pAtk: 3, pHp: 5, pFocus: 3, pLuck: 5 },
      baseArray: [3, 5, 3, 5],
      desc: "細心謹慎的探索少女，基礎 5 顆心起最耐打、答對金幣掉落率高，最適合穩健紮實複習。"
    }
  ];

  // 20 件科技與多元風格裝備（weapon 10 + head 4 + offhand 2 + cape 3 + aura 1；所有 hpBonus 皆為 10 的倍數以對齊半顆心制）
  const EQUIPMENT = [
    // --- 武器類 (10) ---
    {
      id: "eq_wpn_bamboo_brush",
      slot: "weapon",
      name: "文墨竹筆",
      spriteKey: "eq_wpn_bamboo_brush",
      price: 90,
      atkBonus: 3,
      hpBonus: 0,
      desc: "青綠雅緻竹筆，揮毫時可向前發射墨汁彈進行約 3 格遠距攻擊，輕巧靈活！",
      eduConcept: "數位寫作與言論負責：提筆如在網路留言，先查證思考再落墨，展現素養風範。",
      skillKey: "range_ink"
    },
    {
      id: "eq_wpn_ai_saber",
      slot: "weapon",
      name: "AI 思辨光劍",
      spriteKey: "eq_wpn_ai_saber",
      price: 140,
      atkBonus: 5,
      hpBonus: 0,
      desc: "電光藍長刃，延長「極速會心一擊」判定時間 +1.5 秒並提升斬擊傷害。",
      eduConcept: "人機協作素養：善用人工智慧工具輔助思考，仍由人類掌握最終判斷。",
      skillKey: "extend_quick_ms"
    },
    {
      id: "eq_wpn_wave_blade",
      slot: "weapon",
      name: "極光波紋聖劍",
      spriteKey: "eq_wpn_wave_blade",
      price: 540,
      atkBonus: 6,
      hpBonus: 10,
      desc: "揮劍時可射出遠距翡翠光波擊中巡邏怪物，同時強化體力！",
      eduConcept: "潔淨能源與遠距科技：如同綠能電網與遠距傳輸，將守護力量延伸至遠方。",
      skillKey: "range_wave"
    },
    {
      id: "eq_wpn_crimson_blade",
      slot: "weapon",
      name: "烈焰科技重劍",
      spriteKey: "eq_wpn_crimson_blade",
      price: 850,
      atkBonus: 9,
      hpBonus: 0,
      desc: "近戰高爆發科技重劍，具備全武器最高的 +9 攻擊力與猛烈斬擊威力！",
      eduConcept: "高能量科技雙面刃：強大火力與運算力須搭配精準倫理控制，方能發揮正向力量。",
      skillKey: "heavy_cleave"
    },
    {
      id: "eq_wpn_magnifier",
      slot: "weapon",
      name: "事實查核放大鏡錘",
      spriteKey: "eq_wpn_magnifier",
      price: 280,
      atkBonus: 4,
      hpBonus: 0,
      desc: "亮金警示巨錘，每場戰鬥可主動發動 1 次「50/50 刪去錯誤選項」。",
      eduConcept: "事實查核「停、看、聽」：比對權威來源，過濾不實謠言。",
      skillKey: "remove_wrong_opt"
    },
    {
      id: "eq_wpn_star_wand",
      slot: "weapon",
      name: "星願數據魔法杖",
      spriteKey: "eq_wpn_star_wand",
      price: 320,
      atkBonus: 5,
      hpBonus: 10,
      desc: "可愛星光魔法杖，可射出遠距星光魔法波並延長快答判定 +1.0 秒！",
      eduConcept: "大數據與精準思考：從海量資訊中辨識關鍵線索，從容做出正確選擇。",
      skillKey: "range_star_wave"
    },
    {
      id: "eq_wpn_bow",
      slot: "weapon",
      name: "精準獵鷹神弓",
      spriteKey: "eq_wpn_bow",
      price: 480,
      atkBonus: 6,
      hpBonus: 0,
      desc: "遠距離射出高速箭矢（射程 6.5 格），精準鎖定巡邏怪物並從遠處發動攻勢！",
      eduConcept: "精準查證與資訊鎖定：在網路海量訊息中鎖定權威原始來源，不被誤導。",
      skillKey: "range_bow"
    },
    {
      id: "eq_wpn_fire_wand",
      slot: "weapon",
      name: "熾焰熱能魔法杖",
      spriteKey: "eq_wpn_fire_wand",
      price: 620,
      atkBonus: 7,
      hpBonus: 10,
      desc: "射出熾熱火球魔法（射程 5.5 格、高傷害燃燒光束），並增加半顆心體力！",
      eduConcept: "火力與熱能發電雙面刃：強大熱能驅動電力發展，也須兼顧減碳與空氣品質。",
      skillKey: "range_fire_magic"
    },
    {
      id: "eq_wpn_ice_wand",
      slot: "weapon",
      name: "極地冰晶魔法杖",
      spriteKey: "eq_wpn_ice_wand",
      price: 620,
      atkBonus: 5,
      hpBonus: 20,
      desc: "射出冰晶魔法彈（射程 5.5 格）並使怪物冰凍減速（移速減半 3 秒），加 1 顆心體力！",
      eduConcept: "數位冷靜思考：面對網路誇張標題先「停、看、聽」冷靜降溫，不衝動轉傳。",
      skillKey: "range_ice_magic"
    },
    {
      id: "eq_wpn_wind_tornado_staff",
      slot: "weapon",
      name: "蒼藍旋風魔導杖",
      spriteKey: "eq_wpn_wind_tornado_staff",
      tier: "傳說限定",
      price: 1000,
      atkBonus: 9,
      hpBonus: 10,
      desc: "傳說限定風屬性魔導杖！揮擊發射 2 個扇形蒼藍龍捲風（射程 6.5 格），橫掃敵群與障礙！",
      eduConcept: "風力再生能源與智慧調度：借鏡自然風能轉化潔淨電力，以科技調和效率與永續。",
      skillKey: "range_wind_tornado"
    },
    // --- 頭部／帽子／頭盔類 (4) ---
    {
      id: "eq_head_ar",
      slot: "head",
      name: "AR 藍綠極光風鏡",
      spriteKey: "eq_head_ar",
      price: 110,
      atkBonus: 2,
      hpBonus: 10,
      desc: "參考朕老師招牌藍綠風鏡設計，戰鬥時可預覽題目難度與關聯地標提示！",
      eduConcept: "媒體識讀與來源查證：戴上理性透鏡看清背景脈絡，不被標題帶偏。",
      skillKey: "preview_tag"
    },
    {
      id: "eq_head_knight_helm",
      slot: "head",
      name: "數位勇者頭盔",
      spriteKey: "eq_head_knight_helm",
      price: 450,
      atkBonus: 3,
      hpBonus: 20,
      desc: "堅固的藍銀數位頭盔，大幅增加 +1 顆心體力上限與 +3 攻擊力！",
      eduConcept: "數位公民責任感：在網路世界保持謹慎自律，為自己的言行築起防護。",
      skillKey: "helm_guard"
    },
    {
      id: "eq_head_star_beret",
      slot: "head",
      name: "櫻粉星徽貝雷帽",
      spriteKey: "eq_head_star_beret",
      price: 220,
      atkBonus: 1,
      hpBonus: 20,
      desc: "點綴閃亮星徽的可愛粉紅貝雷帽，增加 +1 顆心體力且答對金幣獎勵 +15%！",
      eduConcept: "尊重智慧財產與創用 CC：欣賞原創設計之美，正向支持合法創作生態。",
      skillKey: "beret_luck"
    },
    {
      id: "eq_head_wind_wizard_hat",
      slot: "head",
      name: "蒼藍魔導尖帽",
      spriteKey: "eq_head_wind_wizard_hat",
      tier: "傳說限定",
      price: 1000,
      atkBonus: 4,
      hpBonus: 30,
      desc: "傳說限定蒼藍尖頂魔導帽！大幅提升 +1.5 顆心體力上限與 +4 攻擊力，洞悉萬象！",
      eduConcept: "媒體識讀與全景思辨：保持獨立冷靜視野，不隨網路帶風向與不實謠言起舞。",
      skillKey: "wind_hat_wisdom"
    },
    // --- 副手盾牌類 (2) ---
    {
      id: "eq_off_shield",
      slot: "offhand",
      name: "雙重驗證聖盾",
      spriteKey: "eq_off_shield",
      price: 250,
      atkBonus: 0,
      hpBonus: 20,
      desc: "藍金科技聖盾，增加 +1 顆心體力且每場戰鬥可免費抵擋 1 次答錯反擊扣血。",
      eduConcept: "個人資安防護：高強度密碼搭配雙重驗證（2FA），降低帳號被盜風險。",
      skillKey: "block_wrong_once"
    },
    {
      id: "eq_off_wing_shield",
      slot: "offhand",
      name: "天使羽翼守護盾",
      spriteKey: "eq_off_wing_shield",
      price: 560,
      atkBonus: 1,
      hpBonus: 20,
      desc: "飾有純白羽翼的可愛守護盾，抵擋 1 次答錯反擊且每次答對回復 +5 HP！",
      eduConcept: "生命倫理與同理守護：以善良與法律規範守護萬物尊嚴，遠離網路霸凌。",
      skillKey: "wing_shield_heal"
    },
    // --- 背部披風類 (2) ---
    {
      id: "eq_cape_ethics",
      slot: "cape",
      name: "數位足跡倫理披風",
      spriteKey: "eq_cape_ethics",
      price: 280,
      atkBonus: 1,
      hpBonus: 10,
      desc: "皇室紫金邊披風，答對題目金幣獎勵 +25%，並強化攻擊與體力。",
      eduConcept: "數位足跡與網路禮儀：凡走過必留下軌跡，在網路空間也應守法有禮。",
      skillKey: "coin_boost_25"
    },
    {
      id: "eq_cape_pink_ribbon",
      slot: "cape",
      name: "櫻粉星願輕披風",
      spriteKey: "eq_cape_pink_ribbon",
      price: 300,
      atkBonus: 1,
      hpBonus: 20,
      desc: "柔美蝴蝶結粉紅披風，增加 +1 顆心體力且答對題目金幣獎勵 +20%！",
      eduConcept: "溫暖科技與數位共融：消弭城鄉與世代數位落差，讓科技充滿人情溫度。",
      skillKey: "pink_cape_boost"
    },
    {
      id: "eq_cape_wind_mage",
      slot: "cape",
      name: "蒼藍疾風披風",
      spriteKey: "eq_cape_wind_mage",
      tier: "傳說限定",
      price: 1000,
      atkBonus: 3,
      hpBonus: 30,
      speedMul: 1.15,
      desc: "傳說限定蒼藍金紋披風！移動速度提升 +15%，並增加 +1.5 顆心體力與 +3 攻擊力！",
      eduConcept: "敏捷數位應變力：善用正確工具迅速查證與守護權益，自信迎向科技新未來。",
      skillKey: "wind_cape_swift"
    },
    // --- 光環類 (1) ---
    {
      id: "eq_aura_drone",
      slot: "aura",
      name: "斷聯永續浮游晶片",
      spriteKey: "eq_aura_drone",
      price: 780,
      atkBonus: 3,
      hpBonus: 10,
      desc: "身旁伴飛的翠綠無人機光球，連續答對 5 題時自動回復 +15 HP。",
      eduConcept: "健康上網與環境永續：懂得適時與螢幕斷聯、實踐資源循環才能走得長遠。",
      skillKey: "streak_heal"
    },
    // --- 第 5 區最終魔王限定掉落【黑龍套裝】(3，商店買不到) ---
    {
      id: "eq_head_dragon_helm",
      slot: "head",
      name: "黑龍角戰盔",
      spriteKey: "eq_head_dragon_helm",
      price: 0,
      bossDropOnly: true,
      atkBonus: 4,
      hpBonus: 30,
      desc: "擊敗「失衡科技巨龍」限定掉落！霸氣黑龍角戰盔，大幅提升 +1.5 顆心體力與 +4 攻擊力。",
      eduConcept: "科技風險覺察與自律：駕馭強大力量前先戴上理性戰盔，守護自我與他人界線。",
      skillKey: "dragon_helm_crit"
    },
    {
      id: "eq_cape_dragon_armor",
      slot: "cape",
      name: "黑龍翼鎧甲",
      spriteKey: "eq_cape_dragon_armor",
      price: 0,
      bossDropOnly: true,
      atkBonus: 2,
      hpBonus: 30,
      desc: "擊敗「失衡科技巨龍」限定掉落！展開黑龍雙翼的闇金鎧甲，提升 +1.5 顆心體力、+2 攻擊與 +15% 移動速度！",
      eduConcept: "科技平衡與永續共好：掌握失衡巨龍的力量轉化為守護家園的羽翼。",
      skillKey: "dragon_armor_wing"
    },
    {
      id: "eq_wpn_black_dragon_sword",
      slot: "weapon",
      name: "黑龍炎魔劍",
      spriteKey: "eq_wpn_black_dragon_sword",
      price: 0,
      bossDropOnly: true,
      atkBonus: 10,
      hpBonus: 20,
      desc: "擊敗「失衡科技巨龍」限定掉落！高攻擊力神兵，揮劍釋放熾熱紅色龍焰並發射紅色火焰波（射程 6 格）！",
      eduConcept: "以善念駕馭尖端科技：將熾熱能量化為正義之光，照亮未來科技生活。",
      skillKey: "range_dragon_flame"
    },
    // --- 第四單元 4-1 魔王限定掉落【土地神杖】(商店買不到) ---
    {
      id: "eq_wpn_earth_god_staff",
      slot: "weapon",
      name: "土地神杖",
      spriteKey: "eq_wpn_earth_god_staff",
      tier: "魔王限定",
      price: 0,
      bossDropOnly: true,
      atkBonus: 9,
      hpBonus: 20,
      desc: "擊敗「暗黑土地公」限定掉落！T4 神兵，揮動時於四周 1 格發出 360° 金翠神光波，震擊身旁小怪與草叢木箱！",
      eduConcept: "敬畏與自律：守護鄉里的土地神杖提醒我們，即使無人看見也應遵守生活規範。",
      skillKey: "aoe_earth_pulse"
    },
    // --- 第四單元 4-2 魔王限定掉落【守序天平杖】(商店買不到) ---
    {
      id: "eq_wpn_order_scale_staff",
      slot: "weapon",
      name: "守序天平杖",
      spriteKey: "eq_wpn_order_scale_staff",
      tier: "魔王限定",
      price: 0,
      bossDropOnly: true,
      atkBonus: 8,
      hpBonus: 30,
      desc: "擊敗「失衡天平魔」限定掉落！T4 神兵，揮動時朝前方 3 格展開 60 度扇形三道金藍秩序光束，貫穿扇形內的小怪與草叢木箱！",
      eduConcept: "守法是底線，公德是高度：天平杖提醒我們，秩序靠法律守護，也靠自律成就。",
      skillKey: "line_order_beam"
    },
    // --- 第四單元 4-3 魔王限定掉落【憲法平權聖盾】(商店買不到) ---
    {
      id: "eq_off_equality_shield",
      slot: "offhand",
      name: "憲法平權聖盾",
      spriteKey: "eq_off_equality_shield",
      tier: "魔王限定",
      price: 0,
      bossDropOnly: true,
      atkBonus: 2,
      hpBonus: 30,
      desc: "擊敗「封口偏見影魔」限定掉落！T4 盾牌，每場戰鬥自動抵擋 1 次答錯反擊傷害，且每張地圖第一次死亡不掉裝備！",
      eduConcept: "憲法守護平等：法律之前人人平等，憲法保障每個人不受歧視、自由表達的權利。",
      skillKey: "equality_guard"
    },
    // --- 第四單元 4-4 魔王限定掉落【公民三印守護環】(商店買不到) ---
    {
      id: "eq_aura_civic_triad",
      slot: "aura",
      name: "公民三印守護環",
      spriteKey: "eq_aura_civic_triad",
      tier: "魔王限定",
      price: 0,
      bossDropOnly: true,
      atkBonus: 4,
      hpBonus: 20,
      desc: "擊敗「逃稅黑洞巨怪」限定掉落！受教、服兵役、納稅三枚徽章繞身守護：同一場戰鬥連對 2 題回復 1 顆愛心，本場金幣 +15%（每場一次）！",
      eduConcept: "公德循環：受國民教育、服兵役、納稅是國民三大義務；盡義務換來學校、公園、醫療等公共建設，權利與義務彼此循環。",
      skillKey: "civic_cycle"
    },
    // --- 商店光環【雷電球】(2026-12-20 新增) ---
    {
      id: "eq_aura_lightning_orb",
      slot: "aura",
      name: "雷電球",
      spriteKey: "eq_aura_lightning_orb",
      price: 1200,
      atkBonus: 3,
      hpBonus: 20,
      desc: "藍色閃電球繞身環繞！每答對 1 題累積 1 點雷電充能（答錯不清零），集滿 3 點且 3 格內有敵人時自動爆發：免答題小怪受基礎攻擊×0.6 傷害、答題怪電暈 1 秒、魔王每道閃電 20 傷！",
      eduConcept: "累積與爆發：知識一點一滴累積，關鍵時刻就能化為解決問題的力量。",
      skillKey: "lightning_orb"
    },
    // --- 商店光環【黑龍波】(2026-12-20 新增) ---
    {
      id: "eq_aura_black_dragon",
      slot: "aura",
      name: "黑龍波",
      spriteKey: "eq_aura_black_dragon",
      price: 2500,
      atkBonus: 6,
      hpBonus: 30,
      desc: "黑色龍珠繞身環繞！施放聚氣衝擊波（Q）時改為八條黑龍朝八方向蜿蜒飛出（射程 6 格）：秒殺免答題小怪、震退並緩速答題怪 4 秒、對魔王造成 30% 最大血量傷害（每隻限 1 次）！",
      eduConcept: "駕馭力量：強大的力量要用在守護與解決問題，而不是失控傷害他人。",
      skillKey: "black_dragon_wave"
    },
    // --- 第四單元 4-5 魔王限定掉落【五院星輝秩序槌】(商店買不到) ---
    {
      id: "eq_wpn_five_power_gun",
      slot: "weapon",
      name: "五院星輝秩序槌",
      spriteKey: "eq_wpn_five_power_gun",
      tier: "魔王限定",
      price: 0,
      bossDropOnly: true,
      atkBonus: 11,
      hpBonus: 30,
      desc: "擊敗「狂飆酒駕失控王」限定掉落！象徵立法院長議事錘的 T4.5 準畢業神兵，揮動時朝前方 6.5 格發射金藍貫穿星光束，終點爆開成五道象徵五院的星輝雷射並定身小怪 0.8 秒！",
      eduConcept: "五權分工、互相制衡：行政、立法、司法、考試、監察五院分工合作，公民參與讓民主更完整。",
      skillKey: "five_power_beam"
    },
    // --- 最終魔王「暗黑知識」限定掉落【回歸之鑰・智慧冠冕】(商店買不到) ---
    {
      id: "eq_head_wisdom_crown",
      slot: "head",
      name: "回歸之鑰・智慧冠冕",
      spriteKey: "eq_head_wisdom_crown",
      tier: "魔王限定",
      price: 0,
      bossDropOnly: true,
      atkBonus: 5,
      hpBonus: 40,
      desc: "擊敗最終魔王「暗黑知識」限定掉落！鑲嵌打開課本與鑰匙寶石的智慧冠冕，答題斬擊傷害 +10%，是通關勇者的榮耀證明！",
      eduConcept: "知識的真諦：知識不是背誦的碎片，而是用來思考、查證與解決問題的力量；理解了，就能推開回歸之門。",
      skillKey: "wisdom_crown"
    },
    // --- 🔥 地獄級 1 第三單元魔王限定掉落（第一批 5 件） ---
    {
      id: "eq_wpn_hell_boomerang",
      slot: "weapon",
      name: "綠能渦輪迴力鏢",
      spriteKey: "eq_wpn_hell_boomerang",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 12,
      hpBonus: 30,
      desc: "地獄級 1 以上擊敗 3-1「能源失衡雙子巨像」限定掉落！射出 5.5 格後自動折返飛回手中，去回兩段貫穿小怪並順手捲回沿途金幣與愛心！",
      eduConcept: "再生能源循環：風力與太陽能生生不息、循環再利用，帶來永續能量。",
      skillKey: "hell_boomerang"
    },
    {
      id: "eq_wpn_hell_grenade",
      slot: "weapon",
      name: "生技淨化榴彈",
      spriteKey: "eq_wpn_hell_grenade",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 13,
      hpBonus: 30,
      desc: "地獄級 1 以上擊敗 3-2「失控生技傀儡」限定掉落！拋物線投擲 4.5 格並飛越障礙物，落地引發圓形生技爆破，清除範圍免答題小怪並震退緩速敵人！",
      eduConcept: "生物科技把關：精準投遞與食品安全檢測，消滅食安威脅。",
      skillKey: "hell_grenade"
    },
    {
      id: "eq_wpn_hell_chain_staff",
      slot: "weapon",
      name: "真相連鎖閃電杖",
      spriteKey: "eq_wpn_hell_chain_staff",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 12,
      hpBonus: 30,
      desc: "地獄級 1 以上擊敗 3-3「農場文九頭蛇」限定掉落！射出真相電光命中敵人後，自動彈跳連鎖附近最多 3 隻敵人並電暈次要目標！",
      eduConcept: "媒體識讀與查證：真相一條接一條串聯，破除假訊息迷霧。",
      skillKey: "hell_chain_lightning"
    },
    {
      id: "eq_aura_hell_chrono",
      slot: "aura",
      name: "零信任時空領域",
      spriteKey: "eq_aura_hell_chrono",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 5,
      hpBonus: 40,
      desc: "地獄級 1 以上擊敗 3-4「失控 AI 核心」限定掉落！周身展開 3.2 格時空領域，使範圍內敵人與敵方子彈速度減緩 40%，閃招容錯率大增！",
      eduConcept: "資安零信任防護：放慢可疑威脅、多一層驗證才放行，守護數位安全。",
      skillKey: "hell_chrono_aura"
    },
    {
      id: "eq_aura_hell_flame",
      slot: "aura",
      name: "永續烈焰護體環",
      spriteKey: "eq_aura_hell_flame",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 7,
      hpBonus: 40,
      desc: "地獄級 1 以上擊敗 3-5「失衡科技巨龍」限定掉落！雙火球繞身守護，自動灼燒靠近的免答題小怪並切開周圍草叢木箱！",
      eduConcept: "永續發展：用潔淨太陽能轉化為守護家園的恆久力量。",
      skillKey: "hell_flame_aura"
    },
    // --- 🔥 地獄級 1 第四單元魔王限定掉落（第二批 5 把武器） ---
    {
      id: "eq_wpn_hell_incense_sword",
      slot: "weapon",
      name: "香火鎮煞劍",
      spriteKey: "eq_wpn_hell_incense_sword",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 14,
      hpBonus: 30,
      desc: "地獄級 1 以上擊敗 4-1「暗黑土地公」限定掉落！廟宇香火凝成的鎮煞之劍，揮砍有機會讓小怪停滯，答對時還能延遲魔王的下一次攻擊！",
      eduConcept: "尊重多元信仰與在地文化：香火傳承的是守護鄉里、凝聚人心的力量。",
      skillKey: "hell_incense_sword"
    },
    {
      id: "eq_wpn_hell_judgment_staff",
      slot: "weapon",
      name: "審判天平杖",
      spriteKey: "eq_wpn_hell_judgment_staff",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 15,
      hpBonus: 30,
      desc: "地獄級 1 以上擊敗 4-2「失衡天平魔」限定掉落！答得越快、審判越重：流暢與極速斬擊的傷害倍率全面提高！",
      eduConcept: "法律面前人人平等：公正的審判要明辨是非、迅速而確實。",
      skillKey: "hell_judgment_staff"
    },
    {
      id: "eq_wpn_hell_rights_sword",
      slot: "weapon",
      name: "人權宣言劍",
      spriteKey: "eq_wpn_hell_rights_sword",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 16,
      hpBonus: 30,
      desc: "地獄級 1 以上擊敗 4-3「封口偏見影魔」限定掉落！自由之聲穿透封口的護盾，答對時有機會造成額外穿透傷害！",
      eduConcept: "憲法保障人民權利：言論自由與平等，讓真相不被封口、每個人都被聽見。",
      skillKey: "hell_rights_sword"
    },
    {
      id: "eq_wpn_hell_abacus",
      slot: "weapon",
      name: "築夢金算盤",
      spriteKey: "eq_wpn_hell_abacus",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 16,
      hpBonus: 30,
      desc: "地獄級 1 以上擊敗 4-4「逃稅黑洞巨怪」限定掉落！誠實納稅的回饋：打怪金幣 +30%，聚氣時還能下起金幣雨並吸回掉落物！",
      eduConcept: "國民三大義務：誠實納稅讓學校、公園與公共建設築夢成真，取之於民、用之於民。",
      skillKey: "hell_abacus"
    },
    {
      id: "eq_wpn_hell_gavel",
      slot: "weapon",
      name: "民主議事槌",
      spriteKey: "eq_wpn_hell_gavel",
      tier: "🔥地獄限定",
      price: 0,
      bossDropOnly: true,
      hellDropOnly: true,
      atkBonus: 18,
      hpBonus: 40,
      desc: "地獄級 1 以上擊敗 4-5「狂飆酒駕失控王」限定掉落！議事槌一敲、全場肅靜：有機會眩暈敵人，聚氣重擊更能讓魔王停下腳步！",
      eduConcept: "民主議事尊重程序與不同意見：冷靜討論、依法決策，絕不酒後駕車危害他人。",
      skillKey: "hell_gavel"
    },
    // --- 第四單元 4-2 秩序補給攤販售【守序警察套裝】 ---
    {
      id: "eq_head_police_cap",
      slot: "head",
      name: "守序警帽",
      spriteKey: "eq_head_police_cap",
      tier: "秩序套裝",
      price: 600,
      atkBonus: 3,
      hpBonus: 20,
      desc: "深藍警帽配金色警徽與紅藍警示燈，答題時顯示題目分類標籤，幫你快速判斷考的是道德、法律還是兒少權益！",
      eduConcept: "法律守護秩序：警察依法執行公務，維護社會秩序與人民權益。",
      skillKey: "law_insight"
    },
    {
      id: "eq_cape_police_uniform",
      slot: "cape",
      name: "正義警徽披風",
      spriteKey: "eq_cape_police_uniform",
      tier: "秩序套裝",
      price: 700,
      atkBonus: 2,
      hpBonus: 40,
      desc: "深藍正義披風配金色警徽與紅藍飾紋，巡邏守護讓地圖上小怪的擦撞與箭矢傷害減少 30%！",
      eduConcept: "守法是底線：法律具有強制力，違反規定必須依法受罰。",
      skillKey: "patrol_guard"
    },
    {
      id: "eq_wpn_police_baton",
      slot: "weapon",
      name: "秩序警棍",
      spriteKey: "eq_wpn_police_baton",
      tier: "秩序套裝",
      price: 800,
      atkBonus: 8,
      hpBonus: 10,
      desc: "黑金警棍配藍色寶石，近戰揮擊發出 1 格藍紅秩序光波，額外 +4 傷害並讓小怪緩速 2.5 秒！",
      eduConcept: "公德是高度：除了守法，主動禮讓與自律讓社會更美好。",
      skillKey: "baton_stun"
    },
    // --- 🔥🌿💧🪨 四元素傳說套裝（2026-12-21 新增，商店購買；四件同套穿滿觸發套裝加成＋專屬外觀）---
    // 烈焰套裝
    {
      id: "eq_wpn_flame_sword",
      slot: "weapon",
      name: "焚天劍",
      spriteKey: "eq_wpn_flame_sword",
      tier: "傳說",
      setId: "flame",
      price: 3000,
      atkBonus: 13,
      hpBonus: 0,
      desc: "烈焰套裝・武器！每答對 1 題累積 1 層火焰（最高 5 層），每層讓答對傷害 +5%，答錯火焰熄滅。揮劍射出火焰劍氣，聚氣必殺（Q）化為貫穿直線的火焰劍氣！",
      eduConcept: "能源與安全：火帶來光明與動力，也需要謹慎管理；累積的知識就像火焰，越燒越旺。",
      skillKey: "flame_sword"
    },
    {
      id: "eq_cape_flame_armor",
      slot: "cape",
      name: "烈焰鎧",
      spriteKey: "eq_cape_flame_armor",
      tier: "傳說",
      setId: "flame",
      price: 2200,
      atkBonus: 0,
      hpBonus: 40,
      desc: "烈焰套裝・盔甲！紅金火焰紋鎧甲，HP +40，穿上後全身散發熱血火焰氣息。",
      eduConcept: "熱情與堅持：面對難題不退縮，像火焰一樣持續燃燒學習的動力。",
      skillKey: "set_flame"
    },
    {
      id: "eq_head_flame_crown",
      slot: "head",
      name: "烈焰冠",
      spriteKey: "eq_head_flame_crown",
      tier: "傳說",
      setId: "flame",
      price: 1300,
      atkBonus: 3,
      hpBonus: 20,
      desc: "烈焰套裝・帽子！火焰王冠，攻擊 +3、HP +20，讓思考像火焰般明亮敏捷。",
      eduConcept: "專注如火：把注意力集中在題目上，答題自然又快又準。",
      skillKey: "set_flame"
    },
    {
      id: "eq_aura_flame",
      slot: "aura",
      name: "烈焰光環",
      spriteKey: "eq_aura_flame",
      tier: "傳說",
      setId: "flame",
      price: 1500,
      atkBonus: 6,
      hpBonus: 30,
      desc: "烈焰套裝・光環！火焰繞身環繞，攻擊 +6、HP +30。每答對 1 題火焰爆發，灼傷 2.5 格內的免答題小怪並震懾答題怪 0.8 秒！火焰層數上限提高至 8 層，滿層答對觸發火焰爆發重創魔王！",
      eduConcept: "累積爆發：平日一點一滴的練習，關鍵時刻化為最強的力量。",
      skillKey: "flame_aura"
    },
    // 森羅套裝
    {
      id: "eq_wpn_vine_chain",
      slot: "weapon",
      name: "森羅鎖鏈",
      spriteKey: "eq_wpn_vine_chain",
      tier: "傳說",
      setId: "nature",
      price: 3000,
      atkBonus: 12,
      hpBonus: 0,
      desc: "森羅套裝・武器！揮出藤蔓鎖鏈纏繞前方敵人，命中使怪物定身 1 秒。聚氣必殺（Q）藤蔓鎖鏈纏繞周圍所有敵人！",
      eduConcept: "自然共生：藤蔓攀附大樹生長，人與自然互相扶持、一起變強。",
      skillKey: "vine_chain"
    },
    {
      id: "eq_cape_nature_armor",
      slot: "cape",
      name: "森羅甲",
      spriteKey: "eq_cape_nature_armor",
      tier: "傳說",
      setId: "nature",
      price: 2200,
      atkBonus: 0,
      hpBonus: 50,
      desc: "森羅套裝・盔甲！藤蔓與葉片編織的森羅甲，HP +50，帶著森林的生命力守護你。",
      eduConcept: "環境保育：保護森林與生態，就是保護我們自己的家園。",
      skillKey: "set_nature"
    },
    {
      id: "eq_head_nature_crown",
      slot: "head",
      name: "森羅冠",
      spriteKey: "eq_head_nature_crown",
      tier: "傳說",
      setId: "nature",
      price: 1300,
      atkBonus: 0,
      hpBonus: 30,
      desc: "森羅套裝・帽子！藤蔓花冠，HP +30，每答對 1 題有 20% 機率回復 10 HP，如森林般生生不息。",
      eduConcept: "永續循環：自然資源循環再生，珍惜使用才能長久。",
      skillKey: "nature_crown_heal"
    },
    {
      id: "eq_aura_nature",
      slot: "aura",
      name: "藤蔓光環",
      spriteKey: "eq_aura_nature",
      tier: "傳說",
      setId: "nature",
      price: 1000,
      atkBonus: 5,
      hpBonus: 40,
      desc: "森羅套裝・光環！藤蔓繞身環繞，攻擊 +5、HP +40。每 4 秒自動纏繞定身 2 格內最近的怪物 1 秒！連續答對 3 題回復 1 顆愛心，定身時間延長為 2 秒！",
      eduConcept: "耐心生長：像植物慢慢長大，學習也要一步一步累積。",
      skillKey: "nature_aura"
    },
    // 滄瀾套裝
    {
      id: "eq_wpn_tide_spear",
      slot: "weapon",
      name: "滄瀾槍",
      spriteKey: "eq_wpn_tide_spear",
      tier: "傳說",
      setId: "water",
      price: 3000,
      atkBonus: 13,
      hpBonus: 0,
      desc: "滄瀾套裝・武器！揮槍射出水流直線貫穿多個目標（射程 5 格）。聚氣必殺（Q）水流衝擊擊退前方敵人！",
      eduConcept: "水資源珍貴：水能載舟也能覆舟，珍惜水源、善用水力。",
      skillKey: "tide_spear"
    },
    {
      id: "eq_cape_water_armor",
      slot: "cape",
      name: "滄瀾甲",
      spriteKey: "eq_cape_water_armor",
      tier: "傳說",
      setId: "water",
      price: 2200,
      atkBonus: 0,
      hpBonus: 40,
      desc: "滄瀾套裝・盔甲！波浪紋滄瀾甲，HP +40，如水般柔韌化解衝擊。",
      eduConcept: "以柔克剛：遇到困難像水一樣靈活應變，找到出路。",
      skillKey: "set_water"
    },
    {
      id: "eq_head_water_crown",
      slot: "head",
      name: "滄瀾冠",
      spriteKey: "eq_head_water_crown",
      tier: "傳說",
      setId: "water",
      price: 1300,
      atkBonus: 3,
      hpBonus: 20,
      desc: "滄瀾套裝・帽子！水滴王冠，攻擊 +3、HP +20，讓思緒如流水般清晰。",
      eduConcept: "冷靜思考：答題前先冷靜下來，像平靜的水面看清題目。",
      skillKey: "set_water"
    },
    {
      id: "eq_aura_water",
      slot: "aura",
      name: "水流光環",
      spriteKey: "eq_aura_water",
      tier: "傳說",
      setId: "water",
      price: 1500,
      atkBonus: 6,
      hpBonus: 30,
      desc: "滄瀾套裝・光環！水流繞身環繞，攻擊 +6、HP +30。答錯時水幕守護，受到的反擊傷害減少 25%！答錯受魔王反擊傷害減半，滄瀾槍貫穿距離增加！",
      eduConcept: "水幕守護：犯錯不可怕，重要的是從錯誤中學習、再站起來。",
      skillKey: "water_aura"
    },
    // 磐石套裝
    {
      id: "eq_wpn_rock_guandao",
      slot: "weapon",
      name: "磐石關刀",
      spriteKey: "eq_wpn_rock_guandao",
      tier: "傳說",
      setId: "rock",
      price: 3000,
      atkBonus: 15,
      hpBonus: 0,
      desc: "磐石套裝・武器！四套最高攻擊 +15！橫掃範圍大，聚氣必殺（Q）裂地衝擊波震碎大地並生成岩石護盾（必殺冷卻較長）。",
      eduConcept: "穩重可靠：像磐石一樣穩固的基礎，是學習最重要的根基。",
      skillKey: "rock_guandao"
    },
    {
      id: "eq_cape_rock_armor",
      slot: "cape",
      name: "磐石鎧",
      spriteKey: "eq_cape_rock_armor",
      tier: "傳說",
      setId: "rock",
      price: 2200,
      atkBonus: 0,
      hpBonus: 60,
      desc: "磐石套裝・盔甲！四套最高 HP +60！岩石重鎧堅不可摧，穩穩守護勇者。",
      eduConcept: "打好基礎：地基穩固，高樓才能蓋得高；基本功紮實，學習更順利。",
      skillKey: "set_rock"
    },
    {
      id: "eq_head_rock_crown",
      slot: "head",
      name: "磐石冠",
      spriteKey: "eq_head_rock_crown",
      tier: "傳說",
      setId: "rock",
      price: 1300,
      atkBonus: 0,
      hpBonus: 30,
      desc: "磐石套裝・帽子！岩石王冠，HP +30，讓意志如磐石般堅定。",
      eduConcept: "堅持到底：遇到難題不放棄，一步一步把問題解決。",
      skillKey: "set_rock"
    },
    {
      id: "eq_aura_rock",
      slot: "aura",
      name: "岩石光環",
      spriteKey: "eq_aura_rock",
      tier: "傳說",
      setId: "rock",
      price: 2000,
      atkBonus: 5,
      hpBonus: 40,
      desc: "磐石套裝・光環！岩石碎片繞身環繞，攻擊 +5、HP +40。每 12 秒生成岩石護盾，吸收 1 次傷害！護盾可吸收魔王反擊，護盾存在時攻擊 +10%！",
      eduConcept: "防災準備：平時做好準備，災害來時就能保護自己與家人。",
      skillKey: "rock_aura"
    },
    // --- 暗黑傳說武器 ×10（擊敗最終魔王「暗黑知識」解鎖購買） ---
    {
      id: "eq_wpn_d2_buriza",
      slot: "weapon",
      name: "布理薩十字弓",
      spriteKey: "eq_wpn_d2_buriza",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 13,
      hpBonus: 20,
      desc: "通關解鎖的暗黑傳說武器！一次射出五支冰箭呈傘狀散射，命中還有機會冰凍敵人！",
      eduConcept: "多元觀點如散射的箭：從不同角度看事情，才能看清全貌。",
      skillKey: "d2_buriza"
    },
    {
      id: "eq_wpn_d2_hydra_staff",
      slot: "weapon",
      name: "炎龍召喚杖",
      spriteKey: "eq_wpn_d2_hydra_staff",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 13,
      hpBonus: 30,
      desc: "通關解鎖的暗黑傳說武器！可遠距指定落點召喚炎龍（拖曳或點擊選位），擴大灼燒並噴出可攻擊魔王與小怪的追蹤火球與 8 向爆裂大火球！",
      eduConcept: "團隊合作分工：召喚夥伴一起努力，比一個人單打獨鬥更有力量。",
      skillKey: "d2_hydra_staff"
    },
    {
      id: "eq_wpn_d2_chain_staff",
      slot: "weapon",
      name: "雷霆連鎖杖",
      spriteKey: "eq_wpn_d2_chain_staff",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 14,
      hpBonus: 20,
      desc: "通關解鎖的暗黑傳說武器！閃電會在怪物之間跳躍連鎖，一次電翻一整群！",
      eduConcept: "連鎖效應：一件小事可能牽動一連串變化，做決定前要想清楚影響。",
      skillKey: "d2_chain_staff"
    },
    {
      id: "eq_wpn_d2_windforce",
      slot: "weapon",
      name: "風之力長弓",
      spriteKey: "eq_wpn_d2_windforce",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 13,
      hpBonus: 20,
      desc: "通關解鎖的暗黑傳說武器！疾風連射又快又能擊退敵人，答題越快、箭越強！",
      eduConcept: "把握時機、迅速行動：機會像風一樣，準備好的人才抓得住。",
      skillKey: "d2_windforce"
    },
    {
      id: "eq_wpn_d2_botd",
      slot: "weapon",
      name: "死亡呼吸巨劍",
      spriteKey: "eq_wpn_d2_botd",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 15,
      hpBonus: 30,
      desc: "通關解鎖的暗黑傳說武器！命中吸血回復，答對還能讓魔王中毒持續扣血！",
      eduConcept: "以毒攻毒不是好方法：面對衝突，冷靜溝通比互相傷害更有效。",
      skillKey: "d2_botd"
    },
    {
      id: "eq_wpn_d2_grandfather",
      slot: "weapon",
      name: "祖父巨劍",
      spriteKey: "eq_wpn_d2_grandfather",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 16,
      hpBonus: 40,
      desc: "通關解鎖的暗黑傳說武器！全遊戲攻擊最高的巨劍，揮砍慢但範圍超大、威力驚人！",
      eduConcept: "傳承的力量：長輩的經驗與智慧，是我們最寶貴的資產。",
      skillKey: "d2_grandfather"
    },
    {
      id: "eq_wpn_d2_titan",
      slot: "weapon",
      name: "泰坦的復仇",
      spriteKey: "eq_wpn_d2_titan",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 14,
      hpBonus: 30,
      desc: "通關解鎖的暗黑傳說武器！閃電標槍投出後會自動飛回，命中還會爆發閃電！",
      eduConcept: "有借有還、信守承諾：答應別人的事，要像標槍一樣準時回到手中。",
      skillKey: "d2_titan"
    },
    {
      id: "eq_wpn_d2_oculus",
      slot: "weapon",
      name: "眼球法珠",
      spriteKey: "eq_wpn_d2_oculus",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 12,
      hpBonus: 30,
      desc: "通關解鎖的暗黑傳說武器！金幣經驗全加成，受擊還有機會瞬移閃避，聚氣爆發隨機元素！",
      eduConcept: "觀察與思考：用眼睛看清問題、用頭腦想出方法，是學習的兩大法寶。",
      skillKey: "d2_oculus"
    },
    {
      id: "eq_wpn_d2_alibaba",
      slot: "weapon",
      name: "阿里巴巴之刃",
      spriteKey: "eq_wpn_d2_alibaba",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 12,
      hpBonus: 20,
      desc: "通關解鎖的暗黑傳說武器！打怪金幣 +40%、掉寶率提升，聚氣黃金斬還能吸回滿地金幣！",
      eduConcept: "誠實理財、珍惜資源：每一枚金幣都要花在有意義的地方。",
      skillKey: "d2_alibaba"
    },
    {
      id: "eq_wpn_d2_schaefer",
      slot: "weapon",
      name: "史恰佛之鎚",
      spriteKey: "eq_wpn_d2_schaefer",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 3000,
      atkBonus: 14,
      hpBonus: 40,
      desc: "通關解鎖的暗黑傳說武器！答對時額外造成魔王目前血量百分比的閃電傷害，血越厚電越痛！",
      eduConcept: "百分比的概念：3% 看起來小，基數越大影響越大，數學就在生活裡。",
      skillKey: "d2_schaefer"
    },
    // --- 暗黑小套裝盾牌 ×5（通關暗黑知識後於商店解鎖購買，每面 2,000 金幣）---
    {
      id: "eq_off_d2_emerald",
      slot: "offhand",
      name: "祖母綠盾",
      spriteKey: "eq_off_d2_emerald",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 2000,
      atkBonus: 0,
      hpBonus: 50,
      desc: "通關解鎖的暗黑傳說盾牌！受擊有機會完全格擋並反震，金幣 +10%。與祖父巨劍成套時答對傷害提升、巨劍揮砍不再緩慢！",
      eduConcept: "傳承與守護：長輩留下的不只是寶物，更是守護家人的責任。",
      skillKey: "d2_shield_emerald"
    },
    {
      id: "eq_off_d2_frost",
      slot: "offhand",
      name: "冰封之盾",
      spriteKey: "eq_off_d2_frost",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 2000,
      atkBonus: 0,
      hpBonus: 40,
      desc: "通關解鎖的暗黑傳說盾牌！寒氣讓靠近的怪物變慢，受擊還有機會冰凍攻擊者，經驗 +10%。與布理薩十字弓成套時散射七支冰箭！",
      eduConcept: "冷靜思考：遇到問題先冷靜下來，頭腦清楚才能想出好方法。",
      skillKey: "d2_shield_frost"
    },
    {
      id: "eq_off_d2_dragonscale",
      slot: "offhand",
      name: "火龍鱗盾",
      spriteKey: "eq_off_d2_dragonscale",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 2000,
      atkBonus: 0,
      hpBonus: 40,
      desc: "通關解鎖的暗黑傳說盾牌！受擊時噴火反擊敵人，金幣 +10%。與炎龍召喚杖成套時可同時召喚三隻炎龍並延長停留至 3 秒！",
      eduConcept: "熱情與勇氣：心中有熱情，面對困難也能勇敢向前。",
      skillKey: "d2_shield_dragonscale"
    },
    {
      id: "eq_off_d2_storm",
      slot: "offhand",
      name: "風暴之盾",
      spriteKey: "eq_off_d2_storm",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 2000,
      atkBonus: 0,
      hpBonus: 40,
      desc: "通關解鎖的暗黑傳說盾牌！受擊有機會釋放連鎖閃電跳躍敵人，經驗 +10%。與雷霆連鎖杖成套時連鎖更多目標且傷害不遞減！",
      eduConcept: "連鎖效應：一件小事可能牽動一連串變化，做決定前要想清楚影響。",
      skillKey: "d2_shield_storm"
    },
    {
      id: "eq_off_d2_undead",
      slot: "offhand",
      name: "亡者之盾",
      spriteKey: "eq_off_d2_undead",
      tier: "🌌暗黑傳說",
      requiresFinalClear: true,
      price: 2000,
      atkBonus: 0,
      hpBonus: 50,
      desc: "通關解鎖的暗黑傳說盾牌！答對回復生命，中毒的怪物死亡時毒霧爆炸，金幣 +10%。與死亡呼吸巨劍成套時魔王中毒加倍、吸血更強！",
      eduConcept: "生命循環：自然界中生生不息，珍惜生命、尊重每一個生命。",
      skillKey: "d2_shield_undead"
    }
  ];

  // 14 座課本知識互動地標（大建築 2x2 不外擴 hitbox；1x1 小物件外擴 hitboxPadPx: 16）
  const LANDMARKS = [
    // Zone 1: 能源動力谷 (4)
    {
      id: "lm_hydro",
      zoneId: "zone_1_energy",
      title: "水力發電廠",
      category: "電力與能源",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_hydro",
      summary: "利用水庫或河川高低落差的水流推動渦輪發電，如臺灣大甲溪、濁水溪流域。",
      pros: "屬於潔淨的再生能源，發電過程幾乎零碳排、水資源可循環運用。",
      cons: "發電量受季節降雨與枯水期限制，興建水壩也可能改變河川生態。",
      examTip: "考題常問水力發電「低碳環保但看天吃飯（受雨量影響）」的特性！"
    },
    {
      id: "lm_thermal",
      zoneId: "zone_1_energy",
      title: "火力發電廠",
      category: "電力與能源",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_thermal",
      summary: "燃燒煤炭、天然氣或石油產生熱能與水蒸氣推動發電機，是目前供電主力。",
      pros: "發電量穩定且調度彈性高，不受天氣晴雨或日夜變化影響。",
      cons: "燃燒化石燃料會排放大量二氧化碳與空氣汙染物，加劇全球暖化。",
      examTip: "看見「燃煤／二氧化碳／溫室效應／能源轉型」幾乎都在考火力發電的挑戰！"
    },
    {
      id: "lm_nuclear",
      zoneId: "zone_1_energy",
      title: "核能發電廠",
      category: "電力與能源",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_nuclear",
      summary: "利用核分裂產生的龐大熱能加熱水蒸氣推動渦輪機，產生大量電力。",
      pros: "少量燃料即可發出極大電力，且發電過程幾乎不排放二氧化碳。",
      cons: "會產生具放射性且難處理的核廢料，並須嚴格防範核安事故風險。",
      examTip: "常與火力發電比較：核能「排碳低」，但最大難題是「核廢料處置與安全疑慮」。"
    },
    {
      id: "lm_green_energy",
      zoneId: "zone_1_energy",
      title: "太陽能與風力示範站",
      category: "再生能源",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_green_energy",
      summary: "結合中南部日照太陽光電與臺灣海峽冬季離岸風力，是臺灣綠能轉型主力。",
      pros: "取自大自然源源不絕、低汙染、低碳排，有助邁向 2050 淨零排放。",
      cons: "屬「間歇性發電」，受日夜天候與風力強弱影響，需搭配儲能電池與智慧電網。",
      examTip: "記住臺灣優勢：南部日照推太陽能、臺灣海峽推離岸風電，還要配「儲能系統」！"
    },

    // Zone 2: 生技實驗園區 (3)
    {
      id: "lm_dolly",
      zoneId: "zone_2_biotech",
      title: "複製羊「桃莉」牧欄",
      category: "生物科技與倫理",
      wTiles: 1,
      hTiles: 1,
      hitboxPadPx: 16,
      spriteKey: "lm_dolly",
      summary: "1996 年誕生於英國，是世界第一隻由成年體細胞複製成功的哺乳動物。",
      pros: "突破細胞發育認知，有助推進再生醫學、罕見疾病研究與優良畜牧保存。",
      cons: "複製成功率低且有早衰疑慮，更引發「是否可以複製人」的重大倫理爭議。",
      examTip: "必考核心：世界各國立法嚴格禁止「生殖性複製人」，科技不能侵害人性尊嚴！"
    },
    {
      id: "lm_ferret",
      zoneId: "zone_2_biotech",
      title: "複製「黑足雪貂」保育站",
      category: "物種保育生技",
      wTiles: 1,
      hTiles: 1,
      hitboxPadPx: 16,
      spriteKey: "lm_ferret",
      summary: "科學家利用冷凍保存多年的瀕危物種細胞，成功複製出黑足雪貂（伊莉莎白・安）。",
      pros: "為極度瀕危動物增添遺傳多樣性，展現複製科技協助生態保育的正面價值。",
      cons: "複製個體仍需搭配自然棲地保護與野外復育計畫，才能真正延續族群。",
      examTip: "區分考點：複製動物用於「保育瀕危物種」有正面意義，但仍須遵守生命倫理！"
    },
    {
      id: "lm_biotech_lab",
      zoneId: "zone_2_biotech",
      title: "基改與生醫實驗室",
      category: "農業與醫療生技",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_biotech_lab",
      summary: "涵蓋農業基因改造（GMO）、臺灣蝴蝶蘭組織培養、新型疫苗與精準醫療檢測。",
      pros: "抗病蟲害提升產量、協助環境分解油汙，並能依個人基因提供精準醫療預防。",
      cons: "基改作物恐衝擊原生生態系；人體臨床試驗與基因資料必須嚴防隱私外洩。",
      examTip: "兩大法規必背：①「基改食品強制標示」保障知的權利；② 臨床須取得「知情同意」！"
    },

    // Zone 3: 資訊迷霧街區 (2)
    {
      id: "lm_factcheck",
      zoneId: "zone_3_media",
      title: "事實查核公告欄",
      category: "媒體識讀",
      wTiles: 1,
      hTiles: 1,
      hitboxPadPx: 16,
      spriteKey: "lm_factcheck",
      summary: "收到誇張標題或災害醫療訊息時，落實「停（冷靜）、看（來源）、聽（查證）」原則。",
      pros: "善用事實查核中心、政府官網、以圖搜圖與 165 反詐騙專線，阻斷假新聞。",
      cons: "未經求證轉傳假訊息或災害謠言，可能觸犯《社會秩序維護法》或《災防法》。",
      examTip: "看見親友誤傳謠言時，應附上官方查核連結「溫和提醒」，不要公開羞辱對方！"
    },
    {
      id: "lm_echo_tower",
      zoneId: "zone_3_media",
      title: "同溫層喇叭塔與數位學習站",
      category: "數位公民與落差",
      wTiles: 1,
      hTiles: 1,
      hitboxPadPx: 16,
      spriteKey: "lm_echo_tower",
      summary: "社群演算法常只推播你喜歡看的内容形成「同溫層」；不同城鄉與年齡也存在「數位落差」。",
      pros: "主動接觸多元觀點能培養思辨；透過偏鄉網路建設與數位教學可促進資訊平權。",
      cons: "長期活在同溫層易偏見加深或網路霸凌；缺乏設備與技能會影響受教與生活便利。",
      examTip: "高頻考題：網路匿名發言仍有法律責任，肉搜或謾罵同學構成「網路霸凌與妨害名譽」！"
    },

    // Zone 4: AI 資安要塞 (3)
    {
      id: "lm_vault",
      zoneId: "zone_4_ai_sec",
      title: "個資密碼保險庫",
      category: "資訊安全",
      wTiles: 1,
      hTiles: 1,
      hitboxPadPx: 16,
      spriteKey: "lm_vault",
      summary: "保護姓名、住址、電話與帳號密碼，防範釣魚簡訊連結與不安全免費 Wi-Fi 竊取資料。",
      pros: "設定「大小寫英文＋數字＋符號」強密碼、開啟雙重驗證（2FA），公用電腦必登出。",
      cons: "設定 123456 弱密碼或隨便提供照片住址給網友，極易遭遇盜帳號或詐騙風險。",
      examTip: "使用學校或圖書館公用電腦後，「務必登出所有帳號」才不會被下一個人偷用！"
    },
    {
      id: "lm_cc_museum",
      zoneId: "zone_4_ai_sec",
      title: "創用 CC 博物館",
      category: "智慧財產權",
      wTiles: 1,
      hTiles: 1,
      hitboxPadPx: 16,
      spriteKey: "lm_cc_museum",
      summary: "《著作權法》保護文章、插畫、影片與程式創作；做報告可選用「創用 CC」合法授權素材。",
      pros: "合法引用並在合理使用範圍內清楚標註作者與出處，鼓勵社會持續創新。",
      cons: "切掉浮水印盜圖印貼紙販售、偷錄院線電影上傳或整篇抄襲，皆屬違法侵權。",
      examTip: "簡報與報告不侵權口訣：「選創用 CC 或合理使用 ＋ 清楚註明原作者與資料出處」！"
    },
    {
      id: "lm_ai_terminal",
      zoneId: "zone_4_ai_sec",
      title: "AI 互動與深偽終端機",
      category: "人工智慧與倫理",
      wTiles: 1,
      hTiles: 1,
      hitboxPadPx: 16,
      spriteKey: "lm_ai_terminal",
      summary: "生成式 AI 能協助翻譯、彙整資料與激發靈感，但也帶來「深偽（Deepfake）」換臉詐騙與版權爭議。",
      pros: "善用 AI 當學習小幫手能提升效率，並檢查資料正確性培養提問與判斷能力。",
      cons: "AI 可能生成錯誤內容（幻覺）或偏見；詐騙集團也會利用 AI 仿冒親友聲音視訊借錢。",
      examTip: "接到親友視訊或語音急著借錢，務必掛斷改撥原本電話再次確認，防範 AI 深偽詐騙！"
    },

    // Zone 5: 未來共生聖殿 (2)
    {
      id: "lm_ewaste",
      zoneId: "zone_5_future",
      title: "電子廢棄物回收站",
      category: "循環經濟與淨零",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_ewaste",
      summary: "汰換的手機、電腦與廢電池屬於電子廢棄物（E-waste），回收可提煉資源並邁向 2050 淨零排放。",
      pros: "落實循環經濟（如寶特瓶抽絲做環保衣）、認明能源效率 1 級家電與碳足跡標籤。",
      cons: "隨意丟棄含鉛、汞等重金屬的 3C 產品與廢電池，會嚴重汙染土壤與地下水。",
      examTip: "必記細節：家電省電「1 級最省、5 級最耗電」；冷氣 26～28 度配電風扇最節能！"
    },
    {
      id: "lm_digital_detox",
      zoneId: "zone_5_future",
      title: "科技斷聯靜心亭",
      category: "健康上網與自律",
      wTiles: 1,
      hTiles: 1,
      hitboxPadPx: 16,
      spriteKey: "lm_digital_detox",
      summary: "懂得在適當時候放下手機與平板，和家人面對面聊天、運動或閱讀，做科技真正的主人。",
      pros: "規劃每日合理上網時間、保護視力與充足睡眠，保持人際溫度與自我管理能力。",
      cons: "過度依賴網路或熬夜打電動、無時無刻滑短影音，會影響課業專注與身心健康。",
      examTip: "核心素養：科技帶來便利，但人類必須保有自律、同理心與獨立思考能力！"
    },

    // Zone 6 (Unit 4-1): 風俗與信仰 (4)
    {
      id: "lm_god_wall",
      zoneId: "zone_4_1_customs",
      title: "神明警示紅磚牆",
      category: "宗教信仰與約束",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_god_wall",
      summary: "臺灣巷弄與廟宇紅磚牆常見「舉頭三尺有神明，請勿亂丟垃圾」等標語，透過敬畏心理約束日常行為。",
      pros: "宗教信仰能安定人心、勸人向善，現代廟宇也配合減香減金，兼具敬神與環保。",
      cons: "宗教信仰不具國家強制力，仍須配合公德心與環保法規才能真正守護社區整潔。",
      examTip: "課本 P.80 重點：俗諺「舉頭三尺有神明」展現宗教信仰約束人們行為的功能！"
    },
    {
      id: "lm_online_tomb",
      zoneId: "zone_4_1_customs",
      title: "清明線上祭祖亭",
      category: "風俗習慣與科技",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_online_tomb",
      summary: "風俗習慣受自然環境與文化影響、長期流傳形成；現代結合網路出現「線上祭祖」新形式。",
      pros: "讓無法返鄉的親友跨時空線上追思，省去塞車奔波並減少焚香燒紙造成的空氣汙染。",
      cons: "過度依賴線上形式可能減少家族成員面對面團聚、掃墓互動與情感交流的機會。",
      examTip: "課本 P.81 重點：科技改變「進行方式」，但人們慎終追遠、敬重祖先的心意不變！"
    },
    {
      id: "lm_e_invite",
      zoneId: "zone_4_1_customs",
      title: "數位電子喜帖坊",
      category: "禮俗數位化",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_e_invite",
      summary: "婚禮喜帖從傳統紙本轉向透過手機通訊軟體寄送「電子喜帖」，並可即時統計出席人數。",
      pros: "省下印製與郵寄成本、減少紙張浪費，又能迅速回覆出席與分享交通資訊。",
      cons: "不熟悉智慧型手機的長輩可能看不懂操作，也需要留意線上連結的隱私與禮貌。",
      examTip: "考題常考：電子喜帖是「科技發展讓傳統禮俗更環保便利」的代表例子！"
    },
    {
      id: "lm_online_ritual",
      zoneId: "zone_4_1_customs",
      title: "雲端祈福法會壇",
      category: "線上宗教活動",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_online_ritual",
      summary: "許多寺廟與宗教團體推出線上點光明燈、直播法會與網路祈福，並寄送平安結緣品。",
      pros: "突破時間與距離限制，讓行動不便或遠方信眾也能參與；同時減少交通碳排。",
      cons: "無論線上或實體參與宗教活動，都應遵守相關禮儀規範，並尊重不同宗教文化。",
      examTip: "臺灣是多元族群融合社會，尊重不同宗教信仰與風俗習慣才能減少衝突！"
    },
    // Zone 4-2: 道德與法律 (4)
    {
      id: "lm_white_line",
      zoneId: "zone_4_2_law",
      title: "白線停車公德牌",
      category: "道德與公德心",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_white_line",
      summary: "停車不壓白線、不擋住出入口與通道，即使沒有警察在場也自律配合，這是道德與公德心的表現。",
      pros: "靠良心與自律維持秩序，讓公共空間順暢、人人方便，也減少糾紛。",
      cons: "道德沒有國家強制處罰，少數人不守公德時，仍需要法律與管理來補強。",
      examTip: "課本 P.82 重點：看到「沒人看見仍自律、不壓白線」就是道德與公德心！"
    },
    {
      id: "lm_crosswalk",
      zoneId: "zone_4_2_law",
      title: "斑馬線禮讓號誌",
      category: "法律與強制力",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_crosswalk",
      summary: "駕駛行經斑馬線必須禮讓行人優先通行，不禮讓或闖紅燈依法受罰，展現法律的強制力。",
      pros: "法律由政府依法制定公布，規則明確、具強制力，能有效保障行人安全與公共秩序。",
      cons: "只怕罰單才守法的人，在沒警察時可能鬆懈，因此守法之外還需要公德心。",
      examTip: "課本 P.83 重點：看到「罰款、強制、依法處罰」就是法律的強制力！"
    },
    {
      id: "lm_child_guard",
      zoneId: "zone_4_2_law",
      title: "兒少守護站",
      category: "兒少權益保障",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_child_guard",
      summary: "《兒童及少年福利與權益保障法》保障兒少的生存、發展、受保護與參與等權益，也規範成人與業者不得侵害兒少。",
      pros: "讓兒童與少年在安全的環境中成長，遭受虐待或侵害時能通報求助、獲得保護。",
      cons: "保護也包含規範與限制，例如少年深夜出入特定場所受到限制，避免接觸不良環境。",
      examTip: "課本 P.84-85 重點：兒少權法是「保護＋規範」，不是只有優待、沒有任何限制！"
    },
    {
      id: "lm_venn_plaza",
      zoneId: "zone_4_2_law",
      title: "道德法律維恩廣場",
      category: "道德與法律比較",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_venn_plaza",
      summary: "廣場中央的維恩圖把道德與法律放在一起看：兩者都為了維護秩序、保障權益；不同的是道德靠自律、法律靠強制。",
      pros: "分清相同與不同，面對情境題能正確判斷屬於道德、法律或兩者兼具。",
      cons: "法律只是道德的最低限度，只守法不守公德，社會仍可能不便又冷漠。",
      examTip: "課本 P.85 重點：比較題先找「相同目的」，再分「維持力量與違反後果」！"
    },
    {
      id: "lm_constitution_monument",
      zoneId: "zone_4_3_constitution",
      title: "憲法紀念碑",
      category: "憲法與根本大法",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_constitution_monument",
      summary: "憲法是國家的根本大法，規範人民的權利與義務，也規定政府的組織與權力運作；所有法律都不能牴觸憲法。",
      pros: "憲法保障人民基本權利，讓政府權力有依據、也受到限制，是民主法治的基礎。",
      cons: "憲法條文較抽象，需要透過法律與實際執行，才能真正落實到生活中。",
      examTip: "課本 P.86 重點：看到「根本大法、法律牴觸憲法無效」就是憲法的最高性！"
    },
    {
      id: "lm_accessible_campus",
      zoneId: "zone_4_3_constitution",
      title: "友善無障礙校園",
      category: "平等權",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_accessible_campus",
      summary: "校園設置無障礙坡道與電梯、為新住民學生提供華語補救教學，讓不同需求的學生都能平等學習。",
      pros: "依需求給予協助，消除參與的障礙，讓每個人都有平等的機會。",
      cons: "平等不是每個人拿一樣多，設施與資源需要考量不同需求來規劃。",
      examTip: "課本 P.87 重點：平等權是「機會與權利平等」，無障礙設施與補救教學都是例子！"
    },
    {
      id: "lm_freedom_plaza",
      zoneId: "zone_4_3_constitution",
      title: "公民自由廣場",
      category: "自由權與界線",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_freedom_plaza",
      summary: "憲法保障言論、宗教信仰等自由權，人民可以表達意見、選擇信仰；但行使自由不得侵害他人權利與公共利益。",
      pros: "自由讓人民能表達想法、參與公共事務，是民主社會的重要基礎。",
      cons: "造謠中傷、散布假消息會侵害他人名譽與公益，超出自由的界線。",
      examTip: "課本 P.88 重點：自由有界線——「不侵犯他人、不違背公益」是判斷關鍵！"
    },
    {
      id: "lm_voting_plaza",
      zoneId: "zone_4_3_constitution",
      title: "參政權投票廣場",
      category: "參政權",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_voting_plaza",
      summary: "參政權包括選舉、罷免、創制、複決，以及應考試、服公職；人民透過投票參與政治、監督政府。",
      pros: "人民能選出民意代表、罷免不適任者，也能創制與複決法案，落實民主。",
      cons: "賄選會讓選舉結果取決於金錢而非民意，破壞民主的公平性，依法受罰。",
      examTip: "課本 P.89 重點：參政權記住「選舉、罷免、創制、複決、應考試、服公職」！"
    },
    {
      id: "lm_national_education",
      zoneId: "zone_4_4_tax",
      title: "十二年國教小學堂",
      category: "受國民教育",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_national_education",
      summary: "受國民教育既是權利也是義務：我國實施十二年國民基本教育，6～15 歲的孩子應入學接受國民教育。",
      pros: "人人都有受教育的權利，學習知識與技能，未來能自立並參與社會。",
      cons: "無故缺課經勸導仍未改善，家長可能被罰款；受教是義務，不能任意放棄。",
      examTip: "課本 P.90 重點：受國民教育「既是權利也是義務」，6～15 歲應入學！"
    },
    {
      id: "lm_military_guard",
      zoneId: "zone_4_4_tax",
      title: "國軍守護營區",
      category: "服兵役",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_military_guard",
      summary: "服兵役是國民保家衛國的義務：男性滿 18 歲依法服兵役，女性可以依自己的意願報名志願役。",
      pros: "國軍守護國家安全，讓人民能安心生活、安心上學與工作。",
      cons: "服役需要暫時離開校園與工作崗位，接受訓練並遵守軍紀。",
      examTip: "課本 P.90 重點：男性滿 18 歲依法服役；女性可依意願報名志願役！"
    },
    {
      id: "lm_invoice_station",
      zoneId: "zone_4_4_tax",
      title: "統一發票站",
      category: "納稅與統一發票",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_invoice_station",
      summary: "納稅是國民與商家共同的義務；統一發票是消費與繳稅的憑證，買東西時記得向商家索取發票。",
      pros: "索取發票能幫助政府掌握交易、依法收稅，讓商家誠實納稅。",
      cons: "商家漏開發票、逃漏稅，會讓公共建設的經費變少，影響大家的生活。",
      examTip: "課本 P.91 重點：統一發票是「消費與繳稅憑證」，消費記得索取發票！"
    },
    {
      id: "lm_public_works",
      zoneId: "zone_4_4_tax",
      title: "公共建設站",
      category: "稅金用途",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_public_works",
      summary: "政府把稅金用在公共建設：蓋學校、公園、醫療設施、大眾運輸與路燈，取之於民、用之於民。",
      pros: "大家繳的稅變成每天用得到的生活設施，讓社會更方便、更安全。",
      cons: "如果有人逃漏稅，公共建設經費不足，修路、蓋校舍都可能延誤。",
      examTip: "課本 P.91 重點：稅金用途記住「學校、公園、醫療、大眾運輸、路燈」！"
    },
    {
      id: "lm_five_branches",
      zoneId: "zone_4_5_democracy",
      title: "中央五院與地方議會廳",
      category: "五院分工",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_five_branches",
      summary: "我國中央政府有行政、立法、司法、考試、監察五院分工合作，總統是國家元首；地方有縣市政府與議會，負責地方事務。",
      pros: "五院分工又互相監督制衡，避免權力集中在單一機關，治理更完整。",
      cons: "機關之間若互相推諉、踢皮球，事情會被拖延，人民的問題得不到解決。",
      examTip: "課本 P.92 重點：五院是「行政、立法、司法、考試、監察」！"
    },
    {
      id: "lm_pedestrian_street",
      zoneId: "zone_4_5_democracy",
      title: "行人優先區示範街",
      category: "行人路權",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_pedestrian_street",
      summary: "維護行人路權需要中央與地方分工：中央訂定法律、編列預算，地方設置行人優先區與人行道，法院依法審判不禮讓行人的駕駛。",
      pros: "人行道與行人優先區讓行人安心行走，車輛減速禮讓，交通事故減少。",
      cons: "駕駛不禮讓行人、違規停車占用人行道，會讓行人被迫走上車道，相當危險。",
      examTip: "課本 P.93 重點：行人路權靠「中央訂法、地方建設、法院審判」分工守護！"
    },
    {
      id: "lm_drunk_driving_plaza",
      zoneId: "zone_4_5_democracy",
      title: "防制酒駕廣場",
      category: "防制酒駕",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_drunk_driving_plaza",
      summary: "酒駕修法加重罰則：汽車酒駕最高罰 15 萬元、拒絕酒測罰 18 萬元、同車乘客連坐罰 6,000～15,000 元，腳踏車等慢車酒駕也會受罰。",
      pros: "加重罰則能嚇阻酒駕，保護自己與其他用路人的生命安全。",
      cons: "酒後反應變慢、判斷力下降，開車上路容易肇事，傷害自己也傷害別人。",
      examTip: "課本 P.94 重點：酒駕罰則記住「汽車最高 15 萬、拒測 18 萬、同車連坐 6 千到 1.5 萬」！"
    },
    {
      id: "lm_civic_proposal_plaza",
      zoneId: "zone_4_5_democracy",
      title: "公民提案廣場",
      category: "公民參與",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_civic_proposal_plaza",
      summary: "公民可以透過集會遊行、向民意代表反映意見，以及公共政策網路參與平臺，參與公共事務、提出自己的想法。",
      pros: "公民參與能讓政府聽見人民的聲音，政策更符合大家的需求。",
      cons: "若只抱怨不行動，或用不理性的方式表達，問題不容易被真正解決。",
      examTip: "課本 P.95 重點：公民參與有「集會遊行、民代反映、網路平臺」三管道！"
    },
    // 最終試煉・試煉長廊回憶地標 (5) ＋ 回歸之門
    {
      id: "lm_final_s1",
      zoneId: "zone_final_corridor",
      title: "回憶地標・能源與生技",
      category: "第三單元複習",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_final_s1",
      summary: "第一段複習：能源與生物科技。再生能源（太陽能、風力）低碳但看天氣；火力穩定卻排碳；核能排碳低但有核廢料與安全爭議。生物複製與基改食品帶來便利，也必須面對倫理與標示規範。",
      pros: "必記觀念：綠能需要儲能與智慧電網配合；基改食品強制標示是保障消費者知情與自主選擇；複製技術可保育瀕危物種，但生命倫理不可忽視。",
      cons: "常見迷思：以為太陽能夜晚也能滿載發電；以為基改標示代表食品有毒；以為複製技術百分之百完美、不會失敗。",
      examTip: "考題常把「發電特性」與「爭議主因」配對：核能爭議在核廢料與輻射風險，不在排碳或效率。"
    },
    {
      id: "lm_final_s2",
      zoneId: "zone_final_corridor",
      title: "回憶地標・媒體與 AI 安全",
      category: "第三單元複習",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_final_s2",
      summary: "第二段複習：媒體識讀與 AI 安全。面對聳動標題、來源不明的圖文，先「停、看、查」；AI 變聲與深偽影像可能被用來詐騙；著作權與資安法規守護網路秩序。",
      pros: "必記觀念：接到親友借錢電話先用其他方式向本人查證；尊重他人肖像與隱私，不把同學照片丟進 AI 惡搞；網路素材下載欣賞與公開圖利是兩回事。",
      cons: "常見迷思：以為用假帳號散布謠言或辱罵就不用負責；以為網路上的圖片都能隨意下載販售；以為刪除假影片就完全免除責任。",
      examTip: "看到「嘴型與聲音怪異」「急著借錢」就是 AI 詐騙警訊；正解永遠是先暫停轉傳、向公信力單位查證。"
    },
    {
      id: "lm_final_s3",
      zoneId: "zone_final_corridor",
      title: "回憶地標・科技永續與風俗信仰",
      category: "第三、四單元複習",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_final_s3",
      summary: "第三段複習：科技永續與風俗信仰。推動綠能要兼顧設備安全、生態評估與廢棄物處理；線上祭祖、電子喜帖讓禮俗更便利，但感恩與祝福的心意不變。",
      pros: "必記觀念：面對風俗變遷，在尊重傳統心意的前提下兼顧現代便利；節能減碳從日常做起——選節能標章、隨手關燈、冷氣不全天運轉。",
      cons: "常見迷思：以為綠能施工前不需評估生態與居民影響；以為科技進步後傳統習俗都應廢除，或反過來死守傳統、完全不能用科技。",
      examTip: "數據題看趨勢：太陽光電與風力發電量逐年成長；綠能爭議的正解是「專業加固＋妥善處理廢棄物」，不是全面拆除。"
    },
    {
      id: "lm_final_s4",
      zoneId: "zone_final_corridor",
      title: "回憶地標・道德法律與憲法",
      category: "第四單元複習",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_final_s4",
      summary: "第四段複習：道德、法律與憲法。道德靠良心與輿論、法律具國家強制力；憲法保障平等權與自由權，但行使自由不得妨礙他人與公共利益；參政權包括選舉、罷免、創制、複決、應考試、服公職。",
      pros: "必記觀念：法律是唯一具強制力的社會規範，許多法律也包含基本道德觀念；無障礙設施、點字手冊、手語翻譯體現平等權；公務人員須經國家考試。",
      cons: "常見迷思：以為有言論自由就能在圖書館大聲朗讀或在網路辱罵他人；以為宗教信仰自由可以拒絕噪音與空汙開罰；以為有國籍就能直接當公務員。",
      examTip: "分辨規範靠「強制力」：圍爐領紅包是風俗、主動讓座是道德、騎車戴安全帽掛牌是法律。"
    },
    {
      id: "lm_final_s5",
      zoneId: "zone_final_corridor",
      title: "回憶地標・義務與民主公民",
      category: "第四單元複習",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_final_s5",
      summary: "第五段複習：國民義務與民主分工。受國民教育、服兵役、納稅是三大義務；行政院提案、立法院立法、司法院審判；中央統籌政策與預算、地方依在地需求設置行人優先區等設施。",
      pros: "必記觀念：義務教育既是權利也是義務；年滿 18 歲男性依法服兵役、女性可報名志願役；縣市議會監督地方施政並反映民意；公民可透過民代與陳情反映意見。",
      cons: "常見迷思：以為只有領薪水才要繳稅；以為立法院負責審判、司法院負責立法；以為抗議罰則太重就能包圍警局砸車；以為酒後騎腳踏車不違法。",
      examTip: "機關配對記口訣：行政「做事」、立法「訂法」、司法「判案」；酒駕慢車同樣違法受罰。"
    },
    {
      id: "lm_return_gate",
      zoneId: "zone_final_corridor",
      title: "回歸之門",
      category: "最終試煉",
      wTiles: 2,
      hTiles: 2,
      hitboxPadPx: 0,
      spriteKey: "lm_return_gate",
      summary: "課本最後一頁的回歸之門。暗黑知識由被誤解、被背誦卻未被理解、被遺忘的知識碎片凝聚而成，它最害怕有人把知識用來思考與解決問題。",
      pros: "決戰提醒：魔王房間分三階段——碎片散射、召喚幻影答題怪、狂暴碎片雨（有安全區）。戰前可先回補給攤與回血泉整備。",
      cons: "只背答案、不問為什麼，暗黑知識就會更強大；用理解與查證迎戰，才能真正削弱它。",
      examTip: "最終決戰的關鍵不是背誦，而是把三、四單元的觀念融會貫通、靈活運用！"
    }
  ];

  // 10 種區域小怪（每區 2 種；HP 校準為 45～60，極速答對一刀秒殺、普通答對打至 <=15 HP 可物理補刀；擦撞/反擊扣 10 HP = 半顆心）
  const MONSTERS = [
    // Zone 1
    {
      id: "mon_power_slime",
      zoneId: "zone_1_energy",
      name: "跳電史萊姆",
      spriteKey: "mon_power_slime",
      hp: 45,
      atk: 18,
      exp: 18,
      coins: 15,
      isBoss: false,
      desc: "因為用電過度而焦躁亂竄的史萊姆，考驗你對電力種類與省電觀念的認識。"
    },
    {
      id: "mon_carbon_smog",
      zoneId: "zone_1_energy",
      name: "碳排放煙霧怪",
      spriteKey: "mon_carbon_smog",
      hp: 48,
      atk: 18,
      exp: 22,
      coins: 18,
      isBoss: false,
      desc: "由過量二氧化碳聚集而成的灰霧怪，只有綠能與減碳知識才能吹散它。"
    },
    // Zone 2
    {
      id: "mon_gene_vine",
      zoneId: "zone_2_biotech",
      name: "基因變異藤蔓",
      spriteKey: "mon_gene_vine",
      hp: 50,
      atk: 20,
      exp: 26,
      coins: 22,
      isBoss: false,
      desc: "缺乏生態評估就失控蔓延的奇異藤蔓，考驗你對基改與生態平衡的理解。"
    },
    {
      id: "mon_food_monster",
      zoneId: "zone_2_biotech",
      name: "匿名食安怪",
      spriteKey: "mon_food_monster",
      hp: 52,
      atk: 20,
      exp: 30,
      coins: 25,
      isBoss: false,
      desc: "把成分標籤全部撕掉的調皮怪物，快用「強制標示」知識讓它現形！"
    },
    // Zone 3
    {
      id: "mon_fake_bat",
      zoneId: "zone_3_media",
      name: "假新聞蝙蝠",
      spriteKey: "mon_fake_bat",
      hp: 54,
      atk: 22,
      exp: 34,
      coins: 28,
      isBoss: false,
      desc: "專在夜晚四處散播「聽說……」未證實謠言的蝙蝠，需要「停看聽」克制。"
    },
    {
      id: "mon_clickbait_crow",
      zoneId: "zone_3_media",
      name: "標題黨烏鴉",
      spriteKey: "mon_clickbait_crow",
      hp: 55,
      atk: 22,
      exp: 38,
      coins: 32,
      isBoss: false,
      desc: "總是喊著「驚！不轉傳就來不及了！」的烏鴉，專挑情緒激動的人下手。"
    },
    // Zone 4
    {
      id: "mon_phishing_goblin",
      zoneId: "zone_4_ai_sec",
      name: "釣魚連結哥布林",
      spriteKey: "mon_phishing_goblin",
      hp: 56,
      atk: 25,
      exp: 42,
      coins: 35,
      isBoss: false,
      desc: "拿著假中獎簡訊到處釣魚偷帳號的哥布林，遇到強密碼與 2FA 就會落荒而逃。"
    },
    {
      id: "mon_deepfake_chameleon",
      zoneId: "zone_4_ai_sec",
      name: "深偽變色龍",
      spriteKey: "mon_deepfake_chameleon",
      hp: 58,
      atk: 25,
      exp: 46,
      coins: 38,
      isBoss: false,
      desc: "會模仿他人聲音和長相的狡猾變色龍，考驗你識破 AI 詐騙的警覺心。"
    },
    // Zone 5
    {
      id: "mon_ewaste_golem",
      zoneId: "zone_5_future",
      name: "電子垃圾石像",
      spriteKey: "mon_ewaste_golem",
      hp: 58,
      atk: 30,
      exp: 52,
      coins: 45,
      isBoss: false,
      desc: "由被亂丟的舊電池與廢棄螢幕堆疊而成的石像，需要循環經濟知識淨化。"
    },
    {
      id: "mon_screen_ghost",
      zoneId: "zone_5_future",
      name: "螢幕沉迷幽靈",
      spriteKey: "mon_screen_ghost",
      hp: 60,
      atk: 30,
      exp: 58,
      coins: 50,
      isBoss: false,
      desc: "讓人忘記睡覺與運動的藍光幽靈，只有懂得健康自律與斷聯的勇者能擊敗它！"
    },
    // Zone 6 (Unit 4-1)
    {
      id: "mon_litter_imp",
      zoneId: "zone_4_1_customs",
      name: "亂丟垃圾精靈",
      spriteKey: "mon_litter_imp",
      hp: 58,
      atk: 30,
      exp: 58,
      coins: 48,
      isBoss: false,
      desc: "愛在廟埕牆角亂丟飲料瓶的調皮精靈，遇見「舉頭三尺有神明」與公德心就會乖乖收手。"
    },
    {
      id: "mon_incense_smog",
      zoneId: "zone_4_1_customs",
      name: "香煙迷霧怪",
      spriteKey: "mon_incense_smog",
      hp: 60,
      atk: 32,
      exp: 62,
      coins: 52,
      isBoss: false,
      desc: "由過度焚香與紙錢濃煙凝聚的迷霧怪，需要環保減香與雲端祈福的新觀念來淨化！"
    },
    {
      id: "mon_parking_bully",
      zoneId: "zone_4_2_law",
      name: "違停路霸怪",
      spriteKey: "mon_parking_bully",
      hp: 62,
      atk: 32,
      exp: 64,
      coins: 54,
      isBoss: false,
      desc: "愛把車停在白線上擋住通道的路霸怪，最怕聽到「公德心」三個字。"
    },
    {
      id: "mon_redlight_dasher",
      zoneId: "zone_4_2_law",
      name: "闖紅燈衝鋒怪",
      spriteKey: "mon_redlight_dasher",
      hp: 64,
      atk: 33,
      exp: 68,
      coins: 56,
      isBoss: false,
      desc: "紅燈也硬衝的衝鋒怪，唯有「依法受罰」的法律強制力能讓它乖乖停下。"
    },
    {
      id: "mon_rights_confuser",
      zoneId: "zone_4_2_law",
      name: "權益混淆怪",
      spriteKey: "mon_rights_confuser",
      hp: 66,
      atk: 34,
      exp: 72,
      coins: 60,
      isBoss: false,
      desc: "把道德與法律攪在一起的混淆怪，維恩廣場的比較知識是它最大的弱點。"
    },
    {
      id: "mon_rumor_imp",
      zoneId: "zone_4_3_constitution",
      name: "造謠喇叭精",
      spriteKey: "mon_rumor_imp",
      hp: 68,
      atk: 35,
      exp: 76,
      coins: 64,
      isBoss: false,
      desc: "拿著大聲公四處散布未查證消息的精靈，唯有「言論自由有界線」的觀念能讓它閉嘴。"
    },
    {
      id: "mon_bias_blocker",
      zoneId: "zone_4_3_constitution",
      name: "偏見路障怪",
      spriteKey: "mon_bias_blocker",
      hp: 70,
      atk: 36,
      exp: 80,
      coins: 68,
      isBoss: false,
      desc: "擋在無障礙坡道前的石頭怪，總說「不一樣的人不能進來」，最怕聽到「法律之前人人平等」。"
    },
    {
      id: "mon_vote_ghost",
      zoneId: "zone_4_3_constitution",
      name: "賄選幽靈",
      spriteKey: "mon_vote_ghost",
      hp: 72,
      atk: 37,
      exp: 84,
      coins: 72,
      isBoss: false,
      desc: "拿著紅包想買票的幽靈，參政權投票廣場的公平選舉知識是它最大的剋星。"
    },
    {
      id: "mon_truant_sleep",
      zoneId: "zone_4_4_tax",
      name: "翹課瞌睡蟲",
      spriteKey: "mon_truant_sleep",
      hp: 74,
      atk: 38,
      exp: 88,
      coins: 76,
      isBoss: false,
      desc: "總想睡過頭、翹課躲進被窩的瞌睡蟲，唯有「受教是權利也是義務」的觀念能叫醒它。"
    },
    {
      id: "mon_invoice_evader",
      zoneId: "zone_4_4_tax",
      name: "漏開發票怪",
      spriteKey: "mon_invoice_evader",
      hp: 76,
      atk: 39,
      exp: 92,
      coins: 80,
      isBoss: false,
      desc: "結帳時把發票藏起來的怪商人，最怕聽到「消費記得索取統一發票」。"
    },
    {
      id: "mon_draft_slime",
      zoneId: "zone_4_4_tax",
      name: "偷懶閃兵史萊姆",
      spriteKey: "mon_draft_slime",
      hp: 78,
      atk: 40,
      exp: 96,
      coins: 84,
      isBoss: false,
      desc: "軟趴趴只想偷懶逃避責任的史萊姆，國軍守護營區「保家衛國」的義務知識是它的剋星。"
    },
    {
      id: "mon_buckpass_bureaucrat",
      zoneId: "zone_4_5_democracy",
      name: "踢皮球官僚怪",
      spriteKey: "mon_buckpass_bureaucrat",
      hp: 80,
      atk: 41,
      exp: 100,
      coins: 88,
      isBoss: false,
      desc: "遇到事情就把責任踢給別人的官僚怪，五院分工與地方分工的知識能讓它無所遁形。"
    },
    {
      id: "mon_yieldless_car",
      zoneId: "zone_4_5_democracy",
      name: "不禮讓暴走車",
      spriteKey: "mon_yieldless_car",
      hp: 82,
      atk: 42,
      exp: 104,
      coins: 92,
      isBoss: false,
      desc: "在斑馬線前橫衝直撞不禮讓行人的暴走車，行人路權知識是它的剋星。"
    },
    {
      id: "mon_wine_mist",
      zoneId: "zone_4_5_democracy",
      name: "酒氣迷霧精",
      spriteKey: "mon_wine_mist",
      hp: 84,
      atk: 43,
      exp: 108,
      coins: 96,
      isBoss: false,
      desc: "醉醺醺搖搖晃晃的酒氣迷霧精，防制酒駕與公民參與知識能吹散它的迷霧。"
    },
    // 最終試煉・試煉長廊答題怪 (10)
    { id: "mon_final_carbon_wraith", zoneId: "zone_final_corridor", name: "碳霧跳電史萊姆", spriteKey: "mon_power_slime", hp: 84, atk: 43, exp: 60, coins: 40, isBoss: false, desc: "暗黑知識召喚的碳霧幻影，考驗你對能源種類與減碳觀念的複習！" },
    { id: "mon_final_gene_vine", zoneId: "zone_final_corridor", name: "失控基因藤蔓幻影", spriteKey: "mon_gene_vine", hp: 86, atk: 43, exp: 62, coins: 42, isBoss: false, desc: "缺乏倫理審查而蔓延的基因藤蔓幻影，用生命倫理知識修剪它！" },
    { id: "mon_final_clickbait_crow", zoneId: "zone_final_corridor", name: "農場文烏鴉幻影", spriteKey: "mon_clickbait_crow", hp: 85, atk: 44, exp: 64, coins: 44, isBoss: false, desc: "散布聳動標題的烏鴉幻影，先停、看、查再出手！" },
    { id: "mon_final_deepfake_chameleon", zoneId: "zone_final_corridor", name: "深偽變色龍幻影", spriteKey: "mon_deepfake_chameleon", hp: 87, atk: 44, exp: 66, coins: 45, isBoss: false, desc: "變造聲音與影像的變色龍幻影，識破它的 AI 偽裝！" },
    { id: "mon_final_ewaste_golem", zoneId: "zone_final_corridor", name: "電子廢棄物魔像幻影", spriteKey: "mon_ewaste_golem", hp: 86, atk: 44, exp: 68, coins: 46, isBoss: false, desc: "堆滿廢棄太陽能板與電子垃圾的魔像幻影，永續處理才是正解！" },
    { id: "mon_final_litter_imp", zoneId: "zone_final_corridor", name: "亂丟垃圾精靈幻影", spriteKey: "mon_litter_imp", hp: 88, atk: 44, exp: 70, coins: 47, isBoss: false, desc: "不守生活規範的精靈幻影，舉頭三尺有神明，自律最重要！" },
    { id: "mon_final_rights_confuser", zoneId: "zone_final_corridor", name: "權益混淆怪幻影", spriteKey: "mon_rights_confuser", hp: 87, atk: 45, exp: 72, coins: 48, isBoss: false, desc: "混淆權利與義務的幻影，用道德、法律與憲法知識分辨清楚！" },
    { id: "mon_final_rumor_imp", zoneId: "zone_final_corridor", name: "造謠喇叭精幻影", spriteKey: "mon_rumor_imp", hp: 89, atk: 45, exp: 74, coins: 50, isBoss: false, desc: "拿著大聲公造謠的精靈幻影，言論自由也有界線！" },
    { id: "mon_final_invoice_evader", zoneId: "zone_final_corridor", name: "漏開發票怪幻影", spriteKey: "mon_invoice_evader", hp: 88, atk: 46, exp: 76, coins: 52, isBoss: false, desc: "逃漏稅的發票怪幻影，納稅是國民義務，索取發票守護稅金！" },
    { id: "mon_final_yieldless_car", zoneId: "zone_final_corridor", name: "不禮讓暴走車幻影", spriteKey: "mon_yieldless_car", hp: 90, atk: 46, exp: 78, coins: 54, isBoss: false, desc: "不禮讓行人的暴走車幻影，行人路權需要中央、地方與法院分工守護！" },
    // 最終決戰・魔王召喚怪 (2)
    { id: "mon_dark_fragment", zoneId: "zone_final_boss", name: "暗黑碎片精", spriteKey: "mon_screen_ghost", hp: 85, atk: 45, exp: 80, coins: 55, isBoss: false, desc: "暗黑知識散落的知識碎片凝聚成的精怪，擊敗它才能解除魔王的碎片護盾！" },
    { id: "mon_forgotten_page", zoneId: "zone_final_boss", name: "遺忘書頁怪", spriteKey: "mon_fake_bat", hp: 88, atk: 45, exp: 82, coins: 56, isBoss: false, desc: "被遺忘的書頁化成的怪物，複習觀念就能讓它安息！" }
  ];

  // 5 隻分區守護 Boss（HP 校準為 150～180，約 3～4 題攻防收服）
  const BOSSES = [
    {
      id: "boss_energy_golem",
      zoneId: "zone_1_energy",
      name: "能源失衡雙子巨像",
      spriteKey: "boss_energy_golem",
      hp: 150,
      atk: 25,
      exp: 65,
      coins: 60,
      isBoss: true,
      desc: "體內蘊含傳統火力與再生綠能雙重能量的雙子巨像，檢驗你對水、火、核與風電的平衡理解！"
    },
    {
      id: "boss_biotech_golem",
      zoneId: "zone_2_biotech",
      name: "失控生技傀儡",
      spriteKey: "boss_biotech_golem",
      hp: 155,
      atk: 28,
      exp: 85,
      coins: 75,
      isBoss: true,
      desc: "忽略倫理審查而暴走的實驗傀儡，必須用生命倫理與科學知識讓它停下。"
    },
    {
      id: "boss_clickfarm_hydra",
      zoneId: "zone_3_media",
      name: "農場文九頭蛇",
      spriteKey: "boss_clickfarm_hydra",
      hp: 165,
      atk: 30,
      exp: 105,
      coins: 90,
      isBoss: true,
      desc: "每被轉傳一次就多長出一顆假消息頭顱的九頭蛇，唯有事實查核才能徹底斬除！"
    },
    {
      id: "boss_ai_core",
      zoneId: "zone_4_ai_sec",
      name: "失控 AI 核心",
      spriteKey: "boss_ai_core",
      hp: 170,
      atk: 32,
      exp: 130,
      coins: 110,
      isBoss: true,
      desc: "忘記著作權與資安規則的超級主機，等待具備 AI 倫理的勇者重新校準！"
    },
    {
      id: "boss_tech_dragon",
      zoneId: "zone_5_future",
      name: "失衡科技巨龍",
      spriteKey: "boss_tech_dragon",
      hp: 550,
      atk: 35,
      exp: 200,
      coins: 150,
      isBoss: true,
      desc: "未來共生聖殿的最終試煉巨龍，考驗全單元跨區素養與永續科技公民的決心！"
    },
    {
      id: "boss_dark_tudigong",
      zoneId: "zone_4_1_customs",
      name: "暗黑土地公",
      spriteKey: "boss_dark_tudigong",
      hp: 720,
      atk: 36,
      exp: 220,
      coins: 170,
      isBoss: true,
      desc: "被不守規範與環境濁氣影響的鄉里守護神，讀完 4 座課本知識地標並清除區域小怪解除防護罩後，用風俗信仰知識喚醒祂！"
    },
    {
      id: "boss_unbalanced_scale",
      zoneId: "zone_4_2_law",
      name: "失衡天平魔",
      spriteKey: "boss_unbalanced_scale",
      hp: 940,
      atk: 38,
      exp: 240,
      coins: 185,
      isBoss: true,
      desc: "由「只怕罰單、不守公德」與「把兒少權益當兒戲」的失衡力量凝聚而成，讀完 4 座課本知識地標並清除區域小怪解除防護罩後，用道德與法律知識讓天平恢復平衡！"
    },
    {
      id: "boss_bias_shadow",
      zoneId: "zone_4_3_constitution",
      name: "封口偏見影魔",
      spriteKey: "boss_bias_shadow",
      hp: 1150,
      atk: 40,
      exp: 265,
      coins: 205,
      isBoss: true,
      desc: "戴著蒙眼封口面具的影魔法師，用造謠大聲公與禁止通行路障壓制平等與自由；讀完 4 座課本知識地標並清除區域小怪解除防護罩後，用憲法知識揭開它的面具！"
    },
    {
      id: "boss_tax_blackhole",
      zoneId: "zone_4_4_tax",
      name: "逃稅黑洞巨怪",
      spriteKey: "boss_tax_blackhole",
      hp: 1050,
      atk: 42,
      exp: 290,
      coins: 225,
      isBoss: true,
      desc: "張開黑洞大口吞噬稅金與發票的巨怪，稅金被吸走，學校與公園就蓋不起來；讀完 4 座課本知識地標並清除區域小怪解除防護罩後，用國民三大義務知識封住黑洞！"
    },
    {
      id: "boss_drunk_speedking",
      zoneId: "zone_4_5_democracy",
      name: "狂飆酒駕失控王",
      spriteKey: "boss_drunk_speedking",
      hp: 1150,
      atk: 44,
      exp: 315,
      coins: 245,
      isBoss: true,
      desc: "魔化的裝甲飆車怪獸，車頭燈如充血怒眼、車頂冒著酒氣迷霧，撞歪行人優先區路標還想繼續狂飆；讀完 4 座課本知識地標並清除區域小怪解除防護罩後，用五院分工、行人路權與防制酒駕知識讓它停下來！"
    },
    {
      id: "boss_dark_knowledge",
      zoneId: "zone_final_boss",
      name: "暗黑知識",
      spriteKey: "boss_dark_knowledge",
      hp: 2200,
      atk: 46,
      exp: 600,
      coins: 500,
      isBoss: true,
      desc: "由被誤解、被背誦卻未被理解、被遺忘的知識碎片凝聚成的最終魔王，黑霧身軀核心是一本扭曲的課本；它最害怕有人把知識用來思考與解決問題。用三、四單元的總複習知識擊敗它，推開回歸之門！"
    }
  ];

  // 最終試煉・試煉長廊魔王幻影（10）：HP 250–330（每隻約 2～3 題答對擊敗）、保留原招式（baseBossId 對應）、不掉裝備
  const FINAL_PHANTOMS = [
    { id: "boss_phantom_energy_golem", baseBossId: "boss_energy_golem", zoneId: "zone_final_corridor", name: "幻影・能源失衡雙子巨像", spriteKey: "boss_energy_golem", hp: 250, atk: 38, exp: 120, coins: 30, isBoss: true, phantom: true, segment: 0, desc: "暗黑知識召喚的雙子巨像幻影，檢驗能源平衡的複習！" },
    { id: "boss_phantom_biotech_golem", baseBossId: "boss_biotech_golem", zoneId: "zone_final_corridor", name: "幻影・失控生技傀儡", spriteKey: "boss_biotech_golem", hp: 260, atk: 38, exp: 130, coins: 38, isBoss: true, phantom: true, segment: 0, desc: "生技傀儡的幻影，生命倫理與科學知識缺一不可！" },
    { id: "boss_phantom_clickfarm_hydra", baseBossId: "boss_clickfarm_hydra", zoneId: "zone_final_corridor", name: "幻影・農場文九頭蛇", spriteKey: "boss_clickfarm_hydra", hp: 270, atk: 40, exp: 140, coins: 45, isBoss: true, phantom: true, segment: 1, desc: "九頭蛇幻影的假消息頭顱又長出來了，事實查核才能斬除！" },
    { id: "boss_phantom_ai_core", baseBossId: "boss_ai_core", zoneId: "zone_final_corridor", name: "幻影・失控 AI 核心", spriteKey: "boss_ai_core", hp: 280, atk: 40, exp: 150, coins: 55, isBoss: true, phantom: true, segment: 1, desc: "AI 核心幻影忘記了著作權與資安規則，重新校準它！" },
    { id: "boss_phantom_tech_dragon", baseBossId: "boss_tech_dragon", zoneId: "zone_final_corridor", name: "幻影・失衡科技巨龍", spriteKey: "boss_tech_dragon", hp: 290, atk: 42, exp: 170, coins: 75, isBoss: true, phantom: true, segment: 2, desc: "科技巨龍的幻影，永續科技公民的決心再次受到考驗！" },
    { id: "boss_phantom_dark_tudigong", baseBossId: "boss_dark_tudigong", zoneId: "zone_final_corridor", name: "幻影・暗黑土地公", spriteKey: "boss_dark_tudigong", hp: 300, atk: 42, exp: 180, coins: 85, isBoss: true, phantom: true, segment: 2, desc: "土地公的幻影被濁氣影響，用風俗信仰知識喚醒祂！" },
    { id: "boss_phantom_unbalanced_scale", baseBossId: "boss_unbalanced_scale", zoneId: "zone_final_corridor", name: "幻影・失衡天平魔", spriteKey: "boss_unbalanced_scale", hp: 310, atk: 44, exp: 190, coins: 93, isBoss: true, phantom: true, segment: 3, desc: "天平魔幻影再次失衡，用道德與法律知識恢復平衡！" },
    { id: "boss_phantom_bias_shadow", baseBossId: "boss_bias_shadow", zoneId: "zone_final_corridor", name: "幻影・封口偏見影魔", spriteKey: "boss_bias_shadow", hp: 320, atk: 44, exp: 200, coins: 103, isBoss: true, phantom: true, segment: 3, desc: "影魔幻影戴著蒙眼封口面具，用憲法知識揭開它！" },
    { id: "boss_phantom_tax_blackhole", baseBossId: "boss_tax_blackhole", zoneId: "zone_final_corridor", name: "幻影・逃稅黑洞巨怪", spriteKey: "boss_tax_blackhole", hp: 325, atk: 46, exp: 210, coins: 113, isBoss: true, phantom: true, segment: 4, desc: "黑洞巨怪幻影又張開大口吞噬稅金，用三大義務知識封住它！" },
    { id: "boss_phantom_drunk_speedking", baseBossId: "boss_drunk_speedking", zoneId: "zone_final_corridor", name: "幻影・狂飆酒駕失控王", spriteKey: "boss_drunk_speedking", hp: 330, atk: 46, exp: 220, coins: 123, isBoss: true, phantom: true, segment: 4, desc: "酒駕失控王的幻影再度狂飆，用五院分工與防制酒駕知識讓它停下！" }
  ];

  // 9 組《田園詩勇者傳》高畫質 NPC 教學對話與任務引導
  const NPCS = [
    {
      id: "npc_supplier",
      name: "補給商阿福",
      roleTitle: "全區科技裝備補給站",
      zoneId: "zone_1_energy",
      spriteKey: "npc_supplier",
      portraitKey: "npc_supplier",
      tipTag: "裝備與補血",
      lines: [
        "歡迎來到科技補給攤！打怪和讀完課本知識地標都能賺取知識金幣。",
        "如果遇到難題容易失血，推薦先買「雙重驗證六角護盾」幫你擋掉 1 次答錯反擊，或買「事實查核放大鏡錘」刪掉錯誤選項！"
      ]
    },
    {
      id: "npc_guard",
      name: "關卡守衛阿勇",
      roleTitle: "Boss 試煉把關者",
      zoneId: "zone_1_energy",
      spriteKey: "npc_guard",
      portraitKey: "npc_guard",
      tipTag: "通關門檻提示",
      lines: [
        "前方就是守護各區的 Boss 試煉場！不過先別急著硬闖——",
        "請先到地圖上點閱本區至少 2 座「📖 課本知識地標」，把發電廠或科技重點看懂後再挑戰魔王，命中弱點一刀更痛喔！"
      ]
    },
    {
      id: "npc_farmer_customs",
      name: "廟埕耆老林伯伯",
      roleTitle: "風俗信仰守護者",
      zoneId: "zone_4_1_customs",
      spriteKey: "npc_farmer",
      portraitKey: "npc_farmer",
      tipTag: "風俗與信仰",
      lines: [
        "來到紅磚廟埕啦！牆上那句「舉頭三尺有神明」，提醒我們沒人看見時也要自律、不亂丟垃圾。",
        "現在清明可以線上祭祖、喜帖也能用電子版，方式變方便了，但感恩追思與祝福的心意可不能少喔！"
      ]
    },
    {
      id: "npc_supplier_customs",
      name: "補給商阿福",
      roleTitle: "廟埕補給攤",
      zoneId: "zone_4_1_customs",
      spriteKey: "npc_supplier",
      portraitKey: "npc_supplier",
      tipTag: "裝備與補血",
      lines: [
        "歡迎來到廟埕補給攤！讀完 4 座知識地標、清除小怪，才能解除暗黑土地公的防護罩。",
        "答題容易失血的話，先買護盾或補血道具再挑戰魔王，比較穩喔！"
      ]
    },
    {
      id: "npc_guard_law",
      name: "交通守護員阿勇",
      roleTitle: "秩序街區把關者",
      zoneId: "zone_4_2_law",
      spriteKey: "npc_guard",
      portraitKey: "npc_guard",
      tipTag: "道德與法律",
      lines: [
        "前方是失衡天平魔的試煉場！先讀完 4 座知識地標、清除小怪，防護罩才會解除。",
        "記住：停車不壓白線是公德心，斑馬線不禮讓行人會受罰——道德靠自律，法律有強制力！"
      ]
    },
    {
      id: "npc_supplier_law",
      name: "補給商阿福",
      roleTitle: "秩序補給攤",
      zoneId: "zone_4_2_law",
      spriteKey: "npc_supplier",
      portraitKey: "npc_supplier",
      tipTag: "裝備與補血",
      lines: [
        "歡迎來到秩序補給攤！兒少守護站那座地標很重要，兒少權法是「保護＋規範」喔。",
        "挑戰失衡天平魔前，先確認愛心和裝備都準備好了嗎？"
      ]
    },
    {
      id: "npc_guard_constitution",
      name: "憲法校園守護員阿勇",
      roleTitle: "憲法校園把關者",
      zoneId: "zone_4_3_constitution",
      spriteKey: "npc_guard",
      portraitKey: "npc_guard",
      tipTag: "憲法與權利",
      lines: [
        "前方是封口偏見影魔的試煉場！先讀完 4 座知識地標、清除小怪，防護罩才會解除。",
        "記住：憲法是根本大法，保障平等、自由與參政權；但自由有界線，不能侵害他人權利喔！"
      ]
    },
    {
      id: "npc_supplier_constitution",
      name: "補給商阿福",
      roleTitle: "憲法校園補給攤",
      zoneId: "zone_4_3_constitution",
      spriteKey: "npc_supplier",
      portraitKey: "npc_supplier",
      tipTag: "裝備與補血",
      lines: [
        "歡迎來到憲法校園補給攤！友善無障礙校園那座地標很重要，平等是機會平等，不是每個人拿一樣多喔。",
        "挑戰封口偏見影魔前，先確認愛心和裝備都準備好了嗎？"
      ]
    },
    {
      id: "npc_guard_tax",
      name: "稅金小鎮守護員阿勇",
      roleTitle: "稅金築夢鎮把關者",
      zoneId: "zone_4_4_tax",
      spriteKey: "npc_guard",
      portraitKey: "npc_guard",
      tipTag: "國民三大義務",
      lines: [
        "前方是逃稅黑洞巨怪的試煉場！先讀完 4 座知識地標、清除小怪，防護罩才會解除。",
        "三大義務口訣：「受教、服兵役、納稅」！盡義務，社會才能蓋學校、守家園、修馬路喔！"
      ]
    },
    {
      id: "npc_supplier_tax",
      name: "補給商阿福",
      roleTitle: "稅金小鎮補給攤",
      zoneId: "zone_4_4_tax",
      spriteKey: "npc_supplier",
      portraitKey: "npc_supplier",
      tipTag: "裝備與補血",
      lines: [
        "歡迎來到稅金小鎮補給攤！買東西記得索取統一發票，稅金會變成學校、公園和路燈喔。",
        "挑戰逃稅黑洞巨怪前，先確認愛心和裝備都準備好了嗎？"
      ]
    },
    {
      id: "npc_guard_democracy",
      name: "民主議事城守護員阿勇",
      roleTitle: "民主議事城把關者",
      zoneId: "zone_4_5_democracy",
      spriteKey: "npc_guard",
      portraitKey: "npc_guard",
      tipTag: "五院分工與公民行動",
      lines: [
        "前方是狂飆酒駕失控王的試煉場！先讀完 4 座知識地標、清除小怪，防護罩才會解除。",
        "它會輪流用酒霧火球、踢皮球衝擊波和紅燈衝刺攻擊，衝刺前會有預警，記得閃開喔！"
      ]
    },
    {
      id: "npc_supplier_democracy",
      name: "補給商阿福",
      roleTitle: "民主議事城補給攤",
      zoneId: "zone_4_5_democracy",
      spriteKey: "npc_supplier",
      portraitKey: "npc_supplier",
      tipTag: "裝備與補血",
      lines: [
        "歡迎來到民主議事城補給攤！過馬路走行人穿越道，喝酒絕對不開車，安全最重要。",
        "挑戰狂飆酒駕失控王前，先確認愛心和裝備都準備好了嗎？"
      ]
    },
    {
      id: "npc_farmer",
      name: "科技農夫林伯伯",
      roleTitle: "水利與基改農業達人",
      zoneId: "zone_2_biotech",
      spriteKey: "npc_farmer",
      portraitKey: "npc_farmer",
      tipTag: "水力發電與基改農業",
      lines: [
        "我們種田最懂老天爺臉色！就像上游的水力發電廠雖然零碳排很乾淨，但遇到枯水期沒下雨，發電跟灌溉都會變吃緊。",
        "這幾年農業生技很進步，像臺灣用組織培養種出漂亮的蝴蝶蘭；而基因改造（GMO）黃豆或玉米做成的食品，政府規定一定要強制標示，讓大家買得明白！"
      ]
    },
    {
      id: "npc_herdboy",
      name: "保育牧童小安",
      roleTitle: "複製動物照護員",
      zoneId: "zone_2_biotech",
      spriteKey: "npc_herdboy",
      portraitKey: "npc_herdboy",
      tipTag: "桃莉羊與黑足雪貂",
      lines: [
        "你看牧欄裡的複製羊「桃莉」，還有隔壁用冷凍細胞救回來的瀕危「黑足雪貂」，生物複製科技是不是很神奇？",
        "不過科學家與全世界法律都畫下一條紅線：複製動物保育可以審慎研究，但絕對禁止「生殖性複製人」，因為每個人的生命尊嚴都是獨一無二的！"
      ]
    },
    {
      id: "npc_child",
      name: "校園小記者小宇",
      roleTitle: "事實查核小尖兵",
      zoneId: "zone_3_media",
      spriteKey: "npc_child",
      portraitKey: "npc_child",
      tipTag: "媒體識讀停看聽",
      lines: [
        "剛才班群有人轉傳「喝熱水能殺死病毒」跟「某大橋斷掉」的照片，嚇了我一跳！還好我有去點公告欄看「停、看、聽」三步驟。",
        "用瀏覽器「以圖搜圖」或上台灣事實查核中心一查，果然是舊照片移花接木！切記未經查證絕不亂轉發，才不會觸犯社維法喔！"
      ]
    },
    {
      id: "npc_friend",
      name: "小蓮的好友・小樂",
      roleTitle: "社群同溫層觀察員",
      zoneId: "zone_3_media",
      spriteKey: "npc_friend",
      portraitKey: "npc_friend",
      tipTag: "同溫層與數位落差",
      lines: [
        "最近我發現手機一直推播同一種立場的短影音，差點以為全世界都只有一種想法，原來這就是演算法的「同溫層效應」！",
        "我們也要多關心偏鄉同學和阿公阿嬤可能面臨的「數位落差」，在網路上更不能因為意見不同就匿名罵人或肉搜，那可是違法的網路霸凌！"
      ]
    },
    {
      id: "hero_dufu",
      name: "詩聖・杜甫",
      roleTitle: "智慧財產權守護導師",
      zoneId: "zone_4_ai_sec",
      spriteKey: "hero_dufu",
      portraitKey: "hero_dufu",
      tipTag: "著作權與 AI 誠信",
      lines: [
        "少年郎你好！昔日吾寫詩字字心血，今日你們寫簡報查網路資料、或請 AI 幫忙整理靈感，更要懂得尊重原創。",
        "記得選用「創用 CC」合法圖片並註明原作者出處；也別把 AI 寫的文章直接交差了事，還要注意防範深偽（Deepfake）視訊詐騙與設定雙重驗證啊！"
      ]
    },
    {
      id: "hero_meng",
      name: "山水詩人・孟浩然",
      roleTitle: "科技斷聯靜心引路人",
      zoneId: "zone_5_future",
      spriteKey: "hero_meng",
      portraitKey: "hero_meng",
      tipTag: "科技斷聯與自律",
      lines: [
        "「春眠不覺曉，處處聞啼鳥」——若整晚盯著平板螢幕到半夜，可就聽不見清晨的鳥鳴囉！",
        "科技是輔助人類的好幫手，但別讓螢幕綁架了你的作息與視力。練習適時與科技「斷聯」，多去戶外動一動、和家人好好聊聊天吧！"
      ]
    },
    {
      id: "npc_wife",
      name: "永續生活家美芬阿姨",
      roleTitle: "淨零綠生活推廣員",
      zoneId: "zone_5_future",
      spriteKey: "npc_wife",
      portraitKey: "npc_wife",
      tipTag: "節能 1 級與 E-waste",
      lines: [
        "邁向 2050 淨零排放其實從家裡就能開始！選購冷氣或冰箱要挑「能源效率 1 級」最省電，夏天冷氣開 26～28 度配電風扇就超涼爽。",
        "另外，壞掉的手機和廢電池屬於「電子廢棄物」，裡面有鉛、汞等重金屬也有可回收貴金屬，千萬不能直接丟一般垃圾車喔！"
      ]
    },
    {
      id: "npc_final_guard",
      name: "試煉守門人阿勇",
      roleTitle: "試煉長廊守門人",
      zoneId: "zone_final_corridor",
      spriteKey: "npc_guard",
      portraitKey: "npc_guard",
      tipTag: "試煉規則",
      lines: [
        "歡迎來到暗黑知識的試煉長廊！這裡共有五段試煉，每段有 1 座回憶地標、2 隻魔王幻影。",
        "讀完本段回憶地標、清除本段小怪，才能解除幻影的防護罩；擊敗本段 2 隻幻影，試煉門就會開啟。",
        "每段起點有回血泉與補給攤，死亡只會回到本段起點；憲法平權聖盾的首死保護每段刷新一次。加油！"
      ]
    },
    {
      id: "npc_final_supplier",
      name: "補給商阿福",
      roleTitle: "試煉長廊補給攤",
      zoneId: "zone_final_corridor",
      spriteKey: "npc_supplier",
      portraitKey: "npc_supplier",
      tipTag: "裝備與補血",
      lines: [
        "長廊每段都有補給攤與回血泉，打幻影前先補滿愛心最穩妥。",
        "幻影不掉裝備，但會給金幣與經驗；把金幣留著買補血道具，挑戰暗黑知識時用得上！"
      ]
    },
    {
      id: "npc_final_teacher",
      name: "朕老師的思念體",
      roleTitle: "提問之杖的引導者",
      zoneId: "zone_final_corridor",
      spriteKey: "npc_farmer",
      portraitKey: "npc_farmer",
      tipTag: "決戰提醒",
      lines: [
        "同學們，前面就是回歸之門了。暗黑知識由被誤解、被背誦卻未被理解、被遺忘的碎片凝聚而成。",
        "它最害怕的，就是有人把知識用來思考與解決問題。記住：先理解，再回答；查證過的知識，才是真正的力量。",
        "魔王有三個階段：碎片散射、召喚幻影、狂暴碎片雨。碎片雨時躲進綠色安全區。老師相信你們！"
      ]
    }
  ];

  // 砍草叢／科技木箱機率掉落之 15 條考前速記小紙條
  const QUICK_NOTES = [
    { id: "qn_01", zoneId: "zone_1_energy", text: "💡 考前速記：水力發電零碳排但受降雨枯水期影響，臺灣主要在大甲溪、濁水溪。" },
    { id: "qn_02", zoneId: "zone_1_energy", text: "💡 考前速記：火力發電供電最穩定，但燃煤排放大量二氧化碳加劇全球暖化。" },
    { id: "qn_03", zoneId: "zone_1_energy", text: "💡 考前速記：核能發電過程幾乎不排碳，但最大難題是核廢料處置與核安風險。" },
    { id: "qn_04", zoneId: "zone_1_energy", text: "💡 考前速記：南部日照推太陽能、臺灣海峽推離岸風電，須搭配「儲能系統」調度。" },
    { id: "qn_05", zoneId: "zone_2_biotech", text: "💡 考前速記：複製羊「桃莉」引發倫理討論，各國立法嚴格禁止「生殖性複製人」。" },
    { id: "qn_06", zoneId: "zone_2_biotech", text: "💡 考前速記：複製瀕危「黑足雪貂」有助生態保育，但仍須守護自然棲地。" },
    { id: "qn_07", zoneId: "zone_2_biotech", text: "💡 考前速記：基改食品（GMO）依法強制清楚標示，保障消費者知情與選擇權。" },
    { id: "qn_08", zoneId: "zone_2_biotech", text: "💡 考前速記：人體臨床試驗與基因檢測必須取得「知情同意」並嚴密保護隱私。" },
    { id: "qn_09", zoneId: "zone_3_media", text: "💡 考前速記：收到聳動謠言先「停、看、聽」，善用以圖搜圖與事實查核中心。" },
    { id: "qn_10", zoneId: "zone_3_media", text: "💡 考前速記：網路匿名仍有 IP 足跡，肉搜公布個資或謾罵屬於違法網路霸凌。" },
    { id: "qn_11", zoneId: "zone_3_media", text: "💡 考前速記：演算法易造成「同溫層效應」，應主動閱讀多元媒體培養獨立判斷。" },
    { id: "qn_12", zoneId: "zone_4_ai_sec", text: "💡 考前速記：強密碼（英數符號）配雙重驗證（2FA）最安全，公用電腦用完必登出。" },
    { id: "qn_13", zoneId: "zone_4_ai_sec", text: "💡 考前速記：做簡報選「創用 CC」素材或合理引用，務必註明原作者與資料出處。" },
    { id: "qn_14", zoneId: "zone_4_ai_sec", text: "💡 考前速記：接到 AI 深偽（Deepfake）視訊借錢，快掛斷改撥原本電話確認！" },
    { id: "qn_15", zoneId: "zone_5_future", text: "💡 考前速記：家電「1 級最省電」、冷氣 26～28 度；廢電池手機屬電子廢棄物應回收。" },
    { id: "qn_16", zoneId: "zone_4_1_customs", text: "💡 考前速記：風俗習慣受「自然環境與文化」長期流傳形成；法律才是唯一具強制力的規範。" },
    { id: "qn_17", zoneId: "zone_4_1_customs", text: "💡 考前速記：「舉頭三尺有神明」是透過宗教信仰約束行為，減少亂丟垃圾。" },
    { id: "qn_18", zoneId: "zone_4_1_customs", text: "💡 考前速記：線上祭祖、電子喜帖、雲端祈福讓生活更便利，但面對面互動可能減少。" },
    { id: "qn_19", zoneId: "zone_4_3_constitution", text: "💡 考前速記：憲法是根本大法，法律牴觸憲法者無效；憲法規範人民權利義務與政府組織。" },
    { id: "qn_20", zoneId: "zone_4_3_constitution", text: "💡 考前速記：平等權是機會與權利平等；自由權有界線，不得侵害他人權利與公共利益。" },
    { id: "qn_21", zoneId: "zone_4_3_constitution", text: "💡 考前速記：參政權包括選舉、罷免、創制、複決、應考試、服公職；賄選違法。" },
    { id: "qn_22", zoneId: "zone_4_4_tax", text: "💡 考前速記：國民三大義務是受國民教育、服兵役、納稅；享受權利也要盡義務。" },
    { id: "qn_23", zoneId: "zone_4_4_tax", text: "💡 考前速記：受國民教育既是權利也是義務；十二年國教，6～15 歲應入學，無故缺課家長可能被罰款。" },
    { id: "qn_24", zoneId: "zone_4_4_tax", text: "💡 考前速記：統一發票是消費與繳稅憑證要索取；稅金用於學校、公園、醫療、大眾運輸與路燈。" },
    { id: "qn_25", zoneId: "zone_4_5_democracy", text: "💡 考前速記：五院是行政、立法、司法、考試、監察；分工合作又互相監督制衡。" },
    { id: "qn_26", zoneId: "zone_4_5_democracy", text: "💡 考前速記：行人路權靠中央訂法編預算、地方設人行道、法院審判不禮讓者分工守護。" },
    { id: "qn_27", zoneId: "zone_4_5_democracy", text: "💡 考前速記：酒駕罰則——汽車最高 15 萬、拒測 18 萬、同車連坐 6 千～1.5 萬，慢車酒駕也受罰。" },
    { id: "qn_28", zoneId: "zone_final_corridor", text: "💡 考前速記：核能排碳低，但爭議在核廢料處置與輻射外洩風險；綠能看天氣，要搭配儲能。" },
    { id: "qn_29", zoneId: "zone_final_corridor", text: "💡 考前速記：AI 變聲借錢先掛斷查證；假帳號散布謠言、辱罵他人一樣要負法律責任。" },
    { id: "qn_30", zoneId: "zone_final_corridor", text: "💡 考前速記：行政提案、立法訂法、司法判案；中央統籌預算、地方依在地需求做設施。" },
    { id: "qn_31", zoneId: "zone_final_boss", text: "💡 考前速記：自由的界線是不妨礙他人與公共利益；平等權讓每個人都能參與公共生活。" }
  ];

  // 5 區繞路隱藏寶箱（每區 1 座）
  const CHESTS = [
    {
      id: "chest_z1",
      zoneId: "zone_1_energy",
      name: "綠能儲備寶箱",
      coins: 30,
      healHp: 20,
      title: "⚡ 開啟綠能儲備寶箱！",
      message: "繞過岩壁找到隱藏的電力儲能寶箱！獲得 +30 知識金幣，並回復 1 顆心！"
    },
    {
      id: "chest_z2",
      zoneId: "zone_2_biotech",
      name: "生命倫理密藏箱",
      coins: 35,
      healHp: 20,
      title: "🧬 開啟生命倫理密藏箱！",
      message: "在生技園區角落發現保育補給箱！獲得 +35 知識金幣，並回復 1 顆心！"
    },
    {
      id: "chest_z3",
      zoneId: "zone_3_media",
      name: "真相查核金庫",
      coins: 40,
      healHp: 20,
      title: "🔍 開啟真相查核金庫！",
      message: "穿過資訊迷霧找到事實查核秘寶！獲得 +40 知識金幣，並回復 1 顆心！"
    },
    {
      id: "chest_z4",
      zoneId: "zone_4_ai_sec",
      name: "雙重驗證加密箱",
      coins: 45,
      healHp: 20,
      title: "🛡️ 開啟雙重驗證加密箱！",
      message: "解開密碼鎖取得資安補給！獲得 +45 知識金幣，並回復 1 顆心！"
    },
    {
      id: "chest_z5",
      zoneId: "zone_5_future",
      name: "淨零永續黃金箱",
      coins: 50,
      healHp: 40,
      title: "🌱 開啟淨零永續黃金箱！",
      message: "發現聖殿深處的循環經濟寶箱！獲得 +50 知識金幣，並回復 2 顆心！"
    },
    {
      id: "chest_z6",
      zoneId: "zone_4_1_customs",
      name: "廟埕福德寶箱",
      coins: 55,
      healHp: 40,
      title: "🏮 開啟廟埕福德寶箱！",
      message: "在榕樹下的紅磚角落發現平安補給箱！獲得 +55 知識金幣，並回復 2 顆心！"
    },
    {
      id: "chest_zone_4_3",
      zoneId: "zone_4_3_constitution",
      name: "憲法校園寶箱",
      coins: 75,
      healHp: 40,
      title: "⚖️ 開啟憲法校園寶箱！",
      message: "在投票廣場旁發現權利補給箱！獲得 +75 知識金幣，並回復 2 顆心！"
    },
    {
      id: "chest_zone_4_4",
      zoneId: "zone_4_4_tax",
      name: "稅金築夢寶箱",
      coins: 85,
      healHp: 40,
      title: "🏘️ 開啟稅金築夢寶箱！",
      message: "在公共建設站旁發現築夢補給箱！獲得 +85 知識金幣，並回復 2 顆心！"
    },
    {
      id: "chest_zone_4_5",
      zoneId: "zone_4_5_democracy",
      name: "民主議事寶箱",
      coins: 95,
      healHp: 40,
      title: "🏛️ 開啟民主議事寶箱！",
      message: "在公民提案廣場旁發現議事補給箱！獲得 +95 知識金幣，並回復 2 顆心！"
    },
    {
      id: "chest_final_s2",
      zoneId: "zone_final_corridor",
      name: "查核試煉寶箱",
      coins: 100,
      healHp: 40,
      title: "🔍 開啟查核試煉寶箱！",
      message: "在試煉長廊第二段找到查核寶箱！獲得 +100 知識金幣，並回復 2 顆心！"
    },
    {
      id: "chest_final_s4",
      zoneId: "zone_final_corridor",
      name: "憲法試煉寶箱",
      coins: 120,
      healHp: 40,
      title: "⚖️ 開啟憲法試煉寶箱！",
      message: "在試煉長廊第四段找到憲法寶箱！獲得 +120 知識金幣，並回復 2 顆心！"
    }
  ];

  // 免答題動作小怪（全 5 區共 17 隻：練劍賺零用錢＋遠距木箭閃躲）
  const BASIC_MOBS = [
    {
      id: "mon_basic_slime",
      name: "草地小史萊姆",
      spriteKey: "mon_basic_slime",
      hp: 45,
      atk: 18,
      exp: 5,
      coins: 4,
      noQuiz: true,
      isRanged: false,
      desc: "免答題基礎小怪，爽快練劍賺零用錢！"
    },
    {
      id: "mon_goblin_archer",
      name: "箭手小哥布林",
      spriteKey: "mon_goblin_archer",
      hp: 65,
      atk: 20,
      exp: 8,
      coins: 7,
      noQuiz: true,
      isRanged: true,
      desc: "會發射木箭的免答題小怪，考驗走位閃躲！"
    },
    {
      id: "mon_hell_electric_slime",
      name: "⚡ 狂暴電弧史萊姆",
      spriteKey: "mon_hell_electric_slime",
      hp: 50,
      atk: 22,
      exp: 8,
      coins: 7,
      noQuiz: true,
      isRanged: false,
      hellBehavior: "dash",
      desc: "地獄級限定！高速移動並在靠近時蓄力電弧衝刺。"
    },
    {
      id: "mon_hell_iron_goblin",
      name: "🛡️ 鐵甲守衛哥布林",
      spriteKey: "mon_hell_iron_goblin",
      hp: 110,
      atk: 22,
      exp: 12,
      coins: 11,
      noQuiz: true,
      isRanged: false,
      hellBehavior: "tank",
      desc: "地獄級限定！厚甲高血量前排戰士，抗擊退能力強。"
    },
    {
      id: "mon_hell_smog_wisp",
      name: "🔥 廢氣毒霧幽靈",
      spriteKey: "mon_hell_smog_wisp",
      hp: 70,
      atk: 20,
      exp: 10,
      coins: 9,
      noQuiz: true,
      isRanged: false,
      hellBehavior: "smog",
      desc: "地獄級限定！命中玩家會附加 1.5 秒毒霧減速效果。"
    },
    {
      id: "mon_hell_dual_gunner",
      name: "📡 假訊息雙矢砲手",
      spriteKey: "mon_hell_dual_gunner",
      hp: 65,
      atk: 22,
      exp: 11,
      coins: 10,
      noQuiz: true,
      isRanged: true,
      hellBehavior: "dual_shot",
      desc: "地獄級限定！發射雙發扇形能量彈幕，考驗閃躲走位。"
    },
    {
      id: "mon_hell_bomb_drone",
      name: "💣 自爆過載無人機",
      spriteKey: "mon_hell_bomb_drone",
      hp: 55,
      atk: 28,
      exp: 13,
      coins: 12,
      noQuiz: true,
      isRanged: false,
      hellBehavior: "bomb",
      desc: "地獄級限定！接近後發出紅圈警告並倒數 1 秒自爆，可遠距提前擊毀。"
    }
  ];

  const U3_CONTENT = {
    ZONES: ZONES,
    HEROES: HEROES,
    EQUIPMENT: EQUIPMENT,
    LANDMARKS: LANDMARKS,
    MONSTERS: MONSTERS,
    BOSSES: BOSSES,
    FINAL_PHANTOMS: FINAL_PHANTOMS,
    NPCS: NPCS,
    QUICK_NOTES: QUICK_NOTES,
    CHESTS: CHESTS,
    BASIC_MOBS: BASIC_MOBS
  };

  root.U3_CONTENT = U3_CONTENT;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = U3_CONTENT;
  }
})(typeof window !== "undefined" ? window : globalThis);
