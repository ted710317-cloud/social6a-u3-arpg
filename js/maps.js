/**
 * 六上社會第三單元 ARPG — 五大薩爾達立體分區地圖、NPC、可砍草叢/木箱與寶箱配置
 * 檔案：js/maps.js
 * 匯出：window.U3_MAPS
 */
(function () {
  'use strict';

  const MAP_W = 24;
  const MAP_H = 16;

  const ZONE_ORDER = [
    'zone_1_energy',
    'zone_2_biotech',
    'zone_3_media',
    'zone_4_ai_sec',
    'zone_5_future',
    'zone_4_1_customs',
    'zone_4_2_law',
    'zone_4_3_constitution',
    'zone_4_4_tax',
    'zone_4_5_democracy',
    'zone_final_corridor',
    'zone_final_boss'
  ];

  // 圖磚代號：
  // . = 基底草地/地表（可走）   p = 圓角步道（可走）     , = 淺水/草紋區（可走）
  // = = 木橋/棧道（可走）       P = 傳送陣（可走）       S = 補給攤位（可走/互動）
  // T = 像素樹叢/科技柱（阻擋） ~ = 深水/護城河（阻擋）  # = 2.5D 岩壁/防護牆（阻擋）
  const WALKABLE_CHARS = { '.': true, 'p': true, ',': true, '=': true, 'P': true, 'S': true };

  const ZONES = {
    zone_1_energy: {
      id: 'zone_1_energy',
      title: '3-1 能源動力谷',
      palette: {
        ground: '#2D6A3E',
        groundAlt: '#347846',
        path: '#C7A977',
        tall: '#3C8850',
        water: '#1B82A6',
        bridge: '#A06938',
        wall: '#5A4A3A',
        tree: '#1C4B2B',
        portal: '#38BDF8',
        shop: '#F59E0B'
      },
      grid: [
        '########################',
        '#TT....pppppppp....~~TT#',
        '#T.....p......p....~~.T#',
        '#..S...p..TT..p....==..#',
        '#ppppppp......ppppp~~.P#',
        '#p.....p..........p~~..#',
        '#p..,,.p...,,.....ppppp#',
        '#p..,,.pppppppppp.....p#',
        '#p..............p..,,.p#',
        '#p....TT........p..,,.p#',
        '#p..............ppppppp#',
        '#ppppppp..~~..........p#',
        '#T.....p..~~..TT..p...p#',
        '#T.....pppppppppppp...T#',
        '#TT...............T...T#',
        '########################'
      ],
      spawn: { x: 2, y: 4 },
      returnSpawn: { x: 21, y: 4 },
      shopSpot: { x: 3, y: 3, label: '能源補給攤' },
      portals: {
        prevZone: null,
        prevTrigger: null,
        nextZone: 'zone_2_biotech',
        nextTrigger: { x: 22, y: 4 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_hydro', idHint: 'lm_hydro', tileX: 16, tileY: 2, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_thermal', idHint: 'lm_thermal', tileX: 4, tileY: 8, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_nuclear', idHint: 'lm_nuclear', tileX: 11, tileY: 4, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_green_energy', idHint: 'lm_green_energy', tileX: 14, tileY: 11, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_supplier', spriteKey: 'npc_supplier', x: 4, y: 3 },
        { id: 'npc_farmer', spriteKey: 'npc_farmer', x: 15, y: 3 },
        { id: 'npc_guard', spriteKey: 'npc_guard', x: 18, y: 7 }
      ],
      props: [
        { id: 'z1_b1', type: 'bush', x: 3, y: 6 },
        { id: 'z1_b2', type: 'bush', x: 3, y: 7 },
        { id: 'z1_b3', type: 'bush', x: 8, y: 2 },
        { id: 'z1_b4', type: 'bush', x: 13, y: 9 },
        { id: 'z1_b5', type: 'bush', x: 14, y: 9 },
        { id: 'z1_b6', type: 'bush', x: 20, y: 8 },
        { id: 'z1_b7', type: 'bush', x: 4, y: 13 }
      ],
      chests: [
        { id: 'chest_zone_1', x: 21, y: 13, coins: 35 }
      ],
      monsterSpawns: [
        { x: 4, y: 6, isBoss: false, slotIndex: 0 },
        { x: 11, y: 6, isBoss: false, slotIndex: 1 },
        { x: 19, y: 8, isBoss: false, slotIndex: 0 },
        { x: 9, y: 13, isBoss: false, slotIndex: 1 },
        { x: 21, y: 6, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 7, y: 4 },
        { mobId: 'mon_basic_slime', x: 8, y: 8 },
        { mobId: 'mon_goblin_archer', x: 18, y: 11 }
      ]
    },

    zone_2_biotech: {
      id: 'zone_2_biotech',
      title: '3-2 生技實驗園區',
      palette: {
        ground: '#235E56',
        groundAlt: '#296C62',
        path: '#C7D8D0',
        tall: '#337E71',
        water: '#0EA5E9',
        bridge: '#CBD5E1',
        wall: '#3E4C5E',
        tree: '#17423B',
        portal: '#4CD97B',
        shop: '#F59E0B'
      },
      grid: [
        '########################',
        '#TT....pppppppppp....TT#',
        '#..S...p........p.....T#',
        '#P.ppppp...TT...ppppppP#',
        '#..p.................pP#',
        '#..p..,,,......,,,...p.#',
        '#..pppppp..~~..ppppppp.#',
        '#.......p..==..p.......#',
        '#..TT...p..~~..p...TT..#',
        '#.......pppppppp.......#',
        '#..,,,..p......p..,,,..#',
        '#..,,,..p..TT..p..,,,..#',
        '#.......pppppppp.......#',
        '#TT..................TT#',
        '#TTT................TTT#',
        '########################'
      ],
      spawn: { x: 2, y: 3 },
      returnSpawn: { x: 21, y: 4 },
      shopSpot: { x: 3, y: 2, label: '生技補給攤' },
      portals: {
        prevZone: 'zone_1_energy',
        prevTrigger: { x: 1, y: 3 },
        nextZone: 'zone_3_media',
        nextTrigger: { x: 22, y: 4 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_dolly', idHint: 'lm_dolly', tileX: 6, tileY: 4, wTiles: 1, hTiles: 1 },
        { spriteKey: 'lm_ferret', idHint: 'lm_ferret', tileX: 17, tileY: 4, wTiles: 1, hTiles: 1 },
        { spriteKey: 'lm_biotech_lab', idHint: 'lm_biotech_lab', tileX: 11, tileY: 1, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_supplier', spriteKey: 'npc_supplier', x: 4, y: 2 },
        { id: 'npc_herdboy', spriteKey: 'npc_herdboy', x: 5, y: 4 },
        { id: 'npc_farmer', spriteKey: 'npc_farmer', x: 10, y: 2 },
        { id: 'npc_guard', spriteKey: 'npc_guard', x: 19, y: 5 }
      ],
      props: [
        { id: 'z2_b1', type: 'bush', x: 6, y: 5 },
        { id: 'z2_b2', type: 'bush', x: 8, y: 5 },
        { id: 'z2_b3', type: 'bush', x: 15, y: 5 },
        { id: 'z2_b4', type: 'bush', x: 3, y: 10 },
        { id: 'z2_b5', type: 'bush', x: 3, y: 11 },
        { id: 'z2_b6', type: 'bush', x: 20, y: 11 }
      ],
      chests: [
        { id: 'chest_zone_2', x: 11, y: 13, coins: 40 }
      ],
      monsterSpawns: [
        { x: 7, y: 5, isBoss: false, slotIndex: 0 },
        { x: 16, y: 5, isBoss: false, slotIndex: 1 },
        { x: 4, y: 10, isBoss: false, slotIndex: 0 },
        { x: 19, y: 10, isBoss: false, slotIndex: 1 },
        { x: 20, y: 4, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 6, y: 1 },
        { mobId: 'mon_basic_slime', x: 10, y: 6 },
        { mobId: 'mon_goblin_archer', x: 15, y: 11 }
      ]
    },

    zone_3_media: {
      id: 'zone_3_media',
      title: '3-3 資訊迷霧街區',
      palette: {
        ground: '#2B3554',
        groundAlt: '#323E61',
        path: '#9AA8BF',
        tall: '#3E4B78',
        water: '#3B82F6',
        bridge: '#E2E8F0',
        wall: '#1E293B',
        tree: '#1C2541',
        portal: '#A855F7',
        shop: '#F59E0B'
      },
      grid: [
        '########################',
        '#TT..S.pppppppppp....TT#',
        '#......p........p......#',
        '#P.ppppp...TT...ppppppP#',
        '#..p.................pP#',
        '#..p..,,,......,,,...p.#',
        '#..pppppp......ppppppp.#',
        '#.......p......p.......#',
        '#..TT...pppppppp...TT..#',
        '#.......p......p.......#',
        '#..,,,..p......p..,,,..#',
        '#..,,,..pppppppp..,,,..#',
        '#......................#',
        '#TT..................TT#',
        '#TTT................TTT#',
        '########################'
      ],
      spawn: { x: 2, y: 3 },
      returnSpawn: { x: 21, y: 4 },
      shopSpot: { x: 5, y: 1, label: '識讀補給攤' },
      portals: {
        prevZone: 'zone_2_biotech',
        prevTrigger: { x: 1, y: 3 },
        nextZone: 'zone_4_ai_sec',
        nextTrigger: { x: 22, y: 4 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_factcheck', idHint: 'lm_factcheck', tileX: 11, tileY: 1, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_echo_tower', idHint: 'lm_echo_tower', tileX: 11, tileY: 9, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_supplier', spriteKey: 'npc_supplier', x: 6, y: 1 },
        { id: 'npc_child', spriteKey: 'npc_child', x: 10, y: 2 },
        { id: 'npc_friend', spriteKey: 'npc_friend', x: 10, y: 10 },
        { id: 'npc_guard', spriteKey: 'npc_guard', x: 19, y: 5 }
      ],
      props: [
        { id: 'z3_c1', type: 'crate', x: 7, y: 5 },
        { id: 'z3_c2', type: 'crate', x: 8, y: 5 },
        { id: 'z3_c3', type: 'crate', x: 15, y: 5 },
        { id: 'z3_c4', type: 'crate', x: 3, y: 10 },
        { id: 'z3_c5', type: 'crate', x: 20, y: 10 },
        { id: 'z3_c6', type: 'crate', x: 20, y: 11 }
      ],
      chests: [
        { id: 'chest_zone_3', x: 12, y: 13, coins: 45 }
      ],
      monsterSpawns: [
        { x: 6, y: 5, isBoss: false, slotIndex: 0 },
        { x: 16, y: 5, isBoss: false, slotIndex: 1 },
        { x: 4, y: 10, isBoss: false, slotIndex: 0 },
        { x: 19, y: 10, isBoss: false, slotIndex: 1 },
        { x: 20, y: 4, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 13, y: 5 },
        { mobId: 'mon_basic_slime', x: 7, y: 10 },
        { mobId: 'mon_goblin_archer', x: 15, y: 11 }
      ]
    },

    zone_4_ai_sec: {
      id: 'zone_4_ai_sec',
      title: '3-4 AI 資安要塞',
      palette: {
        ground: '#1F293D',
        groundAlt: '#26324A',
        path: '#6E7F99',
        tall: '#304160',
        water: '#0284C7',
        bridge: '#38BDF8',
        wall: '#0F172A',
        tree: '#141D2E',
        portal: '#38BDF8',
        shop: '#F59E0B'
      },
      grid: [
        '########################',
        '#TT..S.pppppppppp....TT#',
        '#......p........p......#',
        '#P.ppppp...TT...ppppppP#',
        '#..p.................pP#',
        '#..p..,,,......,,,...p.#',
        '#..pppppp..~~..ppppppp.#',
        '#.......p..==..p.......#',
        '#..TT...p..~~..p...TT..#',
        '#.......pppppppp.......#',
        '#..,,,..p......p..,,,..#',
        '#..,,,..p..TT..p..,,,..#',
        '#.......pppppppp.......#',
        '#TT..................TT#',
        '#TTT................TTT#',
        '########################'
      ],
      spawn: { x: 2, y: 3 },
      returnSpawn: { x: 21, y: 4 },
      shopSpot: { x: 5, y: 1, label: '資安補給攤' },
      portals: {
        prevZone: 'zone_3_media',
        prevTrigger: { x: 1, y: 3 },
        nextZone: 'zone_5_future',
        nextTrigger: { x: 22, y: 4 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_vault', idHint: 'lm_vault', tileX: 5, tileY: 5, wTiles: 1, hTiles: 1 },
        { spriteKey: 'lm_cc_museum', idHint: 'lm_cc_museum', tileX: 11, tileY: 1, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_ai_terminal', idHint: 'lm_ai_terminal', tileX: 17, tileY: 5, wTiles: 1, hTiles: 1 }
      ],
      npcs: [
        { id: 'npc_supplier', spriteKey: 'npc_supplier', x: 6, y: 1 },
        { id: 'hero_dufu', spriteKey: 'hero_dufu', x: 10, y: 2 },
        { id: 'npc_guard', spriteKey: 'npc_guard', x: 19, y: 5 }
      ],
      props: [
        { id: 'z4_c1', type: 'crate', x: 8, y: 5 },
        { id: 'z4_c2', type: 'crate', x: 16, y: 5 },
        { id: 'z4_c3', type: 'crate', x: 3, y: 10 },
        { id: 'z4_c4', type: 'crate', x: 3, y: 11 },
        { id: 'z4_c5', type: 'crate', x: 20, y: 10 },
        { id: 'z4_c6', type: 'crate', x: 20, y: 11 }
      ],
      chests: [
        { id: 'chest_zone_4', x: 11, y: 13, coins: 50 }
      ],
      monsterSpawns: [
        { x: 7, y: 5, isBoss: false, slotIndex: 0 },
        { x: 15, y: 5, isBoss: false, slotIndex: 1 },
        { x: 4, y: 10, isBoss: false, slotIndex: 0 },
        { x: 19, y: 10, isBoss: false, slotIndex: 1 },
        { x: 20, y: 4, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 15, y: 1 },
        { mobId: 'mon_basic_slime', x: 6, y: 8 },
        { mobId: 'mon_goblin_archer', x: 17, y: 8 },
        { mobId: 'mon_goblin_archer', x: 16, y: 12 }
      ]
    },

    zone_5_future: {
      id: 'zone_5_future',
      title: '3-5 未來共生聖殿',
      palette: {
        ground: '#244A40',
        groundAlt: '#2B574B',
        path: '#DBC99E',
        tall: '#356E5E',
        water: '#14B8A6',
        bridge: '#FDE68A',
        wall: '#263445',
        tree: '#17362E',
        portal: '#F5C63B',
        shop: '#F59E0B'
      },
      grid: [
        '########################',
        '#TT..S.pppppppppp....TT#',
        '#......p........p......#',
        '#P.ppppp...TT...ppppppP#',
        '#..p.................p.#',
        '#..p..,,,......,,,...p.#',
        '#..pppppp..~~..ppppppp.#',
        '#.......p..==..p.......#',
        '#..TT...p..~~..p...TT..#',
        '#.......pppppppp.......#',
        '#..,,,..p......p..,,,..#',
        '#..,,,..pppppppp..,,,..#',
        '#......................#',
        '#TT..................TT#',
        '#TTT................TTT#',
        '########################'
      ],
      spawn: { x: 2, y: 3 },
      returnSpawn: { x: 2, y: 3 },
      shopSpot: { x: 5, y: 1, label: '共生補給攤' },
      portals: {
        prevZone: 'zone_4_ai_sec',
        prevTrigger: { x: 1, y: 3 },
        nextZone: 'zone_4_1_customs',
        nextTrigger: { x: 22, y: 3 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_ewaste', idHint: 'lm_ewaste', tileX: 6, tileY: 4, wTiles: 1, hTiles: 1 },
        { spriteKey: 'lm_digital_detox', idHint: 'lm_digital_detox', tileX: 16, tileY: 4, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_supplier', spriteKey: 'npc_supplier', x: 6, y: 1 },
        { id: 'npc_wife', spriteKey: 'npc_wife', x: 7, y: 4 },
        { id: 'hero_meng', spriteKey: 'hero_meng', x: 15, y: 4 },
        { id: 'npc_guard', spriteKey: 'npc_guard', x: 18, y: 5 }
      ],
      props: [
        { id: 'z5_c1', type: 'crate', x: 8, y: 5 },
        { id: 'z5_c2', type: 'crate', x: 16, y: 5 },
        { id: 'z5_c3', type: 'crate', x: 3, y: 10 },
        { id: 'z5_c4', type: 'crate', x: 3, y: 11 },
        { id: 'z5_c5', type: 'crate', x: 20, y: 10 },
        { id: 'z5_c6', type: 'crate', x: 20, y: 11 }
      ],
      chests: [
        { id: 'chest_zone_5', x: 11, y: 13, coins: 60 }
      ],
      monsterSpawns: [
        { x: 7, y: 5, isBoss: false, slotIndex: 0 },
        { x: 15, y: 5, isBoss: false, slotIndex: 1 },
        { x: 4, y: 10, isBoss: false, slotIndex: 0 },
        { x: 19, y: 10, isBoss: false, slotIndex: 1 },
        { x: 19, y: 4, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 9, y: 1 },
        { mobId: 'mon_basic_slime', x: 5, y: 7 },
        { mobId: 'mon_goblin_archer', x: 16, y: 10 },
        { mobId: 'mon_goblin_archer', x: 14, y: 13 }
      ]
    },

    zone_4_1_customs: {
      id: 'zone_4_1_customs',
      title: '4-1 風俗與信仰',
      palette: {
        ground: '#A85644',
        groundAlt: '#9C4E3C',
        path: '#D6CCBC',
        tall: '#8A6A45',
        water: '#16768A',
        bridge: '#92562E',
        wall: '#7C2D12',
        tree: '#166534',
        portal: '#10B981',
        shop: '#DC2626'
      },
      grid: [
        '########################',
        '#TT....pppppppp....TT..#',
        '#T.....p......p.....T..#',
        '#P.S...p..TT..p....pppP#',
        '#ppppppp......ppppp....#',
        '#p.....p..........p....#',
        '#p..,,.p...,,.....ppppp#',
        '#p..,,.pppppppppp.....p#',
        '#p..............p..,,.p#',
        '#p....TT........p..,,.p#',
        '#p..............ppppppp#',
        '#ppppppp..~~..........p#',
        '#T.....p..~~..TT..p...p#',
        '#T.....pppppppppppp...T#',
        '#TT...............T...T#',
        '########################'
      ],
      spawn: { x: 2, y: 3 },
      returnSpawn: { x: 2, y: 3 },
      shopSpot: { x: 3, y: 3, label: '廟埕補給攤' },
      portals: {
        prevZone: 'zone_5_future',
        prevTrigger: { x: 1, y: 3 },
        nextZone: 'zone_4_2_law',
        nextTrigger: { x: 22, y: 3 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_god_wall', idHint: 'lm_god_wall', tileX: 16, tileY: 2, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_online_tomb', idHint: 'lm_online_tomb', tileX: 4, tileY: 8, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_e_invite', idHint: 'lm_e_invite', tileX: 11, tileY: 4, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_online_ritual', idHint: 'lm_online_ritual', tileX: 14, tileY: 11, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_supplier_customs', spriteKey: 'npc_supplier', x: 4, y: 3 },
        { id: 'npc_farmer_customs', spriteKey: 'npc_farmer', x: 15, y: 3 }
      ],
      props: [
        { id: 'z4_1_b1', type: 'bush', x: 3, y: 6 },
        { id: 'z4_1_b2', type: 'bush', x: 8, y: 2 },
        { id: 'z4_1_b3', type: 'bush', x: 13, y: 9 },
        { id: 'z4_1_b4', type: 'bush', x: 20, y: 8 },
        { id: 'z4_1_b5', type: 'bush', x: 4, y: 13 }
      ],
      chests: [
        { id: 'chest_zone_4_1', x: 21, y: 13, coins: 55 }
      ],
      monsterSpawns: [
        { x: 4, y: 6, isBoss: false, slotIndex: 0 },
        { x: 11, y: 6, isBoss: false, slotIndex: 1 },
        { x: 19, y: 8, isBoss: false, slotIndex: 0 },
        { x: 9, y: 13, isBoss: false, slotIndex: 1 },
        { x: 21, y: 6, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 7, y: 4 },
        { mobId: 'mon_basic_slime', x: 8, y: 8 },
        { mobId: 'mon_goblin_archer', x: 18, y: 11 }
      ]
    },
    zone_4_2_law: {
      id: 'zone_4_2_law',
      title: '4-2 道德與法律',
      palette: {
        ground: '#3E4C5E',
        groundAlt: '#46586C',
        path: '#D6CCBC',
        tall: '#5B6B7E',
        water: '#16768A',
        bridge: '#92562E',
        wall: '#1E293B',
        tree: '#166534',
        portal: '#38BDF8',
        shop: '#F59E0B'
      },
      grid: [
        '########################',
        '#TT....pppppppp....TT..#',
        '#T.....p......p.....T..#',
        '#P.S...p..TT..p....pppP#',
        '#ppppppp......ppppp....#',
        '#p.....p..........p....#',
        '#p..,,.p...,,.....ppppp#',
        '#p..,,.pppppppppp.....p#',
        '#p..............p..,,.p#',
        '#p....TT........p..,,.p#',
        '#p..............ppppppp#',
        '#ppppppp..~~..........p#',
        '#T.....p..~~..TT..p...p#',
        '#T.....pppppppppppp...T#',
        '#TT...............T...T#',
        '########################'
      ],
      spawn: { x: 2, y: 3 },
      returnSpawn: { x: 2, y: 3 },
      shopSpot: { x: 3, y: 3, label: '秩序補給攤' },
      portals: {
        prevZone: 'zone_4_1_customs',
        prevTrigger: { x: 1, y: 3 },
        nextZone: 'zone_4_3_constitution',
        nextTrigger: { x: 22, y: 3 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_child_guard', idHint: 'lm_child_guard', tileX: 16, tileY: 2, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_white_line', idHint: 'lm_white_line', tileX: 4, tileY: 8, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_crosswalk', idHint: 'lm_crosswalk', tileX: 11, tileY: 4, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_venn_plaza', idHint: 'lm_venn_plaza', tileX: 14, tileY: 11, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_supplier_law', spriteKey: 'npc_supplier', x: 4, y: 3 },
        { id: 'npc_guard_law', spriteKey: 'npc_guard', x: 15, y: 3 }
      ],
      props: [
        { id: 'z4_2_b1', type: 'bush', x: 3, y: 6 },
        { id: 'z4_2_b2', type: 'bush', x: 8, y: 2 },
        { id: 'z4_2_b3', type: 'bush', x: 13, y: 9 },
        { id: 'z4_2_b4', type: 'bush', x: 20, y: 8 },
        { id: 'z4_2_b5', type: 'bush', x: 4, y: 13 }
      ],
      chests: [
        { id: 'chest_zone_4_2', x: 21, y: 13, coins: 65 }
      ],
      monsterSpawns: [
        { x: 4, y: 6, isBoss: false, slotIndex: 0 },
        { x: 11, y: 6, isBoss: false, slotIndex: 1 },
        { x: 19, y: 8, isBoss: false, slotIndex: 2 },
        { x: 9, y: 13, isBoss: false, slotIndex: 0 },
        { x: 21, y: 6, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 7, y: 4 },
        { mobId: 'mon_basic_slime', x: 8, y: 8 },
        { mobId: 'mon_basic_slime', x: 12, y: 7 },
        { mobId: 'mon_goblin_archer', x: 18, y: 11 },
        { mobId: 'mon_goblin_archer', x: 15, y: 13 }
      ]
    },
    zone_4_3_constitution: {
      id: 'zone_4_3_constitution',
      title: '4-3 憲法校園・平等與自由',
      palette: {
        ground: '#4A5470',
        groundAlt: '#525E7C',
        path: '#D8CCBC',
        tall: '#6B5B95',
        water: '#16768A',
        bridge: '#92562E',
        wall: '#2A2140',
        tree: '#166534',
        portal: '#A78BFA',
        shop: '#F5C63B'
      },
      grid: [
        '########################',
        '#TT....pppppppp....TT..#',
        '#T.....p......p.....T..#',
        '#P.S...p..TT..p....pppP#',
        '#ppppppp......ppppp....#',
        '#p.....p..........p....#',
        '#p..,,.p...,,.....ppppp#',
        '#p..,,.pppppppppp.....p#',
        '#p..............p..,,.p#',
        '#p....TT........p..,,.p#',
        '#p..............ppppppp#',
        '#ppppppp..........~~..p#',
        '#T.....p......p...~~TTp#',
        '#T.....pppppppppppp...T#',
        '#TT...............T...T#',
        '########################'
      ],
      spawn: { x: 2, y: 3 },
      returnSpawn: { x: 2, y: 3 },
      shopSpot: { x: 3, y: 3, label: '憲法校園補給攤' },
      portals: {
        prevZone: 'zone_4_2_law',
        prevTrigger: { x: 1, y: 3 },
        nextZone: 'zone_4_4_tax',
        nextTrigger: { x: 22, y: 3 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_constitution_monument', idHint: 'lm_constitution_monument', tileX: 16, tileY: 2, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_accessible_campus', idHint: 'lm_accessible_campus', tileX: 4, tileY: 8, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_freedom_plaza', idHint: 'lm_freedom_plaza', tileX: 11, tileY: 4, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_voting_plaza', idHint: 'lm_voting_plaza', tileX: 14, tileY: 11, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_supplier_constitution', spriteKey: 'npc_supplier', x: 4, y: 3 },
        { id: 'npc_guard_constitution', spriteKey: 'npc_guard', x: 15, y: 3 }
      ],
      props: [
        { id: 'z4_3_b1', type: 'bush', x: 3, y: 6 },
        { id: 'z4_3_b2', type: 'bush', x: 8, y: 2 },
        { id: 'z4_3_b3', type: 'bush', x: 13, y: 9 },
        { id: 'z4_3_b4', type: 'bush', x: 20, y: 8 },
        { id: 'z4_3_b5', type: 'bush', x: 4, y: 13 }
      ],
      chests: [
        { id: 'chest_zone_4_3', x: 21, y: 13, coins: 75 }
      ],
      monsterSpawns: [
        { x: 4, y: 6, isBoss: false, slotIndex: 0 },
        { x: 11, y: 6, isBoss: false, slotIndex: 1 },
        { x: 19, y: 8, isBoss: false, slotIndex: 2 },
        { x: 9, y: 13, isBoss: false, slotIndex: 0 },
        { x: 21, y: 6, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 7, y: 4 },
        { mobId: 'mon_basic_slime', x: 8, y: 8 },
        { mobId: 'mon_basic_slime', x: 12, y: 7 },
        { mobId: 'mon_goblin_archer', x: 17, y: 10 },
        { mobId: 'mon_goblin_archer', x: 15, y: 13 }
      ]
    },
    zone_4_4_tax: {
      id: 'zone_4_4_tax',
      title: '4-4 稅金築夢鎮・國民三大義務',
      palette: {
        ground: '#6B7A3A',
        groundAlt: '#758544',
        path: '#D9B380',
        tall: '#8A6D3B',
        water: '#2A7F8F',
        bridge: '#92562E',
        wall: '#4A2F1B',
        tree: '#2F6B33',
        portal: '#F59E0B',
        shop: '#F5C63B'
      },
      grid: [
        '########################',
        '#TT....pppppppp....TT..#',
        '#T.....p..pp..p.....T..#',
        '#P.S...p..pp..p....pppP#',
        '#ppppppp..pp..ppppp....#',
        '#p.....p..pp.....p.....#',
        '#p..,,.p..pp..,,.pppppp#',
        '#p..,,.pppppppppp.....p#',
        '#p.....p..pp..p..,,...p#',
        '#p..TT.p..pp..p..,,.TTp#',
        '#p.....p..pp..ppppppp..#',
        '#ppppppp..pp......~~...#',
        '#T.....p..pp..p..~~.T..#',
        '#T.....pppppppppppp...T#',
        '#TT...............T...T#',
        '########################'
      ],
      spawn: { x: 2, y: 3 },
      returnSpawn: { x: 2, y: 3 },
      shopSpot: { x: 3, y: 3, label: '稅金小鎮補給攤' },
      portals: {
        prevZone: 'zone_4_3_constitution',
        prevTrigger: { x: 1, y: 3 },
        nextZone: 'zone_4_5_democracy',
        nextTrigger: { x: 22, y: 3 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_military_guard', idHint: 'lm_military_guard', tileX: 17, tileY: 2, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_national_education', idHint: 'lm_national_education', tileX: 3, tileY: 11, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_invoice_station', idHint: 'lm_invoice_station', tileX: 12, tileY: 5, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_public_works', idHint: 'lm_public_works', tileX: 14, tileY: 11, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_supplier_tax', spriteKey: 'npc_supplier', x: 4, y: 3 },
        { id: 'npc_guard_tax', spriteKey: 'npc_guard', x: 15, y: 3 }
      ],
      props: [
        { id: 'z4_4_b1', type: 'bush', x: 3, y: 6 },
        { id: 'z4_4_b2', type: 'bush', x: 8, y: 2 },
        { id: 'z4_4_b3', type: 'bush', x: 13, y: 9 },
        { id: 'z4_4_b4', type: 'bush', x: 20, y: 8 },
        { id: 'z4_4_b5', type: 'bush', x: 4, y: 13 }
      ],
      chests: [
        { id: 'chest_zone_4_4', x: 21, y: 13, coins: 85 }
      ],
      monsterSpawns: [
        { x: 4, y: 6, isBoss: false, slotIndex: 0 },
        { x: 11, y: 6, isBoss: false, slotIndex: 1 },
        { x: 19, y: 8, isBoss: false, slotIndex: 2 },
        { x: 9, y: 13, isBoss: false, slotIndex: 0 },
        { x: 21, y: 6, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 7, y: 4 },
        { mobId: 'mon_basic_slime', x: 8, y: 8 },
        { mobId: 'mon_basic_slime', x: 12, y: 7 },
        { mobId: 'mon_goblin_archer', x: 17, y: 10 },
        { mobId: 'mon_goblin_archer', x: 15, y: 13 }
      ]
    },
    zone_4_5_democracy: {
      id: 'zone_4_5_democracy',
      title: '4-5 民主議事城・五院分工與公民行動',
      palette: {
        ground: '#5B6B8C',
        groundAlt: '#64739A',
        path: '#D8C9A3',
        tall: '#7A5C3E',
        water: '#2A7F8F',
        bridge: '#92562E',
        wall: '#2E3A5C',
        tree: '#2F6B33',
        portal: '#F59E0B',
        shop: '#F5C63B'
      },
      grid: [
        '########################',
        '#TT....pppppppp....TT..#',
        '#T.....p......p.....T..#',
        '#P.S...p......p....pppP#',
        '#ppppppp......ppppp....#',
        '#p.....p......p.....p..#',
        '#p..,,.ppppppppppp..p..#',
        '#p..,,.p..ppppp..p..p..#',
        '#p.....p..p...p..p..p..#',
        '#p..TT.p..p...p..pTTp..#',
        '#p.....ppppppppppp..p..#',
        '#ppppppp......~~....p..#',
        '#T.....p......p..~~.T..#',
        '#T.....pppppppppppp...T#',
        '#TT...............T...T#',
        '########################'
      ],
      spawn: { x: 2, y: 3 },
      returnSpawn: { x: 2, y: 3 },
      shopSpot: { x: 3, y: 3, label: '民主議事城補給攤' },
      portals: {
        prevZone: 'zone_4_4_tax',
        prevTrigger: { x: 1, y: 3 },
        nextZone: 'zone_final_corridor',
        nextTrigger: { x: 22, y: 3 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_five_branches', idHint: 'lm_five_branches', tileX: 17, tileY: 2, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_pedestrian_street', idHint: 'lm_pedestrian_street', tileX: 3, tileY: 11, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_drunk_driving_plaza', idHint: 'lm_drunk_driving_plaza', tileX: 12, tileY: 5, wTiles: 2, hTiles: 2 },
        { spriteKey: 'lm_civic_proposal_plaza', idHint: 'lm_civic_proposal_plaza', tileX: 14, tileY: 11, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_supplier_democracy', spriteKey: 'npc_supplier', x: 4, y: 3 },
        { id: 'npc_guard_democracy', spriteKey: 'npc_guard', x: 15, y: 3 }
      ],
      props: [
        { id: 'z4_5_b1', type: 'bush', x: 3, y: 6 },
        { id: 'z4_5_b2', type: 'bush', x: 8, y: 2 },
        { id: 'z4_5_b3', type: 'bush', x: 13, y: 9 },
        { id: 'z4_5_b4', type: 'bush', x: 20, y: 8 },
        { id: 'z4_5_b5', type: 'bush', x: 4, y: 13 }
      ],
      chests: [
        { id: 'chest_zone_4_5', x: 21, y: 13, coins: 95 }
      ],
      monsterSpawns: [
        { x: 4, y: 6, isBoss: false, slotIndex: 0 },
        { x: 11, y: 6, isBoss: false, slotIndex: 1 },
        { x: 19, y: 8, isBoss: false, slotIndex: 2 },
        { x: 9, y: 13, isBoss: false, slotIndex: 0 },
        { x: 21, y: 6, isBoss: true, slotIndex: 0 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 7, y: 4 },
        { mobId: 'mon_basic_slime', x: 8, y: 8 },
        { mobId: 'mon_basic_slime', x: 12, y: 7 },
        { mobId: 'mon_goblin_archer', x: 17, y: 10 },
        { mobId: 'mon_goblin_archer', x: 15, y: 13 }
      ]
    },
    zone_final_corridor: {
      id: 'zone_final_corridor',
      title: '最終試煉・暗黑知識的試煉長廊',
      palette: {
        ground: '#23202E',
        groundAlt: '#2A2638',
        path: '#C9A227',
        tall: '#3A3350',
        water: '#6D28D9',
        bridge: '#8A5A2B',
        wall: '#17141F',
        tree: '#4C1D95',
        portal: '#F5C63B',
        shop: '#F59E0B'
      },
      grid: [
        '########################################################################################################################',
        '#.......................#.......................#.......................#.......................#......................#',
        '#..............T........#..................T....#.........TT............#............~~~~.......#.....T................#',
        '#..S....................#..S....................#..S....................#..S....................#..S...................#',
        '#..p....T...............#..p....................#..p................T...#..p....................#..p...................#',
        '#..p.,..................#..p.,..................#..p.,..................#..p.,...............T..#..p.,.................#',
        '#..p....................#..p....................#..p....................#..p....................#..p...................#',
        '#PppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppP#',
        '#pppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppppp#',
        '#..p....................#..p....................#..p....................#..p....................#..p...................#',
        '#..p..,.................#..p..,.................#..p..,.................#..p..,.................#..p..,................#',
        '#..p....................#..p....................#..p.,..................#..p....................#..p...................#',
        '#..p....................#..p....................#..p............T.......#..p....................#..p...................#',
        '#.................T.....#........~~~=~~~........#.......................#......T................#.............T.~~~~...#',
        '#.......................#........~~~=~~~........#.......................#.......................#......................#',
        '########################################################################################################################'
      ],
      spawn: { x: 2, y: 7 },
      returnSpawn: { x: 116, y: 7 },
      shopSpot: { x: 3, y: 3, label: '試煉長廊補給攤（第1段）' },
      shopSpots: [
        { x: 3, y: 3, label: '試煉長廊補給攤（第1段）' },
        { x: 27, y: 3, label: '試煉長廊補給攤（第2段）' },
        { x: 51, y: 3, label: '試煉長廊補給攤（第3段）' },
        { x: 75, y: 3, label: '試煉長廊補給攤（第4段）' },
        { x: 99, y: 3, label: '試煉長廊補給攤（第5段）' }
      ],
      restSpots: [
        { x: 3, y: 12, segment: 0, label: '第1段休息點・回血泉' },
        { x: 27, y: 12, segment: 1, label: '第2段休息點・回血泉' },
        { x: 51, y: 12, segment: 2, label: '第3段休息點・回血泉' },
        { x: 75, y: 12, segment: 3, label: '第4段休息點・回血泉' },
        { x: 99, y: 12, segment: 4, label: '第5段休息點・回血泉' }
      ],
      gates: [
        { x: 24, y: 7, segment: 0 },
        { x: 24, y: 8, segment: 0 },
        { x: 48, y: 7, segment: 1 },
        { x: 48, y: 8, segment: 1 },
        { x: 72, y: 7, segment: 2 },
        { x: 72, y: 8, segment: 2 },
        { x: 96, y: 7, segment: 3 },
        { x: 96, y: 8, segment: 3 }
      ],
      portals: {
        prevZone: 'zone_4_5_democracy',
        prevTrigger: { x: 1, y: 7 },
        nextZone: 'zone_final_boss',
        nextTrigger: { x: 118, y: 7 },
        requiresBoss: true
      },
      landmarkPlacements: [
        { spriteKey: 'lm_final_s1', idHint: 'lm_final_s1', tileX: 6, tileY: 3, wTiles: 2, hTiles: 2, segment: 0 },
        { spriteKey: 'lm_final_s2', idHint: 'lm_final_s2', tileX: 30, tileY: 3, wTiles: 2, hTiles: 2, segment: 1 },
        { spriteKey: 'lm_final_s3', idHint: 'lm_final_s3', tileX: 54, tileY: 3, wTiles: 2, hTiles: 2, segment: 2 },
        { spriteKey: 'lm_final_s4', idHint: 'lm_final_s4', tileX: 78, tileY: 3, wTiles: 2, hTiles: 2, segment: 3 },
        { spriteKey: 'lm_final_s5', idHint: 'lm_final_s5', tileX: 102, tileY: 3, wTiles: 2, hTiles: 2, segment: 4 },
        { spriteKey: 'lm_return_gate', idHint: 'lm_return_gate', tileX: 112, tileY: 3, wTiles: 2, hTiles: 2 }
      ],
      npcs: [
        { id: 'npc_final_guard', spriteKey: 'npc_guard', x: 4, y: 6 },
        { id: 'npc_final_supplier', spriteKey: 'npc_supplier', x: 52, y: 11 },
        { id: 'npc_final_teacher', spriteKey: 'npc_farmer', x: 100, y: 6 }
      ],
      props: [
        { id: 'zfinal_s1_b1', type: 'bush', x: 5, y: 10 },
        { id: 'zfinal_s1_b2', type: 'bush', x: 16, y: 6 },
        { id: 'zfinal_s1_b3', type: 'bush', x: 21, y: 13 },
        { id: 'zfinal_s2_b1', type: 'bush', x: 29, y: 10 },
        { id: 'zfinal_s2_b2', type: 'bush', x: 40, y: 6 },
        { id: 'zfinal_s2_b3', type: 'bush', x: 45, y: 13 },
        { id: 'zfinal_s3_b1', type: 'bush', x: 53, y: 10 },
        { id: 'zfinal_s3_b2', type: 'bush', x: 64, y: 6 },
        { id: 'zfinal_s3_b3', type: 'bush', x: 69, y: 13 },
        { id: 'zfinal_s4_b1', type: 'bush', x: 77, y: 10 },
        { id: 'zfinal_s4_b2', type: 'bush', x: 88, y: 6 },
        { id: 'zfinal_s4_b3', type: 'bush', x: 93, y: 13 },
        { id: 'zfinal_s5_b1', type: 'bush', x: 101, y: 10 },
        { id: 'zfinal_s5_b2', type: 'bush', x: 112, y: 6 },
        { id: 'zfinal_s5_b3', type: 'bush', x: 117, y: 13 }
      ],
      chests: [
        { id: 'chest_final_s2', x: 44, y: 13, coins: 100 },
        { id: 'chest_final_s4', x: 78, y: 13, coins: 120 }
      ],
      monsterSpawns: [
        { x: 10, y: 5, isBoss: false, slotIndex: 0, monsterId: 'mon_final_carbon_wraith', segment: 0 },
        { x: 14, y: 11, isBoss: false, slotIndex: 1, monsterId: 'mon_final_gene_vine', segment: 0 },
        { x: 19, y: 4, isBoss: true, slotIndex: 0, bossId: 'boss_phantom_energy_golem', segment: 0 },
        { x: 20, y: 11, isBoss: true, slotIndex: 1, bossId: 'boss_phantom_biotech_golem', segment: 0 },
        { x: 34, y: 5, isBoss: false, slotIndex: 0, monsterId: 'mon_final_clickbait_crow', segment: 1 },
        { x: 38, y: 11, isBoss: false, slotIndex: 1, monsterId: 'mon_final_deepfake_chameleon', segment: 1 },
        { x: 43, y: 4, isBoss: true, slotIndex: 0, bossId: 'boss_phantom_clickfarm_hydra', segment: 1 },
        { x: 44, y: 11, isBoss: true, slotIndex: 1, bossId: 'boss_phantom_ai_core', segment: 1 },
        { x: 58, y: 5, isBoss: false, slotIndex: 0, monsterId: 'mon_final_ewaste_golem', segment: 2 },
        { x: 62, y: 11, isBoss: false, slotIndex: 1, monsterId: 'mon_final_litter_imp', segment: 2 },
        { x: 67, y: 4, isBoss: true, slotIndex: 0, bossId: 'boss_phantom_tech_dragon', segment: 2 },
        { x: 68, y: 11, isBoss: true, slotIndex: 1, bossId: 'boss_phantom_dark_tudigong', segment: 2 },
        { x: 82, y: 5, isBoss: false, slotIndex: 0, monsterId: 'mon_final_rights_confuser', segment: 3 },
        { x: 86, y: 11, isBoss: false, slotIndex: 1, monsterId: 'mon_final_rumor_imp', segment: 3 },
        { x: 91, y: 4, isBoss: true, slotIndex: 0, bossId: 'boss_phantom_unbalanced_scale', segment: 3 },
        { x: 92, y: 11, isBoss: true, slotIndex: 1, bossId: 'boss_phantom_bias_shadow', segment: 3 },
        { x: 106, y: 5, isBoss: false, slotIndex: 0, monsterId: 'mon_final_invoice_evader', segment: 4 },
        { x: 110, y: 11, isBoss: false, slotIndex: 1, monsterId: 'mon_final_yieldless_car', segment: 4 },
        { x: 115, y: 4, isBoss: true, slotIndex: 0, bossId: 'boss_phantom_tax_blackhole', segment: 4 },
        { x: 116, y: 11, isBoss: true, slotIndex: 1, bossId: 'boss_phantom_drunk_speedking', segment: 4 }
      ],
      basicMobSpawns: [
        { mobId: 'mon_basic_slime', x: 8, y: 12, segment: 0 },
        { mobId: 'mon_basic_slime', x: 17, y: 4, segment: 0 },
        { mobId: 'mon_goblin_archer', x: 13, y: 6, segment: 0 },
        { mobId: 'mon_basic_slime', x: 32, y: 12, segment: 1 },
        { mobId: 'mon_basic_slime', x: 41, y: 4, segment: 1 },
        { mobId: 'mon_goblin_archer', x: 37, y: 6, segment: 1 },
        { mobId: 'mon_basic_slime', x: 56, y: 12, segment: 2 },
        { mobId: 'mon_basic_slime', x: 65, y: 4, segment: 2 },
        { mobId: 'mon_goblin_archer', x: 61, y: 6, segment: 2 },
        { mobId: 'mon_basic_slime', x: 80, y: 12, segment: 3 },
        { mobId: 'mon_basic_slime', x: 89, y: 4, segment: 3 },
        { mobId: 'mon_goblin_archer', x: 85, y: 6, segment: 3 },
        { mobId: 'mon_basic_slime', x: 104, y: 12, segment: 4 },
        { mobId: 'mon_basic_slime', x: 113, y: 4, segment: 4 },
        { mobId: 'mon_goblin_archer', x: 109, y: 6, segment: 4 }
      ]
    },
    zone_final_boss: {
      id: 'zone_final_boss',
      title: '最終決戰・回歸之門魔王房間',
      palette: {
        ground: '#E8DCC0',
        groundAlt: '#DFD0AC',
        path: '#B91C1C',
        tall: '#7A5C3E',
        water: '#1E3A8A',
        bridge: '#92562E',
        wall: '#4A3621',
        tree: '#5B4632',
        portal: '#F5C63B',
        shop: '#F5C63B'
      },
      grid: [
        '########################',
        '########################',
        '####................####',
        '###........pp......~~###',
        '##....T....pp.........##',
        '##.........pp.........##',
        '##.........pp.........##',
        '#Ppppppppppppppppppppp##',
        '##pppppppppppppppppppp##',
        '##.........pp.........##',
        '##.........pp.........##',
        '##.S.......pp....T....##',
        '###.~~.....pp........###',
        '####................####',
        '########################',
        '########################'
      ],
      spawn: { x: 2, y: 7 },
      returnSpawn: { x: 2, y: 7 },
      shopSpot: { x: 3, y: 11, label: '決戰前補給攤' },
      portals: {
        prevZone: 'zone_final_corridor',
        prevTrigger: { x: 1, y: 7 },
        nextZone: null,
        nextTrigger: null,
        requiresBoss: false
      },
      landmarkPlacements: [],
      npcs: [],
      props: [
        { id: 'zfinal_boss_c1', type: 'crate', x: 18, y: 4 },
        { id: 'zfinal_boss_c2', type: 'crate', x: 5, y: 11 },
        { id: 'zfinal_boss_c3', type: 'crate', x: 18, y: 11 }
      ],
      chests: [],
      monsterSpawns: [
        { x: 16, y: 7, isBoss: true, slotIndex: 0, bossId: 'boss_dark_knowledge' }
      ],
      basicMobSpawns: []
    }
  };

  function getZoneMap(zoneId) {
    return ZONES[zoneId] || ZONES.zone_1_energy;
  }

  function getZoneDims(zoneId) {
    const z = getZoneMap(zoneId);
    const h = (z.grid || []).length || MAP_H;
    const w = (z.grid && z.grid[0]) ? z.grid[0].length : MAP_W;
    return { w: w, h: h };
  }

  function isTileWalkable(zoneId, tx, ty) {
    const z = getZoneMap(zoneId);
    const d = getZoneDims(zoneId);
    if (tx < 0 || ty < 0 || tx >= d.w || ty >= d.h) return false;
    const row = z.grid[ty];
    if (!row) return false;
    return !!WALKABLE_CHARS[row.charAt(tx)];
  }

  function getTileChar(zoneId, tx, ty) {
    const z = getZoneMap(zoneId);
    const d = getZoneDims(zoneId);
    if (tx < 0 || ty < 0 || tx >= d.w || ty >= d.h) return '#';
    return z.grid[ty].charAt(tx);
  }

  function getPortalAt(zoneId, tx, ty) {
    const z = getZoneMap(zoneId);
    const p = z.portals;
    if (!p) return null;
    if (p.prevTrigger && p.prevTrigger.x === tx && p.prevTrigger.y === ty && p.prevZone) {
      return { direction: 'prev', targetZone: p.prevZone, requiresBoss: false };
    }
    if (p.nextTrigger && p.nextTrigger.x === tx && p.nextTrigger.y === ty && p.nextZone) {
      return {
        direction: 'next',
        targetZone: p.nextZone,
        requiresBoss: !!p.requiresBoss,
        comingSoonTitle: p.comingSoonTitle || '',
        comingSoonMsg: p.comingSoonMsg || ''
      };
    }
    return null;
  }

  window.U3_MAPS = {
    MAP_W: MAP_W,
    MAP_H: MAP_H,
    ZONE_ORDER: ZONE_ORDER,
    ZONES: ZONES,
    getZoneMap: getZoneMap,
    getZoneDims: getZoneDims,
    isTileWalkable: isTileWalkable,
    getTileChar: getTileChar,
    getPortalAt: getPortalAt
  };
})();
