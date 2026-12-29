/**
 * 六上社會第三單元 ARPG — 薩爾達 2.0 主遊戲引擎
 * 功能：4-bit Autotile 離屏地形烘焙、亞格位移動＋角落滑步、巡邏怪 AI、
 *       主動揮劍＋暫停答題增傷（QUIZ_FREEZE）、愛心制 HUD、9 組 NPC 對話與 5 層紙娃娃換裝
 * 檔案：js/engine.js
 */
(function () {
  'use strict';

  let CANVAS_W = 1280;
  let CANVAS_H = 800;
  let CANVAS_DPR = 1;
  const DRAW_TILE = 80;
  const PLAYER_SPEED = 4.35; // 格/秒
  const PLAYER_RADIUS = 0.27;
  const BUFFER_BASE_MS = 2500;
  const CRIT_BASE_MS = 6500;
  const FAST_BASE_MS = 12500;
  const UNIT4_PORTAL_POS = { x: 22, y: 4 };
  const DRAGON_SET_IDS = ['eq_head_dragon_helm', 'eq_cape_dragon_armor', 'eq_wpn_black_dragon_sword'];
  const POLICE_SET_IDS = ['eq_head_police_cap', 'eq_cape_police_uniform', 'eq_wpn_police_baton'];
  function hasPoliceSet() {
    return state.equipped.head === 'eq_head_police_cap' && state.equipped.cape === 'eq_cape_police_uniform' && state.equipped.weapon === 'eq_wpn_police_baton';
  }
  const BOSS_EXCLUSIVE_MAP = {
    eq_head_dragon_helm: 'boss_tech_dragon',
    eq_cape_dragon_armor: 'boss_tech_dragon',
    eq_wpn_black_dragon_sword: 'boss_tech_dragon',
    eq_wpn_earth_god_staff: 'boss_dark_tudigong',
    eq_wpn_order_scale_staff: 'boss_unbalanced_scale',
    eq_off_equality_shield: 'boss_bias_shadow',
    eq_aura_civic_triad: 'boss_tax_blackhole',
    eq_wpn_five_power_gun: 'boss_drunk_speedking',
    eq_head_wisdom_crown: 'boss_dark_knowledge',
    eq_wpn_hell_boomerang: 'boss_energy_golem',
    eq_wpn_hell_grenade: 'boss_biotech_golem',
    eq_wpn_hell_chain_staff: 'boss_clickfarm_hydra',
    eq_aura_hell_chrono: 'boss_ai_core',
    eq_aura_hell_flame: 'boss_tech_dragon',
    eq_wpn_hell_incense_sword: 'boss_dark_tudigong',
    eq_wpn_hell_judgment_staff: 'boss_unbalanced_scale',
    eq_wpn_hell_rights_sword: 'boss_bias_shadow',
    eq_wpn_hell_abacus: 'boss_tax_blackhole',
    eq_wpn_hell_gavel: 'boss_drunk_speedking'
  };
  const HELL1_BOSS_DROP_MAP = {
    boss_energy_golem: 'eq_wpn_hell_boomerang',
    boss_biotech_golem: 'eq_wpn_hell_grenade',
    boss_clickfarm_hydra: 'eq_wpn_hell_chain_staff',
    boss_ai_core: 'eq_aura_hell_chrono',
    boss_tech_dragon: 'eq_aura_hell_flame',
    boss_dark_tudigong: 'eq_wpn_hell_incense_sword',
    boss_unbalanced_scale: 'eq_wpn_hell_judgment_staff',
    boss_bias_shadow: 'eq_wpn_hell_rights_sword',
    boss_tax_blackhole: 'eq_wpn_hell_abacus',
    boss_drunk_speedking: 'eq_wpn_hell_gavel'
  };
  function getBossForExclusiveEquip(eqId) { return BOSS_EXCLUSIVE_MAP[eqId] || null; }
  function bossNeedsDropRecovery(bossId) {
    if (!Array.isArray(state.lostBossDrops) || !state.lostBossDrops.length) return false;
    return state.lostBossDrops.some(function (eqId) { return BOSS_EXCLUSIVE_MAP[eqId] === bossId; });
  }
  const TEACHER_ADMIN_PIN = '9999';

  function isFinalDragonMonster(m) {
    return !!(m && m.def && (m.def.id === 'boss_tech_dragon' || m.def.baseBossId === 'boss_tech_dragon'));
  }

  const FINAL_BOSS_ID = 'boss_dark_knowledge';
  function isFinalBossMonster(m) {
    return !!(m && m.def && m.def.id === FINAL_BOSS_ID);
  }
  function isPhantomMonster(m) {
    return !!(m && m.def && m.def.phantom);
  }

  // 巨型 Boss 尺寸類別（v1.1）：僅影響體型相關參數（繪製尺寸/判定半徑/接觸距離/舞台呈現），
  // 不觸發巨龍專屬的狂暴、龍焰、答錯傷害 40 與最終擊殺邏輯。
  const GIANT_BOSS_IDS = { boss_tech_dragon: true, boss_bias_shadow: true, boss_tax_blackhole: true, boss_drunk_speedking: true };
  function isGiantBossMonster(m) {
    return !!(m && m.def && (GIANT_BOSS_IDS[m.def.id] || GIANT_BOSS_IDS[m.def.baseBossId] || isFinalBossMonster(m)));
  }

  function getMonsterScale(m) {
    if (!m) return 1.0;
    if (m.noQuiz) {
      if (m.def && m.def.hellBehavior) return m.def.hellBehavior === 'tank' ? 1.28 : 1.18;
      return m.isRanged ? 0.95 : 0.82;
    }
    if (isFinalBossMonster(m)) return 2.0;
    if (isGiantBossMonster(m)) return 1.48;
    return m.isBoss ? 1.9 : 1.2;
  }

  function getMonsterDrawSize(m) {
    const baseSize = Math.round(DRAW_TILE * getMonsterScale(m));
    return isGiantBossMonster(m) ? baseSize * 2 : baseSize;
  }

  function getMonsterMeleeRadius(m) {
    if (isFinalBossMonster(m)) return 2.9;
    if (isGiantBossMonster(m)) return 2.15;
    return (m && m.isBoss) ? 1.7 : 1.25;
  }

  function getMonsterProjRadius(m) {
    if (isFinalBossMonster(m)) return 2.1;
    if (isGiantBossMonster(m)) return 1.55;
    return (m && m.isBoss) ? 1.15 : 0.78;
  }

  function getMonsterContactDist(m) {
    if (isFinalBossMonster(m)) return 1.3;
    if (isGiantBossMonster(m)) return 0.96;
    return (m && m.isBoss) ? 0.85 : 0.62;
  }

  function getWrongAnswerDamage(monObj) {
    let dmg;
    if (monObj && monObj.isBoss) {
      dmg = isFinalDragonMonster(monObj) ? 40 : 30;
    } else {
      const zIdx = (window.U3_MAPS && window.U3_MAPS.ZONE_ORDER) ? window.U3_MAPS.ZONE_ORDER.indexOf(state.zoneId) : 0;
      if (zIdx >= 4) dmg = 30;
      else if (zIdx >= 2) dmg = 28;
      else dmg = 25;
    }
    if (hasPoliceSet()) dmg = Math.max(10, dmg - 10);
    return dmg;
  }

  function getMapContactDamage(m) {
    const hellTier = Number(state.hellTier || 0);
    const hellMul = hellTier > 0
      ? ((m && m.isBoss) ? (1 + Math.min(1.5, hellTier * 0.2)) : ((m && m.noQuiz) ? (1 + Math.min(1.5, hellTier * 0.15)) : 1))
      : 1;
    if (m && m.def && m.def.atk) return Math.max(8, Math.round(Number(m.def.atk) * 0.6 * hellMul));
    return Math.round(((m && m.isBoss) ? 20 : 12) * hellMul);
  }

  /* ---------- 16-bit Web Audio 音效引擎 ---------- */
  const AudioEngine = {
    ctx: null,
    sfxEnabled: true,
    bgmEnabled: true,
    bgmMode: 'explore',
    bgmTimer: null,
    bgmStep: 0,
    ensureCtx: function () {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctor();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },
    tone: function (freq, dur, type, vol, delay) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol || 0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    startBgm: function () {
      if (this.bgmTimer || !this.bgmEnabled) return;
      const self = this;
      const PENT = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
      const exploreNotes = [0, 2, 4, 5, 4, 2, 3, 1];
      const battleNotes = [4, 6, 7, 5, 4, 7, 6, 5];
      this.bgmTimer = setInterval(function () {
        if (!self.bgmEnabled || document.hidden) return;
        const ctx = self.ensureCtx();
        if (!ctx) return;
        const seq = self.bgmMode === 'battle' ? battleNotes : exploreNotes;
        const freq = PENT[seq[self.bgmStep % seq.length]];
        self.bgmStep += 1;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = self.bgmMode === 'battle' ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(self.bgmMode === 'battle' ? 0.026 : 0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      }, 360);
    },
    stopBgm: function () {
      if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
    },
    playCursor: function () { this.tone(660, 0.06, 'square', 0.05); },
    playSlash: function () { this.tone(420, 0.07, 'triangle', 0.08); this.tone(240, 0.08, 'sawtooth', 0.05, 0.03); },
    playPickup: function () { this.tone(880, 0.07, 'sine', 0.09); this.tone(1174, 0.12, 'sine', 0.08, 0.06); },
    playCodex: function () { this.tone(523, 0.09, 'triangle', 0.09); this.tone(784, 0.14, 'triangle', 0.09, 0.09); },
    playHit: function (isCrit) {
      this.tone(isCrit ? 880 : 520, 0.12, 'sawtooth', 0.1);
      this.tone(isCrit ? 1174 : 660, 0.16, 'square', 0.08, 0.08);
    },
    playHurt: function () { this.tone(195, 0.14, 'sawtooth', 0.1); this.tone(140, 0.18, 'sawtooth', 0.09, 0.1); },
    playWrong: function () { this.tone(220, 0.16, 'sawtooth', 0.09); this.tone(165, 0.22, 'sawtooth', 0.09, 0.14); },
    playVictory: function () {
      const notes = [523, 659, 784, 1046];
      const self = this;
      notes.forEach(function (f, i) { self.tone(f, 0.18, 'triangle', 0.1, i * 0.1); });
    },
    playShieldBlock: function () {
      this.tone(680, 0.08, 'triangle', 0.11, 0);
      this.tone(420, 0.11, 'square', 0.07, 0.05);
    },
    playMagicCharge: function () {
      this.tone(392, 0.16, 'sine', 0.08, 0);
      this.tone(494, 0.16, 'triangle', 0.08, 0.14);
      this.tone(587, 0.18, 'sine', 0.09, 0.28);
      this.tone(740, 0.18, 'triangle', 0.10, 0.44);
      this.tone(988, 0.20, 'sine', 0.11, 0.60);
      this.tone(1318, 0.24, 'triangle', 0.12, 0.76);
    },
    playMagicBurst: function () {
      this.tone(110, 0.28, 'sawtooth', 0.14, 0);
      this.tone(220, 0.24, 'square', 0.09, 0.02);
      this.tone(523, 0.22, 'triangle', 0.12, 0.03);
      this.tone(1046, 0.30, 'sine', 0.12, 0.06);
      this.tone(1318, 0.34, 'sine', 0.09, 0.10);
    }
  };

  /* ---------- 遊戲全域狀態 ---------- */
  const state = {
    started: false,
    classCode: '607',
    teacherClassCode: '607',
    seatNo: '',
    pinHash: '',
    pinCode: '',
    teacherPinUnlocked: false,
    teacherPinError: '',
    loginMode: 'class',
    guestAdminUnlocked: false,
    guestAdminError: '',
    guestAdminQuery: '',
    guestAdminList: [],
    guestAdminLoading: false,
    leaderboardTab: 'all',
    leaderboardClassCode: '',
    leaderboardList: [],
    leaderboardLoading: false,
    accountRecord: null,
    activeSlotId: '1',
    pendingResetAction: null,
    heroBuild: {
      heroId: 'zhen',
      stats: { pAtk: 4, pHp: 6, pFocus: 6, pLuck: 4 },
      buildLocked: false,
      lockedAt: 0
    },
    draftHeroId: 'zhen',
    draftStats: { pAtk: 4, pHp: 6, pFocus: 6, pLuck: 4 },
    draftPrevStats: null,
    lastRerollMs: 0,

    level: 1,
    exp: 0,
    hp: 100,
    magic: 0,
    coins: 0,
    zoneId: 'zone_1_energy',
    px: 2,
    py: 4,
    dir: 'down',
    walkDist: 0,
    keysDown: {},
    joyVec: { x: 0, y: 0 },
    tapNudge: null,
    gamepadPrevA: false,
    invulnUntil: 0,
    slashAnim: null,
    lastSlashMs: 0,
    stepProtectUntil: 0,
    lockedPortalLatch: null,
    rippleCooldown: 0,

    equipped: { head: null, weapon: null, offhand: null, cape: null, aura: null },
    heroEquipped: {
      zhen: { head: null, weapon: null, offhand: null, cape: null, aura: null },
      boy: { head: null, weapon: null, offhand: null, cape: null, aura: null },
      girl: { head: null, weapon: null, offhand: null, cape: null, aura: null }
    },
    inventory: [],
    defeatedBosses: [],
    finalPhantomsDefeated: [],
    finalCheckpointSeg: 0,
    finalCorridorCleared: false,
    finalBossIntroSeen: false,
    hellTier: 0,
    hellSupplyUsedInZone: 0,
    hellSupplyCdUntil: 0,
    hellUsedFountains: {},
    lastSupplyHudTickMs: 0,
    openedChests: [],
    droppedEquip: null,
    lostBossDrops: [],
    equalityGuardUsedZones: {},
    readLandmarks: {},
    questionStats: {},
    slowReadMode: false,
    totalAnswered: 0,
    totalCorrect: 0,
    correctStreak: 0,
    lightningCharge: 0,
    flameStacks: 0,
    rockShield: false,
    rockShieldReadyMs: 0,
    rockQCooldownUntil: 0,
    natureAuraTickMs: 0,
    lastActiveSetId: null,
    hellIncenseCdMap: {},
    hellGavelCdMap: {},
    hellGavelQCooldownUntil: 0,
    hellFxAnims: [],
    d2Hydras: [],
    d2HydraQuizCdUntil: 0,
    d2InfernoDragon: null,
    d2LifeStealHearts: [],
    d2HealGlowUntil: 0,
    d2OculusCdUntil: 0,
    d2EmeraldCounterCdUntil: 0,
    d2FrostShieldCdMap: {},
    d2DragonShieldCdUntil: 0,
    d2StormShieldCdUntil: 0,
    d2FreezeCdMap: {},
    d2SchaeferStunCdMap: {},
    d2BotdHealTimes: [],
    d2GrandfatherQCdUntil: 0,
    d2LastSlashMs: 0,
    waterWaves: [],
    lightningBurstAnim: null,
    blackFlameAura: null,
    recentQIds: [],

    zoneMonsters: [],
    zoneLandmarks: [],
    zoneNpcs: [],
    zoneProps: [],
    zoneChests: [],
    drops: [],
    projectiles: [],
    enemyProjectiles: [],
    enemyHazards: [],
    grenadeBlasts: [],
    chainLightningAnims: [],
    lastFlameAuraTickMs: 0,
    particles: [],
    ripples: [],
    floatTexts: [],
    bakedMapCanvas: null,
    bakedZoneId: '',
    bossShieldUnlockedZone: {},
    lastShieldToastMs: 0,

    hoverLandmarkId: null,
    activeLandmark: null,
    landmarkUnlockTimer: null,
    dialog: null,
    battle: null,
    modalType: null,
    modalTab: 'landmarks',
    shopTab: 'weapon',
    shopOwnedFilter: 'all',
    openingVideoOpen: false,
    activeVideoKind: 'intro',
    endingGateLatch: false,
    fivePowerBursts: [],
    worldIntroActive: false,
    unit4PortalOpen: false,
    unit4PortalLatch: false,

    images: {},
    composedHero: { down: null, up: null, right: null, left: null },
    resetAnalog: null,
    resetSkillAim: null,
    suppressBtnAClickUntil: 0,
    magicBurstAnim: null,
    magicBurstLockUntil: 0,
    screenShakeUntil: 0,
    screenShakeAmp: 0,
    sessionLocked: false,
    heroHitFlashUntil: 0,
    heroVignetteUntil: 0,
    heroHitStunUntil: 0,
    heroKnockVx: 0,
    heroKnockVy: 0,
    heroHitRings: [],
    bossBurstUsedIds: {},
    aimSkill: { active: false, aiming: false, moved: false, canceling: false, angle: Math.PI / 2, dx: 0, dy: 1, mag: 0.65 }
  };

  /* ---------- 資料查詢輔助 ---------- */
  function getContent() {
    return window.U3_CONTENT || { ZONES: [], HEROES: [], EQUIPMENT: [], LANDMARKS: [], MONSTERS: [], BOSSES: [], NPCS: [], QUICK_NOTES: [], CHESTS: [] };
  }

  function getArt() {
    return window.U3_ART || {
      SPRITE_SIZE: 192,
      ANCHOR: { x: 96, y: 168 },
      HERO_BODIES: {},
      HERO_DRAGON_BODIES: {},
      PORTRAITS: {},
      EQUIP_LAYERS: {},
      LANDMARK_SPRITES: {},
      MONSTER_SPRITES: {},
      NPC_SPRITES: {},
      NPC_PORTRAITS: {},
      TILESETS: {},
      PROP_SPRITES: {}
    };
  }

  function listFromCollection(col) {
    if (!col) return [];
    if (Array.isArray(col)) return col;
    return Object.keys(col).map(function (k) { return col[k]; });
  }

  function getHeroList() {
    const raw = listFromCollection(getContent().HEROES);
    if (raw.length) return raw;
    return [
      { id: 'zhen', name: '朕老師', fullName: '朕老師', archetype: '⚖️ 均衡領隊型', baseStats: [4, 4, 5, 3], desc: '思辨穩定、攻血均衡' },
      { id: 'boy', name: '阿凱', fullName: '男學生・阿凱', archetype: '⚡ 疾風先鋒型', baseStats: [5, 3, 5, 3], desc: '高攻極速、搶快輸出' },
      { id: 'girl', name: '小蓮', fullName: '女學生・小蓮', archetype: '🛡️ 韌性探索型', baseStats: [3, 5, 3, 5], desc: '厚血容錯、幸運尋寶' }
    ];
  }

  function getHeroDef(heroId) {
    return getHeroList().find(function (h) { return h.id === heroId; }) || getHeroList()[0];
  }

  function getZoneDef(zoneId) {
    const zs = listFromCollection(getContent().ZONES);
    return zs.find(function (z) { return z.id === zoneId; }) || {
      id: zoneId,
      name: (window.U3_MAPS && window.U3_MAPS.getZoneMap(zoneId).title) || zoneId,
      subtitle: '',
      softCapLv: 10,
      requiredLandmarks: 2,
      bossId: ''
    };
  }

  function getEquipList() { return listFromCollection(getContent().EQUIPMENT); }
  function getEquipDef(eqId) { return getEquipList().find(function (e) { return e.id === eqId; }) || null; }

  /** 愛心制血量上限：1 顆心 = 20 HP，半顆心 = 10 HP */
  function getMaxHp() {
    const pHp = Number((state.heroBuild && state.heroBuild.stats && state.heroBuild.stats.pHp) || 5);
    let eqHp = 0;
    Object.keys(state.equipped).forEach(function (slot) {
      const eq = state.equipped[slot] ? getEquipDef(state.equipped[slot]) : null;
      if (eq && eq.hpBonus) eqHp += Number(eq.hpBonus);
    });
    // 對齊 10 的倍數方便半顆心表示
    const raw = 50 + pHp * 10 + (state.level - 1) * 10 + eqHp;
    return Math.max(80, Math.round(raw / 10) * 10);
  }

  function getBaseAtk() {
    const pAtk = Number((state.heroBuild && state.heroBuild.stats && state.heroBuild.stats.pAtk) || 5);
    let eqAtk = 0;
    Object.keys(state.equipped).forEach(function (slot) {
      const eq = state.equipped[slot] ? getEquipDef(state.equipped[slot]) : null;
      if (eq && eq.atkBonus) eqAtk += Number(eq.atkBonus);
    });
    let totalAtk = 15 + pAtk * 2 + (state.level - 1) * 3 + eqAtk;
    if (getActiveSetId() === 'rock' && state.rockShield) totalAtk = Math.round(totalAtk * 1.1);
    return totalAtk;
  }

  function getFocusBonusMs() {
    const pFocus = Number((state.heroBuild && state.heroBuild.stats && state.heroBuild.stats.pFocus) || 5);
    let bonus = Math.max(0, pFocus - 3) * 400;
    if (hasEquippedSkill('extend_quick_ms') || state.equipped.weapon === 'eq_wpn_ai_saber') bonus += 1500;
    if (hasEquippedSkill('range_star_wave') || state.equipped.weapon === 'eq_wpn_star_wand') bonus += 1000;
    if (hasEquippedSkill('hell_judgment_staff') || state.equipped.weapon === 'eq_wpn_hell_judgment_staff') bonus += 1000;
    if (state.slowReadMode) bonus += 2000;
    return bonus;
  }

  function getCoinMultiplier() {
    const pLuck = Number((state.heroBuild && state.heroBuild.stats && state.heroBuild.stats.pLuck) || 5);
    let mul = 1 + Math.max(0, pLuck - 3) * 0.05;
    if (hasEquippedSkill('coin_boost_25') || state.equipped.cape === 'eq_cape_ethics') mul += 0.25;
    if (hasEquippedSkill('pink_cape_boost') || state.equipped.cape === 'eq_cape_pink_ribbon') mul += 0.20;
    if (hasEquippedSkill('beret_luck') || state.equipped.head === 'eq_head_star_beret') mul += 0.15;
    if (hasEquippedSkill('hell_abacus') || state.equipped.weapon === 'eq_wpn_hell_abacus') mul += 0.30;
    if (hasEquippedSkill('d2_alibaba') || state.equipped.weapon === 'eq_wpn_d2_alibaba') mul += 0.40;
    if (hasEquippedSkill('d2_oculus') || state.equipped.weapon === 'eq_wpn_d2_oculus') mul += 0.15;
    if (hasD2ShieldSkill('d2_shield_emerald')) mul += 0.10;
    if (hasD2ShieldSkill('d2_shield_dragonscale')) mul += 0.10;
    if (hasD2ShieldSkill('d2_shield_undead')) mul += 0.10;
    return mul;
  }

  // ===== 暗黑小套裝盾牌 ×5 與 2 件式小套裝定義（2026-12-23 新增）=====
  const D2_SET_DEFS = {
    emerald:     { name: '祖父祖母綠套裝', weapon: 'eq_wpn_d2_grandfather', offhand: 'eq_off_d2_emerald',     bonus: '答對傷 +10%、取消巨劍慢速' },
    frost:       { name: '布理薩冰封套裝', weapon: 'eq_wpn_d2_buriza',      offhand: 'eq_off_d2_frost',       bonus: '散射 7 支冰箭、冰凍 +15%' },
    dragonscale: { name: '炎龍鱗套裝',     weapon: 'eq_wpn_d2_hydra_staff', offhand: 'eq_off_d2_dragonscale', bonus: '炎龍上限 3 隻、停留 3 秒' },
    storm:       { name: '雷霆風暴套裝',   weapon: 'eq_wpn_d2_chain_staff', offhand: 'eq_off_d2_storm',       bonus: '連鎖 +2 目標、傷害不遞減' },
    undead:      { name: '死亡亡者套裝',   weapon: 'eq_wpn_d2_botd',        offhand: 'eq_off_d2_undead',      bonus: '魔王毒傷加倍、吸血加倍' }
  };

  function hasD2ShieldSkill(key) {
    const id = 'eq_off_' + key.replace('d2_shield_', 'd2_');
    return hasEquippedSkill(key) || (state.equipped && state.equipped.offhand === id);
  }

  function getActiveD2SetId() {
    if (!state.equipped) return null;
    const keys = Object.keys(D2_SET_DEFS);
    for (let i = 0; i < keys.length; i += 1) {
      const sd = D2_SET_DEFS[keys[i]];
      if (state.equipped.weapon === sd.weapon && state.equipped.offhand === sd.offhand) return keys[i];
    }
    return null;
  }

  function hasD2Set(id) {
    return getActiveD2SetId() === id;
  }

  function handleD2ShieldOnHit(attackerObj, nowMs, isQuizCounter) {
    let blocked = false;
    let att = attackerObj || null;
    if (!att && Array.isArray(state.zoneMonsters)) {
      let bestD = 4.5;
      state.zoneMonsters.forEach(function (m) {
        if (!m || m.defeated) return;
        const d = Math.hypot(m.x - state.px, m.y - state.py);
        if (d <= bestD || (m.isBoss && d <= 8.0)) { bestD = d; att = m; }
      });
    }
    const baseAtkS = getBaseAtk();
    // 1. 祖母綠盾：20% 機率完全格擋並反震（冷卻 3 秒；Boss 上限 20 點、1 HP 下限、護盾阻擋）
    if (hasD2ShieldSkill('d2_shield_emerald') && Math.random() < 0.20) {
      blocked = true;
      if (nowMs >= (state.d2EmeraldCounterCdUntil || 0)) {
        state.d2EmeraldCounterCdUntil = nowMs + 3000;
        spawnHellFxAnim('fx_d2_shield_emerald', state.px, state.py, 1.35, 340, 0);
        if (att && !att.defeated) {
          if (att.noQuiz) {
            applyDamageAndKnockbackToMonster(att, Math.max(1, Math.round(baseAtkS * 0.5)), true, '💚 反震');
          } else if (att.isBoss && getBossShieldStatus(att).shielded) {
            spawnFloatText(att.x, att.y - 0.85, '🛡️ 護盾阻擋', '#93C5FD');
          } else {
            const capDmg = Math.min(20, Math.max(0, Math.floor(att.hp) - 1));
            if (capDmg > 0) applyDamageAndKnockbackToMonster(att, capDmg, true, '💚 反震');
          }
        }
        spawnFloatText(state.px, state.py - 0.95, '💚 祖母綠格擋反震！', '#34D399');
      } else {
        spawnFloatText(state.px, state.py - 0.95, '💚 格擋！', '#34D399');
      }
      return { blocked: true, msg: '💚 【祖母綠盾】完全格擋並反震！' };
    }
    // 2. 冰封之盾：受擊 15%（成套 30%）冰凍小怪攻擊者 1.5 秒（Boss/答題怪抵抗，同目標冷卻 4 秒）
    if (hasD2ShieldSkill('d2_shield_frost')) {
      const fChance = hasD2Set('frost') ? 0.30 : 0.15;
      if (Math.random() < fChance && att && !att.defeated) {
        if (!att.noQuiz) {
          spawnFloatText(att.x, att.y - 0.85, '❄️ 抵抗', '#BAE6FD');
        } else {
          const tid = att.uid || (att.def && att.def.id) || (Math.round(att.x) + '_' + Math.round(att.y));
          if (!state.d2FrostShieldCdMap) state.d2FrostShieldCdMap = {};
          if (nowMs >= (state.d2FrostShieldCdMap[tid] || 0)) {
            state.d2FrostShieldCdMap[tid] = nowMs + 4000;
            att.frozenUntil = nowMs + 1500;
            att.stunUntil = Math.max(att.stunUntil || 0, nowMs + 1500);
            att.aimWarnUntil = 0; att.dashUntil = 0;
            spawnHellFxAnim('fx_d2_shield_frost', att.x, att.y, 1.15, 320, 0);
            spawnFloatText(att.x, att.y - 0.85, '❄️ 冰封 1.5s!', '#7DD3FC');
          }
        }
      }
    }
    // 3. 火龍鱗盾：受擊噴火反擊（射程 2 格、±30°、冷卻 4 秒、不免傷；Boss 上限 20 點、1 HP 下限、護盾阻擋）
    if (hasD2ShieldSkill('d2_shield_dragonscale') && nowMs >= (state.d2DragonShieldCdUntil || 0)) {
      state.d2DragonShieldCdUntil = nowMs + 4000;
      let aimAng = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[state.dir] || Math.PI / 2;
      if (att && !att.defeated) aimAng = Math.atan2(att.y - state.py, att.x - state.px);
      const ax = Math.cos(aimAng), ay = Math.sin(aimAng);
      spawnHellFxAnim('fx_d2_shield_dragonscale', state.px + ax * 0.9, state.py + ay * 0.9, 1.3, 340, aimAng);
      const fDmg = Math.max(1, Math.round(baseAtkS * 0.5));
      (state.zoneMonsters || []).forEach(function (m) {
        if (!m || m.defeated || !m.noQuiz) return;
        const rx = m.x - state.px, ry = m.y - state.py;
        const d = Math.hypot(rx, ry);
        if (d > 2.2) return;
        if (d > 0.1 && (rx * ax + ry * ay) / d < Math.cos(Math.PI / 6)) return;
        applyDamageAndKnockbackToMonster(m, fDmg, true, '🔥 龍鱗反擊');
      });
      if (att && !att.defeated && !att.noQuiz) {
        if (att.isBoss && getBossShieldStatus(att).shielded) {
          spawnFloatText(att.x, att.y - 0.85, '🛡️ 護盾阻擋', '#93C5FD');
        } else {
          const capDmg = Math.min(20, Math.max(0, Math.floor(att.hp) - 1));
          if (capDmg > 0) applyDamageAndKnockbackToMonster(att, capDmg, true, '🔥 龍鱗反擊');
        }
      }
      if (!isQuizCounter) spawnFloatText(state.px, state.py - 0.95, '🔥 火龍鱗噴火反擊！', '#FB923C');
    }
    // 4. 風暴之盾：受擊 25% 連鎖閃電（3 目標遞減 / 成套 5 目標不遞減；Boss 上限 15 點、冷卻 3 秒）
    if (hasD2ShieldSkill('d2_shield_storm') && nowMs >= (state.d2StormShieldCdUntil || 0) && Math.random() < 0.25) {
      state.d2StormShieldCdUntil = nowMs + 3000;
      const isStormSet = hasD2Set('storm');
      const maxTargets = isStormSet ? 5 : 3;
      const ratios = isStormSet ? [0.45, 0.45, 0.45, 0.45, 0.45] : [0.45, 0.35, 0.25];
      if (!Array.isArray(state.chainLightningAnims)) state.chainLightningAnims = [];
      const pts = [{ x: state.px, y: state.py }];
      const hitSet = [];
      let curX = state.px, curY = state.py;
      let startIdx = 0;
      spawnHellFxAnim('fx_d2_shield_storm', state.px, state.py, 1.25, 320, 0);
      if (att && !att.defeated) {
        hitSet.push(att);
        pts.push({ x: att.x, y: att.y });
        curX = att.x; curY = att.y;
        startIdx = 1;
        if (att.noQuiz) {
          applyDamageAndKnockbackToMonster(att, Math.max(1, Math.round(baseAtkS * ratios[0])), true, '⚡ 盾電');
        } else if (att.isBoss && getBossShieldStatus(att).shielded) {
          spawnFloatText(att.x, att.y - 0.85, '🛡️ 護盾阻擋', '#93C5FD');
        } else {
          const capDmg = Math.min(15, Math.max(0, Math.floor(att.hp) - 1));
          if (capDmg > 0) applyDamageAndKnockbackToMonster(att, capDmg, true, '⚡ 盾電');
        }
      }
      for (let ci = startIdx; ci < maxTargets; ci += 1) {
        let nextM = null; let bestD = 2.0;
        (state.zoneMonsters || []).forEach(function (om) {
          if (!om || om.defeated || !om.noQuiz || hitSet.indexOf(om) !== -1) return;
          const d = Math.hypot(om.x - curX, om.y - curY);
          if (d <= bestD) { bestD = d; nextM = om; }
        });
        if (!nextM) break;
        hitSet.push(nextM);
        pts.push({ x: nextM.x, y: nextM.y });
        curX = nextM.x; curY = nextM.y;
        applyDamageAndKnockbackToMonster(nextM, Math.max(1, Math.round(baseAtkS * ratios[Math.min(ci, ratios.length - 1)])), true, '⚡ 盾電');
      }
      if (pts.length > 1) {
        state.chainLightningAnims.push({ points: pts, bornMs: nowMs, until: nowMs + 340 });
      }
    }
    return { blocked: blocked, msg: '' };
  }

  function hasClearedFinalBoss() {
    if (window.U3_TEST_MODE) return true;
    if (Array.isArray(state.defeatedBosses) && state.defeatedBosses.indexOf(FINAL_BOSS_ID) !== -1) return true;
    if (Number(state.hellTier || 0) > 0) return true;
    if (Array.isArray(state.inventory) && state.inventory.indexOf('eq_head_wisdom_crown') !== -1) return true;
    if (state.equipped && state.equipped.head === 'eq_head_wisdom_crown') return true;
    return false;
  }

  function getHellHealMultiplier() {
    const t = Math.max(0, Number(state.hellTier || 0));
    if (t <= 0) return 1.0;
    if (t === 1) return 0.60;
    if (t === 2) return 0.50;
    return 0.35;
  }

  function scaleHellHeal(rawAmt) {
    const n = Number(rawAmt || 0);
    if (n <= 0) return 0;
    const mul = getHellHealMultiplier();
    return mul >= 1 ? Math.round(n) : Math.max(1, Math.round(n * mul));
  }

  function getSupplyHealCost() {
    const t = Math.max(0, Number(state.hellTier || 0));
    return t > 0 ? (80 + (t - 1) * 40) : 25;
  }

  function getSupplyHealMaxPerZone() {
    return (state.hellTier || 0) > 0 ? 2 : Infinity;
  }

  function hasD2Skill(key) {
    return hasEquippedSkill(key) || (state.equipped && state.equipped.weapon === 'eq_wpn_' + key);
  }

  function tryTriggerOculusTeleport(nowMs, inQuiz) {
    if (!hasD2Skill('d2_oculus')) return false;
    if (nowMs < (state.d2OculusCdUntil || 0)) return false;
    if (Math.random() >= 0.20) return false;
    let destX = null;
    let destY = null;
    const baseAngle = Math.random() * Math.PI * 2;
    for (let i = 0; i < 16; i += 1) {
      const ang = baseAngle + (i / 16) * Math.PI * 2;
      const cx = state.px + Math.cos(ang) * 2.0;
      const cy = state.py + Math.sin(ang) * 2.0;
      if (isPosFreeForHero(cx, cy)) {
        destX = cx;
        destY = cy;
        break;
      }
    }
    if (destX === null || destY === null) return false;
    state.d2OculusCdUntil = nowMs + 6000;
    spawnHellFxAnim('fx_d2_element_burst', state.px, state.py, 1.3, 380, 0);
    state.px = destX;
    state.py = destY;
    spawnHellFxAnim('fx_d2_element_burst', destX, destY, 1.4, 420, 0);
    spawnFloatText(destX, destY - 0.8, '🔮 眼球瞬移閃避!', '#A78BFA', { big: true });
    if (inQuiz) showToast('🔮 【眼球法珠】觸發瞬移閃避，免除本次傷害！');
    return true;
  }

  function getHeroMoveSpeed() {
    let mul = 1;
    if (hasEquippedSkill('pink_cape_boost') || state.equipped.cape === 'eq_cape_pink_ribbon') mul += 0.12;
    if (hasEquippedSkill('dragon_armor_wing') || state.equipped.cape === 'eq_cape_dragon_armor') mul += 0.15;
    if (hasEquippedSkill('wind_cape_swift') || state.equipped.cape === 'eq_cape_wind_mage') mul += 0.15;
    return PLAYER_SPEED * mul;
  }

  function isEquipProtectedFromAutoGrant(eqId) {
    if (state.droppedEquip && state.droppedEquip.eqId === eqId) return true;
    return Array.isArray(state.lostBossDrops) && state.lostBossDrops.indexOf(eqId) !== -1;
  }

  function grantDragonSetRewards(forceRestore) {
    const added = [];
    DRAGON_SET_IDS.forEach(function (eqId) {
      if (forceRestore && Array.isArray(state.lostBossDrops)) {
        const idx = state.lostBossDrops.indexOf(eqId);
        if (idx !== -1) state.lostBossDrops.splice(idx, 1);
      }
      if (!forceRestore && isEquipProtectedFromAutoGrant(eqId)) return;
      if (state.inventory.indexOf(eqId) === -1) {
        state.inventory.push(eqId);
        added.push(eqId);
      }
    });
    return added;
  }

  function grantEarthGodStaffReward(forceRestore) {
    const eqId = 'eq_wpn_earth_god_staff';
    if (forceRestore && Array.isArray(state.lostBossDrops)) {
      const idx = state.lostBossDrops.indexOf(eqId);
      if (idx !== -1) state.lostBossDrops.splice(idx, 1);
    }
    if (!forceRestore && isEquipProtectedFromAutoGrant(eqId)) return false;
    if (state.inventory.indexOf(eqId) === -1) {
      state.inventory.push(eqId);
      return true;
    }
    return false;
  }

  function grantOrderScaleStaffReward(forceRestore) {
    const eqId = 'eq_wpn_order_scale_staff';
    if (forceRestore && Array.isArray(state.lostBossDrops)) {
      const idx = state.lostBossDrops.indexOf(eqId);
      if (idx !== -1) state.lostBossDrops.splice(idx, 1);
    }
    if (!forceRestore && isEquipProtectedFromAutoGrant(eqId)) return false;
    if (state.inventory.indexOf(eqId) === -1) {
      state.inventory.push(eqId);
      return true;
    }
    return false;
  }

  function grantEqualityShieldReward(forceRestore) {
    const eqId = 'eq_off_equality_shield';
    if (forceRestore && Array.isArray(state.lostBossDrops)) {
      const idx = state.lostBossDrops.indexOf(eqId);
      if (idx !== -1) state.lostBossDrops.splice(idx, 1);
    }
    if (!forceRestore && isEquipProtectedFromAutoGrant(eqId)) return false;
    if (state.inventory.indexOf(eqId) === -1) {
      state.inventory.push(eqId);
      return true;
    }
    return false;
  }

  function grantCivicAuraReward(forceRestore) {
    const eqId = 'eq_aura_civic_triad';
    if (forceRestore && Array.isArray(state.lostBossDrops)) {
      const idx = state.lostBossDrops.indexOf(eqId);
      if (idx !== -1) state.lostBossDrops.splice(idx, 1);
    }
    if (!forceRestore && isEquipProtectedFromAutoGrant(eqId)) return false;
    if (state.inventory.indexOf(eqId) === -1) {
      state.inventory.push(eqId);
      return true;
    }
    return false;
  }

  function grantFivePowerGunReward(forceRestore) {
    const eqId = 'eq_wpn_five_power_gun';
    if (forceRestore && Array.isArray(state.lostBossDrops)) {
      const idx = state.lostBossDrops.indexOf(eqId);
      if (idx !== -1) state.lostBossDrops.splice(idx, 1);
    }
    if (!forceRestore && isEquipProtectedFromAutoGrant(eqId)) return false;
    if (state.inventory.indexOf(eqId) === -1) {
      state.inventory.push(eqId);
      return true;
    }
    return false;
  }

  function grantWisdomCrownReward(forceRestore) {
    const eqId = 'eq_head_wisdom_crown';
    if (forceRestore && Array.isArray(state.lostBossDrops)) {
      const idx = state.lostBossDrops.indexOf(eqId);
      if (idx !== -1) state.lostBossDrops.splice(idx, 1);
    }
    if (!forceRestore && isEquipProtectedFromAutoGrant(eqId)) return false;
    if (state.inventory.indexOf(eqId) === -1) {
      state.inventory.push(eqId);
      return true;
    }
    return false;
  }

  // 公民三印・公德循環（4-4）：計數為戰鬥暫態，不入存檔（比照 correctStreak）。
  // 「同一場戰鬥」= 與同一隻怪物實體的連續交戰；計數存在 monObj 上。
  function hasCivicCycleSkill() {
    return hasEquippedSkill('civic_cycle') || state.equipped.aura === 'eq_aura_civic_triad';
  }

  function resetCivicBattleState(monObj, clearCoinBonus) {
    if (!monObj) return;
    monObj.civicStreak = 0;
    if (clearCoinBonus) monObj.civicCoinBonus = false;
  }

  function clearAllCivicBattleStates() {
    (state.zoneMonsters || []).forEach(function (m) { resetCivicBattleState(m, true); });
  }

  function onCivicCorrectAnswer(monObj) {
    if (!monObj || !hasCivicCycleSkill()) return;
    monObj.civicStreak = (monObj.civicStreak || 0) + 1;
    if (monObj.civicStreak >= 2) {
      monObj.civicStreak = 0;
      monObj.civicCoinBonus = true;
      const rawCivic = scaleHellHeal(20);
      const healed = Math.min(getMaxHp(), state.hp + rawCivic) - state.hp;
      state.hp = Math.min(getMaxHp(), state.hp + rawCivic);
      spawnFloatText(state.px, state.py - 0.9, '🏅 +' + (healed > 0 ? healed : rawCivic) + ' ❤️', '#FACC15');
      showToast('🏅 公民三印・公德循環：回復 +' + rawCivic + ' HP！本戰金幣 +15%');
    }
  }

  function onCivicWrongAnswer(monObj) {
    if (monObj) monObj.civicStreak = 0;
  }

  function getCivicCoinGain(coinBase, monObj) {
    const civicMul = (monObj && monObj.civicCoinBonus) ? 1.15 : 1;
    return Math.max(2, Math.round(coinBase * 0.45 * getCoinMultiplier() * civicMul));
  }

  const EQUIP_SLOTS = ['head', 'weapon', 'offhand', 'cape', 'aura'];
  const HERO_IDS = ['zhen', 'boy', 'girl'];

  function createEmptyEquipMap() {
    return { head: null, weapon: null, offhand: null, cape: null, aura: null };
  }

  function cloneEquipMap(src) {
    const out = createEmptyEquipMap();
    if (!src || typeof src !== 'object') return out;
    EQUIP_SLOTS.forEach(function (slot) { out[slot] = src[slot] || null; });
    return out;
  }

  function createDefaultHeroEquipped() {
    return { zhen: createEmptyEquipMap(), boy: createEmptyEquipMap(), girl: createEmptyEquipMap() };
  }

  function normalizeHeroEquippedMap(rawHeroEq, legacyEq, activeHeroId) {
    const hid = activeHeroId || 'zhen';
    const out = createDefaultHeroEquipped();
    if (rawHeroEq && typeof rawHeroEq === 'object') {
      const seenEq = {};
      const doneHero = {};
      HERO_IDS.concat(Object.keys(rawHeroEq)).forEach(function (id) {
        if (!id || doneHero[id] || (out[id] === undefined && !rawHeroEq[id])) return;
        doneHero[id] = true;
        const map = cloneEquipMap(rawHeroEq[id]);
        EQUIP_SLOTS.forEach(function (slot) {
          const eqId = map[slot];
          if (eqId) {
            if (seenEq[eqId]) map[slot] = null;
            else seenEq[eqId] = true;
          }
        });
        out[id] = map;
      });
    } else {
      out[hid] = cloneEquipMap(legacyEq);
    }
    return out;
  }

  function syncActiveHeroEquippedRef() {
    const hid = (state.heroBuild && state.heroBuild.heroId) || 'zhen';
    if (!state.heroEquipped || typeof state.heroEquipped !== 'object') state.heroEquipped = createDefaultHeroEquipped();
    if (!state.heroEquipped[hid]) state.heroEquipped[hid] = createEmptyEquipMap();
    state.equipped = state.heroEquipped[hid];
  }

  function reclaimInactiveHeroEquipment() {
    const activeId = (state.heroBuild && state.heroBuild.heroId) || 'zhen';
    if (!state.heroEquipped || typeof state.heroEquipped !== 'object') return 0;
    let reclaimed = 0;
    Object.keys(state.heroEquipped).forEach(function (hid) {
      if (hid === activeId) return;
      const map = state.heroEquipped[hid];
      if (!map || typeof map !== 'object') return;
      EQUIP_SLOTS.forEach(function (slot) {
        const eqId = map[slot];
        if (eqId) {
          if (state.inventory.indexOf(eqId) === -1) state.inventory.push(eqId);
          map[slot] = null;
          reclaimed += 1;
        }
      });
    });
    return reclaimed;
  }

  function getEquipHolder(eqId) {
    if (!eqId || !state.heroEquipped) return null;
    const ids = HERO_IDS.concat(Object.keys(state.heroEquipped).filter(function (k) { return HERO_IDS.indexOf(k) === -1; }));
    for (let i = 0; i < ids.length; i += 1) {
      const hid = ids[i];
      const map = state.heroEquipped[hid];
      if (!map) continue;
      for (let j = 0; j < EQUIP_SLOTS.length; j += 1) {
        if (map[EQUIP_SLOTS[j]] === eqId) return hid;
      }
    }
    return null;
  }

  function getHeroShortName(hid) {
    const h = getHeroDef(hid);
    return (h && h.name) || hid;
  }

  function equipDragonSet() {
    if (state.defeatedBosses.indexOf('boss_tech_dragon') !== -1 || window.U3_TEST_MODE) {
      grantDragonSetRewards();
    }
    syncActiveHeroEquippedRef();
    const curHeroId = (state.heroBuild && state.heroBuild.heroId) || 'zhen';
    const blockedHolders = [];
    DRAGON_SET_IDS.forEach(function (eqId) {
      const eq = getEquipDef(eqId);
      if (!eq || state.inventory.indexOf(eqId) === -1) return;
      const holder = getEquipHolder(eqId);
      if (holder && holder !== curHeroId) {
        blockedHolders.push(getHeroShortName(holder));
        return;
      }
      state.equipped[eq.slot] = eqId;
    });
    state.hp = getMaxHp();
    composeHeroSprites();
    updateHud();
    saveProgress(true);
    if (blockedHolders.length) {
      showToast('🔒 部分黑龍套裝正由「' + blockedHolders[0] + '」穿戴中，請先切換並卸下！');
    }
  }

  function hasEquippedSkill(skillKey) {
    let found = false;
    Object.keys(state.equipped).forEach(function (slot) {
      const eq = state.equipped[slot] ? getEquipDef(state.equipped[slot]) : null;
      if (eq && eq.skillKey === skillKey) found = true;
    });
    return found;
  }

  function getExpToNext(lv) { return 80 + (lv - 1) * 40; }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const box = document.getElementById('toastContainer');
    if (!box) return;
    while (box.children.length >= 2) {
      box.removeChild(box.firstElementChild);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2800);
  }

  function speakText(text) {
    if (!window.speechSynthesis || !text) { showToast('目前瀏覽器不支援語音朗讀'); return; }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'zh-TW';
      u.rate = 0.96;
      window.speechSynthesis.speak(u);
    } catch (_err) {}
  }

  /* ---------- 均衡重骰數學模型（總池恆 20★，單項 [3,8]） ---------- */
  const BASE_16_MAP = { zhen: [4, 4, 5, 3], boy: [5, 3, 5, 3], girl: [3, 5, 3, 5] };
  const RECOMMENDED_20_MAP = { zhen: [5, 5, 6, 4], boy: [6, 4, 6, 4], girl: [4, 6, 4, 6] };

  function getHeroBase16(heroId) {
    const def = getHeroDef(heroId);
    if (def && Array.isArray(def.baseArray) && def.baseArray.length === 4) return def.baseArray.slice();
    if (def && Array.isArray(def.baseStats) && def.baseStats.length === 4) {
      const s = def.baseStats[0] + def.baseStats[1] + def.baseStats[2] + def.baseStats[3];
      if (s === 16) return def.baseStats.slice();
    }
    return (BASE_16_MAP[heroId] || [4, 4, 4, 4]).slice();
  }

  function rollBalancedStats(heroId) {
    const arr = getHeroBase16(heroId).slice();
    for (let i = 0; i < 4; i += 1) {
      const candidates = [];
      for (let idx = 0; idx < 4; idx += 1) {
        if (arr[idx] < 8) candidates.push(idx);
      }
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      arr[pick] += 1;
    }
    return { pAtk: arr[0], pHp: arr[1], pFocus: arr[2], pLuck: arr[3] };
  }

  function validateStats20(st) {
    if (!st) return false;
    const vals = [Number(st.pAtk), Number(st.pHp), Number(st.pFocus), Number(st.pLuck)];
    let sum = 0;
    for (let i = 0; i < 4; i += 1) {
      if (isNaN(vals[i]) || vals[i] < 3 || vals[i] > 8) return false;
      sum += vals[i];
    }
    return sum === 20;
  }

  /* ---------- 圖片載入與 5 層 Offscreen Canvas 紙娃娃預合成 ---------- */
  function withArtBust(src) {
    if (!src || typeof src !== 'string') return src;
    const needBust = (
      src.indexOf('assets/sprites/equip/') === 0 ||
      src.indexOf('assets/sprites/weapons/') === 0 ||
      src.indexOf('assets/sprites/icons/') === 0 ||
      src.indexOf('assets/sprites/fx/') === 0 ||
      src.indexOf('assets/sprites/landmarks/') === 0 ||
      src.indexOf('assets/sprites/heroes/') === 0 ||
      src.indexOf('assets/sprites/monsters/boss_') === 0 ||
      src.indexOf('assets/portraits/boss_') === 0
    ) && src.indexOf('?') === -1;
    return needBust ? (src + '?v=20261223j') : src;
  }

  function loadImageCached(src, onReady) {
    if (!src) return null;
    if (state.images[src]) {
      const entry = state.images[src];
      if (entry.loaded && onReady) onReady(entry.img);
      return entry.img;
    }
    const img = new Image();
    const rec = { img: img, loaded: false };
    state.images[src] = rec;
    img.onload = function () {
      rec.loaded = true;
      if (onReady) onReady(img);
    };
    img.src = withArtBust(src);
    return img;
  }

  function preloadAllArt() {
    const art = getArt();
    listFromCollection(art.PORTRAITS).forEach(function (src) { loadImageCached(src); });
    listFromCollection(art.NPC_PORTRAITS).forEach(function (src) { loadImageCached(src); });
    listFromCollection(art.MONSTER_PORTRAITS).forEach(function (src) { loadImageCached(src); });

    Object.keys(art.HERO_BODIES || {}).forEach(function (hk) {
      const dirs = art.HERO_BODIES[hk] || {};
      ['down', 'up', 'right'].forEach(function (d) {
        if (dirs[d]) loadImageCached(dirs[d], function () { composeHeroSprites(); });
      });
    });
    Object.keys(art.HERO_NOCAPE_BODIES || {}).forEach(function (hk) {
      const dirs = art.HERO_NOCAPE_BODIES[hk] || {};
      ['down', 'up', 'right'].forEach(function (d) {
        if (dirs[d]) loadImageCached(dirs[d], function () { composeHeroSprites(); });
      });
    });
    Object.keys(art.HERO_DRAGON_BODIES || {}).forEach(function (hk) {
      const dirs = art.HERO_DRAGON_BODIES[hk] || {};
      ['down', 'up', 'right'].forEach(function (d) {
        if (dirs[d]) loadImageCached(dirs[d], function () { composeHeroSprites(); });
      });
    });
    Object.keys(art.HERO_SET_BODIES || {}).forEach(function (setId) {
      const heroes = art.HERO_SET_BODIES[setId] || {};
      Object.keys(heroes).forEach(function (hk) {
        const dirs = heroes[hk] || {};
        ['down', 'up', 'right'].forEach(function (d) {
          if (dirs[d]) loadImageCached(dirs[d], function () { composeHeroSprites(); });
        });
      });
    });
    Object.keys(art.EQUIP_LAYERS || {}).forEach(function (eqId) {
      const dirs = art.EQUIP_LAYERS[eqId] || {};
      ['down', 'up', 'right', 'frontDown', 'frontRight'].forEach(function (d) {
        if (dirs[d]) loadImageCached(dirs[d], function () { composeHeroSprites(); });
      });
    });
    Object.keys(art.LANDMARK_SPRITES || {}).forEach(function (k) { loadImageCached(art.LANDMARK_SPRITES[k]); });
    Object.keys(art.MONSTER_SPRITES || {}).forEach(function (k) { loadImageCached(art.MONSTER_SPRITES[k]); });
    Object.keys(art.NPC_SPRITES || {}).forEach(function (k) { loadImageCached(art.NPC_SPRITES[k]); });
    Object.keys(art.PROP_SPRITES || {}).forEach(function (k) { loadImageCached(art.PROP_SPRITES[k]); });
    Object.keys(art.EQUIP_ICONS || {}).forEach(function (k) { loadImageCached(art.EQUIP_ICONS[k]); });
    Object.keys(art.AURA_BADGES || {}).forEach(function (k) { loadImageCached(art.AURA_BADGES[k]); });
    Object.keys(art.AURA_FX || {}).forEach(function (k) { loadImageCached(art.AURA_FX[k]); });
    Object.keys(art.WEAPON_SWING_SPRITES || {}).forEach(function (k) { loadImageCached(art.WEAPON_SWING_SPRITES[k]); });
    Object.keys(art.TILESETS || {}).forEach(function (zid) {
      const ts = art.TILESETS[zid] || {};
      Object.keys(ts).forEach(function (tk) {
        loadImageCached(ts[tk], function () {
          if (state.started && state.zoneId === zid) bakeZoneTerrain(zid);
        });
      });
    });
  }

  function getLoadedImg(src) {
    const e = src && state.images[src];
    return (e && e.loaded) ? e.img : null;
  }

  // 公民三印守護環：三枚徽章（受教/服兵役/納稅）以橢圓軌道繞主角旋轉；後半圈畫在主角後方、前半圈在前方
  const CIVIC_BADGE_DEFS = [
    { key: 'badge_education', label: '教', color: '#0EA5E9' },
    { key: 'badge_military', label: '兵', color: '#16A34A' },
    { key: 'badge_tax', label: '稅', color: '#D97706' }
  ];

  function drawCivicAuraBadges(ctx, cx, cy, drawSize, nowMs, frontLayer) {
    if (!hasCivicCycleSkill()) return;
    const art = getArt();
    const rx = drawSize * 0.44;
    const ry = drawSize * 0.17;
    CIVIC_BADGE_DEFS.forEach(function (bd, i) {
      const ang = nowMs * 0.0022 + (i * Math.PI * 2) / 3;
      const sinV = Math.sin(ang);
      const isFront = sinV >= 0;
      if (isFront !== frontLayer) return;
      const depth = sinV * 0.5 + 0.5; // 0=後方遠、1=前方近
      const scale = 0.78 + depth * 0.34;
      const bx = cx + Math.cos(ang) * rx;
      const by = cy + sinV * ry;
      const size = 30 * scale;
      ctx.save();
      ctx.globalAlpha = 0.72 + depth * 0.28;
      const src = (art.AURA_BADGES && art.AURA_BADGES[bd.key]) || (art.EQUIP_ICONS && art.EQUIP_ICONS[bd.key]);
      const img = getLoadedImg(src);
      if (img) {
        ctx.drawImage(img, bx - size / 2, by - size / 2, size, size);
      } else {
        ctx.fillStyle = bd.color;
        ctx.strokeStyle = '#FFFBEB';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, size * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold ' + Math.round(13 * scale) + 'px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(bd.label, bx, by + 1);
      }
      ctx.restore();
    });
  }

  // ===== 光環道具：雷電球 / 黑龍波（2026-12-20 新增）=====
  function hasLightningOrbSkill() {
    return hasEquippedSkill('lightning_orb') || state.equipped.aura === 'eq_aura_lightning_orb';
  }
  function hasBlackDragonSkill() {
    return hasEquippedSkill('black_dragon_wave') || state.equipped.aura === 'eq_aura_black_dragon';
  }

  // ===== 四元素傳說套裝（2026-12-21 新增）：烈焰/森羅/滄瀾/磐石 =====
  const SET_DEFS = {
    flame: { name: '烈焰套裝', weapon: 'eq_wpn_flame_sword', cape: 'eq_cape_flame_armor', head: 'eq_head_flame_crown', aura: 'eq_aura_flame' },
    nature: { name: '森羅套裝', weapon: 'eq_wpn_vine_chain', cape: 'eq_cape_nature_armor', head: 'eq_head_nature_crown', aura: 'eq_aura_nature' },
    water: { name: '滄瀾套裝', weapon: 'eq_wpn_tide_spear', cape: 'eq_cape_water_armor', head: 'eq_head_water_crown', aura: 'eq_aura_water' },
    rock: { name: '磐石套裝', weapon: 'eq_wpn_rock_guandao', cape: 'eq_cape_rock_armor', head: 'eq_head_rock_crown', aura: 'eq_aura_rock' }
  };

  function getActiveSetId() {
    const ids = Object.keys(SET_DEFS);
    for (let i = 0; i < ids.length; i += 1) {
      const sd = SET_DEFS[ids[i]];
      if (state.equipped.weapon === sd.weapon && state.equipped.cape === sd.cape && state.equipped.head === sd.head && state.equipped.aura === sd.aura) return ids[i];
    }
    return null;
  }

  function hasFlameSwordSkill() { return hasEquippedSkill('flame_sword') || state.equipped.weapon === 'eq_wpn_flame_sword'; }
  function hasVineChainSkill() { return hasEquippedSkill('vine_chain') || state.equipped.weapon === 'eq_wpn_vine_chain'; }
  function hasTideSpearSkill() { return hasEquippedSkill('tide_spear') || state.equipped.weapon === 'eq_wpn_tide_spear'; }
  function hasRockGuandaoSkill() { return hasEquippedSkill('rock_guandao') || state.equipped.weapon === 'eq_wpn_rock_guandao'; }
  function hasFlameAuraSkill() { return hasEquippedSkill('flame_aura') || state.equipped.aura === 'eq_aura_flame'; }
  function hasNatureAuraSkill() { return hasEquippedSkill('nature_aura') || state.equipped.aura === 'eq_aura_nature'; }
  function hasWaterAuraSkill() { return hasEquippedSkill('water_aura') || state.equipped.aura === 'eq_aura_water'; }
  function hasRockAuraSkill() { return hasEquippedSkill('rock_aura') || state.equipped.aura === 'eq_aura_rock'; }
  function hasNatureCrownSkill() { return hasEquippedSkill('nature_crown_heal') || state.equipped.head === 'eq_head_nature_crown'; }

  function getFlameStackCap() { return getActiveSetId() === 'flame' ? 8 : 5; }
  function getVineStunMs() { return getActiveSetId() === 'nature' ? 2000 : 1000; }

  // 套裝完成/解除提示（裝備變更後呼叫）
  function maybeToastSetChange() {
    const cur = getActiveSetId();
    if (cur !== state.lastActiveSetId) {
      if (cur) showToast('✨ 【' + SET_DEFS[cur].name + '】四件穿滿！套裝加成與專屬外觀已啟動！');
      else if (state.lastActiveSetId) showToast('套裝已解除：' + SET_DEFS[state.lastActiveSetId].name + '加成與外觀回復。');
      state.lastActiveSetId = cur;
    }
  }

  // 岩石護盾：吸收一次傷害（回傳 true 表示已吸收；魔王傷害需磐石套裝加成）
  function tryConsumeRockShield(isBossHit) {
    if (!hasRockAuraSkill() || !state.rockShield) return false;
    if (isBossHit && getActiveSetId() !== 'rock') return false;
    state.rockShield = false;
    state.rockShieldReadyMs = performance.now() + 12000;
    AudioEngine.playShieldBlock();
    spawnFloatText(state.px, state.py - 0.85, '🪨 岩石護盾吸收！', '#FDE68A');
    return true;
  }

  // 套裝光環定期效果：岩石護盾生成（12 秒）、藤蔓纏繞（4 秒）
  function tickSetAuras(nowMs) {
    if (hasRockAuraSkill()) {
      if (!state.rockShield) {
        if (!state.rockShieldReadyMs) state.rockShieldReadyMs = nowMs + 3000;
        if (nowMs >= state.rockShieldReadyMs) {
          state.rockShield = true;
          spawnFloatText(state.px, state.py - 0.85, '🪨 岩石護盾生成！', '#FDE68A');
          AudioEngine.playShieldBlock();
        }
      }
    } else if (state.rockShield) {
      state.rockShield = false;
      state.rockShieldReadyMs = 0;
    }
    if (hasNatureAuraSkill() && nowMs - (state.natureAuraTickMs || 0) >= 4000) {
      state.natureAuraTickMs = nowMs;
      let nearest = null;
      let bestD = Infinity;
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const d = Math.hypot(m.x - state.px, m.y - state.py);
        if (d <= 2.2 && d < bestD) { bestD = d; nearest = m; }
      });
      if (nearest) {
        if (nearest.isBoss) {
          nearest.slowUntil = nowMs + 1000;
          spawnFloatText(nearest.x, nearest.y - 0.65, '🌿 藤蔓緩速!', '#86EFAC');
        } else {
          nearest.stunUntil = nowMs + getVineStunMs();
          spawnFloatText(nearest.x, nearest.y - 0.65, '🌿 藤蔓纏繞定身!', '#86EFAC');
        }
      }
    }
  }

  // 烈焰光環：答對時火焰爆發（2.5 格內免答題小怪受傷、答題怪震懾；魔王不吃此爆發）
  function onFlameAuraCorrectAnswer(nowMs) {
    if (!hasFlameAuraSkill()) return;
    const mobDmg = Math.max(1, Math.round(getBaseAtk() * 0.4));
    let hitCount = 0;
    (state.zoneMonsters || []).forEach(function (m) {
      if (m.defeated || m.isBoss) return;
      const dist = Math.hypot(m.x - state.px, m.y - state.py);
      if (dist > 2.5) return;
      if (m.noQuiz) {
        applyDamageAndKnockbackToMonster(m, mobDmg, false, '🔥');
        hitCount += 1;
      } else {
        m.stunUntil = nowMs + 800;
        spawnFloatText(m.x, m.y - 0.65, '🔥 火焰震懾!', '#FDBA74');
        hitCount += 1;
      }
    });
    if (hitCount > 0) spawnFloatText(state.px, state.py - 1.15, '🔥 烈焰爆發！', '#FB923C');
  }

  // 套裝武器聚氣必殺（Q）：回傳武器種類或 null
  function getSetWeaponQKind() {
    if (hasFlameSwordSkill()) return 'flame';
    if (hasVineChainSkill()) return 'nature';
    if (hasTideSpearSkill()) return 'water';
    if (hasRockGuandaoSkill()) return 'rock';
    return null;
  }

  // 套裝 Q 對魔王的傷害：沿用「每隻魔王限 1 次聚氣重創＋保留 1 HP＋護盾中無效」規則
  function applySetQBossDamage(m, dmg, label) {
    if (getBossShieldStatus(m).shielded) { handleBlockedBossShield(m); return; }
    if (state.bossBurstUsedIds[m.def.id]) {
      spawnFloatText(m.x, m.y - 0.85, '⚡ 本戰已用過聚氣必殺', '#38BDF8');
      return;
    }
    state.bossBurstUsedIds[m.def.id] = true;
    const actual = Math.min(dmg, Math.max(0, Math.floor(m.hp) - 1));
    if (actual > 0) applyDamageAndKnockbackToMonster(m, actual, true, label);
    else spawnFloatText(m.x, m.y - 0.85, '🛡️ 殘血 1 HP！須答題終結', '#FDE68A');
  }

  function executeSetWeaponQ(kind, now) {
    const dirVec = {
      up: { dx: 0, dy: -1 }, down: { dx: 0, dy: 1 }, left: { dx: -1, dy: 0 }, right: { dx: 1, dy: 0 }
    }[state.dir] || { dx: 0, dy: 1 };
    const baseAtk = getBaseAtk();
    if (Array.isArray(state.enemyProjectiles)) {
      state.enemyProjectiles = state.enemyProjectiles.filter(function (pr) {
        return Math.hypot(pr.x - state.px, pr.y - state.py) > 3.8;
      });
    }
    function inFront(m, range, halfW) {
      const rx = m.x - state.px; const ry = m.y - state.py;
      const along = rx * dirVec.dx + ry * dirVec.dy;
      const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
      const pad = m.isBoss ? 0.65 : 0.35;
      return along > 0.2 && along <= range + pad && perp <= halfW + pad;
    }
    function pushMonster(m, dist) {
      const pushX = m.x + dirVec.dx * dist;
      const pushY = m.y + dirVec.dy * dist;
      if (window.U3_MAPS && window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(pushX), Math.round(pushY))) { m.x = pushX; m.y = pushY; }
    }
    if (kind === 'flame') {
      const range = 6.0;
      state.zoneProps.forEach(function (p) {
        if (p.cut) return;
        const rx = p.x - state.px; const ry = p.y - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        if (along > 0.2 && along <= range && perp <= 0.9) cutPropBySlash(p, now);
      });
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated || !inFront(m, range, 0.7)) return;
        if (m.isBoss) applySetQBossDamage(m, 40, '🔥 火焰劍氣');
        else if (m.noQuiz) applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 1.2)), true, '🔥');
        else { m.stunUntil = now + 1000; spawnFloatText(m.x, m.y - 0.65, '🔥 火焰震懾!', '#FDBA74'); }
      });
      showToast('🔥 焚天劍・火焰劍氣！');
    } else if (kind === 'nature') {
      const stunMs = getActiveSetId() === 'nature' ? 3000 : 2000;
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const dist = Math.hypot(m.x - state.px, m.y - state.py);
        if (dist > 3.5) return;
        if (m.isBoss) { applySetQBossDamage(m, 30, '🌿 藤蔓鎖鏈'); if (!m.defeated) m.slowUntil = now + 2000; }
        else if (m.noQuiz) applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 0.8)), false, '🌿');
        else { m.stunUntil = now + stunMs; spawnFloatText(m.x, m.y - 0.65, '🌿 藤蔓纏繞定身!', '#86EFAC'); }
      });
      showToast('🌿 森羅鎖鏈・藤蔓纏繞！');
    } else if (kind === 'water') {
      spawnWaterWave(state.px, state.py, dirVec, 4.2, 1.18, true, now);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated || !inFront(m, 4.0, 1.0)) return;
        if (m.isBoss) applySetQBossDamage(m, 30, '💧 水流衝擊');
        else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 1.0)), false, '💧');
          if (!m.defeated) pushMonster(m, 1.2);
        } else {
          m.slowUntil = now + 2500;
          pushMonster(m, 1.0);
          spawnFloatText(m.x, m.y - 0.65, '💧 水流擊退!', '#7DD3FC');
        }
      });
      showToast('💧 滄瀾槍・水流衝擊！');
    } else if (kind === 'rock') {
      state.rockQCooldownUntil = now + 6000;
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const dist = Math.hypot(m.x - state.px, m.y - state.py);
        if (dist > 3.5) return;
        if (m.isBoss) applySetQBossDamage(m, 50, '🪨 裂地衝擊波');
        else if (m.noQuiz) applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 1.0)), true, '🪨');
        else { m.stunUntil = now + 1500; spawnFloatText(m.x, m.y - 0.65, '🪨 裂地震懾!', '#FDE68A'); }
      });
      if (hasRockAuraSkill()) {
        state.rockShield = true;
        spawnFloatText(state.px, state.py - 0.85, '🪨 岩石護盾生成！', '#FDE68A');
      }
      showToast('🪨 磐石關刀・裂地衝擊波！');
    }
  }
  function hasHellChronoSkill() {
    return hasEquippedSkill('hell_chrono_aura') || state.equipped.aura === 'eq_aura_hell_chrono';
  }
  function hasHellFlameSkill() {
    return hasEquippedSkill('hell_flame_aura') || state.equipped.aura === 'eq_aura_hell_flame';
  }

  // ===== 地獄級 1 第四單元 5 把限定武器技能 =====
  function hasHellIncenseSwordSkill() { return hasEquippedSkill('hell_incense_sword') || state.equipped.weapon === 'eq_wpn_hell_incense_sword'; }
  function hasHellJudgmentStaffSkill() { return hasEquippedSkill('hell_judgment_staff') || state.equipped.weapon === 'eq_wpn_hell_judgment_staff'; }
  function hasHellRightsSwordSkill() { return hasEquippedSkill('hell_rights_sword') || state.equipped.weapon === 'eq_wpn_hell_rights_sword'; }
  function hasHellAbacusSkill() { return hasEquippedSkill('hell_abacus') || state.equipped.weapon === 'eq_wpn_hell_abacus'; }
  function hasHellGavelSkill() { return hasEquippedSkill('hell_gavel') || state.equipped.weapon === 'eq_wpn_hell_gavel'; }

  function getHellUnit4WeaponQKind() {
    if (hasHellIncenseSwordSkill()) return 'incense';
    if (hasHellJudgmentStaffSkill()) return 'judgment';
    if (hasHellRightsSwordSkill()) return 'rights';
    if (hasHellAbacusSkill()) return 'abacus';
    if (hasHellGavelSkill()) return 'gavel';
    return null;
  }

  function spawnWaterWave(originX, originY, dirVec, rangeTiles, halfWTiles, isTsunami, now) {
    if (!Array.isArray(state.waterWaves)) state.waterWaves = [];
    const ang = (typeof dirVec.angle === 'number') ? dirVec.angle : Math.atan2(dirVec.dy, dirVec.dx);
    const dur = isTsunami ? 560 : (rangeTiles > 5.5 ? 440 : 380);
    state.waterWaves.push({
      x: originX,
      y: originY,
      dx: dirVec.dx,
      dy: dirVec.dy,
      angle: ang,
      range: rangeTiles,
      halfW: halfWTiles,
      isTsunami: !!isTsunami,
      bornMs: now,
      until: now + dur
    });
    const sprayCount = isTsunami ? 16 : 8;
    for (let i = 0; i < sprayCount; i += 1) {
      const spread = (Math.random() - 0.5) * halfWTiles * 1.8;
      const px = originX + dirVec.dx * 0.55 - dirVec.dy * spread;
      const py = originY + dirVec.dy * 0.55 + dirVec.dx * spread;
      const spd = 2.6 + Math.random() * 3.8;
      state.particles.push({
        x: px,
        y: py,
        vx: dirVec.dx * spd - dirVec.dy * (Math.random() - 0.5) * 1.6,
        vy: dirVec.dy * spd + dirVec.dx * (Math.random() - 0.5) * 1.6,
        color: i % 3 === 0 ? '#FFFFFF' : (i % 3 === 1 ? '#E0F2FE' : '#38BDF8'),
        until: now + 320 + Math.random() * 180
      });
    }
  }

  function spawnHellFxAnim(fxKey, x, y, radiusTiles, durationMs, angle) {
    if (!Array.isArray(state.hellFxAnims)) state.hellFxAnims = [];
    const now = performance.now();
    state.hellFxAnims.push({
      fxKey: fxKey,
      x: x,
      y: y,
      radiusTiles: radiusTiles || 2.0,
      angle: angle || 0,
      bornMs: now,
      until: now + (durationMs || 520)
    });
  }

  function executeHellUnit4WeaponQ(kind, now) {
    const dirVec = {
      up: { dx: 0, dy: -1, angle: -Math.PI / 2 },
      down: { dx: 0, dy: 1, angle: Math.PI / 2 },
      left: { dx: -1, dy: 0, angle: Math.PI },
      right: { dx: 1, dy: 0, angle: 0 }
    }[state.dir] || { dx: 0, dy: 1, angle: Math.PI / 2 };
    const baseAtk = getBaseAtk();
    if (Array.isArray(state.enemyProjectiles)) {
      state.enemyProjectiles = state.enemyProjectiles.filter(function (pr) {
        return Math.hypot(pr.x - state.px, pr.y - state.py) > 3.5;
      });
    }
    if (kind === 'incense') {
      const range = 3.5;
      const halfW = 0.6;
      spawnHellFxAnim('fx_hell_incense_wave', state.px + dirVec.dx * 1.75, state.py + dirVec.dy * 1.75, 2.0, 480, dirVec.angle);
      state.zoneProps.forEach(function (p) {
        if (p.cut) return;
        const rx = p.x - state.px; const ry = p.y - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        if (along > 0.1 && along <= range && perp <= halfW + 0.3) cutPropBySlash(p, now);
      });
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const rx = m.x - state.px; const ry = m.y - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        const pad = m.isBoss ? 0.65 : 0.35;
        if (along <= 0.1 || along > range + pad || perp > halfW + pad) return;
        if (m.isBoss) applySetQBossDamage(m, 25, '🕯️ 香火劍氣');
        else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 0.8)), true, '🕯️');
          if (!m.defeated) {
            const px2 = m.x + dirVec.dx * 1.0;
            const py2 = m.y + dirVec.dy * 1.0;
            if (window.U3_MAPS && window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(px2), Math.round(py2))) { m.x = px2; m.y = py2; }
          }
        }
      });
      showToast('🕯️ 香火鎮煞劍・香火劍氣！');
    } else if (kind === 'judgment') {
      let targetMon = null;
      let bestD = Infinity;
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const d = Math.hypot(m.x - state.px, m.y - state.py);
        if (d <= 6.5 && d < bestD) { bestD = d; targetMon = m; }
      });
      const tx = targetMon ? targetMon.x : (state.px + dirVec.dx * 2.5);
      const ty = targetMon ? targetMon.y : (state.py + dirVec.dy * 2.5);
      spawnHellFxAnim('fx_hell_judgment_beam', tx, ty, 1.8, 560, 0);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        if (Math.hypot(m.x - tx, m.y - ty) > 1.6 + (m.isBoss ? 0.5 : 0.25)) return;
        if (m.isBoss) applySetQBossDamage(m, 30, '⚖️ 天平審判');
        else if (m.noQuiz) applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 1.0)), true, '⚖️');
      });
      showToast('⚖️ 審判天平杖・天平審判！');
    } else if (kind === 'rights') {
      spawnHellFxAnim('fx_hell_rights_burst', state.px, state.py, 2.3, 540, 0);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const dist = Math.hypot(m.x - state.px, m.y - state.py);
        if (dist > 2.2 + (m.isBoss ? 0.55 : 0.2)) return;
        if (m.isBoss) {
          // 宣言之光 Q 穿透護盾（每場 1 次、30 傷、保留 1 HP）
          if (state.bossBurstUsedIds[m.def.id]) {
            spawnFloatText(m.x, m.y - 0.85, '⚡ 本戰已用過聚氣必殺', '#38BDF8');
            return;
          }
          state.bossBurstUsedIds[m.def.id] = true;
          const actual = Math.min(30, Math.max(0, Math.floor(m.hp) - 1));
          if (actual > 0) applyDamageAndKnockbackToMonster(m, actual, true, '📜 宣言穿透');
          else spawnFloatText(m.x, m.y - 0.85, '🛡️ 殘血 1 HP！須答題終結', '#FDE68A');
        } else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 0.9)), true, '📜');
          if (!m.defeated) { m.stunUntil = now + 1000; spawnFloatText(m.x, m.y - 0.65, '📜 致盲停滯!', '#7DD3FC'); }
        } else {
          m.stunUntil = now + 1000;
          spawnFloatText(m.x, m.y - 0.65, '📜 致盲停滯!', '#7DD3FC');
        }
      });
      showToast('📜 人權宣言劍・宣言之光！');
    } else if (kind === 'abacus') {
      spawnHellFxAnim('fx_hell_coin_rain', state.px, state.py, 2.5, 620, 0);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        if (Math.hypot(m.x - state.px, m.y - state.py) > 2.5 + (m.isBoss ? 0.55 : 0.2)) return;
        if (m.isBoss) applySetQBossDamage(m, 25, '🧮 金幣雨');
        else if (m.noQuiz) applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 0.7)), false, '🪙');
      });
      let pulled = 0;
      (state.drops || []).forEach(function (dr) {
        if (Math.hypot(dr.x - state.px, dr.y - state.py) <= 4.0) {
          dr.magnetUntil = now + 900;
          pulled += 1;
        }
      });
      showToast(pulled > 0 ? ('🧮 築夢金算盤・金幣雨！（吸回 ' + pulled + ' 個掉落物）') : '🧮 築夢金算盤・金幣雨！');
    } else if (kind === 'gavel') {
      state.hellGavelQCooldownUntil = now + 8000;
      spawnHellFxAnim('fx_hell_gavel_shockwave', state.px, state.py, 2.2, 540, 0);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        if (Math.hypot(m.x - state.px, m.y - state.py) > 2.2 + (m.isBoss ? 0.55 : 0.2)) return;
        if (m.isBoss) {
          applySetQBossDamage(m, 30, '🔨 議事重擊');
          if (!m.defeated && !getBossShieldStatus(m).shielded) {
            m.stunUntil = now + 2500;
            spawnFloatText(m.x, m.y - 1.15, '🔨 議事眩暈 2.5s!', '#38BDF8');
          }
        } else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 0.9)), true, '🔨');
          if (!m.defeated) { m.stunUntil = now + 2000; spawnFloatText(m.x, m.y - 0.65, '🔨 眩暈!', '#38BDF8'); }
        } else {
          m.stunUntil = now + 2000;
          spawnFloatText(m.x, m.y - 0.65, '🔨 眩暈!', '#38BDF8');
        }
      });
      showToast('🔨 民主議事槌・議事重擊！');
    }
  }

  function getD2WeaponQKind() {
    const map = [
      ['d2_buriza', 'buriza'],
      ['d2_hydra_staff', 'hydra'],
      ['d2_chain_staff', 'chain'],
      ['d2_windforce', 'windforce'],
      ['d2_botd', 'botd'],
      ['d2_grandfather', 'grandfather'],
      ['d2_titan', 'titan'],
      ['d2_oculus', 'oculus'],
      ['d2_alibaba', 'alibaba'],
      ['d2_schaefer', 'schaefer']
    ];
    for (let i = 0; i < map.length; i += 1) {
      if (hasD2Skill(map[i][0])) return map[i][1];
    }
    return null;
  }

  function applyD2PoisonTick(m, nowMs, inBattle) {
    if (!m || m.defeated || !m.poisonUntil || nowMs >= m.poisonUntil) return;
    if (nowMs - (m.lastPoisonTickMs || 0) < 1000) return;
    m.lastPoisonTickMs = nowMs;
    const rawTick = Number(m.poisonDmgPerSec || 8);
    let actual = rawTick;
    if (m.isBoss || !m.noQuiz) {
      actual = Math.min(rawTick, Math.max(0, Math.floor(m.hp) - 1));
    }
    if (actual > 0) {
      m.hp = Math.max(m.noQuiz ? 0 : 1, m.hp - actual);
      m.flashUntil = nowMs + 140;
      spawnFloatText(m.x, m.y - 0.75, '☠️ -' + actual, '#84CC16');
      if (m.noQuiz && m.hp <= 0) {
        hitMonsterByAttack(m, 0);
      }
      if (inBattle && state.battle && state.battle.monObj === m) {
        const hpFill = document.querySelector('#battleOverlay .battle-hp-fill');
        const hpTxt = document.querySelector('#battleOverlay .battle-hp-text');
        if (hpFill) hpFill.style.width = Math.max(0, Math.min(100, Math.round((m.hp / Math.max(1, m.maxHp)) * 100))) + '%';
        if (hpTxt) hpTxt.textContent = Math.ceil(m.hp) + ' / ' + Math.ceil(m.maxHp);
      }
    }
  }

  function spawnD2LifeStealHeart(fromX, fromY, healAmt, nowMs) {
    if (!Array.isArray(state.d2LifeStealHearts)) state.d2LifeStealHearts = [];
    spawnFloatText(fromX, fromY - 0.65, '❤️', '#FB7185');
    state.d2LifeStealHearts.push({
      x0: fromX, y0: fromY, bornMs: nowMs, durMs: 480, healAmt: healAmt || 2, arrived: false
    });
    state.d2HealGlowUntil = Math.max(state.d2HealGlowUntil || 0, nowMs + 560);
  }

  function executeD2WeaponQ(kind, now) {
    const dirVec = {
      up: { dx: 0, dy: -1, angle: -Math.PI / 2 },
      down: { dx: 0, dy: 1, angle: Math.PI / 2 },
      left: { dx: -1, dy: 0, angle: Math.PI },
      right: { dx: 1, dy: 0, angle: 0 }
    }[state.dir] || { dx: 0, dy: 1, angle: Math.PI / 2 };
    const baseAtk = getBaseAtk();
    if (Array.isArray(state.enemyProjectiles)) {
      state.enemyProjectiles = state.enemyProjectiles.filter(function (pr) {
        return Math.hypot(pr.x - state.px, pr.y - state.py) > 3.5;
      });
    }
    if (kind === 'buriza') {
      spawnHellFxAnim('fx_d2_frost_fan', state.px + dirVec.dx * 2.5, state.py + dirVec.dy * 2.5, 3.0, 560, dirVec.angle);
      if (!state.d2FreezeCdMap) state.d2FreezeCdMap = {};
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const dx = m.x - state.px;
        const dy = m.y - state.py;
        const dist = Math.hypot(dx, dy);
        if (dist > 5.5 + (m.isBoss ? 0.55 : 0.25)) return;
        const dot = (dx * dirVec.dx + dy * dirVec.dy) / Math.max(0.01, dist);
        if (dot < Math.cos(Math.PI / 4)) return;
        if (m.isBoss) {
          applySetQBossDamage(m, 30, '❄️ 冰霜箭雨');
          const tid = m.uid || (m.def && m.def.id) || 'boss';
          if (!m.defeated && !getBossShieldStatus(m).shielded && now >= (state.d2FreezeCdMap[tid] || 0)) {
            state.d2FreezeCdMap[tid] = now + 8000;
            m.frozenUntil = now + 2000;
            m.stunUntil = Math.max(m.stunUntil || 0, now + 2000);
            m.aimWarnUntil = 0; m.dashUntil = 0;
            spawnFloatText(m.x, m.y - 1.1, '❄️ 冰凍 2s!', '#7DD3FC');
          }
        } else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 0.9)), true, '❄️');
          if (!m.defeated) { m.frozenUntil = now + 2000; m.stunUntil = Math.max(m.stunUntil || 0, now + 2000); }
        }
      });
      showToast('❄️ 布理薩十字弓・冰霜箭雨！');
    } else if (kind === 'hydra') {
      state.d2InfernoDragon = { bornMs: now, until: now + 3000, lastTickMs: 0 };
      spawnHellFxAnim('fx_d2_fire_dragon', state.px, state.py, 2.5, 620, 0);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated || !m.isBoss) return;
        if (Math.hypot(m.x - state.px, m.y - state.py) <= 2.8 + 0.5) {
          applySetQBossDamage(m, 30, '🐉 地獄火龍');
        }
      });
      showToast('🐉 炎龍召喚杖・地獄火龍盤旋全場！');
    } else if (kind === 'chain') {
      spawnHellFxAnim('fx_d2_chain_lightning', state.px, state.py, 3.0, 560, 0);
      if (!Array.isArray(state.chainLightningAnims)) state.chainLightningAnims = [];
      const pts = [{ x: state.px, y: state.py }];
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated || !m.noQuiz) return;
        if (Math.hypot(m.x - state.px, m.y - state.py) > 4.0) return;
        pts.push({ x: m.x, y: m.y });
        applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 0.8)), true, '⚡');
      });
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated || !m.isBoss) return;
        if (Math.hypot(m.x - state.px, m.y - state.py) > 4.2) return;
        if (getBossShieldStatus(m).shielded) { handleBlockedBossShield(m); return; }
        pts.push({ x: m.x, y: m.y });
        applySetQBossDamage(m, 30, '⚡ 天雷連鎖');
      });
      if (pts.length > 1) {
        state.chainLightningAnims.push({ points: pts, bornMs: now, until: now + 380 });
      }
      showToast('⚡ 雷霆連鎖杖・天雷連鎖！');
    } else if (kind === 'windforce') {
      spawnHellFxAnim('fx_d2_hurricane_arrow', state.px + dirVec.dx * 3.8, state.py + dirVec.dy * 3.8, 3.4, 540, dirVec.angle);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const rx = m.x - state.px; const ry = m.y - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        const pad = m.isBoss ? 0.65 : 0.35;
        if (along <= 0.1 || along > 8.0 + pad || perp > 0.6 + pad) return;
        if (m.isBoss) applySetQBossDamage(m, 30, '🌪️ 颶風箭');
        else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 1.0)), true, '🌪️');
          if (!m.defeated) {
            const px2 = m.x + dirVec.dx * 3.0;
            const py2 = m.y + dirVec.dy * 3.0;
            if (window.U3_MAPS && window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(px2), Math.round(py2))) { m.x = px2; m.y = py2; }
          }
        }
      });
      showToast('🌪️ 風之力長弓・颶風箭貫穿擊退！');
    } else if (kind === 'botd') {
      spawnHellFxAnim('fx_d2_poison_nova', state.px, state.py, 2.5, 580, 0);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        if (Math.hypot(m.x - state.px, m.y - state.py) > 2.5 + (m.isBoss ? 0.55 : 0.25)) return;
        if (m.isBoss) {
          applySetQBossDamage(m, 30, '☠️ 死亡新星');
          if (!m.defeated && !getBossShieldStatus(m).shielded) {
            m.poisonUntil = now + 5000;
            m.poisonDmgPerSec = 8;
            m.lastPoisonTickMs = now;
            spawnFloatText(m.x, m.y - 1.1, '☠️ 中毒 5s!', '#84CC16');
          }
        } else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 0.9)), true, '☠️');
          if (!m.defeated) {
            m.poisonUntil = now + 4000;
            m.poisonDmgPerSec = 10;
            m.lastPoisonTickMs = now;
          }
        }
      });
      showToast('☠️ 死亡呼吸巨劍・死亡新星！');
    } else if (kind === 'grandfather') {
      state.d2GrandfatherQCdUntil = now + 6000;
      spawnHellFxAnim('fx_d2_earth_slash', state.px + dirVec.dx * 2.0, state.py + dirVec.dy * 2.0, 2.3, 560, dirVec.angle);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const rx = m.x - state.px; const ry = m.y - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        const pad = m.isBoss ? 0.65 : 0.35;
        if (along <= 0.1 || along > 4.0 + pad || perp > 0.5 + pad) return;
        if (m.isBoss) applySetQBossDamage(m, 35, '⚔️ 大地斬');
        else if (m.noQuiz) applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 1.1)), true, '⚔️');
      });
      showToast('⚔️ 祖父巨劍・大地斬！');
    } else if (kind === 'titan') {
      spawnHellFxAnim('fx_d2_javelin_fan', state.px + dirVec.dx * 1.8, state.py + dirVec.dy * 1.8, 2.4, 540, dirVec.angle);
      for (let ji = -2; ji <= 2; ji += 1) {
        const ang = dirVec.angle + ji * (Math.PI / 18);
        state.projectiles.push({
          x: state.px + Math.cos(ang) * 0.45,
          y: state.py + Math.sin(ang) * 0.45,
          vx: Math.cos(ang) * 12,
          vy: Math.sin(ang) * 12,
          angle: ang,
          kind: 'd2_titan_fan',
          color: '#60A5FA',
          distLeft: 6.5,
          hitSet: [],
          bornMs: now
        });
      }
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated || !m.isBoss) return;
        const dx = m.x - state.px; const dy = m.y - state.py;
        const dist = Math.hypot(dx, dy);
        if (dist <= 6.5 && (dx * dirVec.dx + dy * dirVec.dy) / Math.max(0.01, dist) >= 0.65) {
          applySetQBossDamage(m, 30, '⚡ 閃電之怒');
        }
      });
      showToast('⚡ 泰坦的復仇・閃電之怒！');
    } else if (kind === 'oculus') {
      const elems = [
        { k: 'fire', label: '🔥 火焰', color: '#F97316' },
        { k: 'ice', label: '❄️ 冰霜', color: '#7DD3FC' },
        { k: 'elec', label: '⚡ 閃電', color: '#A78BFA' }
      ];
      const chosen = elems[Math.floor(Math.random() * elems.length)];
      spawnHellFxAnim('fx_d2_element_burst', state.px, state.py, 2.8, 600, 0);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        if (Math.hypot(m.x - state.px, m.y - state.py) > 2.8 + (m.isBoss ? 0.55 : 0.25)) return;
        if (m.isBoss) {
          applySetQBossDamage(m, 30, '🔮 元素爆發(' + chosen.label + ')');
        } else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 1.0)), true, chosen.label);
          if (!m.defeated) {
            if (chosen.k === 'fire') { m.poisonUntil = now + 3000; m.poisonDmgPerSec = 8; m.lastPoisonTickMs = now; }
            else if (chosen.k === 'ice') { m.frozenUntil = now + 2000; m.stunUntil = Math.max(m.stunUntil || 0, now + 2000); }
            else { m.stunUntil = Math.max(m.stunUntil || 0, now + 1500); }
          }
        }
      });
      showToast('🔮 眼球法珠・元素爆發（' + chosen.label + '）！');
    } else if (kind === 'alibaba') {
      spawnHellFxAnim('fx_d2_gold_slash', state.px + dirVec.dx * 1.5, state.py + dirVec.dy * 1.5, 2.2, 540, dirVec.angle);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const rx = m.x - state.px; const ry = m.y - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        const pad = m.isBoss ? 0.65 : 0.35;
        if (along <= 0.1 || along > 3.0 + pad || perp > 0.75 + pad) return;
        if (m.isBoss) applySetQBossDamage(m, 25, '🪙 黃金斬');
        else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 0.8)), true, '🪙');
          spawnDrop(m.x, m.y, 'coin', Math.max(2, Math.round(4 * getCoinMultiplier())));
        }
      });
      let pulled = 0;
      (state.drops || []).forEach(function (dr) {
        if (Math.hypot(dr.x - state.px, dr.y - state.py) <= 4.0) { dr.magnetUntil = now + 900; pulled += 1; }
      });
      showToast(pulled > 0 ? ('🪙 阿里巴巴之刃・黃金斬！（吸回 ' + pulled + ' 個掉落物）') : '🪙 阿里巴巴之刃・黃金斬！');
    } else if (kind === 'schaefer') {
      if (!state.d2SchaeferStunCdMap) state.d2SchaeferStunCdMap = {};
      let targetMon = null;
      let bestD = Infinity;
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const d = Math.hypot(m.x - state.px, m.y - state.py);
        if (d <= 6.0 && d < bestD) { bestD = d; targetMon = m; }
      });
      const tx = targetMon ? targetMon.x : (state.px + dirVec.dx * 2.5);
      const ty = targetMon ? targetMon.y : (state.py + dirVec.dy * 2.5);
      spawnHellFxAnim('fx_d2_thunder_hammer', tx, ty, 2.0, 580, 0);
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        if (Math.hypot(m.x - tx, m.y - ty) > 2.0 + (m.isBoss ? 0.55 : 0.25)) return;
        if (m.isBoss) {
          applySetQBossDamage(m, 30, '🔨 雷神之鎚');
          const tid = m.uid || (m.def && m.def.id) || 'boss';
          if (!m.defeated && !getBossShieldStatus(m).shielded && now >= (state.d2SchaeferStunCdMap[tid] || 0)) {
            state.d2SchaeferStunCdMap[tid] = now + 10000;
            m.stunUntil = Math.max(m.stunUntil || 0, now + 2000);
            m.aimWarnUntil = 0; m.dashUntil = 0;
            spawnFloatText(m.x, m.y - 1.1, '🔨 雷神定身 2s!', '#FDE047');
          }
        } else if (m.noQuiz) {
          applyDamageAndKnockbackToMonster(m, Math.max(1, Math.round(baseAtk * 1.0)), true, '🔨');
          if (!m.defeated) m.stunUntil = Math.max(m.stunUntil || 0, now + 2000);
        }
      });
      showToast('🔨 史恰佛之鎚・雷神之鎚！');
    }
  }

  function hasLightningBurstTarget() {
    return (state.zoneMonsters || []).some(function (m) {
      if (m.defeated) return false;
      if (Math.hypot(m.x - state.px, m.y - state.py) > 3.0) return false;
      if (m.isBoss && getBossShieldStatus(m).shielded) return false;
      return true;
    });
  }

  function tryTriggerLightningBurst(nowMs) {
    if (!hasLightningOrbSkill() || (state.lightningCharge || 0) < 3) return false;
    if (!hasLightningBurstTarget()) return false;
    state.lightningCharge = 0;
    executeLightningBurst(nowMs);
    return true;
  }

  // 雷電球充能：每答對 +1（答錯不清零、逃跑/換圖保留；充能為暫態不入存檔）。集滿 3 點且 3 格內有敵人時自動爆發。
  function onLightningCorrectAnswer() {
    if (!hasLightningOrbSkill()) return;
    state.lightningCharge = Math.min(3, (state.lightningCharge || 0) + 1);
    if (state.lightningCharge >= 3) {
      if (!tryTriggerLightningBurst(performance.now())) {
        spawnFloatText(state.px, state.py - 1.15, '⚡ 雷電滿能 3/3（靠近敵人爆發）', '#38BDF8');
      }
    } else {
      spawnFloatText(state.px, state.py - 1.15, '⚡ 雷電充能 ' + state.lightningCharge + '/3', '#7DD3FC');
    }
  }

  // 雷電爆發：閃電命中 3 格內敵人。免答題小怪傷害 = 基礎攻擊×0.6（四捨五入）；答題怪電暈 1 秒（不觸發戰鬥）；魔王每道閃電 20 傷（護盾中無效、最低保留 1 HP，終結一擊仍須答題）。
  function executeLightningBurst(now) {
    const burstRange = 3.0;
    const mobDmg = Math.max(1, Math.round(getBaseAtk() * 0.6));
    const targets = [];
    let hitCount = 0;
    (state.zoneMonsters || []).forEach(function (m) {
      if (m.defeated) return;
      const dist = Math.hypot(m.x - state.px, m.y - state.py);
      if (dist > burstRange) return;
      targets.push({ x: m.x, y: m.y });
      if (m.isBoss) {
        if (getBossShieldStatus(m).shielded) {
          handleBlockedBossShield(m);
          return;
        }
        const actual = Math.min(20, Math.max(0, Math.floor(m.hp) - 1));
        if (actual > 0) {
          applyDamageAndKnockbackToMonster(m, actual, false, '⚡ 雷電爆發');
          hitCount += 1;
        } else {
          spawnFloatText(m.x, m.y - 0.85, '🛡️ 殘血 1 HP！須答題終結', '#FDE68A');
        }
      } else if (m.noQuiz) {
        applyDamageAndKnockbackToMonster(m, mobDmg, false, '⚡');
        hitCount += 1;
      } else {
        m.stunUntil = now + 1000;
        spawnFloatText(m.x, m.y - 0.65, '⚡ 電暈 1s!', '#7DD3FC');
        hitCount += 1;
      }
    });
    state.lightningBurstAnim = { x: state.px, y: state.py, bornMs: now, until: now + 480, targets: targets };
    state.screenShakeUntil = now + 220;
    state.screenShakeAmp = 7;
    AudioEngine.playMagicBurst();
    showToast('⚡ 雷電球爆發！' + (hitCount > 0 ? ('閃電命中 ' + hitCount + ' 個目標！') : '閃電四射！'));
    updateHud();
    saveProgress(false);
  }

  // 黑龍波：Q 聚氣衝擊波改為八條黑龍從中央各自朝八方向大波浪游出（射程 6 格、速度 3.2 格/秒；冷卻沿用聚氣 100%）。
  function executeBlackDragonWave(now) {
    if (Array.isArray(state.enemyProjectiles)) {
      state.enemyProjectiles = state.enemyProjectiles.filter(function (pr) {
        return Math.hypot(pr.x - state.px, pr.y - state.py) > 3.8;
      });
    }
    state.blackFlameAura = { bornMs: (state.blackFlameAura && state.blackFlameAura.bornMs) || now, until: now + 1950 };
    state.magicBurstLockUntil = Math.max(state.magicBurstLockUntil || 0, now + 1900);
    state.invulnUntil = Math.max(state.invulnUntil || 0, now + 2100);
    const waveState = { bossHitThisWave: false, bossWarnShown: false };
    for (let i = 0; i < 8; i += 1) {
      const ang = (i * Math.PI) / 4;
      state.projectiles.push({
        x: state.px,
        y: state.py,
        originX: state.px,
        originY: state.py,
        vx: Math.cos(ang) * 3.2,
        vy: Math.sin(ang) * 3.2,
        baseAngle: ang,
        angle: ang,
        speed: 3.2,
        traveled: 0,
        maxDist: 6.0,
        waveAmp: 0.62,
        waveFreq: 2.2,
        wavePhase: (i % 2) * Math.PI,
        kind: 'black_dragon',
        color: '#A855F7',
        distLeft: 6.0,
        bornMs: now,
        lastTrailMs: now,
        trail: [],
        hitSet: [],
        waveState: waveState
      });
    }
    showToast('🐉 黑龍波！八條黑龍從中央蜿蜒飛出！');
  }

  // 光環環繞呈現：雷電球（亮度隨充能、頭頂 3 格充能點）/ 黑龍（盤旋，依方向翻轉）。
  function drawAuraOrbit(ctx, cx, cy, drawSize, nowMs, frontLayer) {
    const art = getArt();
    const fx = art.AURA_FX || {};
    if (hasLightningOrbSkill()) {
      const ang = nowMs * 0.0032;
      const sinV = Math.sin(ang);
      if ((sinV >= 0) === frontLayer) {
        const depth = sinV * 0.5 + 0.5;
        const scale = 0.8 + depth * 0.35;
        const bx = cx + Math.cos(ang) * drawSize * 0.44;
        const by = cy + sinV * drawSize * 0.17;
        const charge = state.lightningCharge || 0;
        const size = 36 * scale * (1 + charge * 0.08);
        ctx.save();
        ctx.globalAlpha = Math.min(1, (0.75 + depth * 0.25) * (0.72 + charge * 0.09));
        const img = getLoadedImg(fx.aura_orb_lightning);
        if (img) ctx.drawImage(img, bx - size / 2, by - size / 2, size, size);
        else {
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath(); ctx.arc(bx, by, size * 0.32, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if (frontLayer) {
        const charge = state.lightningCharge || 0;
        ctx.save();
        for (let i = 0; i < 3; i += 1) {
          const px2 = cx + (i - 1) * 14;
          const py2 = cy - drawSize * 0.66;
          ctx.fillStyle = i < charge ? (charge >= 3 ? '#FDE047' : '#38BDF8') : 'rgba(125,211,252,0.25)';
          ctx.strokeStyle = charge >= 3 ? 'rgba(254,240,138,0.95)' : 'rgba(224,242,254,0.8)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(px2, py2, charge >= 3 ? 4.8 : 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }
    }
    if (hasBlackDragonSkill()) {
      const ang = nowMs * 0.0026 + 1.2;
      const sinV = Math.sin(ang);
      if ((sinV >= 0) === frontLayer) {
        const depth = sinV * 0.5 + 0.5;
        const scale = 0.8 + depth * 0.35;
        const bx = cx + Math.cos(ang) * drawSize * 0.47;
        const by = cy + sinV * drawSize * 0.18 - 6;
        const size = 40 * scale * (1 + Math.sin(nowMs * 0.008) * 0.06);
        ctx.save();
        ctx.globalAlpha = 0.84 + depth * 0.16;
        ctx.shadowColor = '#A855F7';
        ctx.shadowBlur = 10;
        ctx.translate(bx, by);
        const img = getLoadedImg(fx.aura_orbit_black_dragon);
        if (img) ctx.drawImage(img, -size / 2, -size / 2, size, size);
        else {
          ctx.fillStyle = '#1E293B';
          ctx.beginPath(); ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }
    if (hasHellChronoSkill()) {
      if (!frontLayer) {
        ctx.save();
        ctx.translate(cx, cy + drawSize * 0.28);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.ellipse(0, 0, drawSize * 1.1, drawSize * 0.52, nowMs * 0.0012, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      const ang = nowMs * 0.0022;
      const sinV = Math.sin(ang);
      if ((sinV >= 0) === frontLayer) {
        const depth = sinV * 0.5 + 0.5;
        const scale = 0.8 + depth * 0.3;
        const bx = cx + Math.cos(ang) * drawSize * 0.48;
        const by = cy + sinV * drawSize * 0.18 - 4;
        const size = 36 * scale;
        ctx.save();
        ctx.globalAlpha = 0.82 + depth * 0.18;
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 10;
        ctx.translate(bx, by);
        const img = getLoadedImg(fx.aura_hell_chrono);
        if (img) ctx.drawImage(img, -size / 2, -size / 2, size, size);
        else { ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
    }
    // 四元素套裝光環環繞
    const setAuraDefs = [
      { has: hasFlameAuraSkill(), fxKey: 'aura_orbit_flame', color: '#F97316', count: 3, radius: 0.5, speed: 0.0048, size: 34 },
      { has: hasNatureAuraSkill(), fxKey: 'aura_orbit_vine', color: '#22C55E', count: 3, radius: 0.48, speed: 0.0026, size: 32 },
      { has: hasWaterAuraSkill(), fxKey: 'aura_orbit_water', color: '#38BDF8', count: 3, radius: 0.48, speed: 0.0034, size: 32 },
      { has: hasRockAuraSkill(), fxKey: 'aura_orbit_rock', color: '#D97706', count: 3, radius: 0.5, speed: 0.0022, size: 30 }
    ];
    setAuraDefs.forEach(function (ad) {
      if (!ad.has) return;
      for (let ai = 0; ai < ad.count; ai += 1) {
        const ang = nowMs * ad.speed + (ai * Math.PI * 2) / ad.count;
        const sinV = Math.sin(ang);
        if ((sinV >= 0) !== frontLayer) continue;
        const depth = sinV * 0.5 + 0.5;
        const scale = 0.8 + depth * 0.32;
        const bx = cx + Math.cos(ang) * drawSize * ad.radius;
        const by = cy + sinV * drawSize * 0.18 - 4;
        const size = ad.size * scale;
        ctx.save();
        ctx.globalAlpha = 0.85 + depth * 0.15;
        ctx.shadowColor = ad.color;
        ctx.shadowBlur = 10;
        ctx.translate(bx, by);
        const img = getLoadedImg(fx[ad.fxKey]);
        if (img) ctx.drawImage(img, -size / 2, -size / 2, size, size);
        else { ctx.fillStyle = ad.color; ctx.beginPath(); ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      if (ad.fxKey === 'aura_orbit_flame' && frontLayer && (state.flameStacks || 0) > 0) {
        ctx.save();
        ctx.font = 'bold 13px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FDBA74';
        ctx.strokeStyle = 'rgba(124,45,18,0.9)';
        ctx.lineWidth = 3;
        const label = '🔥×' + state.flameStacks;
        ctx.strokeText(label, cx, cy - drawSize * 0.62);
        ctx.fillText(label, cx, cy - drawSize * 0.62);
        ctx.restore();
      }
      if (ad.fxKey === 'aura_orbit_rock' && frontLayer && state.rockShield) {
        ctx.save();
        ctx.strokeStyle = 'rgba(253,230,138,0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy + drawSize * 0.05, drawSize * 0.42, drawSize * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });
    if (hasHellFlameSkill()) {
      for (let fi = 0; fi < 2; fi += 1) {
        const ang = nowMs * 0.0042 + fi * Math.PI;
        const sinV = Math.sin(ang);
        if ((sinV >= 0) === frontLayer) {
          const depth = sinV * 0.5 + 0.5;
          const scale = 0.8 + depth * 0.32;
          const bx = cx + Math.cos(ang) * drawSize * 0.62;
          const by = cy + sinV * drawSize * 0.25;
          const size = 38 * scale;
          ctx.save();
          ctx.globalAlpha = 0.85 + depth * 0.15;
          ctx.shadowColor = '#F97316';
          ctx.shadowBlur = 12;
          ctx.translate(bx, by);
          ctx.rotate(nowMs * 0.006);
          const img = getLoadedImg(fx.aura_hell_flame);
          if (img) ctx.drawImage(img, -size / 2, -size / 2, size, size);
          else { ctx.fillStyle = '#F97316'; ctx.beginPath(); ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        }
      }
    }
    if (!frontLayer && hasD2ShieldSkill('d2_shield_frost')) {
      const frostPulse = 0.94 + 0.06 * Math.sin(nowMs * 0.004);
      const frx = drawSize * 0.88 * frostPulse;
      const fry = drawSize * 0.42 * frostPulse;
      ctx.save();
      ctx.translate(cx, cy + drawSize * 0.30);
      const grad = ctx.createRadialGradient(0, 0, frx * 0.15, 0, 0, frx);
      grad.addColorStop(0, 'rgba(186, 230, 253, 0.14)');
      grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.08)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, frx, fry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.58)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#7DD3FC';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(0, 0, frx, fry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.82)';
      for (let ki = 0; ki < 4; ki += 1) {
        const ka = nowMs * 0.0018 + (ki * Math.PI) / 2;
        const kx = Math.cos(ka) * frx;
        const ky = Math.sin(ka) * fry;
        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-2.2, -2.2, 4.4, 4.4);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  function composeHeroSprites() {
    const art = getArt();
    const size = Number(art.SPRITE_SIZE || 192);
    const heroId = state.started ? state.heroBuild.heroId : state.draftHeroId;
    const activeSetId = getActiveSetId();
    const setBodyDirs = (activeSetId && art.HERO_SET_BODIES && art.HERO_SET_BODIES[activeSetId] && art.HERO_SET_BODIES[activeSetId][heroId]) || null;
    const useDragonSkin = !setBodyDirs && state.equipped.cape === 'eq_cape_dragon_armor';
    const bodyDirs = (art.HERO_BODIES && art.HERO_BODIES[heroId]) || {};
    const useNoCapeBody = !useDragonSkin && !!state.equipped.cape && !!(art.HERO_NOCAPE_BODIES && art.HERO_NOCAPE_BODIES[heroId]);
    const noCapeBodyDirs = useNoCapeBody ? art.HERO_NOCAPE_BODIES[heroId] : null;
    const dragonBodyDirs = (useDragonSkin && art.HERO_DRAGON_BODIES && art.HERO_DRAGON_BODIES[heroId]) || null;
    const eqLayers = art.EQUIP_LAYERS || {};

    ['down', 'up', 'right'].forEach(function (dir) {
      const cvs = document.createElement('canvas');
      cvs.width = size;
      cvs.height = size;
      const ctx = cvs.getContext('2d');
      ctx.clearRect(0, 0, size, size);

      const setBodyImg = setBodyDirs ? getLoadedImg(setBodyDirs[dir]) : null;
      const capeCfg = (!setBodyImg && !useDragonSkin && state.equipped.cape) ? eqLayers[state.equipped.cape] : null;
      const capeImg = capeCfg ? getLoadedImg(capeCfg[dir]) : null;
      const capeFrontKey = dir === 'down' ? 'frontDown' : (dir === 'right' ? 'frontRight' : '');
      const capeFrontImg = (capeCfg && capeFrontKey && capeCfg[capeFrontKey]) ? getLoadedImg(capeCfg[capeFrontKey]) : null;
      const dragonBodyImg = dragonBodyDirs ? getLoadedImg(dragonBodyDirs[dir]) : null;
      const noCapeBodyImg = noCapeBodyDirs ? getLoadedImg(noCapeBodyDirs[dir]) : null;
      const bodyImg = setBodyImg || dragonBodyImg || noCapeBodyImg || getLoadedImg(bodyDirs[dir]);
      const headLayerKey = (state.equipped.head === 'eq_head_dragon_helm' && heroId === 'girl' && eqLayers.eq_head_dragon_helm_pink)
        ? 'eq_head_dragon_helm_pink'
        : state.equipped.head;
      const headImg = (!setBodyImg && headLayerKey && eqLayers[headLayerKey]) ? getLoadedImg(eqLayers[headLayerKey][dir]) : null;
      const wpnImg = (!setBodyImg && state.equipped.weapon && eqLayers[state.equipped.weapon]) ? getLoadedImg(eqLayers[state.equipped.weapon][dir]) : null;
      const offImg = state.equipped.offhand && eqLayers[state.equipped.offhand] ? getLoadedImg(eqLayers[state.equipped.offhand][dir]) : null;
      const auraImg = (!setBodyImg && state.equipped.aura && eqLayers[state.equipped.aura]) ? getLoadedImg(eqLayers[state.equipped.aura][dir]) : null;

      if (dir !== 'up' && capeImg) ctx.drawImage(capeImg, 0, 0, size, size);
      if (bodyImg) ctx.drawImage(bodyImg, 0, 0, size, size);
      else drawFallbackHeroShape(ctx, size, heroId);
      if (dir !== 'up' && capeFrontImg) ctx.drawImage(capeFrontImg, 0, 0, size, size);
      if (headImg) ctx.drawImage(headImg, 0, 0, size, size);
      if (wpnImg) ctx.drawImage(wpnImg, 0, 0, size, size);
      if (dir === 'up' && capeImg) ctx.drawImage(capeImg, 0, 0, size, size);
      if (offImg) ctx.drawImage(offImg, 0, 0, size, size);
      if (auraImg) ctx.drawImage(auraImg, 0, 0, size, size);

      state.composedHero[dir] = cvs;
    });

    const leftCvs = document.createElement('canvas');
    leftCvs.width = size;
    leftCvs.height = size;
    const lCtx = leftCvs.getContext('2d');
    if (state.composedHero.right) {
      lCtx.save();
      lCtx.translate(size, 0);
      lCtx.scale(-1, 1);
      lCtx.drawImage(state.composedHero.right, 0, 0, size, size);
      lCtx.restore();
    }
    state.composedHero.left = leftCvs;
  }

  function drawFallbackHeroShape(ctx, size, heroId) {
    const color = heroId === 'boy' ? '#2563EB' : (heroId === 'girl' ? '#F43F5E' : '#0F766E');
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(size / 2, size * 0.62, size * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.arc(size / 2, size * 0.38, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- 4-bit Autotile 薩爾達離屏地形烘焙 ---------- */
  function bakeZoneTerrain(zoneId) {
    if (!window.U3_MAPS) return;
    const zMap = window.U3_MAPS.getZoneMap(zoneId);
    const pal = zMap.palette;
    const dims = window.U3_MAPS.getZoneDims(zoneId);
    const W = dims.w;
    const H = dims.h;
    const art = getArt();
    const ts = (art.TILESETS && art.TILESETS[zoneId]) || {};

    const cvs = document.createElement('canvas');
    cvs.width = W * DRAW_TILE;
    cvs.height = H * DRAW_TILE;
    const ctx = cvs.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const gImgs = [getLoadedImg(ts.ground_0), getLoadedImg(ts.ground_1), getLoadedImg(ts.ground_2)];
    const pathImg = getLoadedImg(ts.path);
    const wallTopImg = getLoadedImg(ts.wall_top);
    const wallFaceImg = getLoadedImg(ts.wall_face);
    const waterImg = getLoadedImg(ts.water_0);
    const bridgeImg = getLoadedImg(ts.bridge);
    const treeImg = getLoadedImg(ts.tree);
    const portalImg = getLoadedImg(ts.portal);
    const stallImg = getLoadedImg(ts.stall);

    function tileAt(tx, ty) {
      if (tx < 0 || ty < 0 || tx >= W || ty >= H) return '#';
      return zMap.grid[ty].charAt(tx);
    }

    // 1. 基底草地、圓角步道、水面底與 2.5D 岩壁
    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        const ch = tileAt(x, y);
        const sx = x * DRAW_TILE;
        const sy = y * DRAW_TILE;
        const variant = ((x * 7 + y * 13) % 11 === 0) ? 2 : (((x * 3 + y * 5) % 4 === 0) ? 1 : 0);
        const gImg = gImgs[variant] || gImgs[0];

        if (gImg) {
          ctx.drawImage(gImg, sx, sy, DRAW_TILE, DRAW_TILE);
        } else {
          ctx.fillStyle = ((x + y) % 2 === 0) ? pal.ground : pal.groundAlt;
          ctx.fillRect(sx, sy, DRAW_TILE, DRAW_TILE);
        }

        if (ch === ',') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.fillRect(sx + 6, sy + 6, DRAW_TILE - 12, DRAW_TILE - 12);
        }

        if (ch === 'p') {
          // 4-bit Bitmask 圓角步道過渡
          const n = tileAt(x, y - 1) === 'p' || tileAt(x, y - 1) === '=';
          const s = tileAt(x, y + 1) === 'p' || tileAt(x, y + 1) === '=';
          const w = tileAt(x - 1, y) === 'p' || tileAt(x - 1, y) === '=';
          const e = tileAt(x + 1, y) === 'p' || tileAt(x + 1, y) === '=';
          const rTL = (!n && !w) ? 18 : 0;
          const rTR = (!n && !e) ? 18 : 0;
          const rBR = (!s && !e) ? 18 : 0;
          const rBL = (!s && !w) ? 18 : 0;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(sx + (w ? 0 : 4), sy + (n ? 0 : 4), DRAW_TILE - (w ? 0 : 4) - (e ? 0 : 4), DRAW_TILE - (n ? 0 : 4) - (s ? 0 : 4), [rTL, rTR, rBR, rBL]);
          ctx.clip();
          if (pathImg) ctx.drawImage(pathImg, sx, sy, DRAW_TILE, DRAW_TILE);
          else {
            ctx.fillStyle = pal.path;
            ctx.fillRect(sx, sy, DRAW_TILE, DRAW_TILE);
          }
          ctx.restore();
          ctx.strokeStyle = 'rgba(0,0,0,0.18)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sx + (w ? 0 : 4), sy + (n ? 0 : 4), DRAW_TILE - (w ? 0 : 4) - (e ? 0 : 4), DRAW_TILE - (n ? 0 : 4) - (s ? 0 : 4), [rTL, rTR, rBR, rBL]);
          ctx.stroke();
        } else if (ch === '~' || ch === '=') {
          if (waterImg) ctx.drawImage(waterImg, sx, sy, DRAW_TILE, DRAW_TILE);
          else {
            ctx.fillStyle = pal.water;
            ctx.fillRect(sx, sy, DRAW_TILE, DRAW_TILE);
          }
          // 岸邊亮白水沫線
          ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
          ctx.lineWidth = 3;
          if (tileAt(x, y - 1) !== '~' && tileAt(x, y - 1) !== '=') { ctx.beginPath(); ctx.moveTo(sx, sy + 2); ctx.lineTo(sx + DRAW_TILE, sy + 2); ctx.stroke(); }
          if (tileAt(x, y + 1) !== '~' && tileAt(x, y + 1) !== '=') { ctx.beginPath(); ctx.moveTo(sx, sy + DRAW_TILE - 2); ctx.lineTo(sx + DRAW_TILE, sy + DRAW_TILE - 2); ctx.stroke(); }
          if (ch === '=') {
            if (bridgeImg) ctx.drawImage(bridgeImg, sx, sy, DRAW_TILE, DRAW_TILE);
            else {
              ctx.fillStyle = pal.bridge;
              ctx.fillRect(sx, sy + 8, DRAW_TILE, DRAW_TILE - 16);
            }
          }
        } else if (ch === '#') {
          const isFace = y + 1 < H && tileAt(x, y + 1) !== '#';
          const wImg = isFace ? (wallFaceImg || wallTopImg) : wallTopImg;
          if (wImg) ctx.drawImage(wImg, sx, sy, DRAW_TILE, DRAW_TILE);
          else {
            ctx.fillStyle = pal.wall;
            ctx.fillRect(sx, sy, DRAW_TILE, DRAW_TILE);
            if (isFace) {
              ctx.fillStyle = 'rgba(0,0,0,0.28)';
              ctx.fillRect(sx, sy + DRAW_TILE * 0.5, DRAW_TILE, DRAW_TILE * 0.5);
            }
          }
          if (isFace) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
            ctx.fillRect(sx, sy + DRAW_TILE, DRAW_TILE, 12);
          }
        } else if (ch === 'T') {
          if (treeImg) ctx.drawImage(treeImg, sx, sy, DRAW_TILE, DRAW_TILE);
          else {
            ctx.fillStyle = pal.tree;
            ctx.beginPath();
            ctx.arc(sx + DRAW_TILE / 2, sy + DRAW_TILE / 2, DRAW_TILE * 0.38, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (ch === 'P') {
          if (portalImg) ctx.drawImage(portalImg, sx, sy, DRAW_TILE, DRAW_TILE);
          else {
            ctx.fillStyle = pal.portal;
            ctx.beginPath();
            ctx.arc(sx + DRAW_TILE / 2, sy + DRAW_TILE / 2, DRAW_TILE * 0.34, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (ch === 'S') {
          if (stallImg) ctx.drawImage(stallImg, sx, sy, DRAW_TILE, DRAW_TILE);
          else {
            ctx.fillStyle = pal.shop;
            ctx.fillRect(sx + 8, sy + 8, DRAW_TILE - 16, DRAW_TILE - 16);
          }
        }
      }
    }

    state.bakedMapCanvas = cvs;
    state.bakedZoneId = zoneId;
  }

  /* ---------- 存檔打包與載入（v2 多紀錄檔架構） ---------- */
  function buildSlotRecord() {
    return {
      slotId: String(state.activeSlotId || '1'),
      updatedAt: Date.now(),
      heroBuild: {
        heroId: state.heroBuild.heroId,
        stats: {
          pAtk: state.heroBuild.stats.pAtk,
          pHp: state.heroBuild.stats.pHp,
          pFocus: state.heroBuild.stats.pFocus,
          pLuck: state.heroBuild.stats.pLuck
        },
        buildLocked: !!state.heroBuild.buildLocked,
        lockedAt: state.heroBuild.lockedAt || Date.now()
      },
      progress: {
        level: state.level,
        exp: state.exp,
        hp: state.hp,
        coins: state.coins,
        zone: state.zoneId,
        pos: { x: Math.round(state.px * 10) / 10, y: Math.round(state.py * 10) / 10 },
        equipped: cloneEquipMap(state.equipped),
        heroEquipped: {
          zhen: cloneEquipMap(state.heroEquipped && state.heroEquipped.zhen),
          boy: cloneEquipMap(state.heroEquipped && state.heroEquipped.boy),
          girl: cloneEquipMap(state.heroEquipped && state.heroEquipped.girl)
        },
        inventory: state.inventory.slice(),
        defeatedBosses: state.defeatedBosses.slice(),
        finalPhantomsDefeated: Array.isArray(state.finalPhantomsDefeated) ? state.finalPhantomsDefeated.slice() : [],
        finalCheckpointSeg: Math.max(0, Math.min(4, Number(state.finalCheckpointSeg || 0))),
        finalCorridorCleared: !!state.finalCorridorCleared,
        finalBossIntroSeen: !!state.finalBossIntroSeen,
        hellTier: Math.max(0, Number(state.hellTier || 0)),
        openedChests: state.openedChests.slice(),
        droppedEquip: state.droppedEquip ? Object.assign({}, state.droppedEquip) : null,
        lostBossDrops: Array.isArray(state.lostBossDrops) ? state.lostBossDrops.slice() : [],
        equalityGuardUsedZones: Object.assign({}, state.equalityGuardUsedZones || {}),
        readLandmarks: Object.assign({}, state.readLandmarks),
        questionStats: Object.assign({}, state.questionStats),
        slowReadMode: !!state.slowReadMode,
        totalAnswered: state.totalAnswered,
        totalCorrect: state.totalCorrect
      }
    };
  }

  function buildExportPayload() {
    const slotRec = buildSlotRecord();
    return {
      classCode: state.classCode || '607',
      seatNo: state.seatNo,
      pinHash: state.pinHash,
      slotId: slotRec.slotId,
      updatedAt: slotRec.updatedAt,
      heroBuild: slotRec.heroBuild,
      progress: slotRec.progress
    };
  }

  function buildSaveRecord() {
    const cc = state.classCode || '607';
    if (!state.accountRecord || state.accountRecord.seatNo !== state.seatNo || (state.accountRecord.classCode || '607') !== cc) {
      state.accountRecord = window.U3_SAVE
        ? window.U3_SAVE.createEmptyAccount(state.seatNo, state.pinHash, cc)
        : { schemaVersion: 2, classCode: cc, seatNo: state.seatNo, pinHash: state.pinHash, updatedAt: Date.now(), slots: { '1': null, '2': null, '3': null } };
    }
    const sid = String(state.activeSlotId || '1');
    if (!state.accountRecord.slots) state.accountRecord.slots = { '1': null, '2': null, '3': null };
    state.accountRecord.schemaVersion = 2;
    state.accountRecord.classCode = cc;
    state.accountRecord.pinHash = state.pinHash;
    if (state.pinCode) state.accountRecord.pinCode = state.pinCode;
    state.accountRecord.updatedAt = Date.now();
    state.accountRecord.slots[sid] = buildSlotRecord();
    return state.accountRecord;
  }

  function applySlotRecord(rec, seatNo, pinHash, classCode) {
    state.classCode = classCode || state.classCode || '607';
    state.seatNo = seatNo || state.seatNo;
    state.pinHash = pinHash || state.pinHash;
    state.activeSlotId = String((rec && rec.slotId) || state.activeSlotId || '1');
    state.heroBuild = {
      heroId: (rec && rec.heroBuild && rec.heroBuild.heroId) || 'zhen',
      stats: Object.assign({ pAtk: 5, pHp: 5, pFocus: 5, pLuck: 5 }, (rec && rec.heroBuild && rec.heroBuild.stats) || {}),
      buildLocked: !!(rec && rec.heroBuild && rec.heroBuild.buildLocked),
      lockedAt: Number((rec && rec.heroBuild && rec.heroBuild.lockedAt) || Date.now())
    };
    const p = (rec && rec.progress) || {};
    state.level = Math.max(1, Number(p.level || 1));
    state.exp = Math.max(0, Number(p.exp || 0));
    state.magic = 0;
    state.bossBurstUsedIds = {};
    state.correctStreak = 0;
    state.flameStacks = 0;
    state.rockShield = false;
    state.rockShieldReadyMs = 0;
    state.rockQCooldownUntil = 0;
    state.natureAuraTickMs = 0;
    state.hellIncenseCdMap = {};
    state.hellGavelCdMap = {};
    state.hellGavelQCooldownUntil = 0;
    state.hellFxAnims = [];
    state.d2Hydras = [];
    state.d2InfernoDragon = null;
    state.d2LifeStealHearts = [];
    state.d2HealGlowUntil = 0;
    state.d2EmeraldCounterCdUntil = 0;
    state.d2FrostShieldCdMap = {};
    state.d2DragonShieldCdUntil = 0;
    state.d2StormShieldCdUntil = 0;
    state.d2FreezeCdMap = {};
    state.d2SchaeferStunCdMap = {};
    state.waterWaves = [];
    state.recentQIds = [];
    state.heroEquipped = normalizeHeroEquippedMap(p.heroEquipped, p.equipped, state.heroBuild.heroId);
    syncActiveHeroEquippedRef();
    state.lastActiveSetId = getActiveSetId();
    state.hp = Math.min(getMaxHp(), Math.max(10, Number(p.hp || getMaxHp())));
    state.coins = Math.max(0, Number(p.coins || 0));
    if (p.pendingTeacherGrant && Number(p.pendingTeacherGrant.amount || 0) > 0) {
      const gAmt = Math.floor(Number(p.pendingTeacherGrant.amount));
      const gReason = String(p.pendingTeacherGrant.reason || '教師補償');
      setTimeout(function () {
        showToast('🎁 老師已發放補償金幣 +' + gAmt.toLocaleString('zh-TW') + ' 🪙！（' + gReason + '）');
      }, 900);
    }
    state.zoneId = (window.U3_MAPS && window.U3_MAPS.ZONES[p.zone]) ? p.zone : 'zone_1_energy';
    state.px = Number((p.pos && p.pos.x) != null ? p.pos.x : 2);
    state.py = Number((p.pos && p.pos.y) != null ? p.pos.y : 4);
    state.inventory = Array.isArray(p.inventory) ? p.inventory.slice() : [];
    const reclaimedCount = reclaimInactiveHeroEquipment();
    if (reclaimedCount > 0) {
      setTimeout(function () { showToast('🎒 已自動將其他角色身上的 ' + reclaimedCount + ' 件裝備收回背包！'); }, 600);
    }
    state.defeatedBosses = Array.isArray(p.defeatedBosses) ? p.defeatedBosses.slice() : [];
    state.finalPhantomsDefeated = Array.isArray(p.finalPhantomsDefeated) ? p.finalPhantomsDefeated.slice() : [];
    state.finalCheckpointSeg = Math.max(0, Math.min(4, Number(p.finalCheckpointSeg || 0)));
    state.finalCorridorCleared = !!p.finalCorridorCleared;
    state.finalBossIntroSeen = !!p.finalBossIntroSeen;
    state.hellTier = Math.max(0, Number(p.hellTier || 0));
    state.hellSupplyUsedInZone = 0;
    state.hellSupplyCdUntil = 0;
    state.hellUsedFountains = {};
    state.openedChests = Array.isArray(p.openedChests) ? p.openedChests.slice() : [];
    state.droppedEquip = (p.droppedEquip && typeof p.droppedEquip === 'object' && p.droppedEquip.eqId) ? Object.assign({}, p.droppedEquip) : null;
    state.lostBossDrops = Array.isArray(p.lostBossDrops) ? p.lostBossDrops.slice() : [];
    state.equalityGuardUsedZones = Object.assign({}, p.equalityGuardUsedZones || {});
    state.readLandmarks = Object.assign({}, p.readLandmarks || {});
    state.questionStats = Object.assign({}, p.questionStats || {});
    state.slowReadMode = !!p.slowReadMode;
    state.totalAnswered = Number(p.totalAnswered || 0);
    state.totalCorrect = Number(p.totalCorrect || 0);
    if (state.defeatedBosses.indexOf('boss_tech_dragon') !== -1) grantDragonSetRewards(false);
    if (state.defeatedBosses.indexOf('boss_dark_tudigong') !== -1) grantEarthGodStaffReward(false);
    if (state.defeatedBosses.indexOf('boss_unbalanced_scale') !== -1) grantOrderScaleStaffReward(false);
    if (state.defeatedBosses.indexOf('boss_bias_shadow') !== -1) grantEqualityShieldReward(false);
    if (state.defeatedBosses.indexOf('boss_tax_blackhole') !== -1) grantCivicAuraReward(false);
    if (state.defeatedBosses.indexOf('boss_drunk_speedking') !== -1) grantFivePowerGunReward(false);
    if (state.defeatedBosses.indexOf(FINAL_BOSS_ID) !== -1) grantWisdomCrownReward(false);
  }

  function saveProgress(forceCloud) {
    if (!state.started || !window.U3_SAVE) return;
    const rec = buildSaveRecord();
    window.U3_SAVE.saveNowLocal(rec);
    if (forceCloud) window.U3_SAVE.flushCloudSave(rec, true);
  }

  /* ---------- 分區載入：地標、NPC、草叢/木箱、寶箱、巡邏怪物 ---------- */
  function buildZoneLandmarks(zoneId) {
    const zMap = window.U3_MAPS.getZoneMap(zoneId);
    const placements = zMap.landmarkPlacements || [];
    const allLm = listFromCollection(getContent().LANDMARKS).filter(function (l) { return l.zoneId === zoneId; });
    const used = {};

    return placements.map(function (pl, idx) {
      let lm = allLm.find(function (x) { return !used[x.id] && (x.spriteKey === pl.spriteKey || x.id === pl.idHint); });
      if (!lm) lm = allLm.find(function (x) { return !used[x.id]; }) || allLm[idx];
      if (lm) used[lm.id] = true;
      const wTiles = Number((lm && lm.wTiles) || pl.wTiles || 1);
      const hTiles = Number((lm && lm.hTiles) || pl.hTiles || 1);
      const hitboxPadPx = (wTiles <= 1 && hTiles <= 1) ? Number((lm && lm.hitboxPadPx) || 16) : 0;

      return {
        id: (lm && lm.id) || pl.idHint || (zoneId + '_lm_' + idx),
        zoneId: zoneId,
        title: (lm && lm.title) || pl.spriteKey,
        category: (lm && lm.category) || zMap.title,
        summary: (lm && lm.summary) || '課本重點知識設施。',
        pros: (lm && lm.pros) || '帶來生活便利與科技進步。',
        cons: (lm && lm.cons) || '仍須留意環境與倫理挑戰。',
        examTip: (lm && lm.examTip) || '注意比較各項科技優缺點！',
        spriteKey: (lm && lm.spriteKey) || pl.spriteKey,
        segment: (typeof pl.segment === 'number') ? pl.segment : null,
        tileX: pl.tileX,
        tileY: pl.tileY,
        wTiles: wTiles,
        hTiles: hTiles,
        hitboxPadPx: hitboxPadPx
      };
    });
  }

  function buildZoneNpcs(zoneId) {
    const zMap = window.U3_MAPS.getZoneMap(zoneId);
    const allNpcs = listFromCollection(getContent().NPCS);
    return (zMap.npcs || []).map(function (np) {
      const def = allNpcs.find(function (d) { return (d.id === np.id || d.spriteKey === np.spriteKey) && d.zoneId === zoneId; })
        || allNpcs.find(function (d) { return d.id === np.id || d.spriteKey === np.spriteKey; })
        || { id: np.id, name: '科技嚮導', roleTitle: '探索支援', spriteKey: np.spriteKey, portraitKey: np.spriteKey, lines: ['歡迎來到本區！請記得先點擊發光地標複習課本知識喔！'] };
      return {
        id: def.id || np.id,
        name: def.name || np.id,
        roleTitle: def.roleTitle || '',
        spriteKey: def.spriteKey || np.spriteKey,
        portraitKey: def.portraitKey || np.spriteKey,
        lines: Array.isArray(def.lines) ? def.lines : [String(def.lines || '祝你冒險順利！')],
        x: np.x,
        y: np.y
      };
    });
  }

  function hasWantedWrongInZone(zoneId) {
    const qs = window.U3_QUESTIONS || [];
    return qs.some(function (q) {
      const st = state.questionStats[q.id];
      return q.zoneId === zoneId && st && st.wrong > 0 && st.streak < 2;
    });
  }

  function spawnZoneMonsters(zoneId) {
    const zMap = window.U3_MAPS.getZoneMap(zoneId);
    const mobs = listFromCollection(getContent().MONSTERS).filter(function (m) { return m.zoneId === zoneId && !m.isBoss; });
    const boss = listFromCollection(getContent().BOSSES).find(function (b) { return b.zoneId === zoneId; })
      || listFromCollection(getContent().MONSTERS).find(function (m) { return m.zoneId === zoneId && m.isBoss; });
    const basicDefs = listFromCollection(getContent().BASIC_MOBS);

    const wantedAvailable = hasWantedWrongInZone(zoneId);
    let wantedAssigned = false;

    const allBossDefs = listFromCollection(getContent().BOSSES).concat(listFromCollection(getContent().FINAL_PHANTOMS));
    const quizList = (zMap.monsterSpawns || []).map(function (sp, idx) {
      if (sp.isBoss) {
        const spBoss = sp.bossId ? (allBossDefs.find(function (b) { return b.id === sp.bossId; }) || boss) : boss;
        if (!spBoss) return null;
        const alreadyDefeated = spBoss.phantom
          ? (Array.isArray(state.finalPhantomsDefeated) && state.finalPhantomsDefeated.indexOf(spBoss.id) !== -1)
          : state.defeatedBosses.indexOf(spBoss.id) !== -1;
        const bossScale = (state.hellTier || 0) > 0 ? (1 + Number(state.hellTier || 0) * 0.35) : 1;
        const scaledBossHp = Math.max(10, Math.round(Number(spBoss.hp || 160) * bossScale));
        return {
          uid: spBoss.id + '_boss',
          def: spBoss,
          x: sp.x, y: sp.y,
          spawnX: sp.x, spawnY: sp.y,
          hp: scaledBossHp,
          maxHp: scaledBossHp,
          isBoss: true,
          noQuiz: false,
          isRanged: false,
          defeated: spBoss.phantom
            ? alreadyDefeated
            : (((state.hellTier || 0) > 0 && spBoss.id !== FINAL_BOSS_ID) ? false : (alreadyDefeated && !bossNeedsDropRecovery(spBoss.id))),
          isWanted: false,
          segment: (typeof sp.segment === 'number') ? sp.segment : null,
          safeLeftX: (typeof sp.segment === 'number') ? (sp.segment * 24 + 3) : 4,
          phase: 1,
          dkWaves: 0,
          dkSafeX: 12,
          patrolRadius: spBoss.id === FINAL_BOSS_ID ? 0.5 : ((spBoss.id === 'boss_tech_dragon' || spBoss.baseBossId === 'boss_tech_dragon') ? 0.55 : 0.9),
          patrolAngle: idx * 1.3,
          pauseUntil: 0,
          knockVx: 0, knockVy: 0, knockUntil: 0, flashUntil: 0, slowUntil: 0, stunUntil: 0, dashUntil: 0, dashVx: 0, dashVy: 0, drunkAtkCycle: 0, drunkAtk: 0,
          shootCooldownUntil: performance.now() + 2400,
          aimWarnUntil: 0,
          aimAngle: 0,
          lockX: 0,
          lockY: 0,
          aimType: null,
          civicStreak: 0,
          civicCoinBonus: false
        };
      }
      const def = sp.monsterId
        ? (listFromCollection(getContent().MONSTERS).find(function (mm) { return mm.id === sp.monsterId; }) || mobs[sp.slotIndex % Math.max(1, mobs.length)] || mobs[0])
        : (mobs[sp.slotIndex % Math.max(1, mobs.length)] || mobs[0]);
      if (!def) return null;
      const isWanted = wantedAvailable && !wantedAssigned;
      if (isWanted) wantedAssigned = true;
      const mHp = Number(def.hp || 50);
      return {
        uid: zoneId + '_m_' + idx,
        def: def,
        x: sp.x, y: sp.y,
        spawnX: sp.x, spawnY: sp.y,
        hp: mHp,
        maxHp: mHp,
        isBoss: false,
        noQuiz: false,
        isRanged: false,
        defeated: false,
        isWanted: isWanted,
        segment: (typeof sp.segment === 'number') ? sp.segment : null,
        patrolRadius: 2.2,
        patrolAngle: idx * 1.7,
        pauseUntil: 0,
        knockVx: 0, knockVy: 0, knockUntil: 0, flashUntil: 0, slowUntil: 0, stunUntil: 0, dashUntil: 0, dashVx: 0, dashVy: 0, drunkAtkCycle: 0, drunkAtk: 0,
        civicStreak: 0,
        civicCoinBonus: false
      };
    }).filter(Boolean);

    const nowMs = performance.now();
    const hellTier = Math.max(0, Number(state.hellTier || 0));
    const hellMobHpScale = hellTier > 0 ? (1 + Math.min(1.5, hellTier * 0.3)) : 1;
    function buildBasicMobObj(def, x, y, idxTag) {
      const mHp = Math.max(10, Math.round(Number(def.hp || 45) * hellMobHpScale));
      return {
        uid: zoneId + '_bm_' + idxTag,
        def: def,
        x: x, y: y,
        spawnX: x, spawnY: y,
        hp: mHp,
        maxHp: mHp,
        isBoss: false,
        noQuiz: true,
        isRanged: !!def.isRanged,
        defeated: false,
        isWanted: false,
        segment: null,
        patrolRadius: 1.8,
        patrolAngle: (typeof idxTag === 'number' ? idxTag : 1) * 2.1,
        pauseUntil: 0,
        knockVx: 0, knockVy: 0, knockUntil: 0, flashUntil: 0, slowUntil: 0, stunUntil: 0, dashUntil: 0, dashVx: 0, dashVy: 0, drunkAtkCycle: 0, drunkAtk: 0,
        shootCooldownUntil: nowMs + 1400 + ((typeof idxTag === 'number' ? idxTag : 1) % 6) * 450,
        aimWarnUntil: 0,
        aimAngle: 0
      };
    }

    const basicList = (zMap.basicMobSpawns || []).map(function (sp, idx) {
      const def = basicDefs.find(function (b) { return b.id === sp.mobId; }) || basicDefs[0];
      if (!def) return null;
      const obj = buildBasicMobObj(def, sp.x, sp.y, idx);
      obj.segment = (typeof sp.segment === 'number') ? sp.segment : null;
      return obj;
    }).filter(Boolean);

    if (hellTier > 0 && zoneId !== 'zone_final_boss') {
      const HELL_POOL_BY_ZONE = {
        zone_1_energy: ['mon_hell_electric_slime', 'mon_hell_smog_wisp', 'mon_hell_iron_goblin'],
        zone_2_biotech: ['mon_hell_smog_wisp', 'mon_hell_iron_goblin', 'mon_hell_bomb_drone'],
        zone_3_media: ['mon_hell_dual_gunner', 'mon_hell_electric_slime', 'mon_hell_iron_goblin'],
        zone_4_ai_sec: ['mon_hell_bomb_drone', 'mon_hell_dual_gunner', 'mon_hell_electric_slime']
      };
      const poolIds = HELL_POOL_BY_ZONE[zoneId] || ['mon_hell_electric_slime', 'mon_hell_iron_goblin', 'mon_hell_smog_wisp', 'mon_hell_dual_gunner', 'mon_hell_bomb_drone'];
      const extraCount = Math.min(12, hellTier * 2);
      const anchors = (zMap.basicMobSpawns || []).concat((zMap.monsterSpawns || []).filter(function (sp) { return !sp.isBoss; }));
      const fallbackAnchor = (zMap.spawnPoints && zMap.spawnPoints.spawn) || { x: 10, y: 7 };
      const offsets = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 1], [-2, -1], [1, -2], [-1, 2], [2, -1], [-2, 1]];
      for (let ei = 0; ei < extraCount; ei += 1) {
        const mobId = poolIds[ei % poolIds.length];
        const def = basicDefs.find(function (b) { return b.id === mobId; });
        if (!def) continue;
        const anc = anchors.length ? anchors[(ei * 3 + 1) % anchors.length] : fallbackAnchor;
        let sx = anc.x;
        let sy = anc.y;
        for (let oi = 0; oi < offsets.length; oi += 1) {
          const off = offsets[(ei + oi) % offsets.length];
          const tx = Math.round(anc.x + off[0]);
          const ty = Math.round(anc.y + off[1]);
          if (window.U3_MAPS.isTileWalkable(zoneId, tx, ty) && !isLandmarkTile(tx, ty) && !isClosedGateTile(tx, ty)) {
            const dSpawn = Math.hypot(tx - fallbackAnchor.x, ty - fallbackAnchor.y);
            if (dSpawn >= 2.8) { sx = tx; sy = ty; break; }
          }
        }
        basicList.push(buildBasicMobObj(def, sx, sy, 100 + ei));
      }
    }

    return quizList.concat(basicList);
  }

  function enterZone(zoneId, spawnMode) {
    const zMap = window.U3_MAPS.getZoneMap(zoneId);
    const zDef = getZoneDef(zoneId);
    state.zoneId = zMap.id;
    state.endingGateLatch = false;
    state.hellSupplyUsedInZone = 0;
    state.hellUsedFountains = {};
    state.fivePowerBursts = [];
    state.waterWaves = [];
    delete state.bossShieldUnlockedZone[zMap.id];
    // 通關後重進長廊：自由複習模式（幻影重生、獎勵不重複發放）
    if (zMap.id === 'zone_final_corridor' && state.defeatedBosses.indexOf(FINAL_BOSS_ID) !== -1 && spawnMode !== 'return') {
      state.finalPhantomsDefeated = [];
      state.finalCheckpointSeg = 0;
      setTimeout(function () { showToast('🔁 自由複習模式：十隻魔王幻影已重生，陪你再次總複習！'); }, 600);
    }
    let pt = spawnMode === 'return' ? zMap.returnSpawn : zMap.spawn;
    if (zMap.id === 'zone_final_corridor' && spawnMode !== 'return' && Number(state.finalCheckpointSeg || 0) > 0) {
      pt = getCorridorCheckpointPos();
    }
    state.px = pt.x;
    state.py = pt.y;
    state.stepProtectUntil = Date.now() + 1200;
    state.keysDown = {};
    state.joyVec = { x: 0, y: 0 };
    state.tapNudge = null;
    state.invulnUntil = performance.now() + 1500;
    state.lockedPortalLatch = null;
    state.drops = [];
    state.projectiles = [];
    clearEnemyAttacks();
    state.particles = [];
    state.ripples = [];
    state.floatTexts = [];
    state.zoneLandmarks = buildZoneLandmarks(zMap.id);
    state.zoneNpcs = buildZoneNpcs(zMap.id);
    state.zoneProps = (zMap.props || []).map(function (p) { return { id: p.id, type: p.type, x: p.x, y: p.y, cut: false }; });
    state.zoneChests = (zMap.chests || []).map(function (c) {
      return { id: c.id, x: c.x, y: c.y, coins: c.coins || 35, opened: state.openedChests.indexOf(c.id) !== -1 };
    });
    clearAllCivicBattleStates();
    state.zoneMonsters = spawnZoneMonsters(zMap.id);
    ensureHeroUnstuck();
    bakeZoneTerrain(zMap.id);

    const banner = document.getElementById('zoneBannerOverlay');
    if (banner) {
      banner.textContent = ((state.hellTier || 0) > 0 ? ('🔥【地獄級 ' + state.hellTier + '】') : '') + '📍 ' + zDef.name + (zDef.subtitle ? ' — ' + zDef.subtitle : '');
      banner.style.whiteSpace = 'normal';
      banner.style.textAlign = 'center';
      banner.style.maxWidth = '92vw';
      banner.style.boxSizing = 'border-box';
      banner.style.fontSize = banner.textContent.length > 22 ? '0.95rem' : '';
      banner.classList.remove('hidden');
      clearTimeout(banner._t);
      banner._t = setTimeout(function () { banner.classList.add('hidden'); }, 2600);
    }
    updateHud();
    saveProgress(true);
    if (zMap.id === 'zone_final_boss' && state.defeatedBosses.indexOf(FINAL_BOSS_ID) === -1) {
      if (!state.finalBossIntroSeen) {
        state.finalBossIntroSeen = true;
        saveProgress(true);
        setTimeout(function () { openFinalBossIntroDialog(); }, 500);
      } else {
        setTimeout(function () { showToast('🌑 暗黑知識就在前方！需要整備可從左側傳送門回長廊補給。'); }, 500);
      }
    }
  }

  function getZoneReadCount(zoneId) {
    const lms = state.zoneId === zoneId ? state.zoneLandmarks : buildZoneLandmarks(zoneId);
    return lms.filter(function (l) { return !!state.readLandmarks[l.id]; }).length;
  }

  /* ---------- 最終試煉（試煉長廊＋魔王房間）輔助 ---------- */
  const FINAL_SEGMENT_OLD_ZONES = [
    ['zone_1_energy', 'zone_2_biotech'],
    ['zone_3_media', 'zone_4_ai_sec'],
    ['zone_5_future', 'zone_4_1_customs'],
    ['zone_4_2_law', 'zone_4_3_constitution'],
    ['zone_4_4_tax', 'zone_4_5_democracy']
  ];

  function isFinalCorridor() { return state.zoneId === 'zone_final_corridor'; }
  function isFinalBossRoom() { return state.zoneId === 'zone_final_boss'; }
  function getPlayerSegment() {
    if (!isFinalCorridor()) return null;
    return Math.max(0, Math.min(4, Math.floor(state.px / 24)));
  }
  function getSegmentOfX(x) {
    return Math.max(0, Math.min(4, Math.floor(Number(x || 0) / 24)));
  }
  function finalPhantomIdsOfSegment(seg) {
    return listFromCollection(getContent().FINAL_PHANTOMS).filter(function (p) { return p.segment === seg; }).map(function (p) { return p.id; });
  }
  function isSegmentCleared(seg) {
    const ids = finalPhantomIdsOfSegment(seg);
    if (!ids.length) return false;
    const done = Array.isArray(state.finalPhantomsDefeated) ? state.finalPhantomsDefeated : [];
    return ids.every(function (id) { return done.indexOf(id) !== -1; });
  }
  function allFinalPhantomsDefeated() {
    const all = listFromCollection(getContent().FINAL_PHANTOMS);
    if (!all.length) return false;
    const done = Array.isArray(state.finalPhantomsDefeated) ? state.finalPhantomsDefeated : [];
    return all.every(function (p) { return done.indexOf(p.id) !== -1; });
  }
  function isFinalGateOpen(seg) {
    if (state.defeatedBosses.indexOf(FINAL_BOSS_ID) !== -1 && state.finalCorridorCleared) return isSegmentCleared(seg);
    return isSegmentCleared(seg);
  }
  function isClosedGateTile(tx, ty) {
    if (!isFinalCorridor()) return false;
    const zMap = window.U3_MAPS.getZoneMap(state.zoneId);
    return (zMap.gates || []).some(function (g) { return g.x === tx && g.y === ty && !isFinalGateOpen(g.segment); });
  }
  function getFinalProgress() {
    const total = 12;
    let done = state.defeatedBosses.length;
    if (state.finalCorridorCleared || allFinalPhantomsDefeated()) done += 1;
    return { done: Math.min(total, done), total: total };
  }
  function getEqualityGuardKey(zoneId, deathX) {
    if (zoneId === 'zone_final_corridor') return zoneId + '_s' + getSegmentOfX(deathX);
    return zoneId;
  }
  function getCorridorCheckpointPos() {
    const zMap = window.U3_MAPS.getZoneMap('zone_final_corridor');
    const seg = Math.max(0, Math.min(4, Number(state.finalCheckpointSeg || 0)));
    const spot = (zMap.restSpots || []).find(function (r) { return r.segment === seg; });
    if (spot) return { x: spot.x, y: spot.y - 1 };
    return { x: zMap.spawn.x, y: zMap.spawn.y };
  }
  function advanceFinalCheckpoint(seg) {
    if (seg > Number(state.finalCheckpointSeg || 0)) state.finalCheckpointSeg = seg;
  }

  function getBossShieldStatus(monObj) {
    const seg = (monObj && typeof monObj.segment === 'number') ? monObj.segment : null;
    const mons = (Array.isArray(state.zoneMonsters) ? state.zoneMonsters : []).filter(function (m) {
      return seg === null || (m && m.segment === seg);
    });
    const lms = (Array.isArray(state.zoneLandmarks) ? state.zoneLandmarks : []).filter(function (lm) {
      return seg === null || (lm && lm.segment === seg);
    });
    const remainingMobs = mons.filter(function (m) { return m && !m.isBoss && !m.defeated; }).length;
    const totalMobs = mons.filter(function (m) { return m && !m.isBoss; }).length;
    const remainingLandmarks = lms.filter(function (lm) { return lm && !state.readLandmarks[lm.id]; }).length;
    const totalLandmarks = lms.length;
    return {
      shielded: remainingMobs > 0 || remainingLandmarks > 0,
      remainingMobs: remainingMobs,
      totalMobs: totalMobs,
      remainingLandmarks: remainingLandmarks,
      totalLandmarks: totalLandmarks,
      readLandmarks: totalLandmarks - remainingLandmarks
    };
  }

  function handleBlockedBossShield(monObj) {
    if (!monObj) return;
    const nowMs = performance.now();
    const sh = getBossShieldStatus(monObj);
    monObj.shieldFlashUntil = nowMs + 280;
    AudioEngine.playShieldBlock();
    spawnFloatText(monObj.x, monObj.y - 0.75, '🛡️ 防護罩！', '#38BDF8');
    for (let k = 0; k < 6; k += 1) {
      const ang = (Math.PI * 2 * k) / 6;
      state.particles.push({
        x: monObj.x + Math.cos(ang) * 0.5,
        y: monObj.y + Math.sin(ang) * 0.5,
        vx: Math.cos(ang) * 2.8,
        vy: Math.sin(ang) * 2.8 - 0.6,
        color: k % 2 === 0 ? '#38BDF8' : '#FACC15',
        until: nowMs + 320
      });
    }
    if (nowMs - (state.lastShieldToastMs || 0) >= 1200) {
      state.lastShieldToastMs = nowMs;
      const segLabel = (monObj && typeof monObj.segment === 'number') ? ('第' + (monObj.segment + 1) + '段') : '本區';
      showToast('🛡️ 魔王防護罩啟動中！' + segLabel + '尚餘 ' + sh.remainingMobs + ' 隻小怪、' + sh.remainingLandmarks + ' 座資訊地標未完成！');
    }
  }

  function checkAndAnnounceBossShieldBreak(monObj) {
    const seg = (monObj && typeof monObj.segment === 'number') ? monObj.segment : (isFinalCorridor() ? getPlayerSegment() : null);
    const bossAlive = (state.zoneMonsters || []).some(function (m) {
      return m && m.isBoss && !m.defeated && (seg === null || m.segment === seg);
    });
    if (!bossAlive) return;
    const sh = getBossShieldStatus(seg === null ? null : { segment: seg });
    const unlockKey = seg === null ? state.zoneId : (state.zoneId + '_s' + seg);
    if (!sh.shielded && !state.bossShieldUnlockedZone[unlockKey]) {
      state.bossShieldUnlockedZone[unlockKey] = true;
      AudioEngine.playVictory();
      showToast(seg === null ? '💥 魔王防護罩已解除！快去挑戰本區魔王！' : ('💥 第' + (seg + 1) + '段魔王幻影防護罩已解除！快去挑戰幻影！'));
    }
  }

  /* ---------- 經典薩爾達風愛心 HUD 更新 ---------- */
  function renderHeartsHUD() {
    const container = document.getElementById('heartsContainer');
    if (!container) return;
    const maxHp = getMaxHp();
    const totalHearts = Math.max(4, Math.ceil(maxHp / 20));
    let html = '';
    for (let i = 0; i < totalHearts; i += 1) {
      const rem = state.hp - i * 20;
      if (rem >= 20) {
        html += '<svg class="z-heart" viewBox="0 0 24 22"><path d="M12 21s-9-5.8-9-12.4C3 4.8 6 2 9.2 2c1.8 0 3.2 1 2.8 1 .4 0 1-.9 2.8-1C18 2 21 4.8 21 8.6 21 15.2 12 21 12 21z" fill="#EF4444" stroke="#FEF2F2" stroke-width="1.6"/><circle cx="7.5" cy="7" r="1.6" fill="#FCA5A5"/></svg>';
      } else if (rem > 0) {
        html += '<svg class="z-heart" viewBox="0 0 24 22"><defs><clipPath id="lh' + i + '"><rect x="0" y="0" width="12" height="22"/></clipPath></defs><path d="M12 21s-9-5.8-9-12.4C3 4.8 6 2 9.2 2c1.8 0 3.2 1 2.8 1 .4 0 1-.9 2.8-1C18 2 21 4.8 21 8.6 21 15.2 12 21 12 21z" fill="#1E293B" stroke="#94A3B8" stroke-width="1.5"/><path d="M12 21s-9-5.8-9-12.4C3 4.8 6 2 9.2 2c1.8 0 3.2 1 2.8 1 .4 0 1-.9 2.8-1C18 2 21 4.8 21 8.6 21 15.2 12 21 12 21z" fill="#EF4444" clip-path="url(#lh' + i + ')"/></svg>';
      } else {
        html += '<svg class="z-heart" viewBox="0 0 24 22"><path d="M12 21s-9-5.8-9-12.4C3 4.8 6 2 9.2 2c1.8 0 3.2 1 2.8 1 .4 0 1-.9 2.8-1C18 2 21 4.8 21 8.6 21 15.2 12 21 12 21z" fill="#1E293B" stroke="#64748B" stroke-width="1.5"/></svg>';
      }
    }
    container.innerHTML = html;
    const lifeBox = container.closest('.zelda-hud-life');
    if (lifeBox) lifeBox.classList.toggle('is-critical', state.hp <= 20);
  }

  function updateHud() {
    const zDef = getZoneDef(state.zoneId);
    const zonePill = document.getElementById('zonePill');
    const levelPill = document.getElementById('levelPill');
    const coinPill = document.getElementById('coinPill');
    const keyPill = document.getElementById('keyPill');
    const bossPill = document.getElementById('bossProgressPill');
    if (zonePill) {
      zonePill.textContent = ((state.hellTier || 0) > 0 ? ('🔥地獄級' + state.hellTier + '｜') : '') + '📍 ' + zDef.name + (state.defeatedBosses.indexOf(FINAL_BOSS_ID) !== -1 ? '・👑知識守護者' : '');
    }
    if (levelPill) levelPill.textContent = 'Lv.' + state.level;
    const needExp = getExpToNext(state.level);
    const curExp = Math.max(0, Math.floor(Number(state.exp || 0)));
    const expPct = Math.min(100, Math.max(0, Math.round((curExp / Math.max(1, needExp)) * 100)));
    const expFill = document.getElementById('expBarFill');
    const expVal = document.getElementById('expValueText');
    const lvlBox = document.getElementById('levelCounterBox');
    if (expFill) expFill.style.width = expPct + '%';
    if (expVal) expVal.textContent = curExp + '/' + needExp;
    if (lvlBox) lvlBox.title = '目前等級 Lv.' + state.level + '（升級經驗 ' + curExp + ' / ' + needExp + '，尚需 ' + Math.max(0, needExp - curExp) + ' EXP）';
    if (coinPill) coinPill.textContent = String(state.coins);

    const hudSeg = isFinalCorridor() ? getPlayerSegment() : null;
    const sh = getBossShieldStatus(hudSeg === null ? null : { segment: hudSeg });
    const totalZoneLm = sh.totalLandmarks || Number(zDef.requiredLandmarks || 2);
    const curRead = sh.readLandmarks;
    if (keyPill) {
      const zoneBossDone = state.defeatedBosses.indexOf(zDef.bossId) !== -1;
      if (isFinalBossRoom()) {
        const dkMon = (state.zoneMonsters || []).find(function (m) { return m && isFinalBossMonster(m); });
        keyPill.textContent = zoneBossDone ? '已通關・知識守護者' : ('魔王房間・第' + ((dkMon && dkMon.phase) || 1) + '階段');
        const keyTitle = zoneBossDone ? '已擊敗暗黑知識，獲得稱號「知識守護者」！' : '最終決戰：三階段戰鬥，碎片雨時躲進綠色安全區！';
        keyPill.title = keyTitle;
        if (keyPill.parentElement) keyPill.parentElement.title = keyTitle;
      } else if (hudSeg !== null) {
        const segDone = isSegmentCleared(hudSeg);
        keyPill.textContent = '第' + (hudSeg + 1) + '段 ' + curRead + '/' + totalZoneLm + (segDone ? '·本段完成' : (sh.remainingMobs > 0 ? ('·剩' + sh.remainingMobs + '怪') : (sh.remainingLandmarks === 0 ? '·解封' : '')));
        const keyTitle = '試煉長廊第' + (hudSeg + 1) + '段：回憶地標已讀 ' + curRead + '/' + totalZoneLm + '，本段尚餘小怪 ' + sh.remainingMobs + ' 隻（讀完地標＋清除本段小怪即解除幻影防護罩；擊敗本段 2 隻幻影開門）';
        keyPill.title = keyTitle;
        if (keyPill.parentElement) keyPill.parentElement.title = keyTitle;
      } else {
        keyPill.textContent = curRead + '/' + totalZoneLm + (zoneBossDone ? '·已通關' : (sh.remainingMobs > 0 ? ('·剩' + sh.remainingMobs + '怪') : (sh.remainingLandmarks === 0 ? '·解封' : '')));
        const keyTitle = '地標資訊已讀 ' + curRead + '/' + totalZoneLm + '，地圖尚餘小怪 ' + sh.remainingMobs + ' 隻（讀完 ' + totalZoneLm + ' 座地標＋清除小怪即解除魔王防護罩）';
        keyPill.title = keyTitle;
        if (keyPill.parentElement) keyPill.parentElement.title = keyTitle;
      }
    }
    if (bossPill) {
      const fp = getFinalProgress();
      const hellPrefix = (state.hellTier || 0) > 0 ? ('🔥地獄級' + state.hellTier + ' · ') : '';
      bossPill.textContent = hellPrefix + '👑 ' + fp.done + '/' + fp.total + '區';
    }

    const maxHp = getMaxHp();
    const hpVal = document.getElementById('hpValueText');
    if (hpVal) {
      const hMul = getHellHealMultiplier();
      if ((state.hellTier || 0) > 0) {
        const cutPct = Math.round((1 - hMul) * 100);
        hpVal.textContent = state.hp + ' / ' + maxHp + ' · 🩸-' + cutPct + '%';
        hpVal.title = '地獄級 ' + state.hellTier + ' 減療詛咒：戰鬥與補給回血效率僅 ' + Math.round(hMul * 100) + '%';
      } else {
        hpVal.textContent = state.hp + ' / ' + maxHp;
        hpVal.title = '';
      }
    }
    renderHeartsHUD();

    const healBtnEl = document.getElementById('quickHealBtn');
    const healProxyEl = document.querySelector('[data-proxy-target="quickHealBtn"]');
    const isHellNow = (state.hellTier || 0) > 0;
    let supplyLabel = '🔋 補給 (25🪙)';
    let supplyTitle = '花費 25 金幣恢復 40 體力';
    let supplyDisabled = false;
    if (isHellNow) {
      const maxUses = getSupplyHealMaxPerZone();
      const usedUses = Number(state.hellSupplyUsedInZone || 0);
      const remUses = Math.max(0, maxUses - usedUses);
      const cost = getSupplyHealCost();
      const nowH = performance.now();
      const cdLeftMs = Math.max(0, (state.hellSupplyCdUntil || 0) - nowH);
      if (remUses <= 0) {
        supplyLabel = '🩸 補給 (0/' + maxUses + ')';
        supplyTitle = '地獄級每區限補給 ' + maxUses + ' 次，已用盡';
        supplyDisabled = true;
      } else if (cdLeftMs > 0) {
        const cdSec = Math.ceil(cdLeftMs / 1000);
        supplyLabel = '⏳ 補給 ' + cdSec + 's';
        supplyTitle = '地獄級補給冷卻中（剩餘 ' + cdSec + ' 秒，本區剩 ' + remUses + '/' + maxUses + ' 次）';
        supplyDisabled = true;
      } else {
        supplyLabel = '🔋 補給 ' + cost + '🪙 (' + remUses + '/' + maxUses + ')';
        supplyTitle = '地獄級 ' + state.hellTier + '：花費 ' + cost + ' 金幣回復 +' + scaleHellHeal(40) + ' HP（每區限 ' + maxUses + ' 次，冷卻 25 秒）';
      }
    }
    [healBtnEl, healProxyEl].forEach(function (el) {
      if (!el) return;
      el.textContent = supplyLabel;
      el.title = supplyTitle;
      el.classList.toggle('is-cooldown', supplyDisabled);
    });

    const magicPct = Math.min(100, Math.max(0, Math.floor(Number(state.magic || 0))));
    const magicReady = magicPct >= 100;
    const mFill = document.getElementById('magicBarFill');
    const mVal = document.getElementById('magicValueText');
    const mBox = document.getElementById('hudMagicBox');
    const mBtn = document.getElementById('magicBurstBtn');
    if (mFill) mFill.style.width = magicPct + '%';
    if (mVal) mVal.textContent = magicReady ? '100% 就緒!' : (magicPct + '%');
    if (mBox) mBox.classList.toggle('is-ready', magicReady);
    if (mBtn) {
      mBtn.disabled = !magicReady;
      mBtn.classList.toggle('is-ready', magicReady);
      mBtn.textContent = magicReady ? (hasBlackDragonSkill() ? '🐉 施放黑龍波 (Q)' : '⚡ 施放聚氣衝擊波 (Q)') : ('⚡ 聚氣必殺 ' + magicPct + '%');
    }

    const wIcon = document.getElementById('hudWeaponIcon');
    if (wIcon) {
      const art = getArt();
      const wId = state.equipped.weapon;
      const iconKey = wId || 'starter';
      const iconImg = art.EQUIP_ICONS && art.EQUIP_ICONS[iconKey];
      const swingSrc = art.WEAPON_SWING_SPRITES && (wId ? art.WEAPON_SWING_SPRITES[wId] : art.WEAPON_SWING_SPRITES.starter);
      const eqSrc = wId && art.EQUIP_LAYERS && art.EQUIP_LAYERS[wId] ? art.EQUIP_LAYERS[wId].down : '';
      const finalSrc = iconImg || swingSrc || eqSrc;
      wIcon.innerHTML = finalSrc ? '<img src="' + escapeHtml(finalSrc) + '" alt="">' : '🗡️';
      const box = document.getElementById('hudSkillBox');
      if (box) box.title = wId ? (getEquipDef(wId)?.name || '已裝備武器') : '數位初心短劍（預設武器）';
    }

    const totalRead = Object.keys(state.readLandmarks).length;
    const totalLm = Math.max(14, listFromCollection(getContent().LANDMARKS).length);
    const codexBtn = document.getElementById('openCodexBtn');
    if (codexBtn) codexBtn.textContent = '📖 圖鑑 (' + totalRead + '/' + totalLm + ')';
  }

  /* ---------- Canvas 動態解析度（手機直式自動貼合容器比例，消除黑邊）與座標反算 ---------- */
  function syncCanvasResolution(canvas) {
    if (!canvas || !window.U3_MAPS) return;
    const isPortraitPhone = window.innerWidth <= 719 && window.innerHeight > window.innerWidth;
    let targetW = 1280;
    let targetH = 800;
    if (isPortraitPhone) {
      const rect = canvas.getBoundingClientRect();
      const zoneDims = window.U3_MAPS.getZoneDims(state.zoneId);
      const maxMapW = zoneDims.w * DRAW_TILE;
      const maxMapH = zoneDims.h * DRAW_TILE;
      if (rect.width >= 120 && rect.height >= 120) {
        const aspect = rect.width / rect.height;
        const baseH = 920;
        targetH = Math.min(maxMapH, Math.max(640, baseH));
        targetW = Math.min(maxMapW, Math.max(640, Math.round(targetH * aspect)));
      } else {
        targetW = 860;
        targetH = 920;
      }
    }
    CANVAS_W = targetW;
    CANVAS_H = targetH;
    CANVAS_DPR = Math.min(window.devicePixelRatio || 1, 2);
    const backingW = Math.round(CANVAS_W * CANVAS_DPR);
    const backingH = Math.round(CANVAS_H * CANVAS_DPR);
    if (canvas.width !== backingW) canvas.width = backingW;
    if (canvas.height !== backingH) canvas.height = backingH;
  }

  function clientToCanvasCoords(canvas, clientX, clientY) {
    syncCanvasResolution(canvas);
    const rect = canvas.getBoundingClientRect();
    const canvasRatio = CANVAS_W / CANVAS_H;
    const rectRatio = rect.width / Math.max(1, rect.height);
    let drawW = rect.width;
    let drawH = rect.height;
    let offsetX = 0;
    let offsetY = 0;
    if (rectRatio > canvasRatio) {
      drawW = rect.height * canvasRatio;
      offsetX = (rect.width - drawW) / 2;
    } else {
      drawH = rect.width / canvasRatio;
      offsetY = (rect.height - drawH) / 2;
    }
    return {
      x: ((clientX - rect.left - offsetX) / Math.max(1, drawW)) * CANVAS_W,
      y: ((clientY - rect.top - offsetY) / Math.max(1, drawH)) * CANVAS_H
    };
  }

  function getCameraPos(visX, visY) {
    const viewW = CANVAS_W / DRAW_TILE;
    const viewH = CANVAS_H / DRAW_TILE;
    const dims = window.U3_MAPS.getZoneDims(state.zoneId);
    const camX = Math.max(0, Math.min(dims.w - viewW, visX - viewW / 2 + 0.5));
    const camY = Math.max(0, Math.min(dims.h - viewH, visY - viewH / 2 + 0.5));
    return { camX: camX, camY: camY };
  }

  function hitTestLandmarkAtClient(canvas, clientX, clientY) {
    const pt = clientToCanvasCoords(canvas, clientX, clientY);
    if (pt.x < 0 || pt.x > CANVAS_W || pt.y < 0 || pt.y > CANVAS_H) return null;
    const cam = getCameraPos(state.px, state.py);
    const wx = pt.x / DRAW_TILE + cam.camX;
    const wy = pt.y / DRAW_TILE + cam.camY;

    const hits = state.zoneLandmarks.filter(function (lm) {
      const pad = lm.hitboxPadPx / DRAW_TILE;
      return wx >= lm.tileX - pad && wx <= lm.tileX + lm.wTiles + pad &&
        wy >= lm.tileY - pad && wy <= lm.tileY + lm.hTiles + pad;
    });
    if (!hits.length) return null;
    hits.sort(function (a, b) { return (b.tileY + b.hTiles) - (a.tileY + a.hTiles); });
    return hits[0];
  }

  function findNearbyInteractable() {
    // 收集身旁所有候選互動物件（NPC、寶箱、補給攤、知識地標），依距離最近優先回傳
    const candidates = [];
    state.zoneNpcs.forEach(function (n) {
      const dist = Math.hypot(state.px - n.x, state.py - n.y);
      if (dist <= 1.35) candidates.push({ type: 'npc', target: n, dist: dist });
    });

    state.zoneChests.forEach(function (c) {
      if (c.opened) return;
      const dist = Math.hypot(state.px - c.x, state.py - c.y);
      if (dist <= 1.35) candidates.push({ type: 'chest', target: c, dist: dist });
    });

    const zMap = window.U3_MAPS.getZoneMap(state.zoneId);
    if (zMap.shopSpot) {
      const dist = Math.hypot(state.px - zMap.shopSpot.x, state.py - zMap.shopSpot.y);
      if (dist <= 1.35) candidates.push({ type: 'shop', target: zMap.shopSpot, dist: dist });
    }
    (zMap.shopSpots || []).forEach(function (sp) {
      const dist = Math.hypot(state.px - sp.x, state.py - sp.y);
      if (dist <= 1.35) candidates.push({ type: 'shop', target: sp, dist: dist });
    });
    (zMap.restSpots || []).forEach(function (rs) {
      const dist = Math.hypot(state.px - rs.x, state.py - rs.y);
      if (dist <= 1.5) candidates.push({ type: 'fountain', target: rs, dist: dist });
    });

    const monsterNear = (state.zoneMonsters || []).some(function (m) {
      return m && !m.defeated && Math.hypot(state.px - m.x, state.py - m.y) <= 1.6;
    });
    state.zoneLandmarks.forEach(function (l) {
      const cx = l.tileX + l.wTiles / 2 - 0.5;
      const cy = l.tileY + l.hTiles / 2 - 0.5;
      if (Math.abs(state.px - cx) <= l.wTiles / 2 + 0.95 && Math.abs(state.py - cy) <= l.hTiles / 2 + 0.95) {
        const alreadyRead = !!state.readLandmarks[l.id];
        if (alreadyRead && monsterNear) return;
        const nearX = Math.max(l.tileX, Math.min(state.px, l.tileX + l.wTiles - 1));
        const nearY = Math.max(l.tileY, Math.min(state.py, l.tileY + l.hTiles - 1));
        const dist = Math.hypot(state.px - nearX, state.py - nearY);
        candidates.push({ type: 'landmark', target: l, dist: dist, prio: alreadyRead ? 4 : 0 });
      }
    });

    if (!candidates.length) return null;
    candidates.forEach(function (c) {
      if (typeof c.prio !== 'number') c.prio = c.type === 'chest' ? 1 : ((c.type === 'shop' || c.type === 'fountain') ? 2 : 3);
    });
    candidates.sort(function (a, b) { return (a.prio - b.prio) || (a.dist - b.dist); });
    return { type: candidates[0].type, target: candidates[0].target };
  }

  function updateContextActionPrompt() {
    const near = findNearbyInteractable();
    const sub = document.getElementById('btnASubLabel');
    const prompt = document.getElementById('nearbyPromptText');
    if (near) {
      if (near.type === 'npc') {
        if (sub) sub.textContent = '對話';
        if (prompt) prompt.textContent = '💬 按 [A] 與「' + near.target.name + '」對話';
      } else if (near.type === 'chest') {
        if (sub) sub.textContent = '開寶箱';
        if (prompt) prompt.textContent = '🎁 按 [A] 開啟繞路寶箱！';
      } else if (near.type === 'shop') {
        if (sub) sub.textContent = '買裝備';
        if (prompt) prompt.textContent = '🎒 按 [A] 開啟科技裝備補給攤';
      } else if (near.type === 'fountain') {
        if (sub) sub.textContent = '休息回血';
        if (prompt) prompt.textContent = '⛲ 按 [A] 在回血泉休息（回滿愛心＋記錄檢查點）';
      } else {
        if (sub) sub.textContent = '讀知識';
        if (prompt) prompt.textContent = '📖 點擊或按 [A] 讀「' + near.target.title + '」';
      }
    } else {
      if (sub) sub.textContent = '揮劍/瞄準';
      if (prompt) prompt.textContent = '⚔️ 輕點 [A] 揮劍互動／長按滑動 360° 瞄準';
    }
  }

  function useFinalFountain(spot) {
    if (!spot) return;
    const isHell = (state.hellTier || 0) > 0;
    const fKey = spot.id || spot.label || (spot.x + ',' + spot.y);
    if (isHell) {
      if (!state.hellUsedFountains) state.hellUsedFountains = {};
      if (state.hellUsedFountains[fKey]) {
        if (typeof spot.segment === 'number') advanceFinalCheckpoint(spot.segment);
        AudioEngine.playCursor();
        showToast('⛲ 此回血泉在地獄級已乾涸（每座限飲 1 次，重進本區才會恢復）！');
        return;
      }
      state.hellUsedFountains[fKey] = true;
    }
    state.hp = getMaxHp();
    if (typeof spot.segment === 'number') advanceFinalCheckpoint(spot.segment);
    AudioEngine.playPickup();
    spawnFloatText(state.px, state.py - 0.9, '⛲ 愛心全滿！', '#F43F5E');
    showToast('⛲ 在「' + (spot.label || '回血泉') + '」休息：愛心全滿，檢查點已記錄（死亡回到本段起點）' + (isHell ? '（地獄級每座限用 1 次，此泉已乾涸）' : '') + '！');
    updateHud();
    saveProgress(true);
  }

  function openFinalBossIntroDialog() {
    const art = getArt();
    const pSrc = (art.PORTRAITS && art.PORTRAITS.zhen) || '';
    openDialog('朕老師・提問之杖', [
      '同學們，我們終於來到課本最後一頁了。黑霧的源頭「暗黑知識」就在前方——它由被誤解、被背誦卻未被理解、被遺忘的知識碎片凝聚而成。',
      '觀察者：我看見碎片上有問號和撕裂的書頁……它把知識拆成了碎片，讓人只背答案、不問為什麼！',
      '思考者：所以打敗它的方法不是背得更多，而是把觀念連起來思考——能源、科技、道德、法律、憲法，每一課都彼此有關。',
      '行動者：查證、理解、運用！我們一路用知識解決問題，這次也一樣。碎片雨來的時候，躲進綠色安全區！',
      '朕老師：記住，知識是用來思考與解決問題的。老師的提問之杖會為你們點亮線索——去吧，推開回歸之門！'
    ], pSrc);
  }

  function openFinalEndingDialog() {
    const art = getArt();
    const pSrc = (art.PORTRAITS && art.PORTRAITS.zhen) || '';
    openDialog('回歸之門・結局', [
      '暗黑知識的黑霧漸漸散去，撕裂的書頁一片片拼回完整的課本。回歸之門在金光中緩緩開啟……',
      '觀察者：碎片都拼回去了！原來知識不是散落的答案，而是連在一起的地圖。',
      '思考者：我們打敗它的不是背誦，而是理解——知道為什麼、查證過、還能用來解決問題。',
      '行動者：回教室囉！下次遇到問題，我先停、看、查，再行動！',
      '朕老師：恭喜你們獲得【回歸之鑰・智慧冠冕】與稱號「知識守護者」。記住今天的旅程：知識用來思考與解決問題，這才是它真正的力量。'
    ], pSrc);
  }

  /* ---------- 地標百科卡 & NPC 對話 & 開寶箱 ---------- */
  function openLandmarkCard(lm) {
    if (!lm) return;
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
    state.keysDown = {};
    clearEnemyAttacks();
    clearEnemyAttacks();
    state.activeLandmark = lm;
    AudioEngine.playCodex();

    const art = getArt();
    const rawImgSrc = (art.LANDMARK_SPRITES && art.LANDMARK_SPRITES[lm.spriteKey]) || '';
    const imgSrc = withArtBust(rawImgSrc);
    const isRead = !!state.readLandmarks[lm.id];

    document.getElementById('landmarkCatPill').textContent = lm.category || '課本知識';
    const statusPill = document.getElementById('landmarkReadPill');
    statusPill.textContent = isRead ? '✅ 已收錄至圖鑑' : '📖 初次閱讀獎勵 +10🪙 +10❤️';
    statusPill.className = 'landmark-status-pill' + (isRead ? ' is-done' : '');

    const imgEl = document.getElementById('landmarkCardImg');
    imgEl.src = imgSrc || '';
    imgEl.style.display = imgSrc ? 'block' : 'none';

    document.getElementById('landmarkCardTitle').textContent = lm.title;
    document.getElementById('landmarkSummaryText').textContent = lm.summary;
    document.getElementById('landmarkProsText').textContent = lm.pros;
    document.getElementById('landmarkConsText').textContent = lm.cons;
    document.getElementById('landmarkTipText').textContent = lm.examTip;

    const btn = document.getElementById('landmarkConfirmBtn');
    clearTimeout(state.landmarkUnlockTimer);
    if (isRead) {
      btn.disabled = false;
      btn.textContent = '✅ 關閉百科卡';
    } else {
      btn.disabled = true;
      btn.textContent = '⏳ 請先閱讀 1.5 秒…';
      state.landmarkUnlockTimer = setTimeout(function () {
        btn.disabled = false;
        btn.textContent = '💡 我讀懂了！（領取獎勵）';
      }, 1500);
    }

    document.getElementById('landmarkOverlay').classList.remove('hidden');
  }

  function blurActiveControl() {
    try {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    } catch (_e) {}
  }

  function confirmLandmarkCard() {
    const lm = state.activeLandmark;
    if (!lm) return;
    const isFirst = !state.readLandmarks[lm.id];
    if (isFirst) {
      state.readLandmarks[lm.id] = Date.now();
      state.coins += 10;
      state.hp = Math.min(getMaxHp(), state.hp + 10);
      AudioEngine.playVictory();
      showToast('📖 已收錄〈' + lm.title + '〉！獲得 +10 金幣、+半顆愛心');
      updateHud();
      saveProgress(true);
      const zDef = getZoneDef(state.zoneId);
      const seg = (typeof lm.segment === 'number') ? lm.segment : null;
      const bossAlive = seg !== null ? state.zoneId === 'zone_final_corridor' : (zDef.bossId && state.defeatedBosses.indexOf(zDef.bossId) === -1);
      const sh = getBossShieldStatus(seg === null ? null : { segment: seg });
      if (bossAlive) {
        if (!sh.shielded) checkAndAnnounceBossShieldBreak(seg);
        else if (sh.remainingLandmarks === 0 && sh.remainingMobs > 0) {
          showToast('📖 本' + (seg === null ? '區' : '段') + '資訊已全數讀完！尚餘 ' + sh.remainingMobs + ' 隻小怪待清除以解除魔王防護罩！');
        }
      }
    }
    state.activeLandmark = null;
    document.getElementById('landmarkOverlay').classList.add('hidden');
    grantOverlayPauseGrace();
    blurActiveControl();
  }

  function openDialog(speaker, pages, portraitSrc, onDone) {
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
    state.keysDown = {};
    clearEnemyAttacks();
    state.dialog = { speaker: speaker, pages: pages, idx: 0, portraitSrc: portraitSrc || '', onDone: onDone || null };
    renderDialog();
  }

  function openNpcDialog(npc) {
    const art = getArt();
    const pSrc = (art.NPC_PORTRAITS && art.NPC_PORTRAITS[npc.portraitKey]) || (art.PORTRAITS && art.PORTRAITS[npc.portraitKey]) || '';
    const title = npc.roleTitle ? (npc.name + '｜' + npc.roleTitle) : npc.name;
    openDialog(title, npc.lines, pSrc);
  }

  function openChest(chest) {
    if (!chest || chest.opened) return;
    chest.opened = true;
    if (state.openedChests.indexOf(chest.id) === -1) state.openedChests.push(chest.id);
    const chestDef = listFromCollection(getContent().CHESTS).find(function (c) { return c.id === chest.id; });
    const rawCoins = Number((chestDef && chestDef.coins) || chest.coins || 35);
    const bonusCoins = Math.max(10, Math.round(rawCoins * 0.5));
    const healHp = Number((chestDef && chestDef.healHp) || 40);
    const title = (chestDef && (chestDef.title || chestDef.name)) || '✨ 發現勇者寶箱！';
    const baseMsg = (chestDef && chestDef.message) || ('在繞路秘境中發現知識寶箱！獲得 +' + bonusCoins + ' 知識金幣，並恢復 ' + (healHp / 20) + ' 顆愛心！');
    const msg = baseMsg.replace(/獲得 \+\d+ 知識金幣/, '獲得 +' + bonusCoins + ' 知識金幣');
    state.coins += bonusCoins;
    state.hp = Math.min(getMaxHp(), state.hp + healHp);
    AudioEngine.playVictory();
    updateHud();
    saveProgress(true);
    openDialog(title, [msg]);
  }

  function renderDialog() {
    const overlay = document.getElementById('dialogOverlay');
    if (!state.dialog) { overlay.classList.add('hidden'); return; }
    overlay.classList.remove('hidden');
    const d = state.dialog;
    document.getElementById('dialogSpeaker').textContent = d.speaker;
    document.getElementById('dialogText').textContent = d.pages[d.idx] || '';
    document.getElementById('dialogPageBadge').textContent = (d.idx + 1) + ' / ' + d.pages.length;
    const pWrap = document.getElementById('dialogPortraitWrap');
    const pImg = document.getElementById('dialogPortraitImg');
    if (d.portraitSrc) {
      pWrap.classList.remove('hidden');
      pImg.src = d.portraitSrc;
    } else {
      pWrap.classList.add('hidden');
    }
  }

  function advanceDialog() {
    if (!state.dialog) return;
    AudioEngine.playCursor();
    if (state.dialog.idx + 1 < state.dialog.pages.length) {
      state.dialog.idx += 1;
      renderDialog();
      return;
    }
    const cb = state.dialog.onDone;
    state.dialog = null;
    renderDialog();
    grantOverlayPauseGrace();
    blurActiveControl();
    if (typeof cb === 'function') cb();
  }

  /* ---------- 隨機權重抽題器 & 暫停答題增傷（QUIZ_FREEZE） ---------- */
  function getQuestionWeight(q) {
    const st = state.questionStats[q.id];
    if (!st || !st.seen) return 3;
    if (st.wrong > 0 && st.streak < 2) return 4;
    if (st.streak >= 2) return 0.2;
    return 1;
  }

  function pickWeightedFromPool(pool) {
    let filtered = pool.filter(function (q) { return state.recentQIds.indexOf(q.id) === -1; });
    if (!filtered.length) filtered = pool;
    if (!filtered.length) return null;
    let totalW = 0;
    const weights = filtered.map(function (q) { const w = getQuestionWeight(q); totalW += w; return w; });
    let r = Math.random() * totalW;
    for (let i = 0; i < filtered.length; i += 1) {
      r -= weights[i];
      if (r <= 0) return filtered[i];
    }
    return filtered[filtered.length - 1];
  }

  function pickWeightedQuestion(zoneId, preferWrong, monObj) {
    const all = window.U3_QUESTIONS || [];
    if (!all.length) return null;

    // 最終決戰：依魔王階段出題（召喚怪用階段 2 題組）
    if (zoneId === 'zone_final_boss') {
      const phase = (monObj && monObj.isBoss) ? (monObj.phase || 1) : 2;
      const phasePool = all.filter(function (q) { return q.zoneId === 'zone_final_boss' && q.phase === phase; });
      const picked = pickWeightedFromPool(phasePool.length ? phasePool : all.filter(function (q) { return q.zoneId === 'zone_final_boss'; }));
      if (picked) return picked;
    }

    // 試煉長廊：本段新題 65% ＋ 對應舊區複習池 35%
    if (zoneId === 'zone_final_corridor' && monObj && typeof monObj.segment === 'number') {
      const segQs = all.filter(function (q) { return q.zoneId === 'zone_final_corridor' && q.segment === monObj.segment + 1; });
      const oldZones = FINAL_SEGMENT_OLD_ZONES[monObj.segment] || [];
      const oldQs = all.filter(function (q) { return oldZones.indexOf(q.zoneId) !== -1; });
      const pool = (oldQs.length && Math.random() < 0.35) ? oldQs : segQs;
      const picked = pickWeightedFromPool(pool.length ? pool : segQs);
      if (picked) return picked;
    }

    const zOrder = window.U3_MAPS.ZONE_ORDER;
    const curIdx = Math.max(0, zOrder.indexOf(zoneId));
    const unlockedZones = zOrder.slice(0, curIdx + 1);
    const curZoneQs = all.filter(function (q) { return q.zoneId === zoneId; });
    const prevWrongQs = all.filter(function (q) {
      const st = state.questionStats[q.id];
      return unlockedZones.indexOf(q.zoneId) !== -1 && q.zoneId !== zoneId && st && st.wrong > 0 && st.streak < 2;
    });

    if (preferWrong) {
      const localWrongs = curZoneQs.filter(function (q) {
        const st = state.questionStats[q.id];
        return st && st.wrong > 0 && st.streak < 2 && state.recentQIds.indexOf(q.id) === -1;
      });
      if (localWrongs.length) return localWrongs[Math.floor(Math.random() * localWrongs.length)];
    }

    const pool = (prevWrongQs.length > 0 && Math.random() < 0.3) ? prevWrongQs : curZoneQs;
    let filtered = pool.filter(function (q) { return state.recentQIds.indexOf(q.id) === -1; });
    if (!filtered.length) filtered = curZoneQs.length ? curZoneQs : all;

    let totalW = 0;
    const weights = filtered.map(function (q) { const w = getQuestionWeight(q); totalW += w; return w; });
    let r = Math.random() * totalW;
    for (let i = 0; i < filtered.length; i += 1) {
      r -= weights[i];
      if (r <= 0) return filtered[i];
    }
    return filtered[filtered.length - 1];
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function verifyAnswerWithHash(q, optText) {
    return typeof window.u3HashAnswer === 'function' && window.u3HashAnswer(q.id, optText) === q.answerHash;
  }

  function findCorrectOptionText(q) {
    if (!q || !Array.isArray(q.options)) return '';
    return q.options.find(function (opt) { return verifyAnswerWithHash(q, opt); }) || '';
  }

  let battleTimerInterval = null;

  function triggerQuizFreezeForMonster(monObj) {
    if (!monObj || monObj.defeated) return;

    if (monObj.isBoss && getBossShieldStatus(monObj).shielded) {
      handleBlockedBossShield(monObj);
      return;
    }

    // 殘血 <= 15 HP 直接物理補刀擊殺，不再跳題
    if (!monObj.isBoss && monObj.hp <= 15) {
      applyDamageAndKnockbackToMonster(monObj, monObj.hp, false, '🗡️ 補刀擊破！');
      return;
    }

    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
    state.keysDown = {};
    state.projectiles = [];
    clearEnemyAttacks();
    AudioEngine.bgmMode = 'battle';

    const q = pickWeightedQuestion(state.zoneId, monObj.isWanted, monObj);
    if (q) {
      state.recentQIds.push(q.id);
      if (state.recentQIds.length > 5) state.recentQIds.shift();
    }

    // 公德循環：進入新怪戰鬥時清除其他怪的計數（換怪歸零，回頭打舊怪不殘留）；同一隻怪續戰保留計數
    (state.zoneMonsters || []).forEach(function (m) {
      if (m !== monObj) resetCivicBattleState(m, true);
    });
    if (typeof monObj.civicStreak !== 'number') monObj.civicStreak = 0;
    if (typeof monObj.civicCoinBonus !== 'boolean') monObj.civicCoinBonus = false;

    state.battle = {
      monObj: monObj,
      phase: 'quiz',
      q: q,
      shuffledOpts: q ? shuffleArray(q.options || []) : [],
      eliminatedIdx: [],
      usedMagnifier: false,
      shieldReady: hasEquippedSkill('block_wrong_once') || hasEquippedSkill('block_one_mistake') || hasEquippedSkill('wing_shield_heal') || hasEquippedSkill('equality_guard') || state.equipped.offhand === 'eq_off_shield' || state.equipped.offhand === 'eq_off_wing_shield' || state.equipped.offhand === 'eq_off_equality_shield',
      quizStartMs: Date.now(),
      feedback: null,
      continueUnlockAt: 0
    };
    renderBattleOverlay();
  }

  function updateSpeedMeterUI() {
    const b = state.battle;
    if (!b || b.phase !== 'quiz') return;
    applyD2PoisonTick(b.monObj, performance.now(), true);
    const elapsed = Date.now() - b.quizStartMs;
    const fill = document.getElementById('speedMeterFill');
    const label = document.getElementById('speedMeterLabel');
    const optBtns = document.querySelectorAll('.dq-option-btn[data-opt-idx]');
    const focusBonus = getFocusBonusMs();
    const critLimit = CRIT_BASE_MS + focusBonus;
    const fastLimit = FAST_BASE_MS + focusBonus;

    if (elapsed < BUFFER_BASE_MS) {
      const leftSec = ((BUFFER_BASE_MS - elapsed) / 1000).toFixed(1);
      if (label) { label.className = 'speed-meter-label is-buffer'; label.textContent = '⏳ 讀題緩衝中 ' + leftSec + 's'; }
      if (fill) { fill.className = 'speed-meter-fill is-buffer'; fill.style.width = '100%'; }
      optBtns.forEach(function (btn) { btn.classList.add('is-locked-buffer'); });
    } else {
      optBtns.forEach(function (btn) { btn.classList.remove('is-locked-buffer'); });
      if (elapsed <= critLimit) {
        const pct = Math.max(15, Math.round((1 - (elapsed - BUFFER_BASE_MS) / Math.max(1, critLimit - BUFFER_BASE_MS)) * 100));
        if (label) { label.className = 'speed-meter-label is-crit'; label.textContent = '⚡ 極速魔法斬擊波（傷害 ×2.2）'; }
        if (fill) { fill.className = 'speed-meter-fill is-crit'; fill.style.width = pct + '%'; }
      } else if (elapsed <= fastLimit) {
        const pct = Math.max(15, Math.round((1 - (elapsed - critLimit) / Math.max(1, fastLimit - critLimit)) * 100));
        if (label) { label.className = 'speed-meter-label is-fast'; label.textContent = '⚔️ 流暢斬擊（傷害 ×1.4）'; }
        if (fill) { fill.className = 'speed-meter-fill is-fast'; fill.style.width = pct + '%'; }
      } else {
        if (label) { label.className = 'speed-meter-label is-steady'; label.textContent = '🌿 沉穩斬擊（傷害 ×1.2）'; }
        if (fill) { fill.className = 'speed-meter-fill is-steady'; fill.style.width = '100%'; }
      }
    }
  }

  function spawnFloatText(wx, wy, text, color, opts) {
    const now = performance.now();
    const isBig = !!(opts && opts.big);
    state.floatTexts.push({
      x: wx,
      y: wy,
      text: text,
      color: color || '#FFFFFF',
      big: isBig,
      bornMs: now,
      until: now + (isBig ? 1300 : 1100)
    });
  }

  function spawnDrop(wx, wy, kind, value) {
    const angle = Math.random() * Math.PI * 2;
    state.drops.push({
      x: wx + Math.cos(angle) * 0.25,
      y: wy + Math.sin(angle) * 0.25,
      kind: kind,
      value: value,
      bornMs: performance.now(),
      expiresAt: performance.now() + 18000
    });
  }

  function spawnFinalBossSummons(bossMon, count) {
    const defs = listFromCollection(getContent().MONSTERS).filter(function (m) { return m.zoneId === 'zone_final_boss' && !m.isBoss; });
    if (!defs.length || !bossMon) return;
    const offsets = [{ dx: -2.2, dy: 1.2 }, { dx: 2.2, dy: 1.2 }, { dx: 0, dy: 2.4 }];
    for (let i = 0; i < count; i += 1) {
      const def = defs[i % defs.length];
      const off = offsets[i % offsets.length];
      const sx = Math.max(2, Math.min(21, bossMon.x + off.dx));
      const sy = Math.max(2, Math.min(13, bossMon.y + off.dy));
      const mHp = Number(def.hp || 85);
      state.zoneMonsters.push({
        uid: 'final_summon_' + Date.now() + '_' + i,
        def: def,
        x: sx, y: sy,
        spawnX: sx, spawnY: sy,
        hp: mHp,
        maxHp: mHp,
        isBoss: false,
        noQuiz: false,
        isRanged: false,
        defeated: false,
        isWanted: false,
        segment: null,
        isFinalSummon: true,
        patrolRadius: 1.6,
        patrolAngle: i * 2.0,
        pauseUntil: 0,
        knockVx: 0, knockVy: 0, knockUntil: 0, flashUntil: 0, slowUntil: 0, stunUntil: 0, dashUntil: 0, dashVx: 0, dashVy: 0, drunkAtkCycle: 0, drunkAtk: 0,
        civicStreak: 0,
        civicCoinBonus: false
      });
      spawnFloatText(sx, sy - 0.8, '📄 ' + def.name + '出現！', '#C4B5FD');
    }
    AudioEngine.playShieldBlock();
  }

  function applyDamageAndKnockbackToMonster(monObj, dmg, isCrit, label) {
    const now = performance.now();
    monObj.hp = Math.max(0, monObj.hp - dmg);
    monObj.flashUntil = now + 260;
    if (monObj.iceSlowPending) {
      monObj.slowUntil = now + 3000;
      monObj.iceSlowPending = false;
    }

    // 計算離玩家的擊退向量
    const dx = monObj.x - state.px;
    const dy = monObj.y - state.py;
    const dist = Math.hypot(dx, dy) || 1;
    monObj.knockVx = (dx / dist) * (isCrit ? 6.5 : 4.5);
    monObj.knockVy = (dy / dist) * (isCrit ? 6.5 : 4.5);
    monObj.knockUntil = now + 240;

    AudioEngine.playHit(isCrit);
    spawnFloatText(monObj.x, monObj.y - 0.5, (label ? label + ' ' : '') + '-' + dmg, isCrit ? '#FACC15' : '#4CD97B');

    if (monObj.hp > 0 && isFinalDragonMonster(monObj) && monObj.hp <= monObj.maxHp * 0.5 && !monObj.enraged) {
      monObj.enraged = true;
      showToast('🔥 失衡科技巨龍進入狂暴狀態！龍焰噴射加速！');
    }

    // 最終魔王「暗黑知識」三階段轉換
    if (monObj.hp > 0 && isFinalBossMonster(monObj)) {
      const frac = monObj.hp / monObj.maxHp;
      if ((monObj.phase || 1) === 1 && frac <= 0.66) {
        monObj.phase = 2;
        monObj.dkWaves = 1;
        spawnFinalBossSummons(monObj, 2);
        showToast('📚 暗黑知識進入第二階段！它召喚知識碎片護盾，擊敗碎片精怪才能繼續攻擊魔王！');
        spawnFloatText(monObj.x, monObj.y - 1.6, '📚 第二階段・碎片召喚！', '#C4B5FD');
      } else if ((monObj.phase || 1) === 2 && frac <= 0.33) {
        monObj.phase = 3;
        showToast('🌑 暗黑知識進入第三階段・狂暴！碎片雨來襲，躲進綠色安全區！');
        spawnFloatText(monObj.x, monObj.y - 1.6, '🌑 第三階段・狂暴碎片雨！', '#F87171');
      }
    }

    if (monObj.hp <= 0) {
      monObj.defeated = true;
      AudioEngine.playVictory();
      const zDef = getZoneDef(state.zoneId);
      const softCap = Number(zDef.softCapLv || 10);
      const hellRewardMul = (monObj.noQuiz && (state.hellTier || 0) > 0) ? (1 + Math.min(1.5, Number(state.hellTier || 0) * 0.2)) : 1;
      let expGain = Math.round(Number(monObj.def.exp || (monObj.noQuiz ? 5 : 30)) * hellRewardMul);
      if (monObj.noQuiz) {
        if (state.level >= softCap) expGain = 1;
        if (!monObj._killedByBurst) {
          const prevMagic = state.magic || 0;
          if (prevMagic < 100) {
            let nextMagic = prevMagic + (20 / 3);
            if (nextMagic >= 99.9) nextMagic = 100;
            state.magic = Math.min(100, nextMagic);
            spawnFloatText(state.px, state.py - 0.95, state.magic >= 100 ? '⚡ 聚氣 100% 滿格！' : '⚡ +7% 聚氣', '#38BDF8');
          }
        }
      } else if (!monObj.isBoss && state.level >= softCap) {
        expGain = Math.max(1, Math.round(expGain * 0.15));
      }
      const coinBase = Math.round(Number(monObj.def.coins || (monObj.noQuiz ? 4 : 18)) * hellRewardMul) * (monObj.isWanted ? 2 : 1);
      const coinGain = getCivicCoinGain(coinBase, monObj);
      const d2ExpMul = 1 + (hasD2Skill('d2_oculus') ? 0.15 : 0) + (hasD2ShieldSkill('d2_shield_frost') ? 0.10 : 0) + (hasD2ShieldSkill('d2_shield_storm') ? 0.10 : 0);
      if (d2ExpMul > 1) {
        expGain = Math.max(1, Math.round(expGain * d2ExpMul));
      }

      state.exp += expGain;
      while (state.exp >= getExpToNext(state.level)) {
        state.exp -= getExpToNext(state.level);
        state.level += 1;
        state.hp = getMaxHp();
        showToast('🎉 升級 Lv.' + state.level + '！（愛心全滿）');
      }

      if (monObj.isBoss && isPhantomMonster(monObj)) {
        if (!Array.isArray(state.finalPhantomsDefeated)) state.finalPhantomsDefeated = [];
        if (state.finalPhantomsDefeated.indexOf(monObj.def.id) === -1) {
          state.finalPhantomsDefeated.push(monObj.def.id);
        }
        const seg = monObj.def.segment;
        if (typeof seg === 'number' && isSegmentCleared(seg)) {
          advanceFinalCheckpoint(seg + 1);
          if (allFinalPhantomsDefeated()) {
            state.finalCorridorCleared = true;
            showToast('🏆 十隻魔王幻影全數擊敗！東側「回歸之門」已開啟，並已點亮【終極知識長廊】傳送點，前往魔王房間挑戰暗黑知識！');
          } else {
            showToast('🚪 擊敗「' + monObj.def.name + '」！第' + (seg + 1) + '段試煉門已開啟，檢查點更新至第' + (seg + 2) + '段！');
          }
        } else {
          showToast('👻 擊敗「' + monObj.def.name + '」！本段還剩 1 隻幻影！');
        }
        AudioEngine.playVictory();
      } else if (monObj.isBoss && state.defeatedBosses.indexOf(monObj.def.id) === -1) {
        state.defeatedBosses.push(monObj.def.id);
        if (state.zoneId === 'zone_5_future' || monObj.def.id === 'boss_tech_dragon') {
          showToast('👑 擊敗最終魔王「' + monObj.def.name + '」！獲得限定【黑龍套裝】，第四單元傳送門開啟！');
        } else if (monObj.def.id === 'boss_dark_tudigong') {
          showToast('👑 擊敗「' + monObj.def.name + '」！獲得限定 T4 武器【土地神杖】！揮動可發出四周 1 格金翠神光波！');
        } else if (monObj.def.id === 'boss_unbalanced_scale') {
          showToast('👑 擊敗「' + monObj.def.name + '」！獲得限定 T4 武器【守序天平杖】！揮動可朝前方 2 格發出秩序光束！');
        } else if (monObj.def.id === 'boss_bias_shadow') {
          showToast('👑 擊敗「' + monObj.def.name + '」！獲得限定 T4 盾牌【憲法平權聖盾】！每戰抵擋 1 次答錯反擊、每圖首死不掉裝備！');
        } else if (monObj.def.id === 'boss_tax_blackhole') {
          showToast('👑 擊敗「' + monObj.def.name + '」！獲得限定光環【公民三印守護環】！同場戰鬥連對 2 題回復 1 顆愛心、本戰金幣 +15%！');
        } else if (monObj.def.id === 'boss_drunk_speedking') {
          showToast('👑 擊敗「' + monObj.def.name + '」！獲得限定 T4.5 神兵【五院星輝秩序槌】！揮動可朝前方 4 格發射貫穿星光束！');
        } else if (monObj.def.id === FINAL_BOSS_ID) {
          showToast('👑 擊敗最終魔王「暗黑知識」！獲得限定【回歸之鑰・智慧冠冕】與通關稱號「知識守護者」！');
        } else {
          showToast('👑 擊敗「' + monObj.def.name + '」！通往下一區傳送門已開啟！');
        }
        const litZoneDef = getZoneDef(state.zoneId);
        if (litZoneDef && state.zoneId !== 'zone_1_energy') {
          showToast('🧭 已點亮【' + litZoneDef.name + '】快速傳送點！本輪可隨時傳送回本區！');
        }
      }
      const isZone5FinalKill = monObj.isBoss && (state.zoneId === 'zone_5_future' || monObj.def.id === 'boss_tech_dragon');
      if (isZone5FinalKill) grantDragonSetRewards(true);
      if (monObj.isBoss && monObj.def.id === 'boss_dark_tudigong') grantEarthGodStaffReward(true);
      if (monObj.isBoss && monObj.def.id === 'boss_unbalanced_scale') grantOrderScaleStaffReward(true);
      if (monObj.isBoss && monObj.def.id === 'boss_bias_shadow') grantEqualityShieldReward(true);
      if (monObj.isBoss && monObj.def.id === 'boss_tax_blackhole') grantCivicAuraReward(true);
      if (monObj.isBoss && monObj.def.id === 'boss_drunk_speedking') grantFivePowerGunReward(true);
      if (monObj.isBoss && (state.hellTier || 0) >= 1 && HELL1_BOSS_DROP_MAP[monObj.def.id]) {
        const hellEqId = HELL1_BOSS_DROP_MAP[monObj.def.id];
        const hellEq = getEquipDef(hellEqId);
        const alreadyHasHell = state.inventory.indexOf(hellEqId) !== -1 || !!getEquipHolder(hellEqId);
        if (!alreadyHasHell && hellEq) {
          state.inventory.push(hellEqId);
          AudioEngine.playVictory();
          showToast('🔥 地獄級限定掉落！獲得【' + hellEq.name + '】！');
        } else {
          state.coins += 80;
          state.exp += 60;
          while (state.exp >= getExpToNext(state.level)) {
            state.exp -= getExpToNext(state.level);
            state.level += 1;
            state.hp = getMaxHp();
            showToast('🎉 升級 Lv.' + state.level + '！（愛心全滿）');
          }
          showToast('🔥 再度擊敗地獄魔王！額外獲得 +80 🪙 ＋ 60 EXP！');
        }
      }
      if (monObj.isBoss && monObj.def.id === FINAL_BOSS_ID) {
        grantWisdomCrownReward(true);
        state.endingGateLatch = false;
        showToast('👑 擊敗最終魔王「暗黑知識」！獲得【回歸之鑰・智慧冠冕】！紅毯盡頭的「✨ 回歸之門」已開啟，走入大門觀看破關動畫！');
      }
      resetCivicBattleState(monObj, true);

      // 在地圖噴出金幣與愛心掉落物（普通模式 15% 掉半心，地獄級降至 5%；Boss 掉滿心）
      spawnDrop(monObj.x, monObj.y, 'coin', coinGain);
      const baseHeartChance = monObj.isBoss ? 1.0 : ((state.hellTier || 0) > 0 ? 0.05 : 0.15);
      const heartDropChance = (monObj.noQuiz && hasD2Skill('d2_alibaba')) ? Math.min(1.0, baseHeartChance * 1.5) : baseHeartChance;
      if (Math.random() < heartDropChance) {
        spawnDrop(monObj.x + 0.3, monObj.y - 0.2, monObj.isBoss ? 'heart_full' : 'heart_half', monObj.isBoss ? 20 : 10);
      }
      spawnFloatText(monObj.x, monObj.y - 0.9, '+' + expGain + ' EXP', '#38BDF8');
      // 亡者之盾：中毒免答題小怪死亡時觸發毒霧爆炸（半徑 1.5 格、baseAtk×0.6＋中毒 4 秒 10/s，每隻只觸發一次）
      if (monObj.noQuiz && hasD2ShieldSkill('d2_shield_undead') && monObj.poisonUntil && performance.now() < monObj.poisonUntil && !monObj._undeadNovaTriggered) {
        monObj._undeadNovaTriggered = true;
        const nowUn = performance.now();
        spawnHellFxAnim('fx_d2_shield_undead', monObj.x, monObj.y, 1.5, 420, 0);
        const uDmg = Math.max(1, Math.round(getBaseAtk() * 0.6));
        (state.zoneMonsters || []).forEach(function (om) {
          if (om === monObj || !om || om.defeated || !om.noQuiz) return;
          if (Math.hypot(om.x - monObj.x, om.y - monObj.y) <= 1.5) {
            om.poisonUntil = nowUn + 4000;
            om.poisonDmgPerSec = 10;
            om.lastPoisonTickMs = nowUn;
            applyDamageAndKnockbackToMonster(om, uDmg, true, '💀 毒爆');
          }
        });
      }
      if (!monObj.isBoss) {
        checkAndAnnounceBossShieldBreak(monObj);
        // 最終決戰第二階段：碎片全清但魔王血量仍高於 33% 時再召喚一波（共 2 波）
        if (isFinalBossRoom() && monObj.isFinalSummon) {
          const dk = (state.zoneMonsters || []).find(function (m) { return m && isFinalBossMonster(m) && !m.defeated; });
          const summonsAlive = (state.zoneMonsters || []).some(function (m) { return m && m.isFinalSummon && !m.defeated; });
          if (dk && (dk.phase || 1) === 2 && !summonsAlive && dk.hp > dk.maxHp * 0.33 && (dk.dkWaves || 0) < 2) {
            dk.dkWaves = 2;
            spawnFinalBossSummons(dk, 1);
            showToast('📚 暗黑知識再次召喚知識碎片！擊敗它解除護盾！');
          }
        }
      }
      updateHud();
      saveProgress(!!monObj.isBoss);
      if (isZone5FinalKill) {
        openUnit4PortalOverlay();
      }
    }
  }

  function handleBattleAnswer(optIdx) {
    const b = state.battle;
    if (!b || b.phase !== 'quiz') return;
    const elapsed = Date.now() - b.quizStartMs;
    if (elapsed < BUFFER_BASE_MS) {
      showToast('⏳ 請先讀完題目再揮斬喔！');
      return;
    }

    const q = b.q;
    const chosenText = b.shuffledOpts[optIdx];
    const isCorrect = verifyAnswerWithHash(q, chosenText);

    state.totalAnswered += 1;
    const st = state.questionStats[q.id] || { seen: 0, wrong: 0, streak: 0 };
    st.seen += 1;

    if (isCorrect) {
      state.totalCorrect += 1;
      state.correctStreak += 1;
      state.magic = Math.min(100, state.magic + 20);
      st.streak += 1;
      state.questionStats[q.id] = st;

      const focusBonus = getFocusBonusMs();
      const critLimit = CRIT_BASE_MS + focusBonus;
      const fastLimit = FAST_BASE_MS + focusBonus;
      let mul = 1.2;
      let isCrit = false;
      let tag = '⚔️ 沉穩斬';
      const isJudg = hasHellJudgmentStaffSkill();
      const isWindforce = hasD2Skill('d2_windforce');
      if (elapsed <= critLimit) { mul = isJudg ? 2.4 : (isWindforce ? 2.35 : 2.2); isCrit = true; tag = '⚡ 魔法斬!'; }
      else if (elapsed <= fastLimit) { mul = isJudg ? 1.55 : (isWindforce ? 1.5 : 1.4); tag = '⚔️ 流暢斬!'; }

      let dmg = Math.round(getBaseAtk() * mul);
      if (hasD2Skill('d2_grandfather')) {
        dmg = Math.round(dmg * 1.08);
        if (hasD2Set('emerald')) dmg = Math.round(dmg * 1.10);
      }
      if (hasEquippedSkill('wisdom_crown') || state.equipped.head === 'eq_head_wisdom_crown') {
        dmg = Math.round(dmg * 1.1);
      }
      // 焚天劍：連續答對累積火焰層數，每層答對傷害 +5%（答錯火焰熄滅）
      if (hasFlameSwordSkill()) {
        state.flameStacks = Math.min(getFlameStackCap(), (state.flameStacks || 0) + 1);
        dmg = Math.round(dmg * (1 + 0.05 * state.flameStacks));
        spawnFloatText(state.px, state.py - 1.15, '🔥 火焰 ' + state.flameStacks + '/' + getFlameStackCap() + ' 層', '#FB923C');
      }
      // 天使羽翼守護盾：修回與商店敘述一致，僅答對回復 +5 HP（受地獄級減療影響）
      if (hasEquippedSkill('wing_shield_heal') || state.equipped.offhand === 'eq_off_wing_shield') {
        const wingHeal = scaleHellHeal(5);
        state.hp = Math.min(getMaxHp(), state.hp + wingHeal);
        spawnFloatText(state.px, state.py - 0.85, '🪽 +' + wingHeal + ' ❤️', '#F472B6');
      }
      // 亡者之盾：答對回復 +3 HP（受地獄級減療影響，可與死亡呼吸巨劍答對回復疊加）
      if (hasD2ShieldSkill('d2_shield_undead')) {
        const uHeal = scaleHellHeal(3);
        state.hp = Math.min(getMaxHp(), state.hp + uHeal);
        spawnFloatText(state.px, state.py - 1.05, '💀 +' + uHeal + ' ❤️', '#C084FC');
      }
      // 森羅冠：答對 20% 機率回復 10 HP（受地獄級減療影響）
      if (hasNatureCrownSkill() && Math.random() < 0.2) {
        const ncHeal = scaleHellHeal(10);
        state.hp = Math.min(getMaxHp(), state.hp + ncHeal);
        spawnFloatText(state.px, state.py - 0.85, '🌿 森羅冠回復 +' + ncHeal + ' ❤️', '#86EFAC');
      }
      // 森羅套裝加成：連續答對 3 題回復 1 顆愛心（受地獄級減療影響）
      if (getActiveSetId() === 'nature' && state.correctStreak > 0 && state.correctStreak % 3 === 0) {
        const nsHeal = scaleHellHeal(20);
        state.hp = Math.min(getMaxHp(), state.hp + nsHeal);
        showToast('🌿 【森羅套裝】連對 3 題，回復 +' + nsHeal + ' HP！');
      }

      if ((hasEquippedSkill('streak_heal') || state.equipped.aura === 'eq_aura_drone') && state.correctStreak > 0 && state.correctStreak % 5 === 0) {
        const drHeal = scaleHellHeal(20);
        state.hp = Math.min(getMaxHp(), state.hp + drHeal);
        showToast('🛸 斷聯無人機發動：連對 5 題回復 +' + drHeal + ' HP！');
      }

      onCivicCorrectAnswer(b.monObj);

      const mon = b.monObj;
      state.battle = null;
      state.invulnUntil = performance.now() + 2000;
      state.d2HydraQuizCdUntil = performance.now() + 1800;
      renderBattleOverlay();
      if (isCrit) {
        const vp = document.querySelector('.game-viewport');
        if (vp) { vp.classList.remove('is-shaking'); void vp.offsetWidth; vp.classList.add('is-shaking'); }
      }
      applyDamageAndKnockbackToMonster(mon, dmg, isCrit, tag);
      // 人權宣言劍：答對 25% 機率額外 15% 穿透傷害（Boss 保留 1 HP）
      if (hasHellRightsSwordSkill() && mon && !mon.defeated && Math.random() < 0.25) {
        const rawPen = Math.max(1, Math.round(dmg * 0.15));
        const penDmg = mon.isBoss ? Math.min(rawPen, Math.max(0, Math.floor(mon.hp) - 1)) : rawPen;
        if (penDmg > 0) applyDamageAndKnockbackToMonster(mon, penDmg, true, '📜 宣言穿透');
      }
      // 香火鎮煞劍：答對 25% 機率延遲攻擊 1.5 秒（同目標冷卻 4 秒）
      if (hasHellIncenseSwordSkill() && mon && !mon.defeated && Math.random() < 0.25) {
        const nowQ = performance.now();
        const tid = mon.uid || (mon.def && mon.def.id) || 'q';
        if (!state.hellIncenseCdMap) state.hellIncenseCdMap = {};
        if (nowQ >= (state.hellIncenseCdMap[tid] || 0)) {
          state.hellIncenseCdMap[tid] = nowQ + 4000;
          mon.shootCooldownUntil = Math.max(mon.shootCooldownUntil || nowQ, nowQ) + 1500;
          mon.dashUntil = 0;
          mon.aimWarnUntil = 0;
          spawnFloatText(mon.x, mon.y - 0.85, '🕯️ 鎮煞延遲攻擊!', '#F59E0B');
        }
      }
      // 民主議事槌：答對 20% 機率眩暈 2 秒（同目標冷卻 10 秒）
      if (hasHellGavelSkill() && mon && !mon.defeated && Math.random() < 0.20) {
        const nowQ = performance.now();
        const tid = mon.uid || (mon.def && mon.def.id) || 'q';
        if (!state.hellGavelCdMap) state.hellGavelCdMap = {};
        if (nowQ >= (state.hellGavelCdMap[tid] || 0)) {
          state.hellGavelCdMap[tid] = nowQ + 10000;
          mon.stunUntil = nowQ + 2000;
          mon.aimWarnUntil = 0;
          mon.dashUntil = 0;
          spawnFloatText(mon.x, mon.y - 0.85, '🔨 議事肅靜眩暈!', '#38BDF8');
        }
      }
      // 暗黑傳說武器 ×10 答對觸發特效
      if (mon && !mon.defeated) {
        const nowD2 = performance.now();
        const d2Atk = getBaseAtk();
        if (hasD2Skill('d2_buriza') && Math.random() < 0.20) {
          const tid = mon.uid || (mon.def && mon.def.id) || 'q';
          if (!state.d2FreezeCdMap) state.d2FreezeCdMap = {};
          if (nowD2 >= (state.d2FreezeCdMap[tid] || 0)) {
            state.d2FreezeCdMap[tid] = nowD2 + 8000;
            mon.frozenUntil = nowD2 + 1500;
            mon.stunUntil = Math.max(mon.stunUntil || 0, nowD2 + 1500);
            mon.aimWarnUntil = 0; mon.dashUntil = 0;
            spawnFloatText(mon.x, mon.y - 0.85, '❄️ 布理薩冰凍 1.5s!', '#7DD3FC');
          }
        }
        if (hasD2Skill('d2_chain_staff')) {
          const ratios = hasD2Set('storm') ? [0.6, 0.6, 0.6, 0.6, 0.6, 0.6] : [0.6, 0.45, 0.35, 0.25];
          const hitChain = [];
          const pts = [{ x: mon.x, y: mon.y }];
          let curX = mon.x; let curY = mon.y;
          if (!Array.isArray(state.chainLightningAnims)) state.chainLightningAnims = [];
          for (let ci = 0; ci < ratios.length; ci += 1) {
            let bestM = null; let bestD = 2.8;
            (state.zoneMonsters || []).forEach(function (om) {
              if (om.defeated || !om.noQuiz || hitChain.indexOf(om) !== -1) return;
              const d = Math.hypot(om.x - curX, om.y - curY);
              if (d <= bestD) { bestD = d; bestM = om; }
            });
            if (!bestM) break;
            hitChain.push(bestM);
            pts.push({ x: bestM.x, y: bestM.y });
            curX = bestM.x; curY = bestM.y;
            applyDamageAndKnockbackToMonster(bestM, Math.max(1, Math.round(d2Atk * ratios[ci])), true, '⚡');
          }
          if (pts.length > 1) {
            state.chainLightningAnims.push({ points: pts, bornMs: nowD2, until: nowD2 + 320 });
          }
        }
        if (hasD2Skill('d2_botd')) {
          const botdQHeal = scaleHellHeal(3);
          state.hp = Math.min(getMaxHp(), state.hp + botdQHeal);
          mon.poisonUntil = nowD2 + 5000;
          mon.poisonDmgPerSec = hasD2Set('undead') ? 16 : 8;
          mon.lastPoisonTickMs = nowD2;
          spawnD2LifeStealHeart(mon.x, mon.y, botdQHeal, nowD2);
          spawnFloatText(mon.x, mon.y - 0.85, '☠️ 死亡劇毒 5s!', '#84CC16');
        }
        if (hasD2Skill('d2_titan') && Math.random() < 0.25) {
          (state.zoneMonsters || []).forEach(function (om) {
            if (!om.defeated && om.noQuiz && Math.hypot(om.x - mon.x, om.y - mon.y) <= 2.2) {
              applyDamageAndKnockbackToMonster(om, Math.max(1, Math.round(d2Atk * 0.3)), true, '⚡');
            }
          });
        }
        if (hasD2Skill('d2_schaefer') && !(mon.isBoss && getBossShieldStatus(mon).shielded)) {
          const pctRaw = Math.min(40, Math.max(1, Math.round(mon.hp * 0.03)));
          const pctDmg = Math.min(pctRaw, Math.max(0, Math.floor(mon.hp) - 1));
          if (pctDmg > 0) {
            applyDamageAndKnockbackToMonster(mon, pctDmg, true, '🔨 靜電 3%');
          }
        }
      }
      // 森羅鎖鏈：命中使怪物定身（套裝加成延長）
      if (hasVineChainSkill() && mon && !mon.defeated && !mon.isBoss) {
        mon.stunUntil = performance.now() + getVineStunMs();
        spawnFloatText(mon.x, mon.y - 0.65, '🌿 藤蔓纏繞定身!', '#86EFAC');
      }
      // 烈焰套裝加成：火焰滿層答對觸發火焰爆發重創魔王（保留 1 HP，終結仍須答題）
      if (getActiveSetId() === 'flame' && mon && mon.isBoss && !mon.defeated && (state.flameStacks || 0) >= getFlameStackCap()) {
        const burstDmg = Math.min(Math.max(1, Math.round(getBaseAtk() * 0.6)), Math.max(0, Math.floor(mon.hp) - 1));
        if (burstDmg > 0) {
          applyDamageAndKnockbackToMonster(mon, burstDmg, true, '🔥 火焰爆發');
          showToast('🔥 【烈焰套裝】火焰滿層爆發！重創魔王 -' + burstDmg + ' HP！');
        }
        state.flameStacks = 0;
      }
      onFlameAuraCorrectAnswer(performance.now());
      onLightningCorrectAnswer();
      if (mon && mon.isBoss && mon.hp > 0) {
        showToast('⚔️ Boss 還剩 ' + Math.ceil(mon.hp) + ' HP！繼續攻擊或再進戰挑戰！');
      }
      updateHud();
      saveProgress(false);
    } else {
      state.correctStreak = 0;
      onCivicWrongAnswer(b.monObj);
      st.wrong += 1;
      st.streak = 0;
      state.questionStats[q.id] = st;
      AudioEngine.playWrong();

      state.flameStacks = 0;
      let monDmg = getWrongAnswerDamage(b.monObj);
      let shieldMsg = '';
      if (b.shieldReady) {
        b.shieldReady = false;
        monDmg = 0;
        shieldMsg = (hasEquippedSkill('equality_guard') || state.equipped.offhand === 'eq_off_equality_shield') ? '🛡️ 【憲法平權聖盾・平等守護】成功擋下反擊！' : '🛡️ 【雙重驗證六角護盾】成功擋下反擊！';
      } else if (tryConsumeRockShield(!!(b.monObj && b.monObj.isBoss))) {
        monDmg = 0;
        shieldMsg = '🪨 【岩石護盾】成功吸收反擊傷害！';
      } else if (tryTriggerOculusTeleport(performance.now(), true)) {
        monDmg = 0;
        shieldMsg = '🔮 【眼球法珠・瞬移閃避】成功閃避反擊傷害！';
      } else {
        const d2ShRes = handleD2ShieldOnHit(b.monObj, performance.now(), true);
        if (d2ShRes && d2ShRes.blocked) {
          monDmg = 0;
          shieldMsg = d2ShRes.msg || '💚 【祖母綠盾】完全格擋反擊！';
        } else {
        // 水流光環：答錯水幕減傷 25%；滄瀾套裝加成：魔王反擊減半
        if (getActiveSetId() === 'water' && b.monObj && b.monObj.isBoss) {
          monDmg = Math.max(1, Math.round(monDmg * 0.5));
          shieldMsg = '💧 【滄瀾套裝・水幕守護】魔王反擊傷害減半！';
        } else if (hasWaterAuraSkill()) {
          monDmg = Math.max(1, Math.round(monDmg * 0.75));
          shieldMsg = '💧 【水流光環・水幕守護】反擊傷害減少 25%！';
        }
        state.hp = Math.max(0, state.hp - monDmg);
        }
      }

      const correctText = findCorrectOptionText(q);
      const lmRef = q.landmarkId ? state.zoneLandmarks.find(function (l) { return l.id === q.landmarkId; }) : null;
      const hintRef = lmRef ? '（💡 可點擊「' + lmRef.title + '」複習）' : '';

      b.phase = state.hp <= 0 ? 'defeat' : 'feedback';
      if (b.phase === 'defeat') b.defeatPenalty = buildDefeatPenaltyPreview();
      b.continueUnlockAt = Date.now() + 1500;
      b.feedback = {
        monDmg: monDmg,
        shieldMsg: shieldMsg,
        correctText: correctText,
        explanation: (q.explanation || '請再複習一下這題的重點喔！') + hintRef
      };
      updateHud();
      saveProgress(false);
      renderBattleOverlay();
    }
  }

  function buildDefeatPenaltyPreview() {
    const coinCost = state.coins <= 0 ? 0 : Math.min(state.coins, Math.max(15, Math.min(100, Math.round(state.coins * 0.2))));
    const equippedIds = EQUIP_SLOTS.map(function (s) { return state.equipped && state.equipped[s]; }).filter(function (id) { return !!id && state.inventory.indexOf(id) !== -1; });
    const pool = equippedIds.length ? equippedIds : state.inventory.filter(Boolean);
    let dropItem = null;
    const equalityGuardActive = (hasEquippedSkill('equality_guard') || state.equipped.offhand === 'eq_off_equality_shield') && !(state.equalityGuardUsedZones && state.equalityGuardUsedZones[getEqualityGuardKey(state.zoneId, state.px)]);
    if (pool.length) {
      const pickId = pool[Math.floor(Math.random() * pool.length)];
      const def = getEquipDef(pickId);
      if (def) dropItem = { id: def.id, name: def.name, slot: def.slot, isBossExclusive: !!getBossForExclusiveEquip(def.id) };
    }
    if (equalityGuardActive) dropItem = null;
    const lostPrevious = state.droppedEquip ? {
      eqId: state.droppedEquip.eqId,
      name: state.droppedEquip.name,
      isBossExclusive: !!getBossForExclusiveEquip(state.droppedEquip.eqId)
    } : null;
    return {
      coinCost: coinCost,
      dropItem: dropItem,
      lostPrevious: lostPrevious,
      deathPos: { zoneId: state.zoneId, x: state.px, y: state.py },
      equalityGuardSaved: equalityGuardActive
    };
  }

  function renderBattleOverlay() {
    const ov = document.getElementById('battleOverlay');
    if (!ov) return;
    if (!state.battle) {
      clearInterval(battleTimerInterval);
      battleTimerInterval = null;
      ov.classList.add('hidden');
      ov.innerHTML = '';
      AudioEngine.bgmMode = 'explore';
      return;
    }

    ov.classList.remove('hidden');
    const b = state.battle;
    const m = b.monObj.def;

    if (b.phase === 'quiz') {
      if (!battleTimerInterval) battleTimerInterval = setInterval(updateSpeedMeterUI, 80);
    } else if (battleTimerInterval) {
      clearInterval(battleTimerInterval);
      battleTimerInterval = null;
    }

    let bodyHtml = '';
    if (b.phase === 'quiz' && b.q) {
      const q = b.q;
      const showTags = hasEquippedSkill('preview_tag') || hasEquippedSkill('law_insight') || state.equipped.head === 'eq_head_ar' || state.equipped.head === 'eq_head_police_cap';
      const hasMag = (hasEquippedSkill('remove_wrong_opt') || state.equipped.weapon === 'eq_wpn_magnifier') && !b.usedMagnifier && b.shuffledOpts.length >= 4;

      const optsHtml = b.shuffledOpts.map(function (optText, idx) {
        const letter = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);
        const elim = b.eliminatedIdx.indexOf(idx) !== -1;
        return '<button type="button" class="dq-option-btn is-locked-buffer" data-opt-idx="' + idx + '"' + (elim ? ' disabled style="opacity:0.32;text-decoration:line-through;"' : '') + '>' +
          '<strong>' + letter + '.</strong> <span>' + escapeHtml(optText) + '</span></button>';
      }).join('');

      bodyHtml = '<div class="battle-quiz-panel dq-window">' +
        '<div class="speed-meter-wrap">' +
          '<div class="speed-meter-head"><span>⚔️ 劍氣聚氣中（讀題保護 2.5s）</span><span class="speed-meter-label is-buffer" id="speedMeterLabel">⏳ 讀題緩衝中</span></div>' +
          '<div class="speed-meter-track"><div class="speed-meter-fill is-buffer" id="speedMeterFill" style="width:100%;"></div></div>' +
        '</div>' +
        '<div class="quiz-tools-row">' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            (showTags ? '<span class="quiz-mini-chip">🕶️ AR預覽：' + escapeHtml(q.difficulty || '中') + ' · ' + escapeHtml(q.source || '課本') + '</span>' : '') +
            (b.monObj.isWanted ? '<span class="quiz-mini-chip" style="border-color:#E04F3E;color:#FECACA;">⚠️ 通緝錯題雙倍金幣</span>' : '') +
          '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="quiz-toggle-btn" id="battleTtsBtn">🔊 朗讀題目</button>' +
            '<button type="button" class="quiz-toggle-btn ' + (state.slowReadMode ? 'is-on' : '') + '" id="slowReadToggleBtn">🐢 慢讀+2s：' + (state.slowReadMode ? '開' : '關') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="quiz-question">' + escapeHtml(q.stem) + '</div>' +
        '<div class="quiz-options">' + optsHtml + '</div>' +
        '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="dq-btn" id="battleFleeBtn">🏃 收劍拉開距離</button>' +
          (hasMag ? '<button type="button" class="dq-btn dq-btn-gold" id="useMagnifierBtn">🔍 放大鏡（刪2錯項）</button>' : '') +
        '</div>' +
      '</div>';
    } else if (b.phase === 'feedback' && b.feedback) {
      const fb = b.feedback;
      const locked = Date.now() < b.continueUnlockAt;
      const heartsVal = (fb.monDmg || 0) / 20;
      const heartsLabel = Number.isInteger(heartsVal) ? String(heartsVal) : heartsVal.toFixed(1);
      const dmgMsg = fb.shieldMsg ? escapeHtml(fb.shieldMsg) : ('受重創反擊扣 ' + heartsLabel + ' 顆愛心（-' + fb.monDmg + ' HP）！');
      bodyHtml = '<div class="battle-quiz-panel dq-window">' +
        '<div class="wrong-hint-banner">💥 劍氣彈開！' + dmgMsg + ' 正確答案：' + escapeHtml(fb.correctText) + '</div>' +
        '<div class="explanation-box"><strong>📌 課本觀念解析：</strong>' + escapeHtml(fb.explanation) + '</div>' +
        '<div style="display:flex;justify-content:flex-end;">' +
          '<button type="button" class="dq-btn dq-btn-primary" id="battleContinueBtn"' + (locked ? ' disabled' : '') + '>' + (locked ? '⏳ 請先看解析 1.5s…' : '▶ 記住了，回到地圖') + '</button>' +
        '</div>' +
      '</div>';
      if (locked) {
        setTimeout(function () {
          const btn = document.getElementById('battleContinueBtn');
          if (btn) { btn.disabled = false; btn.textContent = '▶ 記住了，回到地圖'; }
        }, Math.max(50, b.continueUnlockAt - Date.now()));
      }
    } else if (b.phase === 'defeat') {
      const pen = b.defeatPenalty || buildDefeatPenaltyPreview();
      b.defeatPenalty = pen;
      const dropLine = pen.dropItem
        ? '<div style="padding:8px 10px;border-radius:8px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.5);">🎒 <strong>噴落裝備：</strong>【' + escapeHtml(pen.dropItem.name) + '】將掉落在陣亡地點，復活後走回原處即可撿回！（撿回前再次陣亡將永久遺失）</div>'
        : (pen.equalityGuardSaved ? '<div style="padding:8px 10px;border-radius:8px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.5);">🛡️ <strong>憲法平權聖盾・平等守護：</strong>本圖第一次死亡不掉裝備，裝備全數保留！</div>' : '<div style="opacity:0.9;">🎒 身上目前無可掉落裝備，僅扣除醫療復活費。</div>');
      const lostPrevLine = pen.lostPrevious
        ? '<div style="padding:8px 10px;border-radius:8px;background:rgba(239,68,68,0.18);border:1.5px solid #F87171;color:#FECACA;">⚠️ <strong>注意：</strong>地上尚有未撿回的【' + escapeHtml(pen.lostPrevious.name) + '】，本次復活後將<strong>永久遺失</strong>' + (pen.lostPrevious.isBossExclusive ? '（可重打該區魔王重新獲得）' : '（需重新於商店購買）') + '！</div>'
        : '';
      const btnLabel = pen.coinCost > 0 ? ('🏥 支付 ' + pen.coinCost + ' 🪙 滿心復活') : '🏥 免費保底滿心復活';
      bodyHtml = '<div class="battle-quiz-panel dq-window" style="display:flex;flex-direction:column;gap:8px;">' +
        '<div style="font-weight:800;font-size:1.08rem;color:var(--dq-danger);">💫 愛心歸零…暫時退回分區起點重整旗鼓！</div>' +
        '<div>💰 <strong>醫療復活費：</strong>' + (pen.coinCost > 0 ? ('-' + pen.coinCost + ' 🪙（現有金幣 20%，最低 15、上限 100）') : '0 🪙（目前無金幣，保底免費復活）') + '</div>' +
        dropLine +
        lostPrevLine +
        '<div style="display:flex;justify-content:flex-end;"><button type="button" class="dq-btn dq-btn-primary" id="battleDefeatReviveBtn">' + btnLabel + '</button></div>' +
      '</div>';
    }

    const isFinalDragon = isFinalDragonMonster(b.monObj);
    const isGiantBoss = isGiantBossMonster(b.monObj);
    const art = getArt();
    const monKey = m && (m.spriteKey || m.id);
    const monImgSrc = monKey ? ((art.MONSTER_PORTRAITS && art.MONSTER_PORTRAITS[monKey]) || (art.MONSTER_SPRITES && art.MONSTER_SPRITES[monKey]) || '') : '';

    ov.innerHTML =
      '<div class="monster-stage' + (isGiantBoss ? ' is-final-dragon is-giant-boss' : '') + '">' +
        (monImgSrc ? '<img class="monster-canvas" src="' + escapeHtml(monImgSrc) + '" alt="' + escapeHtml(m.name || '') + '"' + (m.phantom ? ' style="opacity:0.68;filter:saturate(0.6) brightness(0.92) hue-rotate(215deg)"' : '') + '>' : '') +
        '<div class="monster-stage-meta">' +
          '<div class="monster-header">' +
            '<span class="monster-name">' + (b.monObj.isBoss ? '👑 ' : '') + escapeHtml(m.name) + '</span>' +
            '<span class="zone-pill">HP ' + b.monObj.hp + ' / ' + b.monObj.maxHp + '</span>' +
          '</div>' +
          '<div class="monster-hp-bar"><div class="monster-hp-fill" style="width:' + Math.max(0, Math.round((b.monObj.hp / b.monObj.maxHp) * 100)) + '%;"></div></div>' +
        '</div>' +
      '</div>' +
      bodyHtml;

    if (b.phase === 'quiz') updateSpeedMeterUI();
  }

  /* ---------- 共用彈窗（裝備商店、知識圖鑑、傳送門、存檔碼、教師儀表板） ---------- */
  function openModal(type) {
    clearEnemyAttacks();
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
    state.keysDown = {};
    state.modalType = type;
    if (type === 'teacher') {
      state.teacherPinUnlocked = false;
      state.teacherPinError = '';
    }
    if (type === 'guestAdmin') {
      state.guestAdminUnlocked = false;
      state.guestAdminError = '';
      state.guestAdminQuery = '';
      state.guestAdminLoading = false;
    }
    if (type === 'leaderboard') {
      state.leaderboardTab = 'all';
      state.leaderboardClassCode = (window.U3_SAVE && !window.U3_SAVE.isGuestClass(state.classCode) && state.classCode)
        ? state.classCode
        : (state.teacherClassCode || '607');
    }
    const bd = document.getElementById('modalBackdrop');
    if (bd) bd.classList.remove('hidden');
    renderModal();
    if (type === 'leaderboard') {
      refreshLeaderboardList();
    }
  }

  function closeModal() {
    state.modalType = null;
    state.teacherPinUnlocked = false;
    state.teacherPinError = '';
    state.guestAdminUnlocked = false;
    state.guestAdminError = '';
    state.guestAdminQuery = '';
    state.guestAdminLoading = false;
    const bd = document.getElementById('modalBackdrop');
    if (bd) bd.classList.add('hidden');
    grantOverlayPauseGrace();
    blurActiveControl();
  }

  function getTeacherRowPin(st, teacherCc) {
    if (!st) return '';
    if (st.pinCode && /^\d{4}$/.test(st.pinCode)) return st.pinCode;
    if (st._recoveredPin) return st._recoveredPin;
    if (window.U3_SAVE && typeof window.U3_SAVE.resolveAccountPin === 'function') {
      st._recoveredPin = window.U3_SAVE.resolveAccountPin(st, teacherCc) || '';
      return st._recoveredPin;
    }
    return '';
  }

  function renderTeacherClassChips(classes, activeCc) {
    const bar = document.getElementById('teacherClassChipsBar');
    if (!bar) return;
    const list = Array.isArray(classes) ? classes : [];
    if (!list.length) {
      bar.innerHTML = '<span class="teacher-chips-label">🚪 已登入班級房間：</span><span class="teacher-chips-empty">尚無班級登入紀錄</span>';
      return;
    }
    bar.innerHTML = '<span class="teacher-chips-label">🚪 已登入班級房間（點擊切換）：</span>' +
      list.map(function (c) {
        const isActive = c.classCode === activeCc;
        return '<button type="button" class="teacher-class-chip' + (isActive ? ' is-active' : '') + '" data-teacher-class="' + escapeHtml(c.classCode) + '">🏫 ' + escapeHtml(c.classCode) + ' 班 <span class="teacher-chip-count">' + c.studentCount + '人</span></button>';
      }).join('');
  }

  function renderTeacherDashBody(students, teacherCc) {
    const body = document.getElementById('teacherDashBody');
    if (!body) return;
    const list = Array.isArray(students) ? students : [];
    if (!list.length) {
      body.innerHTML = '<div style="padding:16px;">' + escapeHtml(teacherCc) + ' 班目前尚無學生存檔紀錄。</div>';
      return;
    }
    const showPin = !!state.teacherPinUnlocked;
    const totalBosses = Math.max(1, listFromCollection(getContent().BOSSES).length);
    function fmtLastOnline(ts) {
      const n = Number(ts || 0);
      if (!n) return { short: '-', full: '' };
      const d = new Date(n);
      if (isNaN(d.getTime())) return { short: '-', full: '' };
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      return {
        short: mm + '/' + dd + ' ' + hh + ':' + mi,
        full: d.toLocaleString('zh-TW', { hour12: false })
      };
    }
    const rowsHtml = list.map(function (st) {
      const p = st.progress || {};
      const acc = p.totalAnswered > 0 ? Math.round((p.totalCorrect / p.totalAnswered) * 100) + '%' : '-';
      const pinVal = showPin ? (getTeacherRowPin(st, teacherCc) || '未設定') : '';
      const lastOnline = fmtLastOnline(st.updatedAt);
      return '<tr><td><strong>' + escapeHtml(st.displaySeat || st.seatNo) + '</strong></td>' +
        (showPin ? '<td class="teacher-pin-cell" style="white-space:nowrap;"><code>' + escapeHtml(pinVal) + '</code> <button type="button" class="dq-btn" style="padding:2px 7px;font-size:0.74rem;min-height:24px;margin-left:4px;" data-change-pin-seat="' + escapeHtml(st.seatNo) + '" data-change-pin-class="' + escapeHtml(teacherCc) + '">✏️ 更換</button></td>' : '') +
        '<td>' + escapeHtml(getHeroDef(st.heroBuild.heroId).name) + '</td>' +
        '<td>Lv.' + (p.level || 1) + '</td>' +
        (showPin ? '<td style="white-space:nowrap;">🪙 ' + Number(p.coins || 0).toLocaleString('zh-TW') + '</td>' : '') +
        '<td>' + escapeHtml(getZoneDef(p.zone).name) + '</td>' +
        '<td>' + Object.keys(p.readLandmarks || {}).length + '</td>' +
        '<td>' + (p.defeatedBosses || []).length + ' / ' + totalBosses + (Number(p.hellTier || 0) > 0 ? ('<span style="margin-left:4px;padding:1px 6px;border-radius:999px;background:rgba(249,115,22,0.28);border:1px solid #F97316;color:#FDBA74;font-size:0.72rem;font-weight:800;">🔥地獄級' + Number(p.hellTier) + '</span>') : '') + '</td>' +
        '<td>' + acc + '</td>' +
        '<td style="white-space:nowrap;" title="' + escapeHtml(lastOnline.full) + '">' + escapeHtml(lastOnline.short) + '</td>' +
        (showPin ? '<td style="white-space:nowrap;"><button type="button" class="dq-btn dq-btn-gold" style="padding:2px 7px;font-size:0.74rem;min-height:24px;margin-right:4px;" data-grant-coins-seat="' + escapeHtml(st.seatNo) + '" data-grant-coins-slot="' + escapeHtml(st.slotId || '1') + '" data-grant-coins-class="' + escapeHtml(teacherCc) + '" data-grant-coins-cur="' + Number(p.coins || 0) + '">🪙 補償金幣</button><button type="button" class="dq-btn" style="padding:2px 7px;font-size:0.74rem;min-height:24px;margin-right:4px;" data-audit-seat="' + escapeHtml(st.seatNo) + '" data-audit-class="' + escapeHtml(teacherCc) + '">🕒 紀錄/快照</button><button type="button" class="dq-btn slot-danger-btn" style="padding:2px 7px;font-size:0.74rem;min-height:24px;" data-teacher-del-seat="' + escapeHtml(st.seatNo) + '" data-teacher-del-slot="' + escapeHtml(st.slotId || '1') + '" data-teacher-del-class="' + escapeHtml(teacherCc) + '">🗑️ 刪檔</button></td>' : '') +
        '</tr>';
    }).join('');
    body.innerHTML = '<div class="teacher-table-wrap"><table class="teacher-table"><thead><tr><th>座號</th>' +
      (showPin ? '<th>🔑 PIN 碼</th>' : '') +
      '<th>主角</th><th>等級</th>' + (showPin ? '<th>🪙 金幣</th>' : '') + '<th>目前分區</th><th>已讀地標</th><th>Boss通關</th><th>答對率</th><th>最後上線</th>' +
      (showPin ? '<th>🛠️ 管理</th>' : '') +
      '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' +
      (showPin ? '<div id="teacherGrantBox" style="margin-top:14px;"></div><div id="teacherAuditBox" style="margin-top:14px;"></div><div id="teacherRecycleBox" style="margin-top:14px;"></div>' : '');
    if (showPin) loadAndRenderTeacherRecycleBin(teacherCc);
  }

  function loadAndRenderTeacherRecycleBin(teacherCc) {
    const box = document.getElementById('teacherRecycleBox');
    if (!box || !window.U3_SAVE || typeof window.U3_SAVE.loadDeletedBackupsOnce !== 'function') return;
    box.innerHTML = '<div style="padding:10px 12px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(250,204,21,0.35);font-size:0.84rem;">⏳ 正在讀取 ' + escapeHtml(teacherCc) + ' 班誤刪角色回收桶…</div>';
    window.U3_SAVE.loadDeletedBackupsOnce(teacherCc).then(function (items) {
      const targetBox = document.getElementById('teacherRecycleBox');
      if (!targetBox) return;
      if (!items || !items.length) {
        targetBox.innerHTML = '<div style="padding:10px 12px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.3);font-size:0.84rem;color:#CBD5E1;">♻️ <strong>誤刪角色回收桶</strong>：目前本班回收桶內無已刪除的角色備份。</div>';
        return;
      }
      const rows = items.map(function (it) {
        const sl = it.slotData || {};
        const p = sl.progress || {};
        const hb = sl.heroBuild || {};
        const heroName = getHeroDef(hb.heroId || 'zhen').name;
        const hellTier = Math.max(0, Number(p.hellTier || 0));
        const dtStr = it.deletedAt ? new Date(it.deletedAt).toLocaleString('zh-TW', { hour12: false }) : '-';
        const who = it.deletedBy === 'teacher' ? '教師刪除' : '學生刪除';
        return '<tr>' +
          '<td><strong>' + escapeHtml(it.seatNo) + '</strong> (原檔' + escapeHtml(it.fromSlotId) + ')</td>' +
          '<td>' + escapeHtml(heroName) + '</td>' +
          '<td>Lv.' + (p.level || 1) + (hellTier > 0 ? (' 🔥地獄' + hellTier) : '') + '</td>' +
          '<td>' + Number(p.totalAnswered || 0) + ' 題</td>' +
          '<td style="font-size:0.76rem;">' + escapeHtml(dtStr) + '<br><span style="opacity:0.75;">(' + who + ')</span></td>' +
          '<td><button type="button" class="dq-btn dq-btn-primary" style="padding:3px 9px;font-size:0.76rem;min-height:26px;" data-restore-seat="' + escapeHtml(it.seatNo) + '" data-restore-backup-id="' + escapeHtml(it.backupId) + '" data-restore-class="' + escapeHtml(teacherCc) + '">♻️ 一鍵救回</button></td>' +
        '</tr>';
      }).join('');
      targetBox.innerHTML = '<div style="padding:12px;border-radius:10px;background:rgba(15,23,42,0.72);border:1.5px solid rgba(250,204,21,0.45);">' +
        '<div style="font-weight:800;color:#FDE047;margin-bottom:8px;">♻️ 誤刪角色回收桶（僅限教師一鍵救回・每生保留最近 3 筆）</div>' +
        '<div class="teacher-table-wrap"><table class="teacher-table"><thead><tr><th>座號 / 原檔位</th><th>角色</th><th>等級 / 地獄級</th><th>作答數</th><th>刪除時間</th><th>救回</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '</div>';
    });
  }

  function openTeacherCoinGrantPanel(seat, slotId, teacherCc, currentCoins) {
    const box = document.getElementById('teacherGrantBox');
    if (!box) return;
    const cur = Math.max(0, Number(currentCoins || 0));
    const presets = [500, 1000, 2000, 5000, 10000].map(function (n) {
      return '<button type="button" class="dq-btn" style="padding:3px 9px;font-size:0.76rem;min-height:26px;" data-grant-preset="' + n + '">+' + n.toLocaleString('zh-TW') + '</button>';
    }).join(' ');
    box.innerHTML = '<div style="padding:12px;border-radius:10px;background:rgba(15,23,42,0.88);border:1.5px solid rgba(250,204,21,0.75);">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">' +
        '<div style="font-weight:800;color:#FDE047;">🪙 教師金幣補償｜' + escapeHtml(teacherCc) + ' 班座號 ' + escapeHtml(seat) + '（紀錄檔 ' + escapeHtml(slotId) + '・目前 ' + cur.toLocaleString('zh-TW') + ' 🪙）</div>' +
        '<button type="button" class="dq-btn" id="closeTeacherGrantBtn" style="padding:2px 9px;font-size:0.74rem;min-height:24px;">✕ 關閉</button>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;">' +
        '<span style="font-size:0.78rem;color:#CBD5E1;">快速金額：</span>' + presets +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
        '<input id="teacherGrantAmountInput" class="dq-input" type="number" min="1" max="999999" value="2000" placeholder="輸入補償金幣數量" style="max-width:160px;">' +
        '<input id="teacherGrantReasonInput" class="dq-input" type="text" maxlength="60" value="彌補紀錄覆蓋損失" placeholder="補償原因（選填，將寫入足跡與學生通知）" style="flex:1;min-width:180px;">' +
        '<button type="button" class="dq-btn dq-btn-gold" id="confirmTeacherGrantBtn" data-seat="' + escapeHtml(seat) + '" data-slot="' + escapeHtml(slotId) + '" data-class="' + escapeHtml(teacherCc) + '" style="min-height:34px;">✅ 確認發放補償金幣</button>' +
      '</div>' +
      '<div style="font-size:0.75rem;color:#CBD5E1;margin-top:7px;">※ 發放後立即寫入雲端並留存補償足跡；若學生正在線上，畫面會提示重新載入以領取金幣。</div>' +
    '</div>';
    if (typeof box.scrollIntoView === 'function') box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function loadAndRenderStudentAuditPanel(seat, teacherCc) {
    const box = document.getElementById('teacherAuditBox');
    if (!box || !window.U3_SAVE || typeof window.U3_SAVE.loadStudentAuditOnce !== 'function') return;
    box.innerHTML = '<div style="padding:12px;border-radius:10px;background:rgba(15,23,42,0.65);border:1.5px solid rgba(56,189,248,0.45);font-size:0.84rem;">⏳ 正在讀取 ' + escapeHtml(teacherCc) + ' 班座號 ' + escapeHtml(seat) + ' 的上線足跡與自動防覆蓋快照…</div>';
    if (typeof box.scrollIntoView === 'function') box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const REASON_LABELS = {
      high_water: '🏆 歷史最高進度',
      device_switch: '📱 換裝置前備份',
      login_backup: '🔑 登入自動備份',
      pre_restore: '↩️ 還原前備份',
      save: '💾 存檔備份'
    };
    const EVENT_LABELS = {
      login: '🔑 登入',
      device_switch: '📱 換裝置登入',
      save: '💾 存檔',
      pre_restore: '↩️ 還原前備份',
      restore: '♻️ 教師還原',
      teacher_grant: '🎁 教師補償'
    };
    function fmtDt(ts) {
      const n = Number(ts || 0);
      if (!n) return '-';
      const d = new Date(n);
      if (isNaN(d.getTime())) return '-';
      return d.toLocaleString('zh-TW', { hour12: false });
    }

    window.U3_SAVE.loadStudentAuditOnce(seat, teacherCc).then(function (audit) {
      const targetBox = document.getElementById('teacherAuditBox');
      if (!targetBox) return;
      const snaps = (audit && Array.isArray(audit.snapshots)) ? audit.snapshots : [];
      const logs = (audit && Array.isArray(audit.logs)) ? audit.logs : [];

      const snapRows = snaps.map(function (sn) {
        const sm = sn.summary || {};
        const heroName = getHeroDef(sm.heroId || 'zhen').name;
        const hellTag = Number(sm.hellTier || 0) > 0 ? (' 🔥地獄' + Number(sm.hellTier)) : '';
        const reasonTxt = REASON_LABELS[sn.reason] || sn.reason || '自動備份';
        return '<tr>' +
          '<td style="font-size:0.76rem;white-space:nowrap;">' + escapeHtml(fmtDt(sn.savedAt)) + '</td>' +
          '<td style="white-space:nowrap;">' + escapeHtml(reasonTxt) + '</td>' +
          '<td style="white-space:nowrap;">' + escapeHtml(sn.device || '瀏覽器') + '</td>' +
          '<td>' + escapeHtml(heroName) + ' Lv.' + Number(sm.level || 1) + hellTag + '<br><span style="font-size:0.74rem;opacity:0.85;">' + Number(sm.totalAnswered || 0) + ' 題・' + Number(sm.equipCount || 0) + ' 件裝備</span></td>' +
          '<td><button type="button" class="dq-btn dq-btn-primary" style="padding:3px 9px;font-size:0.76rem;min-height:26px;" data-restore-snap-seat="' + escapeHtml(seat) + '" data-restore-snap-id="' + escapeHtml(sn.snapId) + '" data-restore-snap-class="' + escapeHtml(teacherCc) + '">♻️ 一鍵還原</button></td>' +
        '</tr>';
      }).join('');

      const logRows = logs.map(function (lg) {
        const hellTag = Number(lg.hellTier || 0) > 0 ? (' 🔥地獄' + Number(lg.hellTier)) : '';
        const evtTxt = EVENT_LABELS[lg.event] || lg.event || '活動';
        const grantExtra = (lg.event === 'teacher_grant' && lg.grantAmount)
          ? ('<br><span style="color:#FDE047;font-size:0.72rem;">+' + Number(lg.grantAmount).toLocaleString('zh-TW') + '🪙' + (lg.grantReason ? (' ' + escapeHtml(lg.grantReason)) : '') + '</span>')
          : '';
        return '<tr>' +
          '<td style="font-size:0.76rem;white-space:nowrap;">' + escapeHtml(fmtDt(lg.ts)) + '</td>' +
          '<td style="white-space:nowrap;">' + escapeHtml(evtTxt) + grantExtra + '</td>' +
          '<td style="white-space:nowrap;">' + escapeHtml(lg.device || '瀏覽器') + '</td>' +
          '<td>Lv.' + Number(lg.level || 1) + hellTag + '</td>' +
          '<td>' + Number(lg.totalAnswered || 0) + ' 題・' + Number(lg.equipCount || 0) + ' 件</td>' +
        '</tr>';
      }).join('');

      targetBox.innerHTML = '<div style="padding:12px;border-radius:10px;background:rgba(15,23,42,0.82);border:1.5px solid rgba(56,189,248,0.55);">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">' +
          '<div style="font-weight:800;color:#7DD3FC;">🕒 ' + escapeHtml(teacherCc) + ' 班座號 ' + escapeHtml(seat) + '｜上線足跡與自動防覆蓋快照</div>' +
          '<button type="button" class="dq-btn" id="closeTeacherAuditBtn" style="padding:2px 9px;font-size:0.74rem;min-height:24px;">✕ 關閉</button>' +
        '</div>' +
        '<div style="font-weight:700;color:#FDE047;font-size:0.84rem;margin:6px 0;">🛡️ 雲端自動防覆蓋快照（獨立節點保護・最高保留 5 筆且永久鎖留最高進度）</div>' +
        (snaps.length
          ? '<div class="teacher-table-wrap"><table class="teacher-table"><thead><tr><th>備份時間</th><th>觸發類型</th><th>裝置</th><th>主角與進度</th><th>操作</th></tr></thead><tbody>' + snapRows + '</tbody></table></div>'
          : '<div style="font-size:0.82rem;color:#CBD5E1;padding:6px 0;">尚無自動快照（該生下次以新版網頁登入或存檔後即自動建立）。</div>') +
        '<div style="font-weight:700;color:#A5F3FC;font-size:0.84rem;margin:12px 0 6px;">📜 最近上線與存檔足跡（最多 15 筆）</div>' +
        (logs.length
          ? '<div class="teacher-table-wrap"><table class="teacher-table"><thead><tr><th>日期時間</th><th>事件</th><th>裝置</th><th>等級 / 地獄級</th><th>作答 / 裝備</th></tr></thead><tbody>' + logRows + '</tbody></table></div>'
          : '<div style="font-size:0.82rem;color:#CBD5E1;padding:6px 0;">尚無新版足跡紀錄（該生下次重新整理進入新版後開始自動記錄）。</div>') +
      '</div>';
    });
  }

  function buildTeacherPinBarHtml() {
    if (state.teacherPinUnlocked) {
      return '<div class="teacher-pin-bar is-unlocked" id="teacherPinBar">' +
        '<span class="teacher-pin-unlocked-badge">🔓 已解鎖教師管理權限（可檢視 PIN 碼與匯出報表）</span>' +
        '<button type="button" class="dq-btn dq-btn-gold" id="exportCsvBtn">📥 匯出 CSV</button>' +
        '<button type="button" class="dq-btn dq-btn-primary" id="openLiveReportBtn">🌐 線上檢視報告書</button>' +
        '<button type="button" class="dq-btn" id="exportReportBtn">📄 下載診斷報告書</button>' +
        '<button type="button" class="dq-btn" id="teacherHidePinBtn">🔒 鎖定並隱藏</button>' +
      '</div>';
    }
    return '<div class="teacher-pin-bar" id="teacherPinBar">' +
      '<label for="teacherAdminPinInput" style="font-weight:800;color:var(--dq-gold-bright);">🔐 教師管理密碼：</label>' +
      '<input id="teacherAdminPinInput" class="dq-input" type="password" inputmode="numeric" maxlength="16" placeholder="請輸入管理密碼" autocomplete="off">' +
      '<button type="button" class="dq-btn dq-btn-gold" id="teacherUnlockPinBtn">🔓 解鎖教師功能（PIN／報表）</button>' +
      (state.teacherPinError ? '<span class="teacher-pin-err" id="teacherPinErrMsg">' + escapeHtml(state.teacherPinError) + '</span>' : '') +
    '</div>';
  }

  function handleTeacherPinUnlockAttempt() {
    const inp = document.getElementById('teacherAdminPinInput');
    const val = String(inp ? inp.value : '').trim();
    if (val === TEACHER_ADMIN_PIN) {
      state.teacherPinUnlocked = true;
      state.teacherPinError = '';
      const bar = document.getElementById('teacherPinBar');
      if (bar) bar.outerHTML = buildTeacherPinBarHtml();
      const tc = state.teacherClassCode || state.classCode || '607';
      renderTeacherDashBody(window.__U3_LAST_STUDENTS || [], tc);
      showToast('🔓 已解鎖教師管理權限（可查看學生 PIN 碼與匯出 CSV／診斷報告書）');
    } else {
      state.teacherPinUnlocked = false;
      state.teacherPinError = '管理密碼錯誤，請重新輸入';
      const bar = document.getElementById('teacherPinBar');
      if (bar) bar.outerHTML = buildTeacherPinBarHtml();
      const retryInp = document.getElementById('teacherAdminPinInput');
      if (retryInp) retryInp.focus();
    }
  }

  function buildSetStatusHtml() {
    const lines = [];
    const active = getActiveSetId();
    if (active) {
      lines.push('<div style="font-size:0.8rem;color:#FDE68A;margin-top:4px;">✨ 【' + SET_DEFS[active].name + '】套裝加成啟動中！</div>');
    } else {
      const parts = [];
      Object.keys(SET_DEFS).forEach(function (sid) {
        const sd = SET_DEFS[sid];
        let n = 0;
        ['weapon', 'cape', 'head', 'aura'].forEach(function (slot) { if (state.equipped[slot] === sd[slot]) n += 1; });
        if (n > 0) parts.push(sd.name + ' ' + n + '/4');
      });
      if (parts.length) lines.push('<div style="font-size:0.8rem;color:#BAE6FD;margin-top:4px;">🧩 套裝進度：' + parts.join('、') + '（四件穿滿啟動加成與專屬外觀）</div>');
    }
    const activeD2 = getActiveD2SetId();
    if (activeD2) {
      const dsd = D2_SET_DEFS[activeD2];
      lines.push('<div style="font-size:0.8rem;color:#C4B5FD;margin-top:4px;">🌌 【' + dsd.name + '】2/2 已啟動！（' + dsd.bonus + '）</div>');
    } else {
      const d2Parts = [];
      Object.keys(D2_SET_DEFS).forEach(function (sid) {
        const dsd = D2_SET_DEFS[sid];
        const hasW = state.equipped.weapon === dsd.weapon;
        const hasO = state.equipped.offhand === dsd.offhand;
        if (hasW || hasO) {
          const missId = hasW ? dsd.offhand : dsd.weapon;
          const missDef = getEquipDef(missId);
          d2Parts.push(dsd.name + ' 1/2（缺：' + escapeHtml((missDef && missDef.name) || missId) + '）');
        }
      });
      if (d2Parts.length) lines.push('<div style="font-size:0.78rem;color:#DDD6FE;margin-top:4px;">🌌 暗黑套裝：' + d2Parts.join('、') + '</div>');
    }
    return lines.join('');
  }

  function renderModal() {
    const content = document.getElementById('modalContent');
    if (!content || !state.modalType) return;

    if (state.modalType === 'equip') {
      const SLOT_LABELS = { weapon: '武器', head: '頭部', offhand: '盾牌', cape: '披風', aura: '光環' };
      const eqs = getEquipList();
      const activeHeroId = (state.heroBuild && state.heroBuild.heroId) || 'zhen';
      syncActiveHeroEquippedRef();
      const isItemOwned = function (eq) {
        return !!window.U3_TEST_MODE || state.inventory.indexOf(eq.id) !== -1 || state.equipped[eq.slot] === eq.id;
      };
      const finalUnlocked = hasClearedFinalBoss();
      const shopTabDefs = [
        { key: 'weapon', label: '⚔️ 武器', count: eqs.filter(function (e) { return e.slot === 'weapon' && !e.requiresFinalClear; }).length },
        { key: 'd2_dark', label: '🌌 地獄暗黑傳說', count: eqs.filter(function (e) { return !!e.requiresFinalClear; }).length },
        { key: 'cape', label: '🦺 盔甲', count: eqs.filter(function (e) { return e.slot === 'cape'; }).length },
        { key: 'head', label: '👑 頭盔', count: eqs.filter(function (e) { return e.slot === 'head'; }).length },
        { key: 'aura', label: '✨ 光環', count: eqs.filter(function (e) { return e.slot === 'aura'; }).length },
        { key: 'offhand', label: '🔰 盾牌', count: eqs.filter(function (e) { return e.slot === 'offhand'; }).length },
        { key: 'all', label: '📦 全部', count: eqs.length }
      ];
      const activeShopTab = shopTabDefs.some(function (t) { return t.key === state.shopTab; }) ? state.shopTab : 'weapon';
      state.shopTab = activeShopTab;
      const categoryEqs = eqs.filter(function (eq) {
        if (activeShopTab === 'd2_dark') return !!eq.requiresFinalClear;
        if (activeShopTab === 'weapon') return eq.slot === 'weapon' && !eq.requiresFinalClear;
        if (activeShopTab === 'all') return true;
        return eq.slot === activeShopTab;
      });
      const ownedCnt = categoryEqs.filter(isItemOwned).length;
      const unownedCnt = categoryEqs.length - ownedCnt;
      const activeOwnedFilter = (state.shopOwnedFilter === 'owned' || state.shopOwnedFilter === 'unowned') ? state.shopOwnedFilter : 'all';
      state.shopOwnedFilter = activeOwnedFilter;
      const shopTabsHtml = '<div class="lb-tabs shop-tabs" role="tablist" aria-label="裝備分類">' +
        shopTabDefs.map(function (t) {
          return '<button type="button" role="tab" aria-selected="' + (t.key === activeShopTab ? 'true' : 'false') + '" class="lb-tab shop-tab ' + (t.key === activeShopTab ? 'is-active' : '') + '" data-shop-tab="' + t.key + '">' + t.label + ' <span style="opacity:0.8;">(' + t.count + ')</span></button>';
        }).join('') +
        '</div>' +
        '<div class="lb-tabs shop-owned-tabs" role="tablist" aria-label="擁有狀態篩選" style="margin-top:-4px;margin-bottom:10px;">' +
          '<button type="button" class="lb-tab ' + (activeOwnedFilter === 'all' ? 'is-active' : '') + '" data-shop-owned="all">📋 全部 (' + categoryEqs.length + ')</button>' +
          '<button type="button" class="lb-tab ' + (activeOwnedFilter === 'owned' ? 'is-active' : '') + '" data-shop-owned="owned">✅ 已擁有 (' + ownedCnt + ')</button>' +
          '<button type="button" class="lb-tab ' + (activeOwnedFilter === 'unowned' ? 'is-active' : '') + '" data-shop-owned="unowned">🔒 未擁有 (' + unownedCnt + ')</button>' +
        '</div>';
      const filteredEqs = categoryEqs.filter(function (eq) {
        if (activeOwnedFilter === 'owned') return isItemOwned(eq);
        if (activeOwnedFilter === 'unowned') return !isItemOwned(eq);
        return true;
      });
      const cardsHtml = filteredEqs.length ? filteredEqs.map(function (eq) {
        const owned = !!window.U3_TEST_MODE || state.inventory.indexOf(eq.id) !== -1;
        const equipped = state.equipped[eq.slot] === eq.id;
        const lockedByClear = !!(eq.requiresFinalClear && !finalUnlocked && !owned && !equipped);
        const holder = getEquipHolder(eq.id);
        const lockedByOther = !!(holder && holder !== activeHeroId);
        const holderName = lockedByOther ? getHeroShortName(holder) : '';
        const art = getArt();
        const rawIconSrc = (art.EQUIP_ICONS && art.EQUIP_ICONS[eq.id]) || (art.EQUIP_LAYERS && art.EQUIP_LAYERS[eq.id] ? art.EQUIP_LAYERS[eq.id].down : '');
        const iconSrc = withArtBust(rawIconSrc);
        const slotName = SLOT_LABELS[eq.slot] || eq.slot;
        const legendBadge = eq.tier ? '<span class="equip-legend-tag">✨ ' + escapeHtml(eq.tier) + '</span>' : '';
        const statusText = equipped
          ? '✅ 已裝備'
          : (lockedByClear
            ? '🔒 擊敗最終魔王「暗黑知識」後解鎖'
            : (lockedByOther
              ? ('🔒 ' + escapeHtml(holderName) + ' 裝備中（須先卸下）')
              : (owned
                ? (state.inventory.indexOf(eq.id) !== -1 ? '✅ 已擁有' : '🧪 測試版全開放')
                : (eq.bossDropOnly ? ((eq.hellDropOnly ? '🔥 僅限地獄級 1 以上擊敗「' : '🔒 僅限擊敗「') + escapeHtml((listFromCollection(getContent().BOSSES).find(function (b) { return b.id === getBossForExclusiveEquip(eq.id); }) || {}).name || '守護魔王') + '」掉落（商店買不到）') : ('🪙 ' + eq.price + ' 金幣')))));
        const actionBtn = equipped
          ? '<button type="button" class="dq-btn" style="min-height:36px;padding:4px 10px;font-size:0.82rem;" data-unequip-id="' + escapeHtml(eq.id) + '" data-unequip-slot="' + escapeHtml(eq.slot) + '">卸下</button>'
          : (lockedByClear
            ? '<button type="button" class="dq-btn" disabled style="min-height:36px;padding:4px 10px;font-size:0.82rem;opacity:0.75;">🔒 未解鎖</button>'
            : (lockedByOther
              ? '<button type="button" class="dq-btn equip-locked-btn" disabled data-locked-holder="' + escapeHtml(holder) + '" data-locked-eq-id="' + escapeHtml(eq.id) + '">🔒 ' + escapeHtml(holderName) + ' 裝備中（須先卸下）</button>'
              : (owned
                ? '<button type="button" class="dq-btn dq-btn-primary" style="min-height:36px;padding:4px 10px;font-size:0.82rem;" data-equip-id="' + escapeHtml(eq.id) + '">裝備穿戴</button>'
                : (eq.bossDropOnly
                  ? ''
                  : '<button type="button" class="dq-btn dq-btn-gold" style="min-height:36px;padding:4px 10px;font-size:0.82rem;" data-buy-id="' + escapeHtml(eq.id) + '"' + (state.coins < eq.price ? ' disabled' : '') + '>購買</button>'))));
        return '<div class="equip-card ' + (equipped ? 'is-equipped' : '') + (eq.tier ? ' is-legendary' : '') + (lockedByOther || lockedByClear ? ' is-locked-other' : '') + '">' +
          '<div class="equip-card-head">' +
            '<div class="equip-icon-box" style="' + (lockedByClear ? 'filter:grayscale(1) opacity(0.55);' : '') + '">' + (iconSrc ? '<img src="' + escapeHtml(iconSrc) + '" alt="" width="44" height="44" decoding="sync">' : '🛡️') + '</div>' +
            '<div><div style="font-weight:800;color:var(--dq-gold-bright);">' + escapeHtml(eq.name) + '<span class="equip-slot-tag">' + escapeHtml(slotName) + '</span>' + legendBadge + '</div>' +
            '<div style="font-size:0.75rem;color:#BAE6FD;">' + escapeHtml(eq.eduConcept || slotName) + '</div></div>' +
          '</div>' +
          '<div style="font-size:0.82rem;color:rgba(248,246,238,0.88);">' + (lockedByClear ? '🔒 擊敗最終魔王「暗黑知識」獲得「知識守護者」後解鎖購買。' : escapeHtml(eq.desc)) + '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-top:auto;">' +
            '<span style="font-size:0.78rem;color:' + (lockedByClear || lockedByOther || (!owned && eq.bossDropOnly) ? '#FCA5A5' : (equipped ? '#86EFAC' : '#FDE68A')) + ';">' +
              statusText +
            '</span>' +
            actionBtn +
          '</div>' +
        '</div>';
      }).join('') : '<div style="grid-column:1/-1;text-align:center;padding:24px 12px;color:#94A3B8;font-size:0.9rem;">此篩選分類目前沒有裝備。</div>';

      const activeHeroDef = getHeroDef(activeHeroId);
      const heroSwitchHtml = '<div class="hero-switch-section" style="padding:8px 12px;margin-bottom:10px;">' +
        '<div class="hero-switch-heading"><span>🔒 本紀錄檔專屬角色：<strong>' + escapeHtml(activeHeroDef.fullName || activeHeroDef.name) + '</strong>（想體驗其他角色，請回主畫面開啟紀錄檔 2 或 3 重新冒險）</span></div>' +
      '</div>';

      content.innerHTML =
        '<div class="modal-header"><h2 class="dq-window-title">🎒 科技裝備商店與紙娃娃換裝</h2><button type="button" class="dq-btn" id="modalCloseBtn">× 關閉</button></div>' +
        heroSwitchHtml +
        shopTabsHtml +
        '<div class="shop-layout">' +
          '<div class="paperdoll-preview-card">' +
            '<canvas id="shopPreviewCanvas" class="paperdoll-preview-canvas" width="384" height="384"></canvas>' +
            '<div style="font-weight:800;color:var(--dq-gold-bright);">' + escapeHtml(getHeroDef(activeHeroId).name) + ' · Lv.' + state.level + '</div>' +
            '<div style="font-size:0.82rem;">🪙 金幣：<strong>' + state.coins + '</strong><br>⚔️ 基礎攻擊：<strong>' + getBaseAtk() + '</strong></div>' +
            buildSetStatusHtml() +
          '</div>' +
          '<div class="equip-grid">' + cardsHtml + '</div>' +
        '</div>';

      const prev = document.getElementById('shopPreviewCanvas');
      if (prev && state.composedHero.down) {
        const pCtx = prev.getContext('2d');
        pCtx.setTransform(2, 0, 0, 2, 0, 0);
        pCtx.imageSmoothingEnabled = true;
        pCtx.imageSmoothingQuality = 'high';
        pCtx.clearRect(0, 0, 192, 192);
        pCtx.drawImage(state.composedHero.down, 0, 0, 192, 192);
      }
      return;
    }

    if (state.modalType === 'codex') {
      const lms = listFromCollection(getContent().LANDMARKS);
      const wrongQs = (window.U3_QUESTIONS || []).filter(function (q) {
        const st = state.questionStats[q.id];
        return st && st.wrong > 0 && st.streak < 2;
      });
      const tabLm = '<div class="codex-grid">' + lms.map(function (lm) {
        const read = !!state.readLandmarks[lm.id];
        return '<div class="codex-card ' + (read ? 'is-captured' : 'is-locked') + '">' +
          '<div style="font-weight:800;color:' + (read ? 'var(--dq-gold-bright)' : '#94A3B8') + ';">' + (read ? '✅ ' : '🔒 ') + escapeHtml(lm.title) + '</div>' +
          '<div style="font-size:0.82rem;">' + (read ? escapeHtml(lm.summary) : '尚未在地圖點擊閱讀此課本設施。') + '</div>' +
        '</div>';
      }).join('') + '</div>';

      const tabWrong = wrongQs.length
        ? wrongQs.map(function (q) {
            return '<div class="explanation-box" style="margin-bottom:8px;"><strong>❗ ' + escapeHtml(q.stem) + '</strong><br>正解：' + escapeHtml(findCorrectOptionText(q)) + '<br><span style="font-size:0.84rem;color:#FDE68A;">解析：' + escapeHtml(q.explanation) + '</span></div>';
          }).join('')
        : '<div style="padding:16px;text-align:center;color:var(--dq-success);font-weight:800;">🎉 太棒了！目前沒有待訂正錯題！</div>';

      content.innerHTML =
        '<div class="modal-header"><h2 class="dq-window-title">📖 課本知識圖鑑與錯題筆記</h2><button type="button" class="dq-btn" id="modalCloseBtn">× 關閉</button></div>' +
        '<div class="notebook-tabs">' +
          '<button type="button" class="dq-btn notebook-tab-btn ' + (state.modalTab === 'landmarks' ? 'is-active' : '') + '" data-codex-tab="landmarks">🏛️ 課本知識地標 (' + Object.keys(state.readLandmarks).length + '/' + lms.length + ')</button>' +
          '<button type="button" class="dq-btn notebook-tab-btn ' + (state.modalTab === 'wrong' ? 'is-active' : '') + '" data-codex-tab="wrong">📝 待訂正錯題 (' + wrongQs.length + ')</button>' +
          '<button type="button" class="dq-btn notebook-tab-btn" id="openSaveCodeInModalBtn">🔑 離線存檔碼</button>' +
          '<button type="button" class="dq-btn notebook-tab-btn" id="returnHomeCodexBtn">🏠 返回主畫面</button>' +
        '</div>' +
        (state.modalTab === 'wrong' ? tabWrong : tabLm);
      return;
    }

    if (state.modalType === 'warp') {
      const zList = window.U3_MAPS.ZONE_ORDER;
      const nextHell = (state.hellTier || 0) + 1;
      const canStartHell = state.defeatedBosses.indexOf(FINAL_BOSS_ID) !== -1 || !!window.U3_TEST_MODE;
      const hellBannerHtml = canStartHell
        ? '<div class="equip-card" style="margin-bottom:12px;border-color:#F97316;background:rgba(124,45,18,0.35);">' +
            '<div style="font-weight:800;color:#FDBA74;">🔥 地獄級挑戰模式（保留等級、裝備與已讀地標，從 3-1 重置全圖小怪、強化魔王與傳送點）</div>' +
            '<div style="font-size:0.82rem;color:#FED7AA;">目前階級：' + (state.hellTier > 0 ? ('地獄級 ' + state.hellTier) : '普通模式已破關') + '｜下一階：地獄級 ' + nextHell + '（魔王血量 +' + (nextHell * 35) + '%）｜全圖小怪、魔王與傳送點將重新封印</div>' +
            '<button type="button" class="dq-btn dq-btn-gold" id="openHellFromWarpBtn">🔥 開啟地獄級 ' + nextHell + '</button>' +
          '</div>'
        : (state.hellTier > 0
          ? '<div class="equip-card" style="margin-bottom:12px;border-color:#F97316;background:rgba(124,45,18,0.28);">' +
              '<div style="font-weight:800;color:#FDBA74;">🔥 目前挑戰中：地獄級 ' + state.hellTier + '（魔王血量 +' + (state.hellTier * 35) + '%）</div>' +
              '<div style="font-size:0.82rem;color:#FED7AA;">擊敗本輪各區魔王即可重新點亮傳送點；擊敗最終魔王「暗黑知識」後開啟地獄級 ' + nextHell + '！</div>' +
            '</div>'
          : '');
      const cards = zList.map(function (zid, idx) {
        const zDef = getZoneDef(zid);
        const unlocked = isWarpZoneUnlocked(zid);
        const isCurrent = zid === state.zoneId;
        const lockedLabel = zid === 'zone_final_corridor'
          ? '🔒 須擊敗長廊 10 幻影點亮'
          : (zid === 'zone_final_boss'
            ? '🔒 須擊敗最終魔王點亮'
            : '🔒 須擊敗本區魔王點亮');
        const btnLabel = isCurrent ? '📍 目前所在區' : (unlocked ? '🧭 傳送至此區' : lockedLabel);
        const btnDisabled = (!unlocked || isCurrent) ? ' disabled' : '';
        return '<div class="equip-card ' + (isCurrent ? 'is-equipped' : '') + '">' +
          '<div style="font-weight:800;color:var(--dq-gold-bright);">' + (idx + 1) + '. ' + escapeHtml(zDef.name) + '</div>' +
          '<div style="font-size:0.8rem;">建議等級上限 Lv.' + (zDef.softCapLv || 10) + '｜已讀地標 ' + getZoneReadCount(zid) + '/' + buildZoneLandmarks(zid).length + '</div>' +
          '<button type="button" class="dq-btn ' + (unlocked && !isCurrent ? 'dq-btn-primary' : '') + '" data-warp-zone="' + zid + '"' + btnDisabled + '>' + btnLabel + '</button>' +
        '</div>';
      }).join('');
      content.innerHTML =
        '<div class="modal-header"><h2 class="dq-window-title">🧭 分區快速傳送點（擊敗該區魔王後點亮開啟）</h2><button type="button" class="dq-btn" id="modalCloseBtn">× 關閉</button></div>' +
        hellBannerHtml +
        '<div class="equip-grid">' + cards + '</div>';
      return;
    }

    if (state.modalType === 'hell_clear') {
      const curTier = state.hellTier || 0;
      const nextTier = curTier + 1;
      const titleText = curTier > 0 ? ('🔥 恭喜制霸【地獄級 ' + curTier + '】！') : '🎉 恭喜破關！知識守護者';
      content.innerHTML =
        '<div class="modal-header"><h2 class="dq-window-title">' + titleText + '</h2></div>' +
        '<div style="padding:10px 4px;line-height:1.7;color:var(--dq-border);">' +
          '<p style="margin:0 0 10px;">你已經成功擊敗「暗黑知識」，獲得稱號<strong>「知識守護者」</strong>與<strong>【回歸之鑰・智慧冠冕】</strong>！</p>' +
          '<div class="equip-card" style="border-color:#F97316;background:rgba(124,45,18,0.32);margin-bottom:14px;">' +
            '<div style="font-weight:800;color:#FDBA74;">🔥 挑戰「地獄級 ' + nextTier + '」模式說明：</div>' +
            '<div style="font-size:0.88rem;color:#FED7AA;">• 保留目前角色<strong>等級、經驗值、金幣、全部裝備與已讀地標</strong>（地標不用重複讀）。<br>• 從 <strong>3-1 能源動力谷</strong>重新出發，重置全圖所有小怪與魔王。<br>• <strong>魔王全面強化</strong>（血量 +' + (nextTier * 35) + '%、碰撞傷害提升），考驗你的真本事！</div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">' +
            '<button type="button" class="dq-btn dq-btn-gold" id="enterHellModeBtn" style="flex:1 1 220px;min-height:46px;font-size:1rem;">🔥 進入地獄級 ' + nextTier + '</button>' +
            '<button type="button" class="dq-btn dq-btn-primary" id="hellReturnHomeBtn" style="flex:1 1 220px;min-height:46px;font-size:1rem;">🏠 返回現實（回主畫面）</button>' +
          '</div>' +
        '</div>';
      return;
    }

    if (state.modalType === 'savecode') {
      const code = state.started ? window.U3_SAVE.exportSaveCode(buildExportPayload()) : '';
      content.innerHTML =
        '<div class="modal-header"><h2 class="dq-window-title">🔑 離線存檔碼（無網路備援）</h2><button type="button" class="dq-btn" id="modalCloseBtn">× 關閉</button></div>' +
        (code ? '<div style="margin-bottom:12px;"><div class="lobby-label">📤 複製你的專屬存檔碼：</div><textarea id="exportSaveText" class="dq-input" rows="3" readonly>' + escapeHtml(code) + '</textarea><button type="button" class="dq-btn dq-btn-gold" id="copySaveCodeBtn" style="margin-top:6px;">📋 一鍵複製存檔碼</button></div>' : '') +
        '<div><div class="lobby-label">📥 貼上存檔碼還原進度：</div><textarea id="importSaveText" class="dq-input" rows="3" placeholder="貼上 U3SAVE1:..."></textarea><button type="button" class="dq-btn dq-btn-primary" id="doImportSaveBtn" style="margin-top:6px;">✅ 匯入並還原進度</button></div>';
      return;
    }

    if (state.modalType === 'teacher') {
      const teacherCc = (window.U3_SAVE && window.U3_SAVE.resolveClassCode(state.teacherClassCode || state.classCode)) || '607';
      state.teacherClassCode = teacherCc;
      content.innerHTML =
        '<div class="modal-header"><h2 class="dq-window-title">👩‍🏫 ' + escapeHtml(teacherCc) + ' 班教師進度儀表板</h2><button type="button" class="dq-btn" id="modalCloseBtn">× 關閉</button></div>' +
        '<div class="teacher-filter-bar">' +
          '<label for="teacherClassInput" style="font-weight:800;color:var(--dq-gold-bright);">🏫 查詢班級：</label>' +
          '<input id="teacherClassInput" class="dq-input" type="text" maxlength="8" value="' + escapeHtml(teacherCc) + '" placeholder="如 607、601">' +
          '<button type="button" class="dq-btn dq-btn-primary" id="teacherLoadClassBtn" style="min-height:38px;padding:6px 12px;">🔍 切換班級</button>' +
        '</div>' +
        '<div class="teacher-class-chips-bar" id="teacherClassChipsBar"><span class="teacher-chips-label">🚪 已登入班級房間：</span><span class="teacher-chips-loading">⏳ 偵測中…</span></div>' +
        buildTeacherPinBarHtml() +
        '<div id="teacherDashBody" style="padding:12px;text-align:center;">⏳ 正在從 Firebase 載入 ' + escapeHtml(teacherCc) + ' 班進度…</div>';

      if (Array.isArray(window.__U3_ACTIVE_CLASSES)) {
        renderTeacherClassChips(window.__U3_ACTIVE_CLASSES, teacherCc);
      }
      if (window.U3_SAVE && typeof window.U3_SAVE.loadActiveClassesOnce === 'function') {
        window.U3_SAVE.loadActiveClassesOnce().then(function (classes) {
          window.__U3_ACTIVE_CLASSES = classes;
          if (state.modalType === 'teacher') renderTeacherClassChips(classes, teacherCc);
        });
      }
      window.U3_SAVE.loadAllStudentsOnce(teacherCc).then(function (students) {
        window.__U3_LAST_STUDENTS = students;
        renderTeacherDashBody(students, teacherCc);
      });
    } else if (state.modalType === 'guestAdmin') {
      if (!state.guestAdminUnlocked) {
        const errHtml = state.guestAdminError
          ? '<div class="login-error-msg" style="margin-top:8px;">' + escapeHtml(state.guestAdminError) + '</div>'
          : '';
        content.innerHTML =
          '<div class="modal-header"><h2 class="dq-window-title">🔐 雲端訪客管理介面</h2><button type="button" class="dq-btn" id="modalCloseBtn">× 關閉</button></div>' +
          '<div style="padding:14px 4px;">' +
            '<p style="margin:0 0 10px;color:rgba(248,250,252,0.9);font-size:0.92rem;">請輸入 8 位數管理號碼，即可查看所有雲端訪客登入人數、角色等級、答題率與最後上線時間。</p>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
              '<input id="guestAdminCodeInput" class="dq-input" type="password" inputmode="numeric" maxlength="8" placeholder="請輸入管理號碼" style="max-width:220px;" autocomplete="off">' +
              '<button type="button" class="dq-btn dq-btn-primary" id="guestAdminUnlockBtn">🔓 驗證進入</button>' +
            '</div>' +
            errHtml +
          '</div>';
        setTimeout(function () {
          const inp = document.getElementById('guestAdminCodeInput');
          if (inp) inp.focus();
        }, 40);
        return;
      }

      const list = Array.isArray(state.guestAdminList) ? state.guestAdminList : [];
      const q = String(state.guestAdminQuery || '').trim().toLowerCase();
      const filtered = q ? list.filter(function (g) { return String(g.guestId || '').toLowerCase().indexOf(q) !== -1; }) : list;
      let startedCnt = 0;
      let clearedCnt = 0;
      let sumAns = 0;
      let sumCor = 0;
      list.forEach(function (g) {
        if (g.activeSlotCount > 0) startedCnt += 1;
        if (g.maxDefeatedCount >= 12 || g.maxHellTier > 0) clearedCnt += 1;
        sumAns += (g.totalAnswered || 0);
        sumCor += (g.totalCorrect || 0);
      });
      const totalAcc = sumAns > 0 ? Math.round((sumCor / sumAns) * 100) + '%' : '—';

      const rowsHtml = filtered.map(function (g) {
        const heroDesc = g.slots && g.slots.length
          ? g.slots.map(function (sl) {
              const hName = getHeroShortName(sl.heroId);
              const hellTxt = sl.hellTier > 0 ? (' 🔥地獄' + sl.hellTier) : '';
              return hName + ' Lv.' + sl.level + hellTxt;
            }).join('<br>')
          : '<span style="opacity:0.65;">尚未創角</span>';
        const accPct = g.totalAnswered > 0 ? (Math.round((g.totalCorrect / g.totalAnswered) * 100) + '%') : '—';
        const ansTxt = g.totalAnswered > 0 ? (g.totalCorrect + ' / ' + g.totalAnswered + '（' + accPct + '）') : '0 / 0';
        const dt = g.updatedAt ? new Date(g.updatedAt) : null;
        const pad2 = function (n) { return n < 10 ? '0' + n : String(n); };
        const timeTxt = (dt && !isNaN(dt.getTime()))
          ? (dt.getFullYear() + '/' + pad2(dt.getMonth() + 1) + '/' + pad2(dt.getDate()) + ' ' + pad2(dt.getHours()) + ':' + pad2(dt.getMinutes()))
          : '—';
        return '<tr>' +
          '<td><strong>' + escapeHtml(g.guestId) + '</strong></td>' +
          '<td>' + heroDesc + '</td>' +
          '<td>' + (g.maxDefeatedCount || 0) + ' / 12 區</td>' +
          '<td>' + escapeHtml(ansTxt) + '</td>' +
          '<td>' + escapeHtml(timeTxt) + '</td>' +
          '<td><button type="button" class="dq-btn slot-danger-btn" style="padding:4px 8px;font-size:0.78rem;min-height:28px;" data-delete-guest="' + escapeHtml(g.guestId) + '">🗑️ 刪除</button></td>' +
        '</tr>';
      }).join('');

      content.innerHTML =
        '<div class="modal-header">' +
          '<h2 class="dq-window-title">☁️ 雲端訪客管理介面</h2>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<button type="button" class="dq-btn dq-btn-primary" id="guestAdminRefreshBtn">🔄 重新整理</button>' +
            '<button type="button" class="dq-btn" id="guestAdminLockBtn">🔒 鎖定</button>' +
            '<button type="button" class="dq-btn" id="modalCloseBtn">× 關閉</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:10px;">' +
          '<div style="padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.7);border:1px solid rgba(245,198,59,0.3);"><div style="font-size:0.75rem;color:#BAE6FD;">總訪客帳號</div><div style="font-size:1.15rem;font-weight:900;color:#FEF08A;">' + list.length + ' 人</div></div>' +
          '<div style="padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.7);border:1px solid rgba(245,198,59,0.3);"><div style="font-size:0.75rem;color:#BAE6FD;">已開局遊玩</div><div style="font-size:1.15rem;font-weight:900;color:#4ADE80;">' + startedCnt + ' 人</div></div>' +
          '<div style="padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.7);border:1px solid rgba(245,198,59,0.3);"><div style="font-size:0.75rem;color:#BAE6FD;">累計答題／正確率</div><div style="font-size:1.05rem;font-weight:900;color:#FDE047;">' + sumAns + ' 題（' + totalAcc + '）</div></div>' +
          '<div style="padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.7);border:1px solid rgba(245,198,59,0.3);"><div style="font-size:0.75rem;color:#BAE6FD;">通關／地獄級</div><div style="font-size:1.15rem;font-weight:900;color:#F472B6;">' + clearedCnt + ' 人</div></div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">' +
          '<input id="guestAdminSearchInput" class="dq-input" type="text" maxlength="12" value="' + escapeHtml(state.guestAdminQuery || '') + '" placeholder="🔍 搜尋訪客暱稱…" style="max-width:240px;min-height:36px;padding:5px 10px;">' +
          '<span style="font-size:0.8rem;color:rgba(248,250,252,0.78);">顯示 ' + filtered.length + ' / ' + list.length + ' 筆' + (state.guestAdminLoading ? '（⏳ 載入中…）' : '') + '</span>' +
        '</div>' +
        (state.guestAdminLoading && list.length === 0
          ? '<div style="padding:18px;text-align:center;">⏳ 正在從 Firebase 載入雲端訪客資料…</div>'
          : (filtered.length === 0
            ? '<div style="padding:18px;text-align:center;opacity:0.8;">尚無符合條件的雲端訪客紀錄。</div>'
            : '<div class="teacher-table-wrap"><table class="teacher-table"><thead><tr><th>訪客暱稱</th><th>角色與等級</th><th>關卡進度</th><th>答題正確率</th><th>最後上線</th><th>操作</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>'));
    } else if (state.modalType === 'leaderboard') {
      renderLeaderboardModal(content);
    }
  }

  function refreshGuestAdminList() {
    if (!window.U3_SAVE || typeof window.U3_SAVE.loadAllGuestsOnce !== 'function') return;
    state.guestAdminLoading = true;
    if (state.modalType === 'guestAdmin') renderModal();
    window.U3_SAVE.loadAllGuestsOnce().then(function (list) {
      state.guestAdminList = Array.isArray(list) ? list : [];
      state.guestAdminLoading = false;
      if (state.modalType === 'guestAdmin') renderModal();
    });
  }

  function handleGuestAdminUnlockAttempt() {
    const inp = document.getElementById('guestAdminCodeInput');
    const code = String(inp ? inp.value : '').trim();
    if (code !== '03170317') {
      state.guestAdminError = '❌ 管理號碼不正確，請重新輸入！';
      renderModal();
      return;
    }
    state.guestAdminUnlocked = true;
    state.guestAdminError = '';
    refreshGuestAdminList();
  }

  function refreshLeaderboardList() {
    if (!window.U3_SAVE || typeof window.U3_SAVE.loadLeaderboardOnce !== 'function') return;
    state.leaderboardLoading = true;
    if (state.modalType === 'leaderboard') renderModal();
    const totalEquip = listFromCollection(getContent().EQUIPMENT).length || 34;
    window.U3_SAVE.loadLeaderboardOnce(totalEquip).then(function (list) {
      state.leaderboardList = Array.isArray(list) ? list : [];
      state.leaderboardLoading = false;
      if (state.modalType === 'leaderboard') renderModal();
    });
  }

  function renderLeaderboardModal(content) {
    const allList = Array.isArray(state.leaderboardList) ? state.leaderboardList : [];
    const myCc = (window.U3_SAVE && !window.U3_SAVE.isGuestClass(state.classCode) && state.classCode)
      ? state.classCode
      : (state.teacherClassCode || '607');
    const classCounts = {};
    allList.forEach(function (row) {
      if (!row.isGuest && row.classCode) {
        classCounts[row.classCode] = (classCounts[row.classCode] || 0) + 1;
      }
    });
    if (myCc && !classCounts[myCc]) classCounts[myCc] = 0;
    const classList = Object.keys(classCounts).sort(function (a, b) { return String(a).localeCompare(String(b)); });
    let activeClass = state.leaderboardClassCode || myCc;
    if (classList.length && classList.indexOf(activeClass) === -1) activeClass = classList[0];
    const tab = state.leaderboardTab || 'all';
    const filtered = allList.filter(function (row) {
      if (tab === 'class') return !row.isGuest && row.classCode === activeClass;
      if (tab === 'guest') return !!row.isGuest;
      return true;
    });
    const classChipsBarHtml = (tab === 'class' && classList.length > 0)
      ? ('<div class="teacher-class-chips-bar" style="margin-bottom:10px;"><span class="teacher-chips-label">🏫 選擇班級：</span>' +
          classList.map(function (cc) {
            const isAct = cc === activeClass;
            return '<button type="button" class="teacher-class-chip' + (isAct ? ' is-active' : '') + '" data-lb-class="' + escapeHtml(cc) + '">' + escapeHtml(cc) + ' 班 (' + (classCounts[cc] || 0) + '人)</button>';
          }).join('') +
        '</div>')
      : '';

    let myBannerHtml = '';
    if (state.seatNo) {
      const myIdx = filtered.findIndex(function (r) {
        return r.classCode === (state.classCode || '607') && r.seatNo === state.seatNo;
      });
      if (myIdx === 0) {
        myBannerHtml = '<div class="lb-my-rank-banner">👑 太強了！你目前稱霸本榜第 1 名！</div>';
      } else if (myIdx > 0) {
        const me = filtered[myIdx];
        const prev = filtered[myIdx - 1];
        let gapTxt = '繼續加油就能超車';
        if ((prev.hellTier || 0) > (me.hellTier || 0)) {
          gapTxt = '進入🔥地獄級 ' + prev.hellTier + ' 就能追上第 ' + myIdx + ' 名';
        } else if ((prev.defeatedCount || 0) > (me.defeatedCount || 0)) {
          gapTxt = '再多打通 ' + (prev.defeatedCount - me.defeatedCount) + ' 區就能追上第 ' + myIdx + ' 名';
        } else if ((prev.equipPct || 0) > (me.equipPct || 0)) {
          gapTxt = '再多蒐集 ' + (prev.equipPct - me.equipPct) + '% 裝備就能追上第 ' + myIdx + ' 名';
        } else if ((prev.level || 0) > (me.level || 0)) {
          gapTxt = '再升 ' + (prev.level - me.level) + ' 級就能追上第 ' + myIdx + ' 名';
        }
        myBannerHtml = '<div class="lb-my-rank-banner">✨ 你的目前名次：第 ' + (myIdx + 1) + ' 名（' + escapeHtml(gapTxt) + '！）</div>';
      } else {
        myBannerHtml = '<div class="lb-my-rank-banner">🚀 建立勇者並開始冒險後，你的戰績就會登上英雄榜！</div>';
      }
    } else {
      myBannerHtml = '<div class="lb-my-rank-banner">💡 登入班級座號或訪客雲端，就能看到自己的即時名次與追分目標！</div>';
    }

    const rowsHtml = filtered.map(function (r, idx) {
      const rank = idx + 1;
      const medal = rank === 1 ? '🥇' : (rank === 2 ? '🥈' : (rank === 3 ? '🥉' : ('#' + rank)));
      const isMe = !!(state.seatNo && r.classCode === (state.classCode || '607') && r.seatNo === state.seatNo);
      const classLabel = r.isGuest ? '☁️ 訪客' : (escapeHtml(r.classCode) + ' 班');
      const seatLabel = r.isGuest ? escapeHtml(r.seatNo) : (escapeHtml(r.seatNo) + ' 號');
      const heroName = getHeroShortName(r.heroId);
      const badges = [];
      if (r.hellTier > 0) badges.push('🔥 地獄征服者');
      if (r.equipPct >= 80) badges.push('🎒 裝備收藏家');
      if (r.readLandmarksCount >= 40) badges.push('📖 百科達人');
      if (r.totalAnswered >= 30 && r.accuracyPct >= 90) badges.push('🎯 神準智者');
      const badgesHtml = badges.length
        ? '<div class="lb-badges-row">' + badges.map(function (b) { return '<span class="lb-badge">' + escapeHtml(b) + '</span>'; }).join('') + '</div>'
        : '';
      const hellBadge = r.hellTier > 0 ? (' <span class="lb-badge" style="border-color:#F87171;color:#FCA5A5;">🔥 地獄' + r.hellTier + '</span>') : '';
      return '<tr class="' + (isMe ? 'lb-row-me' : '') + '">' +
        '<td><span class="lb-rank-medal">' + medal + '</span></td>' +
        '<td>' + classLabel + '</td>' +
        '<td><strong>' + seatLabel + '</strong>' + (isMe ? ' <span style="color:#FDE047;font-size:0.74rem;">(你)</span>' : '') + '</td>' +
        '<td><strong>' + escapeHtml(heroName) + '</strong>' + badgesHtml + '</td>' +
        '<td>Lv.' + (r.level || 1) + '</td>' +
        '<td>' + (r.defeatedCount || 0) + ' / 12 區' + hellBadge + '</td>' +
        '<td><div><strong>' + (r.equipPct || 0) + '%</strong> <span style="font-size:0.74rem;opacity:0.78;">(' + (r.ownedEquipCount || 0) + '/' + (r.totalEquipCount || 34) + ')</span></div>' +
          '<div class="lb-equip-bar"><div class="lb-equip-fill" style="width:' + (r.equipPct || 0) + '%;"></div></div></td>' +
      '</tr>';
    }).join('');

    content.innerHTML =
      '<div class="modal-header">' +
        '<h2 class="dq-window-title">🏆 社會勇者英雄排行榜</h2>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="dq-btn dq-btn-primary" id="lbRefreshBtn">🔄 重新整理</button>' +
          '<button type="button" class="dq-btn" id="modalCloseBtn">× 關閉</button>' +
        '</div>' +
      '</div>' +
      '<div class="lb-tabs" role="tablist" aria-label="排行榜分頁">' +
        '<button type="button" class="lb-tab ' + (tab === 'all' ? 'is-active' : '') + '" data-lb-tab="all">🌍 跨班＋訪客總榜</button>' +
        '<button type="button" class="lb-tab ' + (tab === 'class' ? 'is-active' : '') + '" data-lb-tab="class">🏫 各班排行（' + classList.length + ' 班）</button>' +
        '<button type="button" class="lb-tab ' + (tab === 'guest' ? 'is-active' : '') + '" data-lb-tab="guest">☁️ 訪客榜</button>' +
      '</div>' +
      classChipsBarHtml +
      myBannerHtml +
      (state.leaderboardLoading && allList.length === 0
        ? '<div style="padding:18px;text-align:center;">⏳ 正在從 Firebase 載入英雄排行榜…</div>'
        : (filtered.length === 0
          ? '<div style="padding:18px;text-align:center;opacity:0.8;">此分類目前尚無上榜勇者，快來搶下第 1 名！</div>'
          : '<div class="teacher-table-wrap"><table class="teacher-table"><thead><tr><th>名次</th><th>班級</th><th>座號／暱稱</th><th>角色與勳章</th><th>等級</th><th>破關進度</th><th>裝備蒐集</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>')) +
      '<div style="margin-top:8px;font-size:0.76rem;color:rgba(248,250,252,0.72);">📌 排行依「地獄級 → 破關區數 → 裝備蒐集 % → 等級」排序；每位玩家取最高進度紀錄檔上榜。</div>';
  }

  /* ---------- 即時更新（亞格位移動＋角落滑步＋巡邏怪＋磁吸掉落） ---------- */
  function isLandmarkTile(tx, ty) {
    return (state.zoneLandmarks || []).some(function (l) {
      return tx >= l.tileX && tx < l.tileX + l.wTiles && ty >= l.tileY && ty < l.tileY + l.hTiles;
    });
  }

  function countBlockedCorners(nx, ny) {
    const r = PLAYER_RADIUS;
    const corners = [[nx - r, ny - r], [nx + r, ny - r], [nx - r, ny + r], [nx + r, ny + r]];
    let blocked = 0;
    for (let i = 0; i < corners.length; i += 1) {
      const tx = Math.floor(corners[i][0] + 0.5);
      const ty = Math.floor(corners[i][1] + 0.5);
      if (!window.U3_MAPS.isTileWalkable(state.zoneId, tx, ty) || isLandmarkTile(tx, ty) || isClosedGateTile(tx, ty) ||
          state.zoneProps.some(function (p) { return !p.cut && p.x === tx && p.y === ty; })) {
        blocked += 1;
      }
    }
    return blocked;
  }

  function isPosFreeForHero(nx, ny) {
    return countBlockedCorners(nx, ny) === 0;
  }

  /** 舊存檔／草叢重疊卡死自癒：若起點被阻擋，自動吸附至最近可走空位 */
  function ensureHeroUnstuck() {
    if (!window.U3_MAPS) return;
    if (isPosFreeForHero(state.px, state.py)) return;
    const radii = [0.35, 0.7, 1.0, 1.5, 2.0, 2.5, 3.0];
    for (let ri = 0; ri < radii.length; ri += 1) {
      const rad = radii[ri];
      for (let a = 0; a < 12; a += 1) {
        const ang = (a / 12) * Math.PI * 2;
        const cx = state.px + Math.cos(ang) * rad;
        const cy = state.py + Math.sin(ang) * rad;
        if (isPosFreeForHero(cx, cy)) {
          state.px = cx;
          state.py = cy;
          return;
        }
      }
    }
    const zMap = window.U3_MAPS.getZoneMap(state.zoneId);
    state.px = zMap.spawn.x;
    state.py = zMap.spawn.y;
  }

  function canSlideOrStep(candX, candY, curBlocked) {
    const nb = countBlockedCorners(candX, candY);
    if (nb === 0) return true;
    if (curBlocked > 0 && nb <= curBlocked) {
      return window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(candX), Math.round(candY));
    }
    return false;
  }

  /** 未解鎖傳送門彈回安全格，避免對話框關閉後原地重複觸發卡死 */
  function bounceHeroFromLockedPortal(zMap, portalX, portalY) {
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
    state.keysDown = {};
    state.tapNudge = null;
    const candidates = [];
    if (zMap && zMap.returnSpawn && Math.hypot(zMap.returnSpawn.x - portalX, zMap.returnSpawn.y - portalY) <= 2.2) {
      candidates.push({ x: zMap.returnSpawn.x, y: zMap.returnSpawn.y });
    }
    const dirVec = {
      up: { dx: 0, dy: -1 },
      down: { dx: 0, dy: 1 },
      left: { dx: -1, dy: 0 },
      right: { dx: 1, dy: 0 }
    }[state.dir] || { dx: 1, dy: 0 };
    candidates.push({ x: portalX - dirVec.dx * 1.15, y: portalY - dirVec.dy * 1.15 });
    candidates.push({ x: portalX - 1.15, y: portalY });
    candidates.push({ x: portalX, y: portalY - 1.15 });
    candidates.push({ x: portalX, y: portalY + 1.15 });
    candidates.push({ x: portalX + 1.15, y: portalY });
    if (zMap && zMap.spawn) candidates.push({ x: zMap.spawn.x, y: zMap.spawn.y });
    for (let i = 0; i < candidates.length; i += 1) {
      const c = candidates[i];
      if (!window.U3_MAPS.getPortalAt(state.zoneId, Math.round(c.x), Math.round(c.y)) && isPosFreeForHero(c.x, c.y)) {
        state.px = c.x;
        state.py = c.y;
        return;
      }
    }
    ensureHeroUnstuck();
  }

  function pollGamepad() {
    if (!navigator.getGamepads) return { x: 0, y: 0 };
    let pads;
    try { pads = navigator.getGamepads(); } catch (_e) { return { x: 0, y: 0 }; }
    if (!pads) return { x: 0, y: 0 };
    for (let i = 0; i < pads.length; i += 1) {
      const gp = pads[i];
      if (!gp) continue;
      let gx = 0;
      let gy = 0;
      if (gp.axes && gp.axes.length >= 2) {
        if (Math.abs(gp.axes[0]) > 0.25) gx = gp.axes[0];
        if (Math.abs(gp.axes[1]) > 0.25) gy = gp.axes[1];
      }
      if (gp.buttons) {
        if (gp.buttons[14] && gp.buttons[14].pressed) gx = -1;
        if (gp.buttons[15] && gp.buttons[15].pressed) gx = 1;
        if (gp.buttons[12] && gp.buttons[12].pressed) gy = -1;
        if (gp.buttons[13] && gp.buttons[13].pressed) gy = 1;
        const btnA = !!(gp.buttons[0] && gp.buttons[0].pressed);
        if (btnA && !state.gamepadPrevA) handleActionA();
        state.gamepadPrevA = btnA;
      }
      if (gx !== 0 || gy !== 0) return { x: gx, y: gy };
    }
    return { x: 0, y: 0 };
  }

  function syncOverlayGuards() {
    const battleEl = document.getElementById('battleOverlay');
    const dialogEl = document.getElementById('dialogOverlay');
    const lmEl = document.getElementById('landmarkOverlay');
    const modalEl = document.getElementById('modalBackdrop');
    const introEl = document.getElementById('worldIntroOverlay');
    const u4El = document.getElementById('unit4PortalOverlay');
    if (state.battle && battleEl && battleEl.classList.contains('hidden')) state.battle = null;
    if (state.dialog && dialogEl && dialogEl.classList.contains('hidden')) state.dialog = null;
    if (state.activeLandmark && lmEl && lmEl.classList.contains('hidden')) state.activeLandmark = null;
    if (state.modalType && modalEl && modalEl.classList.contains('hidden')) state.modalType = null;
    if (state.worldIntroActive && introEl && introEl.classList.contains('hidden')) state.worldIntroActive = false;
    if (state.unit4PortalOpen && u4El && u4El.classList.contains('hidden')) state.unit4PortalOpen = false;
  }

  function clearEnemyAttacks() {
    state.enemyProjectiles = [];
    state.enemyHazards = [];
    state.heroHitFlashUntil = 0;
    state.heroVignetteUntil = 0;
    state.heroHitStunUntil = 0;
    state.heroKnockVx = 0;
    state.heroKnockVy = 0;
    state.heroHitRings = [];
    if (Array.isArray(state.zoneMonsters)) {
      state.zoneMonsters.forEach(function (m) {
        m.aimWarnUntil = 0;
        m.aimType = null;
      });
    }
  }

  function grantOverlayPauseGrace() {
    clearEnemyAttacks();
    const nowMs = performance.now();
    state.invulnUntil = Math.max(state.invulnUntil || 0, nowMs + 1500);
    if (Array.isArray(state.zoneMonsters)) {
      state.zoneMonsters.forEach(function (m) {
        if (m && !m.defeated) m.shootCooldownUntil = Math.max(m.shootCooldownUntil || 0, nowMs + 1500);
      });
    }
  }

  function triggerHeroHitFeedback(nowMs, pushAngle, isHeavy, dmgVal) {
    const heavy = !!isHeavy;
    // 1. 畫面震動（重擊 12 / 一般 7）
    state.screenShakeUntil = Math.max(state.screenShakeUntil || 0, nowMs + 280);
    state.screenShakeAmp = Math.max(state.screenShakeAmp || 0, heavy ? 12 : 7);
    // 2. 主角紅白受擊高光（190ms）與畫面四邊紅光閃爍（360ms）
    state.heroHitFlashUntil = nowMs + 190;
    state.heroVignetteUntil = nowMs + 360;
    // 3. 220ms 短暫受擊後退硬直＋反方向平滑衝擊滑移
    let ang = pushAngle;
    if (typeof ang !== 'number' || isNaN(ang)) {
      const fallbackMap = { down: -Math.PI / 2, up: Math.PI / 2, left: 0, right: Math.PI };
      ang = fallbackMap[state.dir] !== undefined ? fallbackMap[state.dir] : -Math.PI / 2;
    }
    const knockSpeed = heavy ? 8.2 : 6.4;
    state.heroHitStunUntil = nowMs + 220;
    state.heroKnockVx = Math.cos(ang) * knockSpeed;
    state.heroKnockVy = Math.sin(ang) * knockSpeed;
    // 4. 碰撞點擴散衝擊圈＋火花粒子
    if (!Array.isArray(state.heroHitRings)) state.heroHitRings = [];
    state.heroHitRings.push({ x: state.px, y: state.py, bornMs: nowMs, until: nowMs + 300, heavy: heavy });
    const sparkCount = heavy ? 12 : 8;
    for (let i = 0; i < sparkCount; i += 1) {
      const sa = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = (heavy ? 4.4 : 3.2) + Math.random() * 2.2;
      state.particles.push({
        x: state.px,
        y: state.py,
        vx: Math.cos(sa) * spd,
        vy: Math.sin(sa) * spd - 0.8,
        color: i % 3 === 0 ? '#FEF08A' : (i % 3 === 1 ? '#EF4444' : '#F97316'),
        until: nowMs + (heavy ? 360 : 280)
      });
    }
    // 5. 放大醒目扣血浮字
    const label = (heavy ? '💥 -' : '-') + dmgVal + ' ❤️';
    spawnFloatText(state.px, state.py - 0.72, label, '#FCA5A5', { big: true });
  }

  function applyEnemyMapHit(dmg, pushAngle, ownerName, isBoss, attackerObj) {
    if (!state.started || state.openingVideoOpen || state.worldIntroActive || state.unit4PortalOpen || state.battle || state.dialog || state.activeLandmark || state.modalType) return false;
    const nowMs = performance.now();
    if (nowMs <= state.invulnUntil) return false;
    let hitDmg = Number(dmg || 20);
    if (hasEquippedSkill('patrol_guard') || state.equipped.cape === 'eq_cape_police_uniform') hitDmg = Math.round(hitDmg * 0.7);
    if (hasPoliceSet()) hitDmg = Math.round(hitDmg * 0.8);
    hitDmg = Math.max(1, hitDmg);
    if (tryConsumeRockShield(!!isBoss)) {
      state.invulnUntil = nowMs + 1500;
      updateHud();
      return true;
    }
    if (tryTriggerOculusTeleport(nowMs, false)) {
      state.invulnUntil = nowMs + 1200;
      updateHud();
      return true;
    }
    const d2ShRes = handleD2ShieldOnHit(attackerObj || null, nowMs, false);
    if (d2ShRes && d2ShRes.blocked) {
      state.invulnUntil = nowMs + 1200;
      updateHud();
      return true;
    }
    state.invulnUntil = nowMs + 1500;
    state.hp = Math.max(0, state.hp - hitDmg);
    AudioEngine.playHurt();
    triggerHeroHitFeedback(nowMs, pushAngle, !!isBoss, hitDmg);
    updateHud();
    if (state.hp <= 0) {
      const killerMon = (state.zoneMonsters || []).find(function (m) { return m && !m.defeated && m.def && m.def.name === ownerName; });
      state.battle = { monObj: { def: { name: ownerName || '敵方攻擊', isBoss: !!isBoss }, hp: killerMon ? Math.max(0, Math.ceil(killerMon.hp)) : 0, maxHp: killerMon ? Math.ceil(killerMon.maxHp) : 0, isBoss: !!isBoss }, phase: 'defeat', defeatPenalty: buildDefeatPenaltyPreview() };
      renderBattleOverlay();
    }
    return true;
  }

  function distPointToSegment(px, py, x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 1e-6) return Math.hypot(px - x0, py - y0);
    const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / lenSq));
    return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
  }

  function hasLineOfSight(x0, y0, x1, y1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / 0.3));
    for (let i = 1; i < steps; i += 1) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const tx = Math.round(cx);
      const ty = Math.round(cy);
      if (!window.U3_MAPS.isTileWalkable(state.zoneId, tx, ty)) return false;
      if (state.zoneProps.some(function (p) { return !p.cut && Math.hypot(p.x - cx, p.y - cy) <= 0.48; })) return false;
    }
    return true;
  }

  function hitMonsterByAttack(monObj, extraDmg) {
    if (!monObj || monObj.defeated) return;
    if (monObj.isBoss && getBossShieldStatus(monObj).shielded) {
      handleBlockedBossShield(monObj);
      return;
    }
    if (monObj.noQuiz) {
      const dmg = getBaseAtk() + Number(extraDmg || 0);
      applyDamageAndKnockbackToMonster(monObj, dmg, false, '⚔️');
      if (!monObj.defeated) {
        const nowM = performance.now();
        const tid = monObj.uid || (monObj.def && monObj.def.id) || 'm';
        if (hasHellIncenseSwordSkill() && Math.random() < 0.40) {
          if (!state.hellIncenseCdMap) state.hellIncenseCdMap = {};
          if (nowM >= (state.hellIncenseCdMap[tid] || 0)) {
            state.hellIncenseCdMap[tid] = nowM + 4000;
            monObj.stunUntil = nowM + 800;
            spawnFloatText(monObj.x, monObj.y - 0.65, '🕯️ 鎮煞停滯!', '#F59E0B');
          }
        }
        if (hasHellGavelSkill() && Math.random() < 0.20) {
          if (!state.hellGavelCdMap) state.hellGavelCdMap = {};
          if (nowM >= (state.hellGavelCdMap[tid] || 0)) {
            state.hellGavelCdMap[tid] = nowM + 10000;
            monObj.stunUntil = nowM + 1200;
            spawnFloatText(monObj.x, monObj.y - 0.65, '🔨 眩暈!', '#38BDF8');
          }
        }
        if (hasHellAbacusSkill() && Math.random() < 0.10) {
          spawnDrop(monObj.x, monObj.y, 'coin', 1);
        }
      }
      return;
    }
    triggerQuizFreezeForMonster(monObj);
  }

  function updateWorld(dt, nowMs) {
    syncOverlayGuards();
    if (!state.started || state.sessionLocked || state.openingVideoOpen || state.worldIntroActive || state.unit4PortalOpen || state.battle || state.dialog || state.activeLandmark || state.modalType) return;
    if ((state.hellSupplyCdUntil || 0) > 0 && nowMs - (state.lastSupplyHudTickMs || 0) >= 500) {
      state.lastSupplyHudTickMs = nowMs;
      if (nowMs >= state.hellSupplyCdUntil) state.hellSupplyCdUntil = 0;
      updateHud();
    }
    ensureHeroUnstuck();
    tryTriggerLightningBurst(nowMs);
    tickSetAuras(nowMs);
    if (state.magicBurstAnim && !state.magicBurstAnim.impacted && nowMs >= state.magicBurstAnim.burstMs) {
      executeMagicBurstImpact(state.magicBurstAnim, nowMs);
    }
    if (Array.isArray(state.fivePowerBursts) && state.fivePowerBursts.length > 0) {
      for (let i = state.fivePowerBursts.length - 1; i >= 0; i -= 1) {
        const fb = state.fivePowerBursts[i];
        if (!fb.splitImpacted && nowMs >= fb.splitMs) {
          fb.splitImpacted = true;
          executeFivePowerSplitImpact(fb, nowMs);
        }
        if (nowMs >= fb.until) {
          state.fivePowerBursts.splice(i, 1);
        }
      }
    }

    // 1. 計算輸入向量（虛擬搖桿 + 短按推進 + 鍵盤方向鍵/WASD + 實體手把）
    let ix = state.joyVec.x || 0;
    let iy = state.joyVec.y || 0;
    if (Math.hypot(ix, iy) < 0.05 && state.tapNudge && nowMs < state.tapNudge.until) {
      ix = state.tapNudge.vx;
      iy = state.tapNudge.vy;
    }
    const gpVec = pollGamepad();
    ix += gpVec.x;
    iy += gpVec.y;
    if (state.keysDown.ArrowLeft || state.keysDown.KeyA) ix -= 1;
    if (state.keysDown.ArrowRight || state.keysDown.KeyD) ix += 1;
    if (state.keysDown.ArrowUp || state.keysDown.KeyW) iy -= 1;
    if (state.keysDown.ArrowDown || state.keysDown.KeyS) iy += 1;
    if (nowMs < (state.magicBurstLockUntil || 0)) { ix = 0; iy = 0; }
    if (nowMs < (state.heroHitStunUntil || 0)) {
      ix = 0;
      iy = 0;
      const ease = Math.max(0.25, (state.heroHitStunUntil - nowMs) / 220);
      const curBlockedKb = countBlockedCorners(state.px, state.py);
      const kxStep = (state.heroKnockVx || 0) * ease * dt;
      const kyStep = (state.heroKnockVy || 0) * ease * dt;
      if (Math.abs(kxStep) > 1e-4) {
        const candKx = state.px + kxStep;
        if (canSlideOrStep(candKx, state.py, curBlockedKb)) state.px = candKx;
      }
      if (Math.abs(kyStep) > 1e-4) {
        const candKy = state.py + kyStep;
        if (canSlideOrStep(state.px, candKy, curBlockedKb)) state.py = candKy;
      }
    }

    const mag = Math.hypot(ix, iy);
    if (mag > 0.05) {
      ix /= Math.max(1, mag);
      iy /= Math.max(1, mag);
      state.dir = Math.abs(ix) > Math.abs(iy) ? (ix > 0 ? 'right' : 'left') : (iy > 0 ? 'down' : 'up');
      const heroSlowMul = (state.heroSlowUntil && nowMs < state.heroSlowUntil) ? 0.72 : 1.0;
      const step = getHeroMoveSpeed() * heroSlowMul * dt;
      const curBlocked = countBlockedCorners(state.px, state.py);
      let moved = false;

      if (Math.abs(ix) > 0.01) {
        const candX = state.px + ix * step;
        if (canSlideOrStep(candX, state.py, curBlocked)) { state.px = candX; moved = true; }
        else if (Math.abs(iy) < 0.25) {
          if (canSlideOrStep(candX, state.py + 0.28, curBlocked)) state.py += step * 0.65;
          else if (canSlideOrStep(candX, state.py - 0.28, curBlocked)) state.py -= step * 0.65;
        }
      }
      if (Math.abs(iy) > 0.01) {
        const candY = state.py + iy * step;
        if (canSlideOrStep(state.px, candY, curBlocked)) { state.py = candY; moved = true; }
        else if (Math.abs(ix) < 0.25) {
          if (canSlideOrStep(state.px + 0.28, candY, curBlocked)) state.px += step * 0.65;
          else if (canSlideOrStep(state.px - 0.28, candY, curBlocked)) state.px -= step * 0.65;
        }
      }
      if (moved) {
        state.walkDist += step;
        // 淺水/草地水花漣漪
        const curTile = window.U3_MAPS.getTileChar(state.zoneId, Math.round(state.px), Math.round(state.py));
        if ((curTile === ',' || curTile === '=') && nowMs > state.rippleCooldown) {
          state.rippleCooldown = nowMs + 260;
          state.ripples.push({ x: state.px, y: state.py, bornMs: nowMs });
        }
      }
    }

    // 2. 傳送門檢查（含距離鎖存與彈離安全格防卡死）
    if (state.lockedPortalLatch) {
      const latch = state.lockedPortalLatch;
      const zDefLatch = getZoneDef(state.zoneId);
      const bossDefeatedNow = zDefLatch && state.defeatedBosses.indexOf(zDefLatch.bossId) !== -1;
      if (latch.zoneId !== state.zoneId || (!latch.isComingSoon && bossDefeatedNow) || Math.hypot(state.px - latch.x, state.py - latch.y) > 1.3) {
        state.lockedPortalLatch = null;
      }
    }
    if (Date.now() > state.stepProtectUntil) {
      if (state.zoneId === 'zone_final_boss' && state.defeatedBosses.indexOf(FINAL_BOSS_ID) !== -1) {
        const dGate = Math.hypot(state.px - 20, state.py - 7);
        if (dGate > 2.2) state.endingGateLatch = false;
        else if (dGate <= 1.25 && !state.endingGateLatch) {
          state.endingGateLatch = true;
          if (typeof state.resetAnalog === 'function') state.resetAnalog();
          if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
          state.keysDown = {};
          startEndingVideo();
          return;
        }
      }
      const portal = window.U3_MAPS.getPortalAt(state.zoneId, Math.round(state.px), Math.round(state.py));
      if (portal) {
        if (portal.direction === 'next' && portal.requiresBoss && !window.U3_TEST_MODE) {
          const zDef = getZoneDef(state.zoneId);
          const portalLocked = isFinalCorridor()
            ? !allFinalPhantomsDefeated()
            : state.defeatedBosses.indexOf(zDef.bossId) === -1;
          if (portalLocked) {
            const zMapNow = window.U3_MAPS.getZoneMap(state.zoneId);
            const ptx = (zMapNow.portals && zMapNow.portals.nextTrigger) ? zMapNow.portals.nextTrigger.x : Math.round(state.px);
            const pty = (zMapNow.portals && zMapNow.portals.nextTrigger) ? zMapNow.portals.nextTrigger.y : Math.round(state.py);
            const alreadyLatched = state.lockedPortalLatch && state.lockedPortalLatch.zoneId === state.zoneId && state.lockedPortalLatch.x === ptx && state.lockedPortalLatch.y === pty;
            state.stepProtectUntil = Date.now() + 1200;
            bounceHeroFromLockedPortal(zMapNow, ptx, pty);
            if (!alreadyLatched) {
              state.lockedPortalLatch = { zoneId: state.zoneId, x: ptx, y: pty };
              openDialog('分區傳送門', [isFinalCorridor()
                ? '🔒 回歸之門尚未開啟：須先擊敗五段試煉的全部 10 隻魔王幻影，才能進入魔王房間！'
                : '🔒 須先擊敗本區守護 Boss 解除封印，才能前往下一張科技地圖！']);
            }
            return;
          }
        }
        if (portal.direction === 'next' && !window.U3_MAPS.ZONES[portal.targetZone]) {
          const zMapNow = window.U3_MAPS.getZoneMap(state.zoneId);
          const ptx = (zMapNow.portals && zMapNow.portals.nextTrigger) ? zMapNow.portals.nextTrigger.x : Math.round(state.px);
          const pty = (zMapNow.portals && zMapNow.portals.nextTrigger) ? zMapNow.portals.nextTrigger.y : Math.round(state.py);
          const alreadyLatched = state.lockedPortalLatch && state.lockedPortalLatch.zoneId === state.zoneId && state.lockedPortalLatch.x === ptx && state.lockedPortalLatch.y === pty;
          state.stepProtectUntil = Date.now() + 1200;
          bounceHeroFromLockedPortal(zMapNow, ptx, pty);
          if (!alreadyLatched) {
            state.lockedPortalLatch = { zoneId: state.zoneId, x: ptx, y: pty, isComingSoon: true };
            openDialog(portal.comingSoonTitle || '下一關傳送門', [portal.comingSoonMsg || '🏛️ 下一張冒險地圖正在籌備製作中，敬請期待！']);
          }
          return;
        }
        enterZone(portal.targetZone, portal.direction === 'prev' ? 'return' : 'next');
        return;
      }
    }

    // 2.6 第五區魔王擊敗後：第四單元傳送點碰觸開啟
    if (isUnit4PortalUnlocked()) {
      const distU4 = Math.hypot(state.px - UNIT4_PORTAL_POS.x, state.py - UNIT4_PORTAL_POS.y);
      if (distU4 <= 0.72) {
        if (!state.unit4PortalLatch) {
          state.unit4PortalLatch = true;
          openUnit4PortalOverlay();
          return;
        }
      } else if (distU4 > 1.3) {
        state.unit4PortalLatch = false;
      }
    }

    // 3. 巡邏怪物移動與擦撞扣血（硬派強化：依 atk 扣血 + 最終巨龍半血狂暴噴射紅色龍焰）
    state.zoneMonsters.forEach(function (m) {
      if (m.defeated) return;
      applyD2PoisonTick(m, nowMs, false);
      if (m.defeated) return;
      const isFinalDragon = isFinalDragonMonster(m);
      if (isFinalDragon && m.hp <= m.maxHp * 0.5 && !m.enraged) {
        m.enraged = true;
        showToast('🔥 失衡科技巨龍進入狂暴狀態！龍焰噴射加速！');
      }
      if (nowMs < m.knockUntil) {
        const kbResist = (m.def && m.def.hellBehavior === 'tank') ? 0.35 : 1.0;
        const nx = m.x + m.knockVx * kbResist * dt;
        const ny = m.y + m.knockVy * kbResist * dt;
        if (window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(nx), Math.round(ny)) && !isLandmarkTile(Math.round(nx), Math.round(ny)) && !isClosedGateTile(Math.round(nx), Math.round(ny))) { m.x = nx; m.y = ny; }
      } else if (m.dashUntil && nowMs < m.dashUntil) {
        // 狂飆酒駕失控王・紅燈衝刺：沿鎖定方向直線衝刺（撞牆/地標格即停）
        const nx = m.x + m.dashVx * dt;
        const ny = m.y + m.dashVy * dt;
        if (window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(nx), Math.round(ny)) && !isLandmarkTile(Math.round(nx), Math.round(ny)) && !isClosedGateTile(Math.round(nx), Math.round(ny))) {
          m.x = nx; m.y = ny;
          if (Math.random() < 0.7) state.particles.push({ x: m.x, y: m.y + 0.3, vx: -m.dashVx * 0.12, vy: 0.4, color: '#F97316', until: nowMs + 300 });
        } else {
          m.dashUntil = 0;
        }
      } else if (m.stunUntil && nowMs < m.stunUntil) {
        // 定身中（五院星輝秩序槌）：不移動
      } else {
        const hellBh = m.def && m.def.hellBehavior;
        const dHero = Math.hypot(state.px - m.x, state.py - m.y);
        let tx;
        let ty;
        if (hellBh === 'bomb' && dHero <= 5.5 && !(m.aimWarnUntil && nowMs < m.aimWarnUntil)) {
          tx = state.px;
          ty = state.py;
        } else {
          m.patrolAngle += dt * (m.isBoss ? (isFinalDragon && m.enraged ? 1.25 : 0.9) : 1.3);
          tx = m.spawnX + Math.cos(m.patrolAngle) * (m.patrolRadius * 0.55);
          ty = m.spawnY + Math.sin(m.patrolAngle * 0.8) * (m.patrolRadius * 0.45);
        }
        const dx = tx - m.x;
        const dy = ty - m.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.05) {
          const slowMul = (m.slowUntil && nowMs < m.slowUntil) ? 0.5 : 1.0;
          const chronoMul = (hasHellChronoSkill() && Math.hypot(m.x - state.px, m.y - state.py) <= 3.2) ? 0.6 : 1.0;
          const frostAuraMul = (m.noQuiz && hasD2ShieldSkill('d2_shield_frost') && Math.hypot(m.x - state.px, m.y - state.py) <= 2.0) ? 0.8 : 1.0;
          const rageMul = (isFinalDragon && m.enraged) ? 1.35 : 1.0;
          const bossBaseSpd = (m.def && (m.def.id === 'boss_tax_blackhole' || m.def.baseBossId === 'boss_tax_blackhole')) ? 0.65 : ((m.def && (m.def.id === 'boss_drunk_speedking' || m.def.baseBossId === 'boss_drunk_speedking')) ? 1.05 : (isFinalBossMonster(m) ? 0.7 : 0.9)); // 逃稅黑洞巨怪較慢；狂飆酒駕失控王巡邏較快；暗黑知識沉穩移動
          const mobBaseSpd = hellBh === 'dash' ? 1.85 : (hellBh === 'tank' ? 1.15 : (hellBh === 'bomb' ? 1.75 : 1.45));
          const spd = (m.isBoss ? bossBaseSpd : mobBaseSpd) * rageMul * slowMul * chronoMul * frostAuraMul * dt;
          const candX = m.x + (dx / d) * spd;
          const candY = m.y + (dy / d) * spd;
          if (window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(candX), Math.round(candY)) && !isLandmarkTile(Math.round(candX), Math.round(candY)) && !isClosedGateTile(Math.round(candX), Math.round(candY))) {
            m.x = candX;
            m.y = candY;
          }
        }
      }

      // 弓箭哥布林／假訊息雙矢砲手 遠距射擊 AI（0.5s 預警 + 3.0s 冷卻 + 遮蔽偵測）
      if (m.noQuiz && m.isRanged && nowMs >= m.knockUntil && !(m.stunUntil && nowMs < m.stunUntil)) {
        const isDualShot = m.def && m.def.hellBehavior === 'dual_shot';
        if (m.aimWarnUntil > 0) {
          if (nowMs >= m.aimWarnUntil) {
            m.aimWarnUntil = 0;
            m.aimType = null;
            m.shootCooldownUntil = nowMs + 3000;
            const angles = isDualShot ? [m.aimAngle - 0.16, m.aimAngle + 0.16] : [m.aimAngle];
            angles.forEach(function (ang) {
              state.enemyProjectiles.push({
                kind: isDualShot ? 'magenta_bolt' : 'arrow',
                ownerName: (m.def && m.def.name) || '箭手小哥布林',
                isBoss: false,
                dmg: getMapContactDamage(m),
                x: m.x + Math.cos(ang) * 0.45,
                y: m.y + Math.sin(ang) * 0.45,
                vx: Math.cos(ang) * (isDualShot ? 6.2 : 5.8),
                vy: Math.sin(ang) * (isDualShot ? 6.2 : 5.8),
                angle: ang,
                distLeft: 6.5,
                bornMs: nowMs
              });
            });
          }
        } else if (nowMs >= (m.shootCooldownUntil || 0)) {
          const dToHero = Math.hypot(state.px - m.x, state.py - m.y);
          if (dToHero <= 6.5 && dToHero >= 1.1 && hasLineOfSight(m.x, m.y, state.px, state.py)) {
            m.aimWarnUntil = nowMs + 500;
            m.aimType = isDualShot ? 'dual_shot' : 'arrow';
            m.aimAngle = Math.atan2(state.py - m.y, state.px - m.x);
          }
        }
      }

      // 地獄級免答題小怪特殊 AI：電弧史萊姆短衝刺 / 過載無人機自爆
      if (m.noQuiz && !m.isRanged && nowMs >= m.knockUntil && !(m.stunUntil && nowMs < m.stunUntil)) {
        const hellBh = m.def && m.def.hellBehavior;
        if (hellBh === 'dash') {
          if (m.aimWarnUntil > 0 && m.aimType === 'hell_dash') {
            if (nowMs >= m.aimWarnUntil) {
              m.aimWarnUntil = 0;
              m.aimType = null;
              m.dashUntil = nowMs + 320;
              m.dashVx = Math.cos(m.aimAngle) * 6.5;
              m.dashVy = Math.sin(m.aimAngle) * 6.5;
              m.shootCooldownUntil = nowMs + 3200;
            }
          } else if (!(m.dashUntil && nowMs < m.dashUntil) && nowMs >= (m.shootCooldownUntil || 0)) {
            const dToHero = Math.hypot(state.px - m.x, state.py - m.y);
            if (dToHero >= 1.15 && dToHero <= 4.2 && hasLineOfSight(m.x, m.y, state.px, state.py)) {
              m.aimWarnUntil = nowMs + 450;
              m.aimType = 'hell_dash';
              m.aimAngle = Math.atan2(state.py - m.y, state.px - m.x);
            }
          }
        } else if (hellBh === 'bomb') {
          if (m.aimWarnUntil > 0 && m.aimType === 'hell_bomb') {
            if (nowMs >= m.aimWarnUntil) {
              m.aimWarnUntil = 0;
              m.aimType = null;
              m.defeated = true;
              for (let pi = 0; pi < 14; pi += 1) {
                const a = (pi / 14) * Math.PI * 2;
                state.particles.push({ x: m.x, y: m.y, vx: Math.cos(a) * 3.8, vy: Math.sin(a) * 3.8, color: pi % 2 === 0 ? '#EF4444' : '#F97316', until: nowMs + 420 });
              }
              if (Math.hypot(state.px - m.x, state.py - m.y) <= 1.75 && nowMs > state.invulnUntil) {
                if (tryTriggerOculusTeleport(nowMs, false)) {
                  state.invulnUntil = nowMs + 1200;
                  updateHud();
                } else if ((handleD2ShieldOnHit(m, nowMs, false) || {}).blocked) {
                  state.invulnUntil = nowMs + 1200;
                  updateHud();
                } else {
                  let bDmg = getMapContactDamage(m);
                  if (hasEquippedSkill('patrol_guard') || state.equipped.cape === 'eq_cape_police_uniform') bDmg = Math.round(bDmg * 0.7);
                  if (hasPoliceSet()) bDmg = Math.round(bDmg * 0.8);
                  bDmg = Math.max(1, bDmg);
                  state.invulnUntil = nowMs + 1600;
                  state.hp = Math.max(0, state.hp - bDmg);
                  AudioEngine.playHurt();
                  const bDist = Math.hypot(state.px - m.x, state.py - m.y);
                  const bPushAng = bDist > 1e-4 ? Math.atan2(state.py - m.y, state.px - m.x) : NaN;
                  triggerHeroHitFeedback(nowMs, bPushAng, true, bDmg);
                  updateHud();
                  if (state.hp <= 0) {
                    state.battle = { monObj: m, phase: 'defeat', defeatPenalty: buildDefeatPenaltyPreview() };
                    renderBattleOverlay();
                  }
                }
              }
            }
          } else {
            const dToHero = Math.hypot(state.px - m.x, state.py - m.y);
            if (dToHero <= 1.65) {
              m.aimWarnUntil = nowMs + 1000;
              m.aimType = 'hell_bomb';
              m.lockX = m.x;
              m.lockY = m.y;
            }
          }
        }
      }

      // 前四關守關魔王「酷霸式」全圖專屬主動干擾攻擊（魔王存活且玩家離開左側安全區 state.px > 4）
      if (m.isBoss && !isFinalDragon && nowMs >= m.knockUntil && !(m.stunUntil && nowMs < m.stunUntil)) {
        const bossId = m.def && (m.def.baseBossId || m.def.id);
        const safeLeftX = (typeof m.safeLeftX === 'number') ? m.safeLeftX : 4;
        const wrongSegment = (typeof m.segment === 'number') && getPlayerSegment() !== m.segment;
        if (state.px <= safeLeftX || wrongSegment || getBossShieldStatus(m).shielded) {
          m.aimWarnUntil = 0;
          m.aimType = null;
        } else if (m.aimWarnUntil > 0) {
          if (nowMs >= m.aimWarnUntil) {
            m.aimWarnUntil = 0;
            m.shootCooldownUntil = nowMs + 4200;
            if (bossId === 'boss_energy_golem') {
              const ang = Math.atan2(state.py - m.y, state.px - m.x);
              state.enemyProjectiles.push({
                kind: 'plasma',
                ownerName: m.def.name,
                isBoss: true,
                dmg: 18,
                passesWall: true,
                hitbox: 0.45,
                x: m.x + Math.cos(ang) * 0.55,
                y: m.y + Math.sin(ang) * 0.55,
                vx: Math.cos(ang) * 8.2,
                vy: Math.sin(ang) * 8.2,
                angle: ang,
                distLeft: 26,
                bornMs: nowMs
              });
            } else if (bossId === 'boss_biotech_golem') {
              const tx = m.lockX;
              const ty = m.lockY;
              const d = Math.hypot(tx - m.x, ty - m.y);
              const travelMs = Math.max(460, Math.min(950, d * 68));
              state.enemyProjectiles.push({
                kind: 'spore',
                ownerName: m.def.name,
                isBoss: true,
                dmg: 20,
                passesWall: true,
                hitbox: 0.48,
                startX: m.x,
                startY: m.y,
                targetX: tx,
                targetY: ty,
                x: m.x,
                y: m.y,
                vx: 0,
                vy: 0,
                angle: Math.atan2(ty - m.y, tx - m.x),
                distLeft: 30,
                travelMs: travelMs,
                arcHeight: Math.min(1.6, Math.max(0.75, d * 0.12)),
                bornMs: nowMs
              });
            } else if (bossId === 'boss_clickfarm_hydra') {
              const baseAng = Math.atan2(state.py - m.y, state.px - m.x);
              [-10, 10].forEach(function (deg) {
                const ang = baseAng + (deg * Math.PI) / 180;
                state.enemyProjectiles.push({
                  kind: 'rumor',
                  ownerName: m.def.name,
                  isBoss: true,
                  dmg: 22,
                  passesWall: true,
                  hitbox: 0.44,
                  x: m.x + Math.cos(ang) * 0.55,
                  y: m.y + Math.sin(ang) * 0.55,
                  vx: Math.cos(ang) * 7.4,
                  vy: Math.sin(ang) * 7.4,
                  angle: ang,
                  distLeft: 26,
                  bornMs: nowMs
                });
              });
            } else if (bossId === 'boss_ai_core') {
              const ang = m.aimAngle;
              const endX = m.x + Math.cos(ang) * 28;
              const endY = m.y + Math.sin(ang) * 28;
              state.enemyHazards.push({
                kind: 'laser_beam',
                ownerName: m.def.name,
                isBoss: true,
                dmg: 25,
                x0: m.x,
                y0: m.y,
                x1: endX,
                y1: endY,
                angle: ang,
                halfWidth: 0.42,
                bornMs: nowMs,
                until: nowMs + 280
              });
            } else if (bossId === 'boss_dark_tudigong') {
              const baseAng = Math.atan2(state.py - m.y, state.px - m.x);
              [-12, 12].forEach(function (deg) {
                const ang = baseAng + (deg * Math.PI) / 180;
                state.enemyProjectiles.push({
                  kind: 'dark_talisman',
                  ownerName: m.def.name,
                  isBoss: true,
                  dmg: 22,
                  passesWall: true,
                  hitbox: 0.44,
                  x: m.x + Math.cos(ang) * 0.55,
                  y: m.y + Math.sin(ang) * 0.55,
                  vx: Math.cos(ang) * 7.0,
                  vy: Math.sin(ang) * 7.0,
                  angle: ang,
                  distLeft: 26,
                  bornMs: nowMs
                });
              });
            } else if (bossId === 'boss_unbalanced_scale') {
              const baseAng = Math.atan2(state.py - m.y, state.px - m.x);
              [-16, 0, 16].forEach(function (deg) {
                const ang = baseAng + (deg * Math.PI) / 180;
                state.enemyProjectiles.push({
                  kind: 'rumor',
                  ownerName: m.def.name,
                  isBoss: true,
                  dmg: 24,
                  passesWall: true,
                  hitbox: 0.44,
                  x: m.x + Math.cos(ang) * 0.55,
                  y: m.y + Math.sin(ang) * 0.55,
                  vx: Math.cos(ang) * 7.4,
                  vy: Math.sin(ang) * 7.4,
                  angle: ang,
                  distLeft: 26,
                  bornMs: nowMs
                });
              });
            } else if (bossId === 'boss_bias_shadow') {
              const baseAng = Math.atan2(state.py - m.y, state.px - m.x);
              [-14, 0, 14].forEach(function (deg) {
                const ang = baseAng + (deg * Math.PI) / 180;
                state.enemyProjectiles.push({
                  kind: 'rumor_wave',
                  ownerName: m.def.name,
                  isBoss: true,
                  dmg: 25,
                  passesWall: true,
                  hitbox: 0.44,
                  x: m.x + Math.cos(ang) * 0.55,
                  y: m.y + Math.sin(ang) * 0.55,
                  vx: Math.cos(ang) * 7.2,
                  vy: Math.sin(ang) * 7.2,
                  angle: ang,
                  distLeft: 26,
                  bornMs: nowMs
                });
              });
            } else if (bossId === 'boss_tax_blackhole') {
              // 漏稅衝擊波：朝四周 8 方向均勻震出環形投射（每發 25 傷害、速度 5.5、射程 7 格）
              for (let k = 0; k < 8; k += 1) {
                const ang = m.aimAngle + (k * Math.PI) / 4;
                state.enemyProjectiles.push({
                  kind: 'tax_shockwave',
                  ownerName: m.def.name,
                  isBoss: true,
                  dmg: 25,
                  passesWall: true,
                  hitbox: 0.44,
                  x: m.x + Math.cos(ang) * 0.65,
                  y: m.y + Math.sin(ang) * 0.65,
                  vx: Math.cos(ang) * 5.5,
                  vy: Math.sin(ang) * 5.5,
                  angle: ang,
                  distLeft: 7,
                  bornMs: nowMs
                });
              }
            } else if (bossId === 'boss_drunk_speedking') {
              // 狂飆酒駕失控王：三攻擊輪替（酒霧火球 → 踢皮球衝擊波 → 紅燈衝刺），冷卻 4200ms
              if (m.drunkAtk === 0) {
                // 酒霧火球：朝玩家前方三向扇形（-16°/0°/+16°，每發 25 傷害、速度 7.6、射程 26）
                const baseAng = Math.atan2(state.py - m.y, state.px - m.x);
                [-16, 0, 16].forEach(function (deg) {
                  const ang = baseAng + (deg * Math.PI) / 180;
                  state.enemyProjectiles.push({
                    kind: 'wine_fireball',
                    ownerName: m.def.name,
                    isBoss: true,
                    dmg: 25,
                    passesWall: true,
                    hitbox: 0.44,
                    x: m.x + Math.cos(ang) * 0.65,
                    y: m.y + Math.sin(ang) * 0.65,
                    vx: Math.cos(ang) * 7.6,
                    vy: Math.sin(ang) * 7.6,
                    angle: ang,
                    distLeft: 26,
                    bornMs: nowMs
                  });
                });
              } else if (m.drunkAtk === 1) {
                // 踢皮球衝擊波：朝四周 8 方向環形震出（每發 25 傷害、速度 5.5、射程 7 格）
                for (let k = 0; k < 8; k += 1) {
                  const ang = m.aimAngle + (k * Math.PI) / 4;
                  state.enemyProjectiles.push({
                    kind: 'buckpass_wave',
                    ownerName: m.def.name,
                    isBoss: true,
                    dmg: 25,
                    passesWall: true,
                    hitbox: 0.44,
                    x: m.x + Math.cos(ang) * 0.65,
                    y: m.y + Math.sin(ang) * 0.65,
                    vx: Math.cos(ang) * 5.5,
                    vy: Math.sin(ang) * 5.5,
                    angle: ang,
                    distLeft: 7,
                    bornMs: nowMs
                  });
                }
              } else {
                // 紅燈衝刺：朝預警鎖定方向直線衝刺 520ms（速度 9.5 格/秒，接觸傷害依一般接觸判定）
                m.dashVx = Math.cos(m.aimAngle) * 9.5;
                m.dashVy = Math.sin(m.aimAngle) * 9.5;
                m.dashUntil = nowMs + 520;
                spawnFloatText(m.x, m.y - 1.1, '🚗💨 紅燈衝刺！', '#DC2626');
              }
            } else if (bossId === FINAL_BOSS_ID) {
              const phase = m.phase || 1;
              if (phase === 3) {
                // 狂暴碎片雨：全場落下碎片，綠色安全區（dkSafeX ±1.6）不落碎片；另加三向碎片扇形
                for (let rx = 4; rx <= 21; rx += 1.7) {
                  if (Math.abs(rx - (m.dkSafeX || 12)) <= 1.6) continue;
                  state.enemyProjectiles.push({
                    kind: 'dark_fragment_rain',
                    ownerName: m.def.name,
                    isBoss: true,
                    dmg: 20,
                    passesWall: true,
                    hitbox: 0.44,
                    x: rx,
                    y: 2,
                    vx: 0,
                    vy: 6.0,
                    angle: Math.PI / 2,
                    distLeft: 13,
                    bornMs: nowMs
                  });
                }
                const baseAng3 = Math.atan2(state.py - m.y, state.px - m.x);
                [-16, 0, 16].forEach(function (deg) {
                  const ang = baseAng3 + (deg * Math.PI) / 180;
                  state.enemyProjectiles.push({
                    kind: 'dark_fragment_shard',
                    ownerName: m.def.name,
                    isBoss: true,
                    dmg: 25,
                    passesWall: true,
                    hitbox: 0.44,
                    x: m.x + Math.cos(ang) * 0.8,
                    y: m.y + Math.sin(ang) * 0.8,
                    vx: Math.cos(ang) * 7.2,
                    vy: Math.sin(ang) * 7.2,
                    angle: ang,
                    distLeft: 26,
                    bornMs: nowMs
                  });
                });
                m.shootCooldownUntil = nowMs + 2600;
              } else if (phase === 2) {
                // 第二階段：碎片扇形與環形衝擊交替
                m.dkAtkCycle = ((m.dkAtkCycle || 0) + 1) % 2;
                if (m.dkAtkCycle === 0) {
                  const baseAng2 = Math.atan2(state.py - m.y, state.px - m.x);
                  [-18, 0, 18].forEach(function (deg) {
                    const ang = baseAng2 + (deg * Math.PI) / 180;
                    state.enemyProjectiles.push({
                      kind: 'dark_fragment_shard',
                      ownerName: m.def.name,
                      isBoss: true,
                      dmg: 25,
                      passesWall: true,
                      hitbox: 0.44,
                      x: m.x + Math.cos(ang) * 0.8,
                      y: m.y + Math.sin(ang) * 0.8,
                      vx: Math.cos(ang) * 7.2,
                      vy: Math.sin(ang) * 7.2,
                      angle: ang,
                      distLeft: 26,
                      bornMs: nowMs
                    });
                  });
                } else {
                  for (let k = 0; k < 8; k += 1) {
                    const ang = m.aimAngle + (k * Math.PI) / 4;
                    state.enemyProjectiles.push({
                      kind: 'dark_fragment_ring',
                      ownerName: m.def.name,
                      isBoss: true,
                      dmg: 25,
                      passesWall: true,
                      hitbox: 0.44,
                      x: m.x + Math.cos(ang) * 0.8,
                      y: m.y + Math.sin(ang) * 0.8,
                      vx: Math.cos(ang) * 5.5,
                      vy: Math.sin(ang) * 5.5,
                      angle: ang,
                      distLeft: 7,
                      bornMs: nowMs
                    });
                  }
                }
                m.shootCooldownUntil = nowMs + 3600;
              } else {
                // 第一階段：知識碎片五向散射
                const baseAng1 = Math.atan2(state.py - m.y, state.px - m.x);
                [-24, -12, 0, 12, 24].forEach(function (deg) {
                  const ang = baseAng1 + (deg * Math.PI) / 180;
                  state.enemyProjectiles.push({
                    kind: 'dark_fragment_shard',
                    ownerName: m.def.name,
                    isBoss: true,
                    dmg: 25,
                    passesWall: true,
                    hitbox: 0.44,
                    x: m.x + Math.cos(ang) * 0.8,
                    y: m.y + Math.sin(ang) * 0.8,
                    vx: Math.cos(ang) * 7.2,
                    vy: Math.sin(ang) * 7.2,
                    angle: ang,
                    distLeft: 26,
                    bornMs: nowMs
                  });
                });
              }
            }
            m.aimType = null;
          }
        } else if (nowMs >= (m.shootCooldownUntil || 0)) {
          const isLaserBoss = bossId === 'boss_ai_core';
          if (bossId === 'boss_drunk_speedking') {
            m.drunkAtk = (m.drunkAtkCycle || 0) % 3;
            m.drunkAtkCycle = (m.drunkAtkCycle || 0) + 1;
          }
          if (bossId === FINAL_BOSS_ID && (m.phase || 1) === 3) {
            m.dkSafeX = 6 + Math.random() * 12;
          }
          const warnMs = isLaserBoss ? 800 : ((bossId === 'boss_drunk_speedking' && m.drunkAtk === 2) ? 650 : 750);
          m.aimWarnUntil = nowMs + warnMs;
          m.aimAngle = Math.atan2(state.py - m.y, state.px - m.x);
          m.lockX = state.px;
          m.lockY = state.py;
          m.aimType = bossId;
        }
      }

      // 第 5 區最終魔王「失衡科技巨龍」散彈龍焰火球（一般 3 發 -18°/0°/+18° 射程 10 格；半血狂暴 5 發 -32°/-16°/0°/+16°/+32° 射程 10.5 格；單發 25 HP）
      if (isFinalDragon && nowMs >= m.knockUntil) {
        if (getBossShieldStatus(m).shielded) {
          m.aimWarnUntil = 0;
        } else if (m.aimWarnUntil > 0) {
          if (nowMs >= m.aimWarnUntil) {
            m.aimWarnUntil = 0;
            m.shootCooldownUntil = nowMs + (m.enraged ? 1600 : 2600);
            const fireSpeed = m.enraged ? 7.6 : 6.5;
            const spreadDegs = m.enraged ? [-32, -16, 0, 16, 32] : [-18, 0, 18];
            const rangeDist = m.enraged ? 10.5 : 10.0;
            spreadDegs.forEach(function (deg) {
              const ang = m.aimAngle + (deg * Math.PI) / 180;
              state.enemyProjectiles.push({
                kind: 'dragon_flame',
                ownerName: m.def.name,
                isBoss: true,
                dmg: 25,
                x: m.x + Math.cos(ang) * 0.65,
                y: m.y + Math.sin(ang) * 0.65,
                vx: Math.cos(ang) * fireSpeed,
                vy: Math.sin(ang) * fireSpeed,
                angle: ang,
                distLeft: rangeDist,
                bornMs: nowMs
              });
            });
          }
        } else if (nowMs >= (m.shootCooldownUntil || 0)) {
          const dToHero = Math.hypot(state.px - m.x, state.py - m.y);
          if (dToHero <= 9.5 && dToHero >= 0.8 && hasLineOfSight(m.x, m.y, state.px, state.py)) {
            m.aimWarnUntil = nowMs + (m.enraged ? 320 : 450);
            m.aimAngle = Math.atan2(state.py - m.y, state.px - m.x);
          }
        }
      }

      // 擦撞扣血（依怪物 atk）+ 彈開 + 1.5s 無敵閃爍，不強迫開題
      const contactDist = getMonsterContactDist(m);
      const distToHero = Math.hypot(m.x - state.px, m.y - state.py);
      if (distToHero < contactDist && nowMs > state.invulnUntil && !(m.isBoss && getBossShieldStatus(m).shielded)) {
        if (tryTriggerOculusTeleport(nowMs, false)) {
          state.invulnUntil = nowMs + 1200;
          updateHud();
        } else if ((handleD2ShieldOnHit(m, nowMs, false) || {}).blocked) {
          state.invulnUntil = nowMs + 1200;
          updateHud();
        } else {
          let contactDmg = getMapContactDamage(m);
          if (hasEquippedSkill('patrol_guard') || state.equipped.cape === 'eq_cape_police_uniform') contactDmg = Math.round(contactDmg * 0.7);
          if (hasPoliceSet()) contactDmg = Math.round(contactDmg * 0.8);
          contactDmg = Math.max(1, contactDmg);
          state.invulnUntil = nowMs + 2000;
          state.hp = Math.max(0, state.hp - contactDmg);
          AudioEngine.playHurt();
          const cDist = Math.hypot(state.px - m.x, state.py - m.y);
          const cPushAng = cDist > 1e-4 ? Math.atan2(state.py - m.y, state.px - m.x) : NaN;
          triggerHeroHitFeedback(nowMs, cPushAng, !!m.isBoss, contactDmg);
          if (m.def && m.def.hellBehavior === 'smog') {
            state.heroSlowUntil = nowMs + 1500;
            spawnFloatText(state.px, state.py - 1.0, '🌫️ 毒霧減速', '#C084FC');
          }
          updateHud();
          if (state.hp <= 0) {
            state.battle = { monObj: m, phase: 'defeat', defeatPenalty: buildDefeatPenaltyPreview() };
            renderBattleOverlay();
          }
        }
      }
    });

    // 3.6 炎龍召喚杖：地面炎龍 AI（最多 2 隻、滿 2 隻需等舊龍滿 2 秒自然爆開；本體每 0.5 秒灼燒周圍 1.8 格內免答題小怪、每 0.75 秒噴追蹤火球可攻小怪與已破盾魔王、滿 2 秒爆開射出 8 方向大火球）＋ Q 地獄火龍盤旋
    if (Array.isArray(state.d2Hydras) && state.d2Hydras.length > 0) {
      const hAtk = Math.max(1, Math.round(getBaseAtk() * 0.35));
      const hBurnAtk = Math.max(1, Math.round(getBaseAtk() * 0.45));
      const hBurstAtk = Math.max(1, Math.round(getBaseAtk() * 0.55));
      for (let hi = state.d2Hydras.length - 1; hi >= 0; hi -= 1) {
        const hy = state.d2Hydras[hi];
        if (nowMs >= hy.until) {
          state.d2Hydras.splice(hi, 1);
          spawnHellFxAnim('fx_d2_fire_dragon', hy.x, hy.y, 1.55, 340, 0);
          if (!Array.isArray(state.grenadeBlasts)) state.grenadeBlasts = [];
          state.grenadeBlasts.push({
            x: hy.x, y: hy.y, radius: 2.0, bornMs: nowMs, until: nowMs + 320,
            fillColor: 'rgba(249, 115, 22, 0.32)', strokeColor: '#FDBA74'
          });
          for (let bi = 0; bi < 8; bi += 1) {
            const angB = bi * (Math.PI / 4);
            state.projectiles.push({
              x: hy.x + Math.cos(angB) * 0.28,
              y: hy.y + Math.sin(angB) * 0.28,
              vx: Math.cos(angB) * 10.5,
              vy: Math.sin(angB) * 10.5,
              angle: angB,
              kind: 'd2_hydra_burst_fire',
              color: '#F97316',
              dmgOverride: hBurstAtk,
              noQuizOnly: false,
              isHydraProj: true,
              distLeft: 5.5,
              bornMs: nowMs
            });
          }
          continue;
        }
        if (nowMs - (hy.lastBurnMs || 0) >= 500) {
          let burnedAny = false;
          (state.zoneMonsters || []).forEach(function (m) {
            if (m.defeated || !m.noQuiz) return;
            if (Math.hypot(m.x - hy.x, m.y - hy.y) <= 1.8) {
              applyDamageAndKnockbackToMonster(m, hBurnAtk, true, '🐉🔥');
              burnedAny = true;
            }
          });
          if (burnedAny) hy.lastBurnMs = nowMs;
        }
        if (nowMs - (hy.lastShootMs || 0) >= 750) {
          let nearest = null;
          let bestD = 4.8;
          (state.zoneMonsters || []).forEach(function (m) {
            if (m.defeated) return;
            if (m.isBoss && getBossShieldStatus(m).shielded) return;
            const d = Math.hypot(m.x - hy.x, m.y - hy.y);
            if (d <= bestD) { bestD = d; nearest = m; }
          });
          if (nearest) {
            hy.lastShootMs = nowMs;
            const ang = Math.atan2(nearest.y - hy.y, nearest.x - hy.x);
            state.projectiles.push({
              x: hy.x + Math.cos(ang) * 0.25,
              y: hy.y + Math.sin(ang) * 0.25,
              vx: Math.cos(ang) * 10.8,
              vy: Math.sin(ang) * 10.8,
              angle: ang,
              kind: 'd2_hydra_fire',
              color: '#F97316',
              dmgOverride: hAtk,
              noQuizOnly: false,
              isHydraProj: true,
              distLeft: 5.0,
              bornMs: nowMs
            });
          }
        }
      }
    }
    if (state.d2InfernoDragon) {
      if (nowMs >= state.d2InfernoDragon.until) {
        state.d2InfernoDragon = null;
      } else if (nowMs - (state.d2InfernoDragon.lastTickMs || 0) >= 500) {
        state.d2InfernoDragon.lastTickMs = nowMs;
        const dDmg = Math.max(1, Math.round(getBaseAtk() * 0.4));
        (state.zoneMonsters || []).forEach(function (m) {
          if (!m.defeated && m.noQuiz && Math.hypot(m.x - state.px, m.y - state.py) <= 2.5) {
            applyDamageAndKnockbackToMonster(m, dDmg, true, '🐉');
          }
        });
      }
    }

    // 3.5 🔥 永續烈焰護體環：每 450ms 自動灼燒周圍 1.65 格內免答題小怪並切開周圍草叢木箱
    if (hasHellFlameSkill() && nowMs - (state.lastFlameAuraTickMs || 0) >= 450) {
      state.lastFlameAuraTickMs = nowMs;
      const burnDmg = Math.max(4, Math.round(getBaseAtk() * 0.45));
      (state.zoneProps || []).forEach(function (p) {
        if (!p.cut && Math.hypot(p.x - state.px, p.y - state.py) <= 1.35) cutPropBySlash(p, nowMs);
      });
      (state.zoneMonsters || []).forEach(function (m) {
        if (!m.defeated && m.noQuiz && Math.hypot(m.x - state.px, m.y - state.py) <= 1.65) {
          applyDamageAndKnockbackToMonster(m, burnDmg, false, '🔥');
          state.particles.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 2, vy: -1.4, color: '#F97316', until: nowMs + 260 });
        }
      });
    }

    // 4. 掉落物磁吸撿取
    for (let i = state.drops.length - 1; i >= 0; i -= 1) {
      const dr = state.drops[i];
      if (nowMs > dr.expiresAt) { state.drops.splice(i, 1); continue; }
      const d = Math.hypot(dr.x - state.px, dr.y - state.py);
      if ((dr.magnetUntil && nowMs < dr.magnetUntil) || d < 1.35) {
        dr.x += (state.px - dr.x) * Math.min(1, dt * 8);
        dr.y += (state.py - dr.y) * Math.min(1, dt * 8);
      }
      if (d < 0.55) {
        AudioEngine.playPickup();
        if (dr.kind === 'coin') {
          state.coins += dr.value;
          spawnFloatText(state.px, state.py - 0.5, '+' + dr.value + ' 🪙', '#FACC15');
        } else {
          const heartVal = scaleHellHeal(dr.value);
          state.hp = Math.min(getMaxHp(), state.hp + heartVal);
          spawnFloatText(state.px, state.py - 0.5, '+' + heartVal + ' ❤️', '#F43F5E');
        }
        state.drops.splice(i, 1);
        updateHud();
      }
    }

    // 4.5 撿回陣亡噴落的裝備
    if (state.droppedEquip && state.droppedEquip.zoneId === state.zoneId) {
      if (Math.hypot(state.droppedEquip.x - state.px, state.droppedEquip.y - state.py) <= 0.85) {
        const rec = state.droppedEquip;
        state.droppedEquip = null;
        if (state.inventory.indexOf(rec.eqId) === -1) state.inventory.push(rec.eqId);
        if (Array.isArray(state.lostBossDrops)) {
          const lIdx = state.lostBossDrops.indexOf(rec.eqId);
          if (lIdx !== -1) state.lostBossDrops.splice(lIdx, 1);
        }
        if (rec.slot && !state.equipped[rec.slot]) {
          state.equipped[rec.slot] = rec.eqId;
          composeHeroSprites();
        }
        AudioEngine.playVictory();
        spawnFloatText(state.px, state.py - 0.9, '🎒 撿回 ' + rec.name + '！', '#4ADE80');
        showToast('🎉 成功撿回遺失裝備【' + rec.name + '】！');
        updateHud();
        saveProgress(true);
      }
    }

    // 5. 遠距光波／星光／弓箭／火球／冰晶彈飛行與碰撞判定
    for (let pi = state.projectiles.length - 1; pi >= 0; pi -= 1) {
      const pr = state.projectiles[pi];
      if (pr.kind === 'd2_javelin') {
        const spd = pr.speed || 11.5;
        if (!pr.returning) {
          pr.x += pr.vx * dt;
          pr.y += pr.vy * dt;
          pr.distLeft -= spd * dt;
          if (pr.distLeft <= 0 || !window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(pr.x), Math.round(pr.y))) {
            pr.returning = true;
            pr.hitSet = [];
          }
        } else {
          const dx = state.px - pr.x;
          const dy = state.py - pr.y;
          const d = Math.hypot(dx, dy);
          if (d <= 0.65) { state.projectiles.splice(pi, 1); continue; }
          pr.x += (dx / d) * spd * dt;
          pr.y += (dy / d) * spd * dt;
        }
        const jProp = state.zoneProps.find(function (p) { return !p.cut && Math.hypot(p.x - pr.x, p.y - pr.y) <= 0.65; });
        if (jProp) cutPropBySlash(jProp, nowMs);
        let jBattle = false;
        (state.zoneMonsters || []).forEach(function (m) {
          if (m.defeated || (pr.hitSet && pr.hitSet.indexOf(m) !== -1)) return;
          if (Math.hypot(m.x - pr.x, m.y - pr.y) > getMonsterProjRadius(m)) return;
          if (!pr.hitSet) pr.hitSet = [];
          pr.hitSet.push(m);
          if (m.noQuiz) {
            const jDmg = Math.max(1, Math.round(getBaseAtk() * (pr.returning ? 0.4 : 0.7)));
            applyDamageAndKnockbackToMonster(m, jDmg, !pr.returning, '⚡');
            if (Math.random() < 0.25) {
              (state.zoneMonsters || []).forEach(function (om) {
                if (om !== m && !om.defeated && om.noQuiz && Math.hypot(om.x - m.x, om.y - m.y) <= 1.2) {
                  applyDamageAndKnockbackToMonster(om, Math.max(1, Math.round(getBaseAtk() * 0.3)), true, '⚡');
                }
              });
            }
          } else {
            hitMonsterByAttack(m, 0);
            if (state.battle) jBattle = true;
          }
        });
        if (jBattle) break;
        continue;
      }
      if (pr.kind === 'd2_ice_arrow' || pr.kind === 'd2_wind_arrow' || pr.kind === 'd2_titan_fan' || pr.kind === 'd2_hydra_fire' || pr.kind === 'd2_hydra_burst_fire' || pr.kind === 'd2_quake_wave') {
        const stepDist = Math.hypot(pr.vx, pr.vy) * dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.distLeft -= stepDist;
        if (pr.distLeft <= 0 || !window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(pr.x), Math.round(pr.y))) {
          state.projectiles.splice(pi, 1);
          continue;
        }
        const d2Prop = state.zoneProps.find(function (p) { return !p.cut && Math.hypot(p.x - pr.x, p.y - pr.y) <= 0.6; });
        if (d2Prop) cutPropBySlash(d2Prop, nowMs);
        let d2Battle = false;
        (state.zoneMonsters || []).forEach(function (m) {
          if (m.defeated || (pr.hitSet && pr.hitSet.indexOf(m) !== -1)) return;
          if (pr.noQuizOnly && !m.noQuiz) return;
          if (pr.skipBoss && m.isBoss) return;
          if (Math.hypot(m.x - pr.x, m.y - pr.y) > getMonsterProjRadius(m)) return;
          if (!pr.hitSet) pr.hitSet = [];
          pr.hitSet.push(m);
          if (m.noQuiz) {
            const ratio = pr.kind === 'd2_ice_arrow' ? 0.35 : (pr.kind === 'd2_wind_arrow' ? 0.7 : (pr.kind === 'd2_titan_fan' ? 0.9 : (pr.kind === 'd2_quake_wave' ? 0.65 : (pr.kind === 'd2_hydra_burst_fire' ? 0.55 : 0.35))));
            const dmgVal = pr.dmgOverride || Math.max(1, Math.round(getBaseAtk() * ratio));
            const iconTxt = pr.kind === 'd2_ice_arrow' ? '❄️' : (pr.kind === 'd2_quake_wave' ? '🔨⚡' : ((pr.kind === 'd2_hydra_fire' || pr.kind === 'd2_hydra_burst_fire') ? '🔥' : '⚡'));
            const doKnock = (pr.kind === 'd2_wind_arrow' || pr.kind === 'd2_quake_wave' || pr.kind === 'd2_hydra_burst_fire');
            applyDamageAndKnockbackToMonster(m, dmgVal, doKnock, iconTxt);
            if (pr.kind === 'd2_quake_wave' && !m.defeated) {
              m.stunUntil = Math.max(m.stunUntil || 0, nowMs + 250);
            }
            if (pr.kind === 'd2_ice_arrow' && !m.defeated && Math.random() < (hasD2Set('frost') ? 0.40 : 0.25)) {
              m.frozenUntil = nowMs + 1000;
              m.stunUntil = Math.max(m.stunUntil || 0, nowMs + 1000);
            }
            if (pr.kind === 'd2_wind_arrow' && !m.defeated) {
              const sp = Math.hypot(pr.vx, pr.vy) || 1;
              const kx = m.x + (pr.vx / sp) * 1.5;
              const ky = m.y + (pr.vy / sp) * 1.5;
              if (window.U3_MAPS && window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(kx), Math.round(ky))) { m.x = kx; m.y = ky; }
            }
          } else if (!pr.noQuizOnly) {
            if (pr.isHydraProj && m.isBoss && getBossShieldStatus(m).shielded) {
              handleBlockedBossShield(m);
              pr.distLeft = -1;
            } else if (pr.isHydraProj && (state.battle || nowMs < (state.d2HydraQuizCdUntil || 0))) {
              pr.distLeft = -1;
            } else {
              hitMonsterByAttack(m, 0);
              if (pr.isHydraProj && state.battle) state.d2HydraQuizCdUntil = nowMs + 1800;
              if (pr.kind === 'd2_quake_wave' || pr.kind === 'd2_hydra_burst_fire' || pr.kind === 'd2_hydra_fire') pr.distLeft = -1;
              if (state.battle) d2Battle = true;
            }
          }
          if (!pr.piercing) pr.distLeft = -1;
        });
        if (pr.distLeft <= 0) state.projectiles.splice(pi, 1);
        if (d2Battle) break;
        continue;
      }
      if (pr.kind === 'boomerang') {
        const spd = pr.speed || 11.5;
        if (!pr.returning) {
          const stepDist = spd * dt;
          pr.x += pr.vx * dt;
          pr.y += pr.vy * dt;
          pr.distLeft -= stepDist;
          if (pr.distLeft <= 0 || !window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(pr.x), Math.round(pr.y))) {
            pr.returning = true;
            pr.hitSet = [];
          }
        } else {
          const dx = state.px - pr.x;
          const dy = state.py - pr.y;
          const d = Math.hypot(dx, dy);
          if (d <= 0.65) {
            state.projectiles.splice(pi, 1);
            continue;
          }
          pr.x += (dx / d) * spd * dt;
          pr.y += (dy / d) * spd * dt;
          (state.drops || []).forEach(function (dr) {
            if (Math.hypot(dr.x - pr.x, dr.y - pr.y) <= 1.3) {
              dr.x = pr.x;
              dr.y = pr.y;
            }
          });
        }
        if (Math.random() < 0.7) {
          state.particles.push({ x: pr.x, y: pr.y, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, color: '#34D399', until: nowMs + 200 });
        }
        const bProp = state.zoneProps.find(function (p) { return !p.cut && Math.hypot(p.x - pr.x, p.y - pr.y) <= 0.7; });
        if (bProp) cutPropBySlash(bProp, nowMs);
        let boomBattle = false;
        (state.zoneMonsters || []).forEach(function (m) {
          if (m.defeated || (pr.hitSet && pr.hitSet.indexOf(m) !== -1)) return;
          if (Math.hypot(m.x - pr.x, m.y - pr.y) > getMonsterProjRadius(m)) return;
          if (!pr.hitSet) pr.hitSet = [];
          pr.hitSet.push(m);
          if (m.noQuiz) {
            hitMonsterByAttack(m, 0);
          } else {
            hitMonsterByAttack(m, 0);
            if (state.battle) boomBattle = true;
          }
        });
        if (boomBattle) break;
        continue;
      }

      if (pr.kind === 'd2_hydra_cast') {
        const cProg = Math.min(1, Math.max(0, (nowMs - pr.bornMs) / Math.max(1, pr.travelMs || 260)));
        pr.x = pr.originX + (pr.targetX - pr.originX) * cProg;
        pr.y = pr.originY + (pr.targetY - pr.originY) * cProg;
        pr.arcZ = Math.sin(cProg * Math.PI) * 1.15;
        if (Math.random() < 0.85) {
          state.particles.push({
            x: pr.x, y: pr.y - pr.arcZ * 0.5,
            vx: (Math.random() - 0.5) * 1.8, vy: -0.6 - Math.random() * 1.4,
            color: Math.random() < 0.5 ? '#F97316' : '#FDE047',
            until: nowMs + 220
          });
        }
        if (cProg >= 1) {
          state.projectiles.splice(pi, 1);
          if (!Array.isArray(state.d2Hydras)) state.d2Hydras = [];
          state.d2Hydras.push({
            x: pr.targetX, y: pr.targetY,
            bornMs: nowMs,
            until: nowMs + (pr.hydraDur || 2000),
            lastShootMs: nowMs - 200,
            lastBurnMs: nowMs - 350
          });
          spawnHellFxAnim('fx_d2_fire_dragon', pr.targetX, pr.targetY, 1.15, 220, 0);
          if (!Array.isArray(state.grenadeBlasts)) state.grenadeBlasts = [];
          state.grenadeBlasts.push({
            x: pr.targetX, y: pr.targetY, radius: 1.0, bornMs: nowMs, until: nowMs + 240,
            fillColor: 'rgba(249, 115, 22, 0.28)', strokeColor: '#FDE047'
          });
          AudioEngine.tone(420, 0.08, 'triangle', 0.07, 0);
        }
        continue;
      }

      if (pr.kind === 'grenade') {
        const gProg = Math.min(1, Math.max(0, (nowMs - pr.bornMs) / Math.max(1, pr.travelMs || 520)));
        pr.x = pr.originX + (pr.targetX - pr.originX) * gProg;
        pr.y = pr.originY + (pr.targetY - pr.originY) * gProg;
        pr.arcZ = Math.sin(gProg * Math.PI) * 1.35;
        if (gProg >= 1) {
          state.projectiles.splice(pi, 1);
          if (!Array.isArray(state.grenadeBlasts)) state.grenadeBlasts = [];
          state.grenadeBlasts.push({ x: pr.targetX, y: pr.targetY, bornMs: nowMs, until: nowMs + 420, radius: 2.2 });
          state.screenShakeUntil = nowMs + 180;
          state.screenShakeAmp = 6;
          AudioEngine.playMagicBurst();
          for (let k = 0; k < 12; k += 1) {
            const ang = (k * Math.PI * 2) / 12;
            state.particles.push({ x: pr.targetX, y: pr.targetY, vx: Math.cos(ang) * 4.5, vy: Math.sin(ang) * 4.5, color: k % 2 === 0 ? '#4ADE80' : '#BEF264', until: nowMs + 320 });
          }
          state.zoneProps.forEach(function (p) {
            if (!p.cut && Math.hypot(p.x - pr.targetX, p.y - pr.targetY) <= 2.2) cutPropBySlash(p, nowMs);
          });
          let nearQuiz = null;
          let nearQuizDist = Infinity;
          state.zoneMonsters.forEach(function (m) {
            if (m.defeated) return;
            const d = Math.hypot(m.x - pr.targetX, m.y - pr.targetY);
            if (d <= 2.2) {
              if (m.noQuiz) {
                hitMonsterByAttack(m, 4);
              } else {
                m.slowUntil = nowMs + 3500;
                if (d <= 1.45 && d < nearQuizDist) { nearQuizDist = d; nearQuiz = m; }
              }
            }
          });
          if (nearQuiz && !state.battle) {
            hitMonsterByAttack(nearQuiz, 0);
            if (state.battle) break;
          }
        }
        continue;
      }

      if (pr.kind === 'black_dragon') {
        pr.traveled = (pr.traveled || 0) + (pr.speed || 3.2) * dt;
        pr.distLeft = (pr.maxDist || 6.0) - pr.traveled;
        const ux = Math.cos(pr.baseAngle || 0);
        const uy = Math.sin(pr.baseAngle || 0);
        const nx = -uy;
        const ny = ux;
        const ramp = Math.min(1, pr.traveled / 0.8);
        const phase = pr.traveled * (pr.waveFreq || 2.2) + (pr.wavePhase || 0);
        const lat = Math.sin(phase) * (pr.waveAmp || 0.62) * ramp;
        pr.x = pr.originX + ux * pr.traveled + nx * lat;
        pr.y = pr.originY + uy * pr.traveled + ny * lat;
        const dLat = Math.cos(phase) * (pr.waveAmp || 0.62) * (pr.waveFreq || 2.2) * ramp;
        const tx = ux + nx * dLat;
        const ty = uy + ny * dLat;
        pr.vx = tx * (pr.speed || 3.2);
        pr.vy = ty * (pr.speed || 3.2);
        pr.angle = Math.atan2(ty, tx);
        if (!pr.trail) pr.trail = [];
        if (nowMs - (pr.lastTrailMs || 0) >= 45) {
          pr.lastTrailMs = nowMs;
          pr.trail.push({ x: pr.x, y: pr.y, angle: pr.angle });
          if (pr.trail.length > 6) pr.trail.shift();
        }
        if (pr.distLeft <= 0 || (pr.traveled > 0.5 && !window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(pr.x), Math.round(pr.y)))) {
          for (let k = 0; k < 4; k += 1) {
            state.particles.push({ x: pr.x, y: pr.y, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, color: k % 2 === 0 ? '#A855F7' : '#1E293B', until: nowMs + 300 });
          }
          state.projectiles.splice(pi, 1);
          continue;
        }
      } else {
        const stepDist = Math.hypot(pr.vx, pr.vy) * dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.distLeft -= stepDist;
      }

      if (pr.kind === 'fire' && Math.random() < 0.85) {
        const fc = Math.random() < 0.5 ? '#F97316' : '#EF4444';
        state.particles.push({ x: pr.x - pr.vx * 0.015, y: pr.y - pr.vy * 0.015, vx: (Math.random() - 0.5) * 1.8, vy: -0.8 - Math.random() * 1.4, color: fc, until: nowMs + 220 });
      } else if (pr.kind === 'ice' && Math.random() < 0.85) {
        const ic = Math.random() < 0.5 ? '#E0F2FE' : '#7DD3FC';
        state.particles.push({ x: pr.x - pr.vx * 0.015, y: pr.y - pr.vy * 0.015, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6, color: ic, until: nowMs + 260 });
      } else if (pr.kind === 'ink' && Math.random() < 0.9) {
        const inkC = Math.random() < 0.5 ? '#0F172A' : (Math.random() < 0.5 ? '#1E293B' : '#64748B');
        state.particles.push({ x: pr.x - pr.vx * 0.018, y: pr.y - pr.vy * 0.018, vx: (Math.random() - 0.5) * 1.8, vy: (Math.random() - 0.5) * 1.8, color: inkC, until: nowMs + 260 });
      } else if (pr.kind === 'tornado' && Math.random() < 0.9) {
        const windC = Math.random() < 0.45 ? '#38BDF8' : (Math.random() < 0.6 ? '#34D399' : '#E0F2FE');
        state.particles.push({ x: pr.x + (Math.random() - 0.5) * 0.35, y: pr.y + (Math.random() - 0.5) * 0.35, vx: (Math.random() - 0.5) * 2.4, vy: -0.9 - Math.random() * 1.5, color: windC, until: nowMs + 260 });
      }

      // 撞牆或超過射程
      if (pr.kind !== 'black_dragon' && (pr.distLeft <= 0 || !window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(pr.x), Math.round(pr.y)))) {
        for (let k = 0; k < 3; k += 1) {
          state.particles.push({ x: pr.x, y: pr.y, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, color: pr.color, until: nowMs + 260 });
        }
        state.projectiles.splice(pi, 1);
        continue;
      }

      // 黑龍波：貫穿投射（不因命中消失；每條龍對同一目標只判定一次；魔王走原版 30% 每隻限 1 次、答題怪震退緩速 4 秒）
      if (pr.kind === 'boomerang') {
        const spd = pr.speed || 11.5;
        if (!pr.returning) {
          const stepDist = spd * dt;
          pr.x += pr.vx * dt;
          pr.y += pr.vy * dt;
          pr.distLeft -= stepDist;
          if (pr.distLeft <= 0 || !window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(pr.x), Math.round(pr.y))) {
            pr.returning = true;
            pr.hitSet = [];
          }
        } else {
          const dx = state.px - pr.x;
          const dy = state.py - pr.y;
          const d = Math.hypot(dx, dy);
          if (d <= 0.65) {
            state.projectiles.splice(pi, 1);
            continue;
          }
          pr.x += (dx / d) * spd * dt;
          pr.y += (dy / d) * spd * dt;
          (state.drops || []).forEach(function (dr) {
            if (Math.hypot(dr.x - pr.x, dr.y - pr.y) <= 1.3) {
              dr.x = pr.x;
              dr.y = pr.y;
            }
          });
        }
        if (Math.random() < 0.7) {
          state.particles.push({ x: pr.x, y: pr.y, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, color: '#34D399', until: nowMs + 200 });
        }
        const bProp = state.zoneProps.find(function (p) { return !p.cut && Math.hypot(p.x - pr.x, p.y - pr.y) <= 0.7; });
        if (bProp) cutPropBySlash(bProp, nowMs);
        let boomBattle = false;
        (state.zoneMonsters || []).forEach(function (m) {
          if (m.defeated || (pr.hitSet && pr.hitSet.indexOf(m) !== -1)) return;
          if (Math.hypot(m.x - pr.x, m.y - pr.y) > getMonsterProjRadius(m)) return;
          if (!pr.hitSet) pr.hitSet = [];
          pr.hitSet.push(m);
          if (m.noQuiz) {
            hitMonsterByAttack(m, 0);
          } else {
            hitMonsterByAttack(m, 0);
            if (state.battle) boomBattle = true;
          }
        });
        if (boomBattle) break;
        continue;
      }

      if (pr.kind === 'd2_hydra_cast') {
        const cProg = Math.min(1, Math.max(0, (nowMs - pr.bornMs) / Math.max(1, pr.travelMs || 260)));
        pr.x = pr.originX + (pr.targetX - pr.originX) * cProg;
        pr.y = pr.originY + (pr.targetY - pr.originY) * cProg;
        pr.arcZ = Math.sin(cProg * Math.PI) * 1.15;
        if (Math.random() < 0.85) {
          state.particles.push({
            x: pr.x, y: pr.y - pr.arcZ * 0.5,
            vx: (Math.random() - 0.5) * 1.8, vy: -0.6 - Math.random() * 1.4,
            color: Math.random() < 0.5 ? '#F97316' : '#FDE047',
            until: nowMs + 220
          });
        }
        if (cProg >= 1) {
          state.projectiles.splice(pi, 1);
          if (!Array.isArray(state.d2Hydras)) state.d2Hydras = [];
          state.d2Hydras.push({
            x: pr.targetX, y: pr.targetY,
            bornMs: nowMs,
            until: nowMs + (pr.hydraDur || 2000),
            lastShootMs: nowMs - 200,
            lastBurnMs: nowMs - 350
          });
          spawnHellFxAnim('fx_d2_fire_dragon', pr.targetX, pr.targetY, 1.15, 220, 0);
          if (!Array.isArray(state.grenadeBlasts)) state.grenadeBlasts = [];
          state.grenadeBlasts.push({
            x: pr.targetX, y: pr.targetY, radius: 1.0, bornMs: nowMs, until: nowMs + 240,
            fillColor: 'rgba(249, 115, 22, 0.28)', strokeColor: '#FDE047'
          });
          AudioEngine.tone(420, 0.08, 'triangle', 0.07, 0);
        }
        continue;
      }

      if (pr.kind === 'grenade') {
        const gProg = Math.min(1, Math.max(0, (nowMs - pr.bornMs) / Math.max(1, pr.travelMs || 520)));
        pr.x = pr.originX + (pr.targetX - pr.originX) * gProg;
        pr.y = pr.originY + (pr.targetY - pr.originY) * gProg;
        pr.arcZ = Math.sin(gProg * Math.PI) * 1.35;
        if (gProg >= 1) {
          state.projectiles.splice(pi, 1);
          if (!Array.isArray(state.grenadeBlasts)) state.grenadeBlasts = [];
          state.grenadeBlasts.push({ x: pr.targetX, y: pr.targetY, bornMs: nowMs, until: nowMs + 420, radius: 2.2 });
          state.screenShakeUntil = nowMs + 180;
          state.screenShakeAmp = 6;
          AudioEngine.playMagicBurst();
          for (let k = 0; k < 12; k += 1) {
            const ang = (k * Math.PI * 2) / 12;
            state.particles.push({ x: pr.targetX, y: pr.targetY, vx: Math.cos(ang) * 4.5, vy: Math.sin(ang) * 4.5, color: k % 2 === 0 ? '#4ADE80' : '#BEF264', until: nowMs + 320 });
          }
          state.zoneProps.forEach(function (p) {
            if (!p.cut && Math.hypot(p.x - pr.targetX, p.y - pr.targetY) <= 2.2) cutPropBySlash(p, nowMs);
          });
          let nearQuiz = null;
          let nearQuizDist = Infinity;
          state.zoneMonsters.forEach(function (m) {
            if (m.defeated) return;
            const d = Math.hypot(m.x - pr.targetX, m.y - pr.targetY);
            if (d <= 2.2) {
              if (m.noQuiz) {
                hitMonsterByAttack(m, 4);
              } else {
                m.slowUntil = nowMs + 3500;
                if (d <= 1.45 && d < nearQuizDist) { nearQuizDist = d; nearQuiz = m; }
              }
            }
          });
          if (nearQuiz && !state.battle) {
            hitMonsterByAttack(nearQuiz, 0);
            if (state.battle) break;
          }
        }
        continue;
      }

      if (pr.kind === 'black_dragon') {
        if (Math.random() < 0.9) {
          state.particles.push({ x: pr.x - pr.vx * 0.02, y: pr.y - pr.vy * 0.02, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6, color: Math.random() < 0.5 ? '#A855F7' : '#1E293B', until: nowMs + 280 });
        }
        const dProp = state.zoneProps.find(function (p) { return !p.cut && Math.hypot(p.x - pr.x, p.y - pr.y) <= 0.65; });
        if (dProp) cutPropBySlash(dProp, nowMs);
        (state.zoneMonsters || []).forEach(function (m) {
          if (m.defeated || pr.hitSet.indexOf(m) !== -1) return;
          if (Math.hypot(m.x - pr.x, m.y - pr.y) > getMonsterProjRadius(m)) return;
          pr.hitSet.push(m);
          if (m.isBoss) {
            if (getBossShieldStatus(m).shielded) { handleBlockedBossShield(m); return; }
            if (!state.bossBurstUsedIds[m.def.id]) {
              state.bossBurstUsedIds[m.def.id] = true;
              if (pr.waveState) pr.waveState.bossHitThisWave = true;
              const rawDmg = Math.max(1, Math.round((m.maxHp || m.def.hp || 150) * 0.30));
              const actualDmg = Math.min(rawDmg, Math.max(0, Math.floor(m.hp) - 1));
              if (actualDmg > 0) {
                applyDamageAndKnockbackToMonster(m, actualDmg, true, '🐉 黑龍波');
              } else {
                spawnFloatText(m.x, m.y - 0.85, '🛡️ 殘血 1 HP！須答題終結', '#FDE68A');
              }
            } else if (pr.waveState && !pr.waveState.bossHitThisWave && !pr.waveState.bossWarnShown) {
              pr.waveState.bossWarnShown = true;
              spawnFloatText(m.x, m.y - 0.85, '🐉 本戰已用過聚氣必殺', '#C084FC');
            }
          } else if (m.noQuiz) {
            m._killedByBurst = true;
            hitMonsterByAttack(m, 1499);
          } else {
            m.slowUntil = nowMs + 4000;
            const sp = Math.hypot(pr.vx, pr.vy) || 1;
            const kx = m.x + (pr.vx / sp) * 0.7;
            const ky = m.y + (pr.vy / sp) * 0.7;
            if (window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(kx), Math.round(ky))) {
              m.x = kx; m.y = ky;
            }
            spawnFloatText(m.x, m.y - 0.65, '🐉 黑龍震退！', '#C084FC');
          }
        });
        continue;
      }

      // 遠距擊中草叢／木箱
      const hitProp = state.zoneProps.find(function (p) { return !p.cut && Math.hypot(p.x - pr.x, p.y - pr.y) <= 0.65; });
      if (hitProp) {
        if (pr.kind === 'ink') {
          for (let k = 0; k < 5; k += 1) {
            state.particles.push({ x: hitProp.x, y: hitProp.y, vx: (Math.random() - 0.5) * 3.8, vy: (Math.random() - 0.5) * 3.8, color: k % 2 === 0 ? '#0F172A' : '#64748B', until: nowMs + 320 });
          }
        } else if (pr.kind === 'tornado') {
          for (let k = 0; k < 5; k += 1) {
            state.particles.push({ x: hitProp.x, y: hitProp.y, vx: (Math.random() - 0.5) * 4.2, vy: -1.0 - Math.random() * 2.2, color: k % 2 === 0 ? '#38BDF8' : '#34D399', until: nowMs + 320 });
          }
        }
        cutPropBySlash(hitProp, nowMs);
        state.projectiles.splice(pi, 1);
        continue;
      }

      // 遠距擊中怪物／Boss
      const hitMon = state.zoneMonsters.find(function (m) {
        return !m.defeated && Math.hypot(m.x - pr.x, m.y - pr.y) <= getMonsterProjRadius(m);
      });
      if (hitMon) {
        if (hitMon.isBoss && getBossShieldStatus(hitMon).shielded) {
          state.projectiles.splice(pi, 1);
          handleBlockedBossShield(hitMon);
          continue;
        }
        if (pr.kind === 'ice') {
          hitMon.slowUntil = performance.now() + 3000;
          if (!hitMon.noQuiz) hitMon.iceSlowPending = true;
          spawnFloatText(hitMon.x, hitMon.y - 0.7, '❄️ 冰凍減速 3s', '#7DD3FC');
          for (let k = 0; k < 5; k += 1) {
            state.particles.push({ x: hitMon.x, y: hitMon.y, vx: (Math.random() - 0.5) * 3.5, vy: (Math.random() - 0.5) * 3.5, color: '#BAE6FD', until: nowMs + 360 });
          }
        } else if (pr.kind === 'fire' || pr.kind === 'dragon_flame') {
          const isDragon = pr.kind === 'dragon_flame';
          hitMon.flashUntil = nowMs + 220;
          for (let k = 0; k < (isDragon ? 8 : 5); k += 1) {
            state.particles.push({ x: hitMon.x, y: hitMon.y, vx: (Math.random() - 0.5) * 4.5, vy: -1 - Math.random() * 2.5, color: isDragon ? (k % 2 === 0 ? '#EF4444' : '#FCA5A5') : '#F97316', until: nowMs + 380 });
          }
        } else if (pr.kind === 'ink') {
          hitMon.flashUntil = nowMs + 180;
          for (let k = 0; k < 6; k += 1) {
            state.particles.push({ x: hitMon.x, y: hitMon.y, vx: (Math.random() - 0.5) * 4.2, vy: (Math.random() - 0.5) * 4.2, color: k % 2 === 0 ? '#0F172A' : '#64748B', until: nowMs + 360 });
          }
        } else if (pr.kind === 'tornado') {
          hitMon.flashUntil = nowMs + 220;
          for (let k = 0; k < 7; k += 1) {
            state.particles.push({ x: hitMon.x, y: hitMon.y, vx: (Math.random() - 0.5) * 4.8, vy: -1.2 - Math.random() * 2.4, color: k % 3 === 0 ? '#E0F2FE' : (k % 2 === 0 ? '#38BDF8' : '#34D399'), until: nowMs + 380 });
          }
        }
        state.projectiles.splice(pi, 1);
        hitMonsterByAttack(hitMon, pr.kind === 'dragon_flame' ? 8 : (pr.kind === 'tornado' ? 6 : (pr.kind === 'fire' ? 5 : 0)));
        if (state.battle) break;
      }
    }

    // 5.5 敵方投射物（箭矢／魔王專屬彈幕／巨龍散彈火球）飛行、地形遮蔽與玩家命中判定（含 0.9s 無敵保護）
    for (let ei = state.enemyProjectiles.length - 1; ei >= 0; ei -= 1) {
      const epr = state.enemyProjectiles[ei];
      if (epr.kind === 'spore') {
        const prog = Math.min(1, (nowMs - epr.bornMs) / Math.max(1, epr.travelMs));
        epr.x = epr.startX + (epr.targetX - epr.startX) * prog;
        epr.y = epr.startY + (epr.targetY - epr.startY) * prog;
        epr.arcZ = Math.sin(prog * Math.PI) * epr.arcHeight;
        if (prog >= 1) {
          state.enemyProjectiles.splice(ei, 1);
          state.enemyHazards.push({
            kind: 'poison_mist',
            ownerName: epr.ownerName,
            isBoss: true,
            dmg: epr.dmg || 20,
            x: epr.targetX,
            y: epr.targetY,
            radius: 1.05,
            bornMs: nowMs,
            until: nowMs + 1000
          });
          for (let k = 0; k < 6; k += 1) {
            state.particles.push({ x: epr.targetX, y: epr.targetY, vx: (Math.random() - 0.5) * 3.2, vy: -0.6 - Math.random() * 2.2, color: k % 2 === 0 ? '#A855F7' : '#4ADE80', until: nowMs + 340 });
          }
        }
        continue;
      }

      const eSlow = (hasHellChronoSkill() && Math.hypot(epr.x - state.px, epr.y - state.py) <= 3.2) ? 0.6 : 1.0;
      const stepDist = Math.hypot(epr.vx, epr.vy) * dt * eSlow;
      epr.x += epr.vx * dt * eSlow;
      epr.y += epr.vy * dt * eSlow;
      epr.distLeft -= stepDist;

      const zoneDimsNow = window.U3_MAPS.getZoneDims(state.zoneId);
      const outOfBounds = epr.x < 0.4 || epr.x > zoneDimsNow.w - 1.4 || epr.y < 0.4 || epr.y > zoneDimsNow.h - 1.4;
      const blockedWall = epr.passesWall
        ? (epr.distLeft <= 0 || outOfBounds)
        : (epr.distLeft <= 0 || !window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(epr.x), Math.round(epr.y)));
      const blockedProp = !epr.passesWall && state.zoneProps.some(function (p) { return !p.cut && Math.hypot(p.x - epr.x, p.y - epr.y) <= 0.58; });
      if (blockedWall || blockedProp) {
        const pColor = epr.kind === 'dragon_flame' ? '#EF4444' : (epr.kind === 'plasma' ? '#38BDF8' : (epr.kind === 'rumor' ? '#F97316' : (epr.kind === 'tax_shockwave' ? '#B45309' : (epr.kind === 'wine_fireball' ? '#C026D3' : (epr.kind === 'buckpass_wave' ? '#F97316' : '#D97706')))));
        for (let k = 0; k < 3; k += 1) {
          state.particles.push({ x: epr.x, y: epr.y, vx: (Math.random() - 0.5) * 2.5, vy: (Math.random() - 0.5) * 2.5, color: pColor, until: nowMs + 220 });
        }
        state.enemyProjectiles.splice(ei, 1);
        continue;
      }

      const hitHitbox = epr.hitbox || (epr.kind === 'dragon_flame' ? 0.54 : 0.42);
      if (Math.hypot(state.px - epr.x, state.py - epr.y) <= hitHitbox) {
        state.enemyProjectiles.splice(ei, 1);
        applyEnemyMapHit(epr.dmg || 20, epr.angle, epr.ownerName, epr.isBoss);
        if (state.battle) break;
      }
    }

    // 5.6 魔王地圖區域危害（第 2 關變異毒霧圈、第 4 關高能雷射束）判定與生命週期
    for (let hi = state.enemyHazards.length - 1; hi >= 0; hi -= 1) {
      const hz = state.enemyHazards[hi];
      if (nowMs >= hz.until) {
        state.enemyHazards.splice(hi, 1);
        continue;
      }
      if (hz.kind === 'poison_mist') {
        const dMist = Math.hypot(state.px - hz.x, state.py - hz.y);
        if (dMist <= hz.radius) {
          const pushAng = Math.atan2(state.py - hz.y, state.px - hz.x);
          applyEnemyMapHit(hz.dmg, pushAng, hz.ownerName, hz.isBoss);
          if (state.battle) break;
        }
      } else if (hz.kind === 'laser_beam') {
        const dBeam = distPointToSegment(state.px, state.py, hz.x0, hz.y0, hz.x1, hz.y1);
        if (dBeam <= hz.halfWidth) {
          applyEnemyMapHit(hz.dmg, hz.angle, hz.ownerName, hz.isBoss);
          if (state.battle) break;
        }
      }
    }

    // 6. 粒子、水花、漂浮文字生命週期
    state.particles = state.particles.filter(function (pt) {
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 4 * dt;
      return nowMs < pt.until;
    });
    state.ripples = state.ripples.filter(function (rp) { return nowMs < rp.bornMs + 550; });
    state.heroHitRings = (state.heroHitRings || []).filter(function (hr) { return nowMs < hr.until; });
    state.floatTexts = state.floatTexts.filter(function (ft) { ft.y -= 0.7 * dt; return nowMs < ft.until; });

    updateContextActionPrompt();
  }

  /* ---------- 手動揮劍、遠距光波與智能互動 ---------- */
  function cutPropBySlash(p, now) {
    if (!p || p.cut) return;
    p.cut = true;
    for (let i = 0; i < 4; i += 1) {
      state.particles.push({
        x: p.x, y: p.y,
        vx: (Math.random() - 0.5) * 4,
        vy: -1.5 - Math.random() * 2,
        color: p.type === 'bush' ? '#4ADE80' : '#D97706',
        until: now + 480
      });
    }
    const roll = Math.random();
    const propHeartChance = (state.hellTier || 0) > 0 ? 0.03 : 0.10;
    if (roll < propHeartChance) spawnDrop(p.x, p.y, 'heart_half', 10);
    else if (roll < propHeartChance + 0.20) spawnDrop(p.x, p.y, 'coin', 2);
    else {
      const allNotes = listFromCollection(getContent().QUICK_NOTES);
      const zoneNotes = allNotes.filter(function (n) { return n.zoneId === state.zoneId; });
      const pool = zoneNotes.length ? zoneNotes : allNotes;
      if (pool.length) {
        const note = pool[Math.floor(Math.random() * pool.length)];
        showToast('💡 速記紙條：' + (typeof note === 'string' ? note : note.text));
      }
    }
  }

  function getWeaponAimProfile() {
    const wId = state.equipped.weapon;
    if (hasD2Skill('d2_hydra_staff')) {
      return { shape: 'target_circle', minRange: 1.5, range: 5.5, blastRadius: 1.8, color: '#F97316', accent: '#FDE047' };
    }
    if (hasD2Skill('d2_buriza')) {
      return { shape: 'cone', range: 6.5, halfArc: hasD2Set('frost') ? (Math.PI / 5) : (Math.PI / 6), color: '#7DD3FC', accent: '#FFFFFF' };
    }
    if (hasD2Skill('d2_windforce')) {
      return { shape: 'ray', range: 8.5, color: '#5EEAD4', accent: '#FEF08A' };
    }
    if (hasD2Skill('d2_titan')) {
      return { shape: 'ray', range: 6.0, color: '#60A5FA', accent: '#FEF08A' };
    }
    if (hasD2Skill('d2_chain_staff')) {
      return { shape: 'ray', range: 4.0, color: '#FACC15', accent: '#38BDF8' };
    }
    if (hasEquippedSkill('aoe_earth_pulse') || wId === 'eq_wpn_earth_god_staff') {
      return { shape: 'circle', range: 1.35, color: '#34D399', accent: '#EAB308' };
    }
    if (hasEquippedSkill('line_order_beam') || wId === 'eq_wpn_order_scale_staff') {
      return { shape: 'cone', range: 3.0, halfArc: Math.PI / 6, color: '#F59E0B', accent: '#38BDF8' };
    }
    if (hasEquippedSkill('five_power_beam') || wId === 'eq_wpn_five_power_gun') {
      return { shape: 'ray', range: 6.5, color: '#FACC15', accent: '#38BDF8' };
    }
    if (hasEquippedSkill('baton_stun') || wId === 'eq_wpn_police_baton') {
      return { shape: 'cone', range: 1.35, halfArc: 0.85, color: '#38BDF8', accent: '#EF4444' };
    }
    if (hasEquippedSkill('hell_boomerang') || wId === 'eq_wpn_hell_boomerang') {
      return { shape: 'ray', range: 5.5, color: '#10B981', accent: '#38BDF8' };
    }
    if (hasEquippedSkill('hell_grenade') || wId === 'eq_wpn_hell_grenade') {
      return { shape: 'ray', range: 4.5, color: '#22C55E', accent: '#BEF264' };
    }
    if (hasEquippedSkill('hell_chain_lightning') || wId === 'eq_wpn_hell_chain_staff') {
      return { shape: 'ray', range: 5.5, color: '#FACC15', accent: '#38BDF8' };
    }
    if (hasEquippedSkill('range_wind_tornado') || wId === 'eq_wpn_wind_tornado_staff') {
      return { shape: 'double_ray', range: 6.5, spreadDeg: 10, color: '#38BDF8', accent: '#34D399' };
    }
    if (hasEquippedSkill('range_dragon_flame') || wId === 'eq_wpn_black_dragon_sword') {
      return { shape: 'ray', range: 6.0, color: '#EF4444', accent: '#FCA5A5' };
    }
    if (hasEquippedSkill('range_bow') || wId === 'eq_wpn_bow') {
      return { shape: 'ray', range: 6.5, color: '#22D3EE', accent: '#FEF08A' };
    }
    if (hasEquippedSkill('range_fire_magic') || wId === 'eq_wpn_fire_wand') {
      return { shape: 'ray', range: 5.5, color: '#F97316', accent: '#FEF08A' };
    }
    if (hasEquippedSkill('range_ice_magic') || wId === 'eq_wpn_ice_wand') {
      return { shape: 'ray', range: 5.5, color: '#7DD3FC', accent: '#FFFFFF' };
    }
    if (hasEquippedSkill('range_star_wave') || wId === 'eq_wpn_star_wand') {
      return { shape: 'ray', range: 4.5, color: '#F472B6', accent: '#FEF08A' };
    }
    if (hasEquippedSkill('range_wave') || wId === 'eq_wpn_wave_blade') {
      return { shape: 'ray', range: 4.5, color: '#10B981', accent: '#A7F3D0' };
    }
    if (hasEquippedSkill('range_ink') || wId === 'eq_wpn_bamboo_brush') {
      return { shape: 'ray', range: 3.0, color: '#94A3B8', accent: '#F8FAFC' };
    }
    return { shape: 'cone', range: 1.45, halfArc: 1.0, color: '#FACC15', accent: '#FFFFFF' };
  }

  function drawAimRay(ctx, cx, cy, angle, lenPx, baseColor, accentColor) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, -11, Math.max(20, lenPx - 14), 22);
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(Math.max(20, lenPx - 12), 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = baseColor;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lenPx + 2, 0);
    ctx.lineTo(lenPx - 18, -13);
    ctx.lineTo(lenPx - 18, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function executeFivePowerSplitImpact(fb, now) {
    if (!fb) return;
    AudioEngine.tone(880, 0.08, 'triangle', 0.09, 0);
    AudioEngine.tone(1320, 0.14, 'sine', 0.08, 0.04);
    const bx = fb.burstX;
    const by = fb.burstY;
    const rayLen = 2.6;
    const rayHalfW = 0.55;
    const rayDirs = [];
    for (let i = 0; i < 5; i += 1) {
      const ang = fb.angle + (i * Math.PI * 2) / 5;
      rayDirs.push({ dx: Math.cos(ang), dy: Math.sin(ang) });
    }
    function inSplitFive(tx, ty, extraR) {
      const pad = Number(extraR || 0);
      const rx = tx - bx;
      const ry = ty - by;
      if (Math.hypot(rx, ry) <= 0.85 + pad) return true;
      for (let i = 0; i < 5; i += 1) {
        const d = rayDirs[i];
        const along = rx * d.dx + ry * d.dy;
        const perp = Math.abs(rx * d.dy - ry * d.dx);
        if (along > -0.2 && along <= rayLen + pad && perp <= rayHalfW + pad) return true;
      }
      return false;
    }
    state.zoneProps.forEach(function (p) {
      if (!p.cut && inSplitFive(p.x, p.y, 0.25)) cutPropBySlash(p, now);
    });
    let hitQuiz = null;
    let bestDist = Infinity;
    state.zoneMonsters.forEach(function (m) {
      if (m.defeated) return;
      const extraR = m.isBoss ? (isFinalBossMonster(m) ? 2.0 : (isGiantBossMonster(m) ? 1.45 : 0.65)) : 0.35;
      if (inSplitFive(m.x, m.y, extraR)) {
        const d = Math.hypot(m.x - bx, m.y - by);
        if (m.noQuiz) {
          hitMonsterByAttack(m, 0);
          if (!m.defeated) m.stunUntil = now + 800;
        } else if (d < bestDist) {
          bestDist = d;
          hitQuiz = m;
        }
      }
    });
    if (hitQuiz && !state.battle) hitMonsterByAttack(hitQuiz, 0);
  }

  function resolveHydraCastTarget(dirVec, aimOpts) {
    const zDimsH = window.U3_MAPS.getZoneDims(state.zoneId);
    const minR = 1.5;
    const maxR = 5.5;
    let rawX = state.px + dirVec.dx * 4.0;
    let rawY = state.py + dirVec.dy * 4.0;
    if (aimOpts && typeof aimOpts.targetX === 'number' && typeof aimOpts.targetY === 'number') {
      const dx = aimOpts.targetX - state.px;
      const dy = aimOpts.targetY - state.py;
      const d = Math.hypot(dx, dy);
      if (d > 0.05) {
        const clamped = Math.max(0.8, Math.min(maxR, d));
        rawX = state.px + (dx / d) * clamped;
        rawY = state.py + (dy / d) * clamped;
      }
    } else if (aimOpts && typeof aimOpts.aimMag === 'number') {
      const d = minR + (maxR - minR) * Math.min(1, Math.max(0, aimOpts.aimMag));
      rawX = state.px + dirVec.dx * d;
      rawY = state.py + dirVec.dy * d;
    } else {
      let bestTarget = null;
      let bestDist = maxR;
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        if (m.isBoss && getBossShieldStatus(m).shielded) return;
        const dx = m.x - state.px;
        const dy = m.y - state.py;
        const d = Math.hypot(dx, dy);
        if (d < 0.8 || d > bestDist) return;
        let df = Math.atan2(dy, dx) - dirVec.angle;
        while (df > Math.PI) df -= Math.PI * 2;
        while (df < -Math.PI) df += Math.PI * 2;
        if (Math.abs(df) <= 0.50) {
          bestDist = d;
          bestTarget = m;
        }
      });
      if (bestTarget) {
        rawX = bestTarget.x;
        rawY = bestTarget.y;
      }
    }
    rawX = Math.max(1, Math.min(zDimsH.w - 2, rawX));
    rawY = Math.max(1, Math.min(zDimsH.h - 2, rawY));
    for (let step = 0; step <= 12; step += 1) {
      const t = 1 - step / 12;
      const cx = state.px + (rawX - state.px) * t;
      const cy = state.py + (rawY - state.py) * t;
      if (window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(cx), Math.round(cy))) {
        return { x: cx, y: cy };
      }
    }
    return { x: state.px, y: state.py };
  }

  function triggerSwordSlash(customAngle, aimOpts) {
    const now = performance.now();
    const wId = state.equipped.weapon;
    const art = getArt();
    const isWaveBlade = hasEquippedSkill('range_wave') || wId === 'eq_wpn_wave_blade';
    const isStarWand = hasEquippedSkill('range_star_wave') || wId === 'eq_wpn_star_wand';
    const isBow = hasEquippedSkill('range_bow') || wId === 'eq_wpn_bow';
    const isFireWand = hasEquippedSkill('range_fire_magic') || wId === 'eq_wpn_fire_wand';
    const isIceWand = hasEquippedSkill('range_ice_magic') || wId === 'eq_wpn_ice_wand';
    const isDragonSword = hasEquippedSkill('range_dragon_flame') || wId === 'eq_wpn_black_dragon_sword';
    const isBambooBrush = hasEquippedSkill('range_ink') || wId === 'eq_wpn_bamboo_brush';
    const isWindStaff = hasEquippedSkill('range_wind_tornado') || wId === 'eq_wpn_wind_tornado_staff';
    const isEarthStaff = hasEquippedSkill('aoe_earth_pulse') || wId === 'eq_wpn_earth_god_staff';
    const isOrderStaff = hasEquippedSkill('line_order_beam') || wId === 'eq_wpn_order_scale_staff';
    const isFiveGun = hasEquippedSkill('five_power_beam') || wId === 'eq_wpn_five_power_gun';
    const isPoliceBaton = hasEquippedSkill('baton_stun') || wId === 'eq_wpn_police_baton';
    const isHellBoomerang = hasEquippedSkill('hell_boomerang') || wId === 'eq_wpn_hell_boomerang';
    const isHellGrenade = hasEquippedSkill('hell_grenade') || wId === 'eq_wpn_hell_grenade';
    const isHellChainStaff = hasEquippedSkill('hell_chain_lightning') || wId === 'eq_wpn_hell_chain_staff';
    const isFlameSword = hasFlameSwordSkill();
    const isVineChain = hasVineChainSkill();
    const isTideSpear = hasTideSpearSkill();
    const isRockGuandao = hasRockGuandaoSkill();
    const isD2Buriza = hasD2Skill('d2_buriza');
    const isD2Hydra = hasD2Skill('d2_hydra_staff');
    const isD2Chain = hasD2Skill('d2_chain_staff');
    const isD2Windforce = hasD2Skill('d2_windforce');
    const isD2Botd = hasD2Skill('d2_botd');
    const isD2Grandfather = hasD2Skill('d2_grandfather');
    const isD2Titan = hasD2Skill('d2_titan');
    const isD2Oculus = hasD2Skill('d2_oculus');
    const isD2Alibaba = hasD2Skill('d2_alibaba');
    const isD2Schaefer = hasD2Skill('d2_schaefer');

    let slashCd = 260;
    if (isRockGuandao) slashCd = 380;
    else if (isD2Windforce) slashCd = 175;
    else if (isD2Grandfather && !hasD2Set('emerald')) slashCd = 350;
    else if (isD2Schaefer) slashCd = 450;
    else if (isD2Chain) slashCd = 280;
    if (now - (state.lastSlashMs || 0) < slashCd) return;
    state.lastSlashMs = now;
    if (isRockGuandao) state.rockSlashMs = now;
    if (isD2Windforce || isD2Grandfather || isD2Schaefer || isD2Chain) state.d2LastSlashMs = now;
    AudioEngine.playSlash();

    let dirVec;
    if (typeof customAngle === 'number' && !isNaN(customAngle)) {
      dirVec = { dx: Math.cos(customAngle), dy: Math.sin(customAngle), angle: customAngle };
      state.dir = Math.abs(dirVec.dx) >= Math.abs(dirVec.dy) ? (dirVec.dx >= 0 ? 'right' : 'left') : (dirVec.dy >= 0 ? 'down' : 'up');
    } else {
      dirVec = {
        up: { dx: 0, dy: -1, angle: -Math.PI / 2 },
        down: { dx: 0, dy: 1, angle: Math.PI / 2 },
        left: { dx: -1, dy: 0, angle: Math.PI },
        right: { dx: 1, dy: 0, angle: 0 }
      }[state.dir] || { dx: 0, dy: 1, angle: Math.PI / 2 };
    }
    const hasCustomSwing = wId && art.WEAPON_SWING_SPRITES && art.WEAPON_SWING_SPRITES[wId];
    const weaponKey = hasCustomSwing ? wId : ((wId === 'eq_wpn_ai_saber' || wId === 'eq_wpn_magnifier' || wId === 'eq_wpn_wave_blade' || wId === 'eq_wpn_crimson_blade' || wId === 'eq_wpn_star_wand' || wId === 'eq_wpn_bow' || wId === 'eq_wpn_fire_wand' || wId === 'eq_wpn_ice_wand' || wId === 'eq_wpn_black_dragon_sword' || wId === 'eq_wpn_bamboo_brush' || wId === 'eq_wpn_wind_tornado_staff' || wId === 'eq_wpn_earth_god_staff' || wId === 'eq_wpn_order_scale_staff' || wId === 'eq_wpn_police_baton' || wId === 'eq_wpn_five_power_gun' || wId === 'eq_wpn_hell_boomerang' || wId === 'eq_wpn_hell_grenade' || wId === 'eq_wpn_hell_chain_staff' || wId === 'eq_wpn_flame_sword' || wId === 'eq_wpn_vine_chain' || wId === 'eq_wpn_tide_spear' || wId === 'eq_wpn_rock_guandao' || wId === 'eq_wpn_hell_incense_sword' || wId === 'eq_wpn_hell_judgment_staff' || wId === 'eq_wpn_hell_rights_sword' || wId === 'eq_wpn_hell_abacus' || wId === 'eq_wpn_hell_gavel' || wId.indexOf('eq_wpn_d2_') === 0) ? wId : 'starter');
    const colorMap = {
      eq_wpn_ai_saber: '#38BDF8',
      eq_wpn_wave_blade: '#10B981',
      eq_wpn_crimson_blade: '#EF4444',
      eq_wpn_magnifier: '#F43F5E',
      eq_wpn_star_wand: '#F472B6',
      eq_wpn_bow: '#22D3EE',
      eq_wpn_fire_wand: '#F97316',
      eq_wpn_ice_wand: '#7DD3FC',
      eq_wpn_black_dragon_sword: '#EF4444',
      eq_wpn_bamboo_brush: '#1E293B',
      eq_wpn_wind_tornado_staff: '#38BDF8',
      eq_wpn_earth_god_staff: '#EAB308',
      eq_wpn_order_scale_staff: '#F59E0B',
      eq_wpn_police_baton: '#38BDF8',
      eq_wpn_five_power_gun: '#FACC15',
      eq_wpn_hell_boomerang: '#10B981',
      eq_wpn_hell_grenade: '#22C55E',
      eq_wpn_hell_chain_staff: '#FACC15',
      eq_wpn_flame_sword: '#F97316',
      eq_wpn_vine_chain: '#22C55E',
      eq_wpn_tide_spear: '#38BDF8',
      eq_wpn_rock_guandao: '#D97706',
      eq_wpn_hell_incense_sword: '#F59E0B',
      eq_wpn_hell_judgment_staff: '#FDE68A',
      eq_wpn_hell_rights_sword: '#7DD3FC',
      eq_wpn_hell_abacus: '#FACC15',
      eq_wpn_hell_gavel: '#38BDF8',
      eq_wpn_d2_buriza: '#7DD3FC',
      eq_wpn_d2_hydra_staff: '#F97316',
      eq_wpn_d2_chain_staff: '#38BDF8',
      eq_wpn_d2_windforce: '#5EEAD4',
      eq_wpn_d2_botd: '#84CC16',
      eq_wpn_d2_grandfather: '#FACC15',
      eq_wpn_d2_titan: '#60A5FA',
      eq_wpn_d2_oculus: '#A78BFA',
      eq_wpn_d2_alibaba: '#FACC15',
      eq_wpn_d2_schaefer: '#FDE047',
      starter: '#FACC15'
    };
    const color = colorMap[weaponKey] || '#FACC15';
    const secondaryColor = isDragonSword ? '#FCA5A5' : (isBambooBrush ? '#64748B' : (isFiveGun ? '#38BDF8' : (isOrderStaff ? '#38BDF8' : (isPoliceBaton ? '#EF4444' : ((isWindStaff || isEarthStaff) ? '#34D399' : '#FFFFFF')))));
    state.slashAnim = {
      angle: dirVec.angle, dx: dirVec.dx, dy: dirVec.dy, color: color, secondaryColor: secondaryColor, weaponKey: weaponKey,
      isDragonFlame: isDragonSword, aimOnly: isBow || isD2Buriza || isD2Windforce, isEarthPulse: isEarthStaff, isOrderBeam: isOrderStaff,
      isFiveBeam: isFiveGun, isBatonWave: isPoliceBaton,
      originX: state.px, originY: state.py,
      burstX: state.px + dirVec.dx * 6.5, burstY: state.py + dirVec.dy * 6.5,
      splitMs: now + 260, splitImpacted: false,
      bornMs: now, until: now + (isFiveGun ? 720 : (isEarthStaff ? 420 : (isOrderStaff ? 380 : (isPoliceBaton ? 320 : 250))))
    };

    // 1. 砍草叢／科技木箱（不跳題，掉金幣/愛心/考前速記小紙條）
    const slashX = state.px + dirVec.dx * 0.95;
    const slashY = state.py + dirVec.dy * 0.95;
    state.zoneProps.forEach(function (p) {
      if (!p.cut && Math.hypot(p.x - slashX, p.y - slashY) <= 0.95) {
        cutPropBySlash(p, now);
      }
    });

    // 1.5 土地神杖：四周 1 格（<=1.35）360° 金翠神光波，震擊身旁小怪與草叢木箱
    if (isEarthStaff) {
      state.zoneProps.forEach(function (p) {
        if (!p.cut && Math.hypot(p.x - state.px, p.y - state.py) <= 1.35) {
          cutPropBySlash(p, now);
        }
      });
      let aoeHitQuiz = null;
      let bestQuizDist = Infinity;
      state.zoneMonsters.forEach(function (m) {
        if (m.defeated) return;
        const d = Math.hypot(m.x - state.px, m.y - state.py);
        const reach = 1.35 + (m.isBoss ? 0.35 : 0);
        if (d <= reach) {
          if (m.noQuiz) {
            hitMonsterByAttack(m, 0);
          } else if (d < bestQuizDist) {
            bestQuizDist = d;
            aoeHitQuiz = m;
          }
        }
      });
      if (aoeHitQuiz && !state.battle) {
        hitMonsterByAttack(aoeHitQuiz, 0);
        if (state.battle) return;
      }
    }

    // 1.6 守序天平杖：前方 3 格 60 度扇形三道金藍秩序光束，貫穿扇形內的小怪與草叢木箱
    if (isOrderStaff) {
      const coneRange = 3.0;
      const halfArc = Math.PI / 6;
      const aimAngle = dirVec.angle;
      function inOrderCone(tx, ty, extraR) {
        const rx = tx - state.px;
        const ry = ty - state.py;
        const dist = Math.hypot(rx, ry);
        if (dist < 0.15 || dist > coneRange + (extraR || 0)) return false;
        let diff = Math.atan2(ry, rx) - aimAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        return Math.abs(diff) <= halfArc + 0.06;
      }
      state.zoneProps.forEach(function (p) {
        if (!p.cut && inOrderCone(p.x, p.y, 0.25)) {
          cutPropBySlash(p, now);
        }
      });
      let beamHitQuiz = null;
      let bestBeamDist = Infinity;
      state.zoneMonsters.forEach(function (m) {
        if (m.defeated) return;
        const pad = m.isBoss ? 0.65 : 0.35;
        if (inOrderCone(m.x, m.y, pad)) {
          const d = Math.hypot(m.x - state.px, m.y - state.py);
          if (m.noQuiz) {
            hitMonsterByAttack(m, 0);
          } else if (d < bestBeamDist) {
            bestBeamDist = d;
            beamHitQuiz = m;
          }
        }
      });
      if (beamHitQuiz && !state.battle) {
        hitMonsterByAttack(beamHitQuiz, 0);
        if (state.battle) return;
      }
    }

    // 1.8 五院星輝秩序槌：第 1 段前方 6.5 格金藍貫穿星光束；第 2 段在終點爆開成象徵五院的五道雷射
    if (isFiveGun) {
      if (!Array.isArray(state.fivePowerBursts)) state.fivePowerBursts = [];
      state.fivePowerBursts.push({
        angle: dirVec.angle,
        dx: dirVec.dx,
        dy: dirVec.dy,
        originX: state.px,
        originY: state.py,
        burstX: state.px + dirVec.dx * 6.5,
        burstY: state.py + dirVec.dy * 6.5,
        bornMs: now,
        splitMs: now + 260,
        until: now + 720,
        splitImpacted: false
      });
      const beamRange5 = 6.5;
      const beamHalfWidth5 = 0.65;
      function inFiveBeam(tx, ty, extraR) {
        const pad = Number(extraR || 0);
        const rx = tx - state.px;
        const ry = ty - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        return along > 0.2 && along <= beamRange5 + pad && perp <= beamHalfWidth5 + pad;
      }
      state.zoneProps.forEach(function (p) {
        if (!p.cut && inFiveBeam(p.x, p.y, 0.2)) {
          cutPropBySlash(p, now);
        }
      });
      let fiveHitQuiz = null;
      let bestFiveDist = Infinity;
      state.zoneMonsters.forEach(function (m) {
        if (m.defeated) return;
        const extraR = m.isBoss ? (isFinalBossMonster(m) ? 2.0 : (isGiantBossMonster(m) ? 1.45 : 0.65)) : 0.35;
        if (inFiveBeam(m.x, m.y, extraR)) {
          const d = Math.hypot(m.x - state.px, m.y - state.py);
          if (m.noQuiz) {
            hitMonsterByAttack(m, 0);
            if (!m.defeated) m.stunUntil = performance.now() + 800;
          } else if (d < bestFiveDist) {
            bestFiveDist = d;
            fiveHitQuiz = m;
          }
        }
      });
      if (fiveHitQuiz && !state.battle) {
        hitMonsterByAttack(fiveHitQuiz, 0);
        if (state.battle) return;
      }
    }

    // 1.7 秩序警棍：前方 1 格近戰藍紅秩序光波（非遠距），橫掃面前 1 格小怪與草叢木箱並附加緩速
    if (isPoliceBaton) {
      const waveRange = 1.35;
      const waveHalfWidth = 0.78;
      function inBatonWave(tx, ty) {
        const rx = tx - state.px;
        const ry = ty - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        return along > 0.15 && along <= waveRange && perp <= waveHalfWidth;
      }
      state.zoneProps.forEach(function (p) {
        if (!p.cut && inBatonWave(p.x, p.y)) {
          cutPropBySlash(p, now);
        }
      });
      let batonHitQuiz = null;
      let bestBatonDist = Infinity;
      state.zoneMonsters.forEach(function (m) {
        if (m.defeated) return;
        const hitClose = Math.hypot(m.x - slashX, m.y - slashY) <= getMonsterMeleeRadius(m);
        if (hitClose || inBatonWave(m.x, m.y)) {
          const d = Math.hypot(m.x - state.px, m.y - state.py);
          if (m.noQuiz) {
            hitMonsterByAttack(m, 4);
            if (!m.defeated) m.slowUntil = performance.now() + 2500;
          } else if (d < bestBatonDist) {
            bestBatonDist = d;
            batonHitQuiz = m;
          }
        }
      });
      if (batonHitQuiz && !state.battle) {
        hitMonsterByAttack(batonHitQuiz, 4);
        if (!batonHitQuiz.defeated) batonHitQuiz.slowUntil = performance.now() + 2500;
        if (state.battle) return;
      }
    }

    // 1.9 森羅鎖鏈：前方 3.5 格藤蔓鎖鏈，命中定身
    if (isVineChain) {
      const chainRange = 3.5;
      function inChainLine(tx, ty, extraR) {
        const rx = tx - state.px; const ry = ty - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        return along > 0.15 && along <= chainRange + (extraR || 0) && perp <= 0.55 + (extraR || 0);
      }
      state.zoneProps.forEach(function (p) {
        if (!p.cut && inChainLine(p.x, p.y, 0.2)) cutPropBySlash(p, now);
      });
      let chainHitQuiz = null;
      let bestChainDist = Infinity;
      state.zoneMonsters.forEach(function (m) {
        if (m.defeated) return;
        const pad = m.isBoss ? 0.65 : 0.35;
        if (!inChainLine(m.x, m.y, pad)) return;
        const d = Math.hypot(m.x - state.px, m.y - state.py);
        if (m.noQuiz) {
          hitMonsterByAttack(m, 2);
          if (!m.defeated) { m.stunUntil = performance.now() + getVineStunMs(); spawnFloatText(m.x, m.y - 0.65, '🌿 藤蔓纏繞定身!', '#86EFAC'); }
        } else if (d < bestChainDist) { bestChainDist = d; chainHitQuiz = m; }
      });
      if (chainHitQuiz && !state.battle) {
        hitMonsterByAttack(chainHitQuiz, 0);
        if (state.battle) return;
      }
    }

    // 1.10 滄瀾槍：前方直線水流貫穿（套裝加成射程增加）＋ A+C 奔騰海浪特效
    if (isTideSpear) {
      const spearRange = getActiveSetId() === 'water' ? 6.5 : 5.0;
      spawnWaterWave(state.px, state.py, dirVec, spearRange, 0.68, false, now);
      function inSpearBeam(tx, ty, extraR) {
        const rx = tx - state.px; const ry = ty - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        return along > 0.15 && along <= spearRange + (extraR || 0) && perp <= 0.6 + (extraR || 0);
      }
      state.zoneProps.forEach(function (p) {
        if (!p.cut && inSpearBeam(p.x, p.y, 0.2)) cutPropBySlash(p, now);
      });
      let spearHitQuiz = null;
      let bestSpearDist = Infinity;
      state.zoneMonsters.forEach(function (m) {
        if (m.defeated) return;
        const pad = m.isBoss ? 0.65 : 0.35;
        if (!inSpearBeam(m.x, m.y, pad)) return;
        const d = Math.hypot(m.x - state.px, m.y - state.py);
        if (m.noQuiz) hitMonsterByAttack(m, 2);
        else if (d < bestSpearDist) { bestSpearDist = d; spearHitQuiz = m; }
      });
      if (spearHitQuiz && !state.battle) {
        hitMonsterByAttack(spearHitQuiz, 0);
        if (state.battle) return;
      }
    }

    // 1.11 磐石關刀：前方大範圍橫掃（揮砍間隔較長）
    if (isRockGuandao) {
      const sweepRange = 1.7;
      const sweepHalfWidth = 1.15;
      function inSweep(tx, ty, extraR) {
        const rx = tx - state.px; const ry = ty - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        return along > 0.1 && along <= sweepRange + (extraR || 0) && perp <= sweepHalfWidth + (extraR || 0);
      }
      state.zoneProps.forEach(function (p) {
        if (!p.cut && inSweep(p.x, p.y, 0.2)) cutPropBySlash(p, now);
      });
      let sweepHitQuiz = null;
      let bestSweepDist = Infinity;
      state.zoneMonsters.forEach(function (m) {
        if (m.defeated) return;
        const pad = m.isBoss ? 0.65 : 0.35;
        if (!inSweep(m.x, m.y, pad)) return;
        const d = Math.hypot(m.x - state.px, m.y - state.py);
        if (m.noQuiz) hitMonsterByAttack(m, 4);
        else if (d < bestSweepDist) { bestSweepDist = d; sweepHitQuiz = m; }
      });
      if (sweepHitQuiz && !state.battle) {
        hitMonsterByAttack(sweepHitQuiz, 4);
        if (state.battle) return;
      }
    }

    // 2. 近戰砍中巡邏怪物／Boss（免答題怪直接揮砍扣血＋擊退；答題怪觸發 QUIZ_FREEZE）
    if (!isEarthStaff && !isOrderStaff && !isFiveGun && !isPoliceBaton && !isHellBoomerang && !isHellGrenade && !isHellChainStaff && !isVineChain && !isTideSpear && !isRockGuandao && !isD2Buriza && !isD2Windforce && !isD2Titan && !isD2Grandfather && !isD2Chain) {
      const hitMon = state.zoneMonsters.find(function (m) {
        if (m.defeated) return false;
        return Math.hypot(m.x - slashX, m.y - slashY) <= getMonsterMeleeRadius(m);
      });
      if (hitMon) {
        hitMonsterByAttack(hitMon, hasEquippedSkill('heavy_cleave') ? 5 : 0);
        if (isD2Botd && hitMon.noQuiz) {
          state.d2BotdHealTimes = (state.d2BotdHealTimes || []).filter(function (t) { return now - t < 1000; });
          if (state.d2BotdHealTimes.length < 2) {
            state.d2BotdHealTimes.push(now);
            const botdMHeal = scaleHellHeal(hasD2Set('undead') ? 4 : 2);
            state.hp = Math.min(getMaxHp(), state.hp + botdMHeal);
            spawnD2LifeStealHeart(hitMon.x, hitMon.y, botdMHeal, now);
            updateHud();
          }
          if (!hitMon.defeated) {
            hitMon.poisonUntil = now + 5000;
            hitMon.poisonDmgPerSec = 8;
            hitMon.lastPoisonTickMs = now;
            spawnFloatText(hitMon.x, hitMon.y - 0.9, '☠️ 劇毒!', '#84CC16');
          }
        }
        if (isD2Alibaba && hitMon.noQuiz && Math.random() < 0.15) {
          spawnDrop(hitMon.x, hitMon.y, 'coin', Math.max(1, Math.round(2 * getCoinMultiplier())));
        }
        if (state.battle) return;
        if (!hitMon.noQuiz) return;
      }
    }

    // 2.5 暗黑傳說武器普攻特效（布理薩 / 炎龍召喚 / 雷霆連鎖 / 史恰佛地震波 / 風之力 / 祖父巨劍 / 泰坦標槍）
    if (isD2Hydra) {
      if (!Array.isArray(state.d2Hydras)) state.d2Hydras = [];
      const pt = resolveHydraCastTarget(dirVec, aimOpts);
      const maxHydras = hasD2Set('dragonscale') ? 3 : 2;
      const hydraDur = hasD2Set('dragonscale') ? 3000 : 2000;
      const inFlightHydras = (state.projectiles || []).filter(function (p) { return p.kind === 'd2_hydra_cast'; }).length;
      if (state.d2Hydras.length + inFlightHydras < maxHydras && now - (state.d2HydraLastSpawnMs || 0) >= 350) {
        state.d2HydraLastSpawnMs = now;
        state.projectiles.push({
          x: state.px,
          y: state.py,
          originX: state.px,
          originY: state.py,
          targetX: pt.x,
          targetY: pt.y,
          vx: 0,
          vy: 0,
          arcZ: 0,
          travelMs: 260,
          hydraDur: hydraDur,
          kind: 'd2_hydra_cast',
          color: '#F97316',
          distLeft: 99,
          bornMs: now
        });
      }
    } else if (isD2Schaefer) {
      const slamX = state.px + dirVec.dx * 0.7;
      const slamY = state.py + dirVec.dy * 0.7;
      spawnHellFxAnim('fx_d2_thunder_hammer', slamX, slamY, 1.3, 280, 0);
      const perpDirs = [
        { dx: -dirVec.dy, dy: dirVec.dx },
        { dx: dirVec.dy, dy: -dirVec.dx }
      ];
      perpDirs.forEach(function (pd) {
        state.projectiles.push({
          x: slamX,
          y: slamY,
          vx: pd.dx * 10.5,
          vy: pd.dy * 10.5,
          angle: Math.atan2(pd.dy, pd.dx),
          kind: 'd2_quake_wave',
          color: '#FACC15',
          piercing: true,
          hitSet: [],
          distLeft: 3.5,
          bornMs: now
        });
      });
    } else if (isD2Chain) {
      if (!Array.isArray(state.chainLightningAnims)) state.chainLightningAnims = [];
      (state.zoneProps || []).forEach(function (p) {
        if (p.cut) return;
        const rx = p.x - state.px; const ry = p.y - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        if (along > 0 && along <= 3.0 && perp <= 0.65) cutPropBySlash(p, now);
      });
      let firstHit = null; let bestAlong = Infinity;
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const rx = m.x - state.px; const ry = m.y - state.py;
        const along = rx * dirVec.dx + ry * dirVec.dy;
        const perp = Math.abs(rx * dirVec.dy - ry * dirVec.dx);
        const pad = m.isBoss ? 0.5 : 0.25;
        if (along <= 0.05 || along > 4.0 + pad || perp > 0.85 + pad) return;
        if (along < bestAlong) { bestAlong = along; firstHit = m; }
      });
      if (!firstHit) {
        state.chainLightningAnims.push({
          points: [
            { x: state.px, y: state.py },
            { x: state.px + dirVec.dx * 2.5, y: state.py + dirVec.dy * 2.5 }
          ],
          bornMs: now,
          until: now + 260
        });
      } else if (!firstHit.noQuiz) {
        state.chainLightningAnims.push({
          points: [{ x: state.px, y: state.py }, { x: firstHit.x, y: firstHit.y }],
          bornMs: now,
          until: now + 320
        });
        hitMonsterByAttack(firstHit, 0);
        if (state.battle) return;
      } else {
        const ratios = hasD2Set('storm') ? [0.6, 0.6, 0.6, 0.6, 0.6, 0.6] : [0.6, 0.45, 0.35, 0.25];
        const chained = [firstHit];
        const pts = [{ x: state.px, y: state.py }, { x: firstHit.x, y: firstHit.y }];
        let curM = firstHit;
        const baseAtkD2 = getBaseAtk();
        applyDamageAndKnockbackToMonster(firstHit, Math.max(1, Math.round(baseAtkD2 * ratios[0])), true, '⚡');
        spawnHellFxAnim('fx_d2_chain_lightning', firstHit.x, firstHit.y, 1.0, 260, 0);
        for (let ci = 1; ci < ratios.length; ci += 1) {
          let nextM = null; let bestD = 2.8;
          (state.zoneMonsters || []).forEach(function (cand) {
            if (cand.defeated || !cand.noQuiz || chained.indexOf(cand) !== -1) return;
            const d = Math.hypot(cand.x - curM.x, cand.y - curM.y);
            if (d <= bestD) { bestD = d; nextM = cand; }
          });
          if (!nextM) break;
          chained.push(nextM);
          pts.push({ x: nextM.x, y: nextM.y });
          applyDamageAndKnockbackToMonster(nextM, Math.max(1, Math.round(baseAtkD2 * ratios[ci])), true, '⚡');
          curM = nextM;
        }
        state.chainLightningAnims.push({ points: pts, bornMs: now, until: now + 340 });
      }
    } else if (isD2Buriza) {
      const isFrostSet = hasD2Set('frost');
      const arrowHalf = isFrostSet ? 3 : 2;
      const arrowStep = isFrostSet ? (Math.PI / 15) : (Math.PI / 12);
      for (let bi = -arrowHalf; bi <= arrowHalf; bi += 1) {
        const ang = dirVec.angle + bi * arrowStep;
        state.projectiles.push({
          x: state.px + Math.cos(ang) * 0.45,
          y: state.py + Math.sin(ang) * 0.45,
          vx: Math.cos(ang) * 12.0,
          vy: Math.sin(ang) * 12.0,
          angle: ang,
          kind: 'd2_ice_arrow',
          color: '#7DD3FC',
          piercing: true,
          hitSet: [],
          distLeft: 6.5,
          bornMs: now
        });
      }
    } else if (isD2Windforce) {
      state.projectiles.push({
        x: state.px + dirVec.dx * 0.45,
        y: state.py + dirVec.dy * 0.45,
        vx: dirVec.dx * 14.0,
        vy: dirVec.dy * 14.0,
        angle: dirVec.angle,
        kind: 'd2_wind_arrow',
        color: '#5EEAD4',
        piercing: true,
        hitSet: [],
        distLeft: 8.5,
        bornMs: now
      });
    } else if (isD2Titan) {
      const hasActiveJavelin = (state.projectiles || []).some(function (p) { return p.kind === 'd2_javelin'; });
      if (!hasActiveJavelin) {
        state.projectiles.push({
          x: state.px + dirVec.dx * 0.45,
          y: state.py + dirVec.dy * 0.45,
          vx: dirVec.dx * 11.5,
          vy: dirVec.dy * 11.5,
          angle: dirVec.angle,
          kind: 'd2_javelin',
          color: '#60A5FA',
          speed: 11.5,
          distLeft: 6.0,
          returning: false,
          hitSet: [],
          bornMs: now
        });
      }
    } else if (isD2Grandfather) {
      spawnHellFxAnim('fx_d2_earth_slash', state.px + dirVec.dx * 1.1, state.py + dirVec.dy * 1.1, 1.8, 360, dirVec.angle);
      state.zoneProps.forEach(function (p) {
        if (!p.cut && Math.hypot(p.x - state.px, p.y - state.py) <= 1.8) cutPropBySlash(p, now);
      });
      let gfQuiz = null; let gfBest = Infinity;
      const gfDmg = Math.max(1, Math.round(getBaseAtk() * 0.8));
      state.zoneMonsters.forEach(function (m) {
        if (m.defeated) return;
        const dx = m.x - state.px; const dy = m.y - state.py;
        const d = Math.hypot(dx, dy);
        if (d > 1.8 + (m.isBoss ? 0.45 : 0.2)) return;
        if ((dx * dirVec.dx + dy * dirVec.dy) < -0.1) return;
        if (m.noQuiz) applyDamageAndKnockbackToMonster(m, gfDmg, true, '⚔️');
        else if (d < gfBest) { gfBest = d; gfQuiz = m; }
      });
      if (gfQuiz && !state.battle) { hitMonsterByAttack(gfQuiz, 0); if (state.battle) return; }
    }

    // 3. 若裝備遠距武器（地獄武器 / 蒼藍旋風魔導杖 / 黑龍炎魔劍 / 獵鷹神弓 / 火焰魔杖 / 冰晶魔杖 / 波紋聖劍 / 星願魔法杖 / 文墨竹筆），發射對應投射物！
    if (isHellBoomerang) {
      const hasActiveBoom = (state.projectiles || []).some(function (p) { return p.kind === 'boomerang'; });
      if (!hasActiveBoom) {
        state.projectiles.push({
          x: state.px + dirVec.dx * 0.45,
          y: state.py + dirVec.dy * 0.45,
          vx: dirVec.dx * 11.5,
          vy: dirVec.dy * 11.5,
          angle: dirVec.angle,
          kind: 'boomerang',
          color: '#10B981',
          speed: 11.5,
          distLeft: 5.5,
          returning: false,
          hitSet: [],
          bornMs: now
        });
      }
    } else if (isHellGrenade) {
      const zDims = window.U3_MAPS.getZoneDims(state.zoneId);
      const tx = Math.max(1, Math.min(zDims.w - 2, state.px + dirVec.dx * 4.5));
      const ty = Math.max(1, Math.min(zDims.h - 2, state.py + dirVec.dy * 4.5));
      state.projectiles.push({
        x: state.px,
        y: state.py,
        originX: state.px,
        originY: state.py,
        targetX: tx,
        targetY: ty,
        vx: 0,
        vy: 0,
        arcZ: 0,
        travelMs: 520,
        kind: 'grenade',
        color: '#22C55E',
        distLeft: 99,
        bornMs: now
      });
    } else if (isHellChainStaff) {
      const aimAng = dirVec.angle;
      (state.zoneProps || []).forEach(function (p) {
        if (p.cut) return;
        const rx = p.x - state.px;
        const ry = p.y - state.py;
        const d = Math.hypot(rx, ry);
        if (d <= 5.5) {
          let df = Math.atan2(ry, rx) - aimAng;
          while (df > Math.PI) df -= Math.PI * 2;
          while (df < -Math.PI) df += Math.PI * 2;
          if (Math.abs(df) <= 0.45) cutPropBySlash(p, now);
        }
      });
      let first = null;
      let bestD = Infinity;
      (state.zoneMonsters || []).forEach(function (m) {
        if (m.defeated) return;
        const rx = m.x - state.px;
        const ry = m.y - state.py;
        const d = Math.hypot(rx, ry);
        if (d > 5.5) return;
        let df = Math.atan2(ry, rx) - aimAng;
        while (df > Math.PI) df -= Math.PI * 2;
        while (df < -Math.PI) df += Math.PI * 2;
        if (Math.abs(df) <= 0.5 && d < bestD) { bestD = d; first = m; }
      });
      const pts = [{ x: state.px, y: state.py }];
      const chained = [];
      if (first) {
        chained.push(first);
        pts.push({ x: first.x, y: first.y });
        let cur = first;
        for (let hop = 0; hop < 3; hop += 1) {
          let nextM = null;
          let nextD = Infinity;
          (state.zoneMonsters || []).forEach(function (cand) {
            if (cand.defeated || chained.indexOf(cand) !== -1) return;
            const hd = Math.hypot(cand.x - cur.x, cand.y - cur.y);
            if (hd <= 3.2 && hd < nextD) { nextD = hd; nextM = cand; }
          });
          if (!nextM) break;
          chained.push(nextM);
          pts.push({ x: nextM.x, y: nextM.y });
          cur = nextM;
        }
      } else {
        pts.push({ x: state.px + dirVec.dx * 5.2, y: state.py + dirVec.dy * 5.2 });
      }
      if (!Array.isArray(state.chainLightningAnims)) state.chainLightningAnims = [];
      state.chainLightningAnims.push({ points: pts, bornMs: now, until: now + 340 });
      AudioEngine.playMagicBurst();
      chained.forEach(function (m, idx) {
        if (m.noQuiz) {
          hitMonsterByAttack(m, idx === 0 ? 4 : 2);
        } else if (idx > 0) {
          m.stunUntil = now + 800;
          spawnFloatText(m.x, m.y - 0.6, '⚡ 連鎖電暈!', '#FDE047');
        }
      });
      if (first && !first.noQuiz && !first.defeated && !state.battle) {
        hitMonsterByAttack(first, 0);
      }
    } else if (isWindStaff) {
      [-10, 10].forEach(function (deg) {
        const ang = dirVec.angle + (deg * Math.PI) / 180;
        const speed = 11.0;
        state.projectiles.push({
          x: state.px + Math.cos(ang) * 0.65,
          y: state.py + Math.sin(ang) * 0.65,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          angle: ang,
          kind: 'tornado',
          color: '#38BDF8',
          distLeft: 6.5,
          bornMs: now
        });
      });
    } else if (isFlameSword) {
      state.projectiles.push({
        x: state.px + dirVec.dx * 0.65,
        y: state.py + dirVec.dy * 0.65,
        vx: dirVec.dx * 11.0,
        vy: dirVec.dy * 11.0,
        angle: dirVec.angle,
        kind: 'fire',
        color: '#F97316',
        distLeft: 4.5,
        bornMs: now
      });
    } else if (isDragonSword || isBow || isFireWand || isIceWand || isWaveBlade || isStarWand || isBambooBrush) {
      let projCfg = null;
      if (isDragonSword) projCfg = { kind: 'dragon_flame', speed: 11.5, dist: 6.0, color: '#EF4444' };
      else if (isBow) projCfg = { kind: 'arrow', speed: 13.0, dist: 6.5, color: '#22D3EE' };
      else if (isFireWand) projCfg = { kind: 'fire', speed: 10.5, dist: 5.5, color: '#F97316' };
      else if (isIceWand) projCfg = { kind: 'ice', speed: 10.5, dist: 5.5, color: '#7DD3FC' };
      else if (isStarWand) projCfg = { kind: 'star', speed: 10.0, dist: 4.5, color: '#F472B6' };
      else if (isWaveBlade) projCfg = { kind: 'wave', speed: 10.0, dist: 4.5, color: '#34D399' };
      else if (isBambooBrush) projCfg = { kind: 'ink', speed: 9.5, dist: 3.0, color: '#1E293B' };
      if (projCfg) {
        state.projectiles.push({
          x: state.px + dirVec.dx * 0.65,
          y: state.py + dirVec.dy * 0.65,
          vx: dirVec.dx * projCfg.speed,
          vy: dirVec.dy * projCfg.speed,
          angle: dirVec.angle,
          kind: projCfg.kind,
          color: projCfg.color,
          distLeft: projCfg.dist,
          bornMs: now
        });
      }
    }
  }

  function isMonsterInFrontOfHero() {
    const dirVec = {
      up: { dx: 0, dy: -1 },
      down: { dx: 0, dy: 1 },
      left: { dx: -1, dy: 0 },
      right: { dx: 1, dy: 0 }
    }[state.dir] || { dx: 0, dy: 1 };
    const slashX = state.px + dirVec.dx * 0.95;
    const slashY = state.py + dirVec.dy * 0.95;
    return state.zoneMonsters.some(function (m) {
      return !m.defeated && Math.hypot(m.x - slashX, m.y - slashY) <= getMonsterMeleeRadius(m);
    });
  }

  function triggerMagicBurst() {
    if (!state.started || state.battle || state.modalType || state.dialog || state.activeLandmark || state.worldIntroActive || state.unit4PortalOpen) return;
    if (hasRockGuandaoSkill() && performance.now() < (state.rockQCooldownUntil || 0)) {
      showToast('🪨 磐石關刀必殺冷卻中（裂地衝擊波威力大，冷卻較長）…');
      return;
    }
    if (hasHellGavelSkill() && performance.now() < (state.hellGavelQCooldownUntil || 0)) {
      const remSec = Math.ceil((state.hellGavelQCooldownUntil - performance.now()) / 1000);
      showToast('🔨 民主議事槌「議事重擊」冷卻中（剩餘 ' + remSec + ' 秒）…');
      return;
    }
    if (hasD2Skill('d2_grandfather') && performance.now() < (state.d2GrandfatherQCdUntil || 0)) {
      const remSec = Math.ceil((state.d2GrandfatherQCdUntil - performance.now()) / 1000);
      showToast('⚔️ 祖父巨劍「大地斬」冷卻中（剩餘 ' + remSec + ' 秒）…');
      return;
    }
    if ((state.magic || 0) < 100) {
      showToast('⚡ 聚氣尚在累積中（目前 ' + Math.floor(state.magic || 0) + '%），答對 5 題或擊倒小怪（3 隻＝1 題）集滿 100% 即可施放！');
      return;
    }
    const now = performance.now();
    const isBlackDragon = hasBlackDragonSkill();
    state.magic = 0;
    state.magicBurstAnim = { x: state.px, y: state.py, bornMs: now, burstMs: now + 850, until: now + (isBlackDragon ? 2800 : 1700), impacted: false, isBlackDragon: isBlackDragon };
    state.invulnUntil = Math.max(state.invulnUntil, now + (isBlackDragon ? 2900 : 1900));
    state.magicBurstLockUntil = now + (isBlackDragon ? 2750 : 870);
    if (isBlackDragon) {
      state.blackFlameAura = { bornMs: now, until: now + 2800 };
    }

    const maxHp = getMaxHp();
    const prevHp = state.hp;
    const isHellBurst = (state.hellTier || 0) > 0;
    if (!isHellBurst) {
      state.hp = Math.min(maxHp, state.hp + 20);
    }
    const healed = state.hp - prevHp;
    if (isBlackDragon) {
      spawnFloatText(state.px, state.py - 0.85, isHellBurst ? '🔥 黑炎聚氣爆發！' : (healed > 0 ? ('🔥 黑炎聚氣 +' + healed + ' ❤️') : '🔥 黑炎聚氣中...'), '#C084FC');
    } else {
      spawnFloatText(state.px, state.py - 0.85, isHellBurst ? '✨ 聖光聚氣爆發！' : (healed > 0 ? ('✨ 聖光聚氣 +' + healed + ' ❤️') : '✨ 聖光聚氣中...'), '#FDE68A');
    }

    AudioEngine.playMagicCharge();
    updateHud();
    saveProgress(false);
  }

  function executeMagicBurstImpact(mb, now) {
    mb.impacted = true;
    mb.x = state.px;
    mb.y = state.py;
    state.screenShakeUntil = now + 320;
    state.screenShakeAmp = 11;
    AudioEngine.playMagicBurst();
    if (hasBlackDragonSkill()) {
      executeBlackDragonWave(now);
      updateHud();
      saveProgress(false);
      return;
    }
    const hellU4QKind = getHellUnit4WeaponQKind();
    if (hellU4QKind) {
      executeHellUnit4WeaponQ(hellU4QKind, now);
      updateHud();
      saveProgress(false);
      return;
    }
    const d2QKind = getD2WeaponQKind();
    if (d2QKind) {
      executeD2WeaponQ(d2QKind, now);
      updateHud();
      saveProgress(false);
      return;
    }
    const setQKind = getSetWeaponQKind();
    if (setQKind) {
      executeSetWeaponQ(setQKind, now);
      updateHud();
      saveProgress(false);
      return;
    }

    const burstRange = 3.5;
    state.zoneProps.forEach(function (p) {
      if (!p.cut && Math.hypot(p.x - state.px, p.y - state.py) <= burstRange) {
        cutPropBySlash(p, now);
      }
    });

    if (Array.isArray(state.enemyProjectiles)) {
      state.enemyProjectiles = state.enemyProjectiles.filter(function (pr) {
        return Math.hypot(pr.x - state.px, pr.y - state.py) > 3.8;
      });
    }

    let clearedMobs = 0;
    let stunnedMobs = 0;
    let bossBurstMsg = '';
    state.zoneMonsters.forEach(function (m) {
      if (m.defeated) return;
      const dist = Math.hypot(m.x - state.px, m.y - state.py);
      if (dist <= burstRange) {
        if (m.isBoss) {
          if (!state.bossBurstUsedIds[m.def.id]) {
            state.bossBurstUsedIds[m.def.id] = true;
            const rawDmg = Math.max(1, Math.round((m.maxHp || m.def.hp || 150) * 0.30));
            const maxAllowed = Math.max(0, Math.floor(m.hp) - 1);
            const actualDmg = Math.min(rawDmg, maxAllowed);
            if (actualDmg > 0) {
              applyDamageAndKnockbackToMonster(m, actualDmg, true, '⚡ 聖光衝擊波');
              bossBurstMsg = '重創魔王 -' + actualDmg + ' HP' + (m.hp <= 1 ? '（殘血 1 HP，答對 1 題即可終結）' : '');
            } else {
              spawnFloatText(m.x, m.y - 0.85, '🛡️ 殘血 1 HP！須答題終結', '#FDE68A');
              bossBurstMsg = '魔王已剩 1 HP，最後一擊須答對 1 題終結';
            }
          } else {
            spawnFloatText(m.x, m.y - 0.85, '⚡ 本戰已用過聚氣必殺', '#38BDF8');
          }
        } else if (m.noQuiz) {
          m._killedByBurst = true;
          hitMonsterByAttack(m, 999);
          clearedMobs += 1;
        } else {
          m.slowUntil = now + 4000;
          const dx = m.x - state.px;
          const dy = m.y - state.py;
          const d = Math.hypot(dx, dy) || 1;
          const pushX = m.x + (dx / d) * 0.85;
          const pushY = m.y + (dy / d) * 0.85;
          if (window.U3_MAPS && window.U3_MAPS.isTileWalkable(state.zoneId, Math.round(pushX), Math.round(pushY))) {
            m.x = pushX;
            m.y = pushY;
          }
          spawnFloatText(m.x, m.y - 0.65, '⚡ 震懾緩速 4s!', '#38BDF8');
          stunnedMobs += 1;
        }
      }
    });

    const parts = [];
    if (bossBurstMsg) parts.push(bossBurstMsg);
    if (clearedMobs > 0) parts.push('清除 ' + clearedMobs + ' 隻小怪');
    if (stunnedMobs > 0) parts.push('震懾 ' + stunnedMobs + ' 隻守護怪');
    showToast('⚡ 勇者聖光衝擊波！' + (parts.length ? parts.join('、') + '！' : '周圍敵彈與障礙已清除！'));

    updateHud();
    saveProgress(false);
  }

  function handleActionA() {
    if (state.dialog) { advanceDialog(); return; }
    if (state.activeLandmark) {
      const btn = document.getElementById('landmarkConfirmBtn');
      if (btn && !btn.disabled) confirmLandmarkCard();
      return;
    }
    if (state.battle) return;

    if (isMonsterInFrontOfHero()) {
      triggerSwordSlash();
      return;
    }

    const near = findNearbyInteractable();
    if (near) {
      if (near.type === 'npc') { openNpcDialog(near.target); return; }
      if (near.type === 'chest') { openChest(near.target); return; }
      if (near.type === 'shop') { openModal('equip'); return; }
      if (near.type === 'fountain') { useFinalFountain(near.target); return; }
      if (near.type === 'landmark') { openLandmarkCard(near.target); return; }
    }
    triggerSwordSlash();
  }

  /* ---------- Canvas 主繪製函式 ---------- */
  function drawScene(nowMs) {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas || !window.U3_MAPS) return;
    syncCanvasResolution(canvas);
    if (state.bakedZoneId !== state.zoneId || !state.bakedMapCanvas) bakeZoneTerrain(state.zoneId);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(CANVAS_DPR, 0, 0, CANVAS_DPR, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const cam = getCameraPos(state.px, state.py);
    const camX = cam.camX;
    const camY = cam.camY;
    let shakeX = 0;
    let shakeY = 0;
    if (nowMs < (state.screenShakeUntil || 0)) {
      const sRatio = (state.screenShakeUntil - nowMs) / 280;
      const amp = (state.screenShakeAmp || 8) * sRatio;
      shakeX = (Math.random() - 0.5) * 2 * amp;
      shakeY = (Math.random() - 0.5) * 2 * amp;
    }
    ctx.save();
    if (shakeX || shakeY) ctx.translate(shakeX, shakeY);

    // 1. 單次 drawImage 貼上預烘焙 4-bit Autotile 靜態地形（穩跑 60fps）
    ctx.drawImage(
      state.bakedMapCanvas,
      Math.round(camX * DRAW_TILE), Math.round(camY * DRAW_TILE), CANVAS_W, CANVAS_H,
      0, 0, CANVAS_W, CANVAS_H
    );

    // 2. 動態水波與淺水漣漪
    const zMap = window.U3_MAPS.getZoneMap(state.zoneId);
    const art = getArt();
    const ts = (art.TILESETS && art.TILESETS[state.zoneId]) || {};
    const waterFrame = Math.floor(nowMs / 450) % 2;
    if (waterFrame === 1) {
      const w1 = getLoadedImg(ts.water_1);
      if (w1) {
        const renderDims = window.U3_MAPS.getZoneDims(state.zoneId);
        const sc = Math.max(0, Math.floor(camX)), ec = Math.min(renderDims.w - 1, Math.ceil(camX + CANVAS_W / DRAW_TILE));
        const sr = Math.max(0, Math.floor(camY)), er = Math.min(renderDims.h - 1, Math.ceil(camY + CANVAS_H / DRAW_TILE));
        for (let y = sr; y <= er; y += 1) {
          for (let x = sc; x <= ec; x += 1) {
            if (zMap.grid[y].charAt(x) === '~') {
              ctx.drawImage(w1, Math.round((x - camX) * DRAW_TILE), Math.round((y - camY) * DRAW_TILE), DRAW_TILE, DRAW_TILE);
            }
          }
        }
      }
    }

    state.ripples.forEach(function (rp) {
      const t = (nowMs - rp.bornMs) / 550;
      const rx = (rp.x - camX) * DRAW_TILE + DRAW_TILE / 2;
      const ry = (rp.y - camY) * DRAW_TILE + DRAW_TILE * 0.78;
      ctx.save();
      ctx.strokeStyle = 'rgba(224, 242, 254, ' + Math.max(0, 0.8 - t) + ')';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 10 + t * 22, 5 + t * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 2.5 未解鎖傳送門視覺封印提示（紅色光環 + 鎖頭）
    if (zMap.portals && zMap.portals.nextTrigger && zMap.portals.requiresBoss) {
      const zDefPortal = getZoneDef(state.zoneId);
      const bossLocked = isFinalCorridor()
        ? !allFinalPhantomsDefeated()
        : (zDefPortal && state.defeatedBosses.indexOf(zDefPortal.bossId) === -1);
      if (bossLocked) {
        const ntx = zMap.portals.nextTrigger.x;
        const nty = zMap.portals.nextTrigger.y;
        const pcx = (ntx - camX) * DRAW_TILE + DRAW_TILE / 2;
        const pcy = (nty - camY) * DRAW_TILE + DRAW_TILE / 2;
        const pulse = 0.72 + Math.sin(nowMs / 240) * 0.25;
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, ' + pulse.toFixed(2) + ')';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(pcx, pcy, DRAW_TILE * 0.44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = 'rgba(252, 165, 165, 0.85)';
        ctx.lineWidth = 2;
        ctx.arc(pcx, pcy, DRAW_TILE * 0.54, nowMs / 700, nowMs / 700 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('🔒', pcx, pcy - 2);
        ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
        ctx.fillStyle = '#FEE2E2';
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.lineWidth = 3;
        ctx.strokeText('需擊敗魔王', pcx, pcy + DRAW_TILE * 0.48);
        ctx.fillText('需擊敗魔王', pcx, pcy + DRAW_TILE * 0.48);
        ctx.restore();
      } else if (zMap.portals.nextZone && !window.U3_MAPS.ZONES[zMap.portals.nextZone]) {
        const ntx = zMap.portals.nextTrigger.x;
        const nty = zMap.portals.nextTrigger.y;
        const pcx = (ntx - camX) * DRAW_TILE + DRAW_TILE / 2;
        const pcy = (nty - camY) * DRAW_TILE + DRAW_TILE / 2;
        const pulse = 0.75 + Math.sin(nowMs / 220) * 0.22;
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, ' + pulse.toFixed(2) + ')';
        ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(pcx, pcy, DRAW_TILE * 0.44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
        ctx.lineWidth = 2.2;
        ctx.arc(pcx, pcy, DRAW_TILE * 0.54, nowMs / 500, nowMs / 500 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏛️', pcx, pcy - 2);
        ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
        ctx.fillStyle = '#FEF08A';
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.lineWidth = 3;
        const nextLabel = (zMap.portals.comingSoonTitle || '下一關') + '（籌備中）';
        ctx.strokeText(nextLabel, pcx, pcy + DRAW_TILE * 0.48);
        ctx.fillText(nextLabel, pcx, pcy + DRAW_TILE * 0.48);
        ctx.restore();
      }
    }

    // 2.55 最終試煉：段落試煉門與回血泉
    if (zMap.gates && zMap.gates.length) {
      const gateImg = getLoadedImg(art.PROP_SPRITES && art.PROP_SPRITES.final_gate);
      const seenSeg = {};
      zMap.gates.forEach(function (g) {
        const gx = Math.round((g.x - camX) * DRAW_TILE);
        const gy = Math.round((g.y - camY) * DRAW_TILE);
        if (gx < -DRAW_TILE * 2 || gy < -DRAW_TILE * 2 || gx > CANVAS_W + DRAW_TILE || gy > CANVAS_H + DRAW_TILE) return;
        const open = isFinalGateOpen(g.segment);
        ctx.save();
        if (open) ctx.globalAlpha = 0.22;
        if (gateImg) ctx.drawImage(gateImg, gx - DRAW_TILE * 0.25, gy - DRAW_TILE * 0.35, DRAW_TILE * 1.5, DRAW_TILE * 1.5);
        else {
          ctx.fillStyle = open ? 'rgba(16, 185, 129, 0.25)' : '#3A3350';
          ctx.fillRect(gx + 6, gy + 4, DRAW_TILE - 12, DRAW_TILE - 8);
          ctx.strokeStyle = open ? '#34D399' : '#A78BFA';
          ctx.lineWidth = 3;
          ctx.strokeRect(gx + 6, gy + 4, DRAW_TILE - 12, DRAW_TILE - 8);
        }
        ctx.restore();
        if (!seenSeg[g.segment]) {
          seenSeg[g.segment] = true;
          const nearGate = Math.hypot(state.px - g.x, state.py - g.y) <= 3.2;
          if (nearGate) {
            ctx.save();
            ctx.font = 'bold 13px "Noto Sans TC", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const label = open ? '🔓 試煉門已開啟' : '🔒 擊敗本段 2 隻幻影開門';
            const lw = ctx.measureText(label).width + 18;
            ctx.fillStyle = open ? 'rgba(6, 78, 59, 0.88)' : 'rgba(49, 10, 101, 0.88)';
            ctx.beginPath();
            ctx.roundRect(gx + DRAW_TILE / 2 - lw / 2, gy - 34, lw, 24, 12);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(label, gx + DRAW_TILE / 2, gy - 22);
            ctx.restore();
          }
        }
      });
    }
    if (zMap.restSpots && zMap.restSpots.length) {
      const fountainImg = getLoadedImg(art.PROP_SPRITES && art.PROP_SPRITES.final_fountain);
      zMap.restSpots.forEach(function (rs) {
        const fx = Math.round((rs.x - camX) * DRAW_TILE);
        const fy = Math.round((rs.y - camY) * DRAW_TILE);
        if (fx < -DRAW_TILE * 2 || fy < -DRAW_TILE * 2 || fx > CANVAS_W + DRAW_TILE || fy > CANVAS_H + DRAW_TILE) return;
        const bobF = Math.sin(nowMs / 300) * 3;
        ctx.save();
        ctx.fillStyle = 'rgba(244, 63, 94, 0.18)';
        ctx.beginPath();
        ctx.ellipse(fx + DRAW_TILE / 2, fy + DRAW_TILE - 6, DRAW_TILE * 0.5, DRAW_TILE * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        if (fountainImg) ctx.drawImage(fountainImg, fx - DRAW_TILE * 0.3, fy - DRAW_TILE * 0.55 + bobF * 0.3, DRAW_TILE * 1.6, DRAW_TILE * 1.6);
        else {
          ctx.font = '34px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⛲', fx + DRAW_TILE / 2, fy + DRAW_TILE / 2 + bobF);
        }
        ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.lineWidth = 3;
        const fl = '⛲ 回血泉・檢查點';
        ctx.strokeText(fl, fx + DRAW_TILE / 2, fy - 14 + bobF * 0.3);
        ctx.fillText(fl, fx + DRAW_TILE / 2, fy - 14 + bobF * 0.3);
        ctx.restore();
      });
    }

    // 2.6 第五區魔王通關：發光旋轉「第四單元傳送點」
    if (isUnit4PortalUnlocked()) {
      const u4x = (UNIT4_PORTAL_POS.x - camX) * DRAW_TILE + DRAW_TILE / 2;
      const u4y = (UNIT4_PORTAL_POS.y - camY) * DRAW_TILE + DRAW_TILE / 2;
      const pulse = 0.78 + Math.sin(nowMs / 210) * 0.2;
      ctx.save();
      const grad = ctx.createRadialGradient(u4x, u4y, 4, u4x, u4y, DRAW_TILE * 0.62);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      grad.addColorStop(0.5, 'rgba(56, 189, 248, ' + (0.6 * pulse).toFixed(2) + ')');
      grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(u4x, u4y, DRAW_TILE * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(u4x, u4y, DRAW_TILE * 0.48, nowMs / 450, nowMs / 450 + Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#F5C63B';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(u4x, u4y, DRAW_TILE * 0.34, -nowMs / 340, -nowMs / 340 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.95)';
      ctx.lineWidth = 3.5;
      ctx.strokeText('✨ 第四單元傳送點', u4x, u4y - DRAW_TILE * 0.56);
      ctx.fillStyle = '#FEF08A';
      ctx.fillText('✨ 第四單元傳送點', u4x, u4y - DRAW_TILE * 0.56);
      ctx.restore();
    }

    // 3. 可砍草叢 / 木箱 / 繞路寶箱
    const propsArt = art.PROP_SPRITES || {};
    state.zoneProps.forEach(function (p) {
      if (p.cut) return;
      const sx = Math.round((p.x - camX) * DRAW_TILE);
      const sy = Math.round((p.y - camY) * DRAW_TILE);
      const img = getLoadedImg(propsArt[p.type]);
      if (img) ctx.drawImage(img, sx + 6, sy + 6, DRAW_TILE - 12, DRAW_TILE - 12);
      else {
        ctx.fillStyle = p.type === 'bush' ? '#22C55E' : '#B45309';
        ctx.beginPath();
        ctx.arc(sx + DRAW_TILE / 2, sy + DRAW_TILE / 2, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    state.zoneChests.forEach(function (c) {
      const sx = Math.round((c.x - camX) * DRAW_TILE);
      const sy = Math.round((c.y - camY) * DRAW_TILE);
      const img = getLoadedImg(propsArt[c.opened ? 'chest_open' : 'chest_closed']);
      if (img) ctx.drawImage(img, sx + 6, sy + 6, DRAW_TILE - 12, DRAW_TILE - 12);
      else {
        ctx.fillStyle = c.opened ? '#64748B' : '#F59E0B';
        ctx.fillRect(sx + 16, sy + 20, 48, 40);
      }
    });

    // 4. 課本知識地標
    const bob = Math.sin(nowMs * 0.005) * 4;
    state.zoneLandmarks.forEach(function (lm) {
      const lx = Math.round((lm.tileX - camX) * DRAW_TILE);
      const ly = Math.round((lm.tileY - camY) * DRAW_TILE);
      const lw = lm.wTiles * DRAW_TILE;
      const lh = lm.hTiles * DRAW_TILE;
      if (lx + lw < 0 || lx > CANVAS_W || ly + lh < 0 || ly > CANVAS_H) return;

      const isRead = !!state.readLandmarks[lm.id];
      const isHover = state.hoverLandmarkId === lm.id;
      ctx.save();
      ctx.strokeStyle = isHover ? '#FACC15' : (isRead ? 'rgba(76, 217, 123, 0.7)' : 'rgba(245, 198, 59, 0.85)');
      ctx.lineWidth = isHover ? 4 : 2.5;
      ctx.fillStyle = isRead ? 'rgba(15, 118, 110, 0.18)' : 'rgba(245, 198, 59, 0.15)';
      ctx.beginPath();
      ctx.roundRect(lx + 4, ly + 4, lw - 8, lh - 8, 14);
      ctx.fill();
      ctx.stroke();

      const img = getLoadedImg(art.LANDMARK_SPRITES && art.LANDMARK_SPRITES[lm.spriteKey]);
      if (img) ctx.drawImage(img, lx + 4, ly + 4, lw - 8, lh - 8);
      else {
        ctx.fillStyle = '#FFFDF7';
        ctx.font = 'bold 16px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lm.title, lx + lw / 2, ly + lh / 2);
      }

      const bx = lx + lw / 2;
      const by = ly - 10 + (isRead ? 0 : bob);
      ctx.fillStyle = isRead ? '#10B981' : '#FACC15';
      ctx.beginPath();
      ctx.roundRect(bx - 32, by - 13, 64, 24, 12);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 13px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isRead ? '✅ 已讀' : '📖！點我', bx, by);
      ctx.restore();
    });

    // 5. 9 組高畫質 NPC
    state.zoneNpcs.forEach(function (n) {
      const nx = Math.round((n.x - camX) * DRAW_TILE);
      const ny = Math.round((n.y - camY) * DRAW_TILE);
      const drawSize = Math.round(DRAW_TILE * 1.42);
      const ox = nx + (DRAW_TILE - drawSize) / 2;
      const oy = ny + (DRAW_TILE - drawSize) + 4;
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(nx + DRAW_TILE / 2, ny + DRAW_TILE - 6, 24, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      const img = getLoadedImg(art.NPC_SPRITES && art.NPC_SPRITES[n.spriteKey]);
      if (img) ctx.drawImage(img, ox, oy, drawSize, drawSize);
      if (Math.hypot(n.x - state.px, n.y - state.py) <= 1.6) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💬', nx + DRAW_TILE / 2, oy - 2);
      }
    });

    // 6. 掉落物（愛心／金幣）
    const coinFrame = Math.floor(nowMs / 240) % 2;
    state.drops.forEach(function (dr) {
      const dx = Math.round((dr.x - camX) * DRAW_TILE) + 18;
      const dy = Math.round((dr.y - camY) * DRAW_TILE) + 18 + Math.sin(nowMs * 0.008) * 3;
      const key = dr.kind === 'coin' ? ('coin_' + coinFrame) : dr.kind;
      const img = getLoadedImg(propsArt[key]);
      if (img) ctx.drawImage(img, dx, dy, 44, 44);
      else {
        ctx.fillStyle = dr.kind === 'coin' ? '#FACC15' : '#EF4444';
        ctx.beginPath();
        ctx.arc(dx + 22, dy + 22, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 6.5 陣亡噴落裝備光柱、邊緣方向指引與跨區提醒
    if (state.droppedEquip) {
      const de = state.droppedEquip;
      if (de.zoneId === state.zoneId) {
        const bx = (de.x - camX) * DRAW_TILE + DRAW_TILE / 2;
        const by = (de.y - camY) * DRAW_TILE + DRAW_TILE / 2;
        const pulse = 0.72 + Math.sin(nowMs * 0.008) * 0.25;
        const bobY = Math.sin(nowMs * 0.006) * 4;
        ctx.save();
        const beamGrad = ctx.createLinearGradient(bx, by - 72, bx, by + 18);
        beamGrad.addColorStop(0, 'rgba(250, 204, 21, 0)');
        beamGrad.addColorStop(0.55, 'rgba(250, 204, 21, ' + (0.34 * pulse).toFixed(2) + ')');
        beamGrad.addColorStop(1, 'rgba(245, 158, 11, ' + (0.62 * pulse).toFixed(2) + ')');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(bx - 16, by - 72, 32, 90);
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(bx, by + 16, 22 + pulse * 4, 9, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bx, by - 4 + bobY, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const eqIconSrc = art.EQUIP_ICONS && art.EQUIP_ICONS[de.eqId];
        const eqIconImg = getLoadedImg(eqIconSrc);
        if (eqIconImg) {
          ctx.drawImage(eqIconImg, bx - 16, by - 20 + bobY, 32, 32);
        } else {
          ctx.font = 'bold 20px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🎒', bx, by - 4 + bobY);
        }

        const tagTxt = '🎒 撿回：' + de.name;
        ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
        const tw = Math.ceil(ctx.measureText(tagTxt).width) + 16;
        const tx = Math.max(8, Math.min(CANVAS_W - tw - 8, Math.round(bx - tw / 2)));
        const ty = Math.max(8, Math.round(by - 44 + bobY));
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(tx, ty, tw, 22, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FEF08A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagTxt, tx + tw / 2, ty + 11);
        ctx.restore();

        if (bx < 24 || bx > CANVAS_W - 24 || by < 24 || by > CANVAS_H - 24) {
          const ex = Math.max(66, Math.min(CANVAS_W - 66, bx));
          const ey = Math.max(26, Math.min(CANVAS_H - 26, by));
          const ang = Math.atan2(by - CANVAS_H / 2, bx - CANVAS_W / 2);
          ctx.save();
          ctx.fillStyle = 'rgba(180, 83, 9, 0.94)';
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(ex - 58, ey - 14, 116, 28, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const arrow = Math.abs(Math.cos(ang)) > Math.abs(Math.sin(ang)) ? (Math.cos(ang) > 0 ? '➔' : '⬅') : (Math.sin(ang) > 0 ? '⬇' : '⬆');
          ctx.fillText('🎒 遺失裝備 ' + arrow, ex, ey);
          ctx.restore();
        }
      } else {
        const zName = (getZoneDef(de.zoneId) && getZoneDef(de.zoneId).name) || de.zoneId;
        const msg = '🎒 遺失裝備【' + de.name + '】掉落在「' + zName + '」，再死一次將遺失！';
        ctx.save();
        ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
        const mw = Math.ceil(ctx.measureText(msg).width) + 20;
        ctx.fillStyle = 'rgba(153, 27, 27, 0.92)';
        ctx.strokeStyle = '#FCA5A5';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(Math.round((CANVAS_W - mw) / 2), 10, mw, 24, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FEF2F2';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(msg, CANVAS_W / 2, 22);
        ctx.restore();
      }
    }

    // 6.9 最終魔王房間「回歸之門」（擊敗暗黑知識後於紅毯盡頭 x=20, y=7 現身，走入播放破關動畫）
    if (state.zoneId === 'zone_final_boss' && state.defeatedBosses.indexOf(FINAL_BOSS_ID) !== -1) {
      const gx = (20 - camX) * DRAW_TILE + DRAW_TILE / 2;
      const gy = (7 - camY) * DRAW_TILE + DRAW_TILE / 2;
      const pulseG = 0.72 + 0.28 * Math.sin(nowMs * 0.006);
      ctx.save();
      const gAura = ctx.createRadialGradient(gx, gy, 8, gx, gy, DRAW_TILE * 1.45);
      gAura.addColorStop(0, 'rgba(255, 255, 255, ' + (0.65 * pulseG).toFixed(3) + ')');
      gAura.addColorStop(0.55, 'rgba(250, 204, 21, ' + (0.42 * pulseG).toFixed(3) + ')');
      gAura.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = gAura;
      ctx.beginPath();
      ctx.arc(gx, gy, DRAW_TILE * 1.45, 0, Math.PI * 2);
      ctx.fill();

      const gateImg = getLoadedImg(art.LANDMARK_SPRITES && art.LANDMARK_SPRITES.lm_return_gate);
      const gateSize = Math.round(DRAW_TILE * 2.2);
      if (gateImg) {
        ctx.drawImage(gateImg, Math.round(gx - gateSize / 2), Math.round(gy - gateSize * 0.62), gateSize, gateSize);
      } else {
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(gx, gy, DRAW_TILE * 0.65, 0, Math.PI * 2);
        ctx.stroke();
      }

      const gLabel = '✨ 回歸之門（走入看破關動畫）';
      ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
      const gw = Math.ceil(ctx.measureText(gLabel).width) + 16;
      const gtx = Math.max(8, Math.min(CANVAS_W - gw - 8, Math.round(gx - gw / 2)));
      const gty = Math.max(8, Math.round(gy - gateSize * 0.65 - 20));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(gtx, gty, gw, 22, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(gLabel, gtx + gw / 2, gty + 11);
      ctx.restore();
    }

    // 7. 巡邏怪物與 Boss（免答題怪無光環、縮小尺寸＋⚔️；答題怪保留試煉光環＋❓；Boss 防護罩特效）
    const bossShieldState = getBossShieldStatus();
    state.zoneMonsters.forEach(function (m) {
      if (m.defeated) return;
      const mx = Math.round((m.x - camX) * DRAW_TILE);
      const my = Math.round((m.y - camY) * DRAW_TILE);
      if (!m.noQuiz) {
        if (m.isWanted) {
          ctx.save();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(mx + DRAW_TILE / 2, my + DRAW_TILE / 2, DRAW_TILE * 0.48, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (!m.isBoss) {
          ctx.save();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(mx + DRAW_TILE / 2, my + DRAW_TILE - 8, DRAW_TILE * 0.38, DRAW_TILE * 0.14, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      const isFinalDragon = isFinalDragonMonster(m);
      const isGiantBoss = isGiantBossMonster(m);
      const isSlowed = m.slowUntil && nowMs < m.slowUntil;
      const isStunned = m.stunUntil && nowMs < m.stunUntil;
      const img = getLoadedImg(art.MONSTER_SPRITES && art.MONSTER_SPRITES[m.def.spriteKey || m.def.id]);
      const size = getMonsterDrawSize(m);
      const ox = mx + (DRAW_TILE - size) / 2;
      const oy = my + (DRAW_TILE - size) + bob * 0.4;
      if (isGiantBoss) {
        ctx.save();
        const isTaxBoss = m.def && m.def.id === 'boss_tax_blackhole';
        const isDrunkBoss = m.def && m.def.id === 'boss_drunk_speedking';
        ctx.fillStyle = isFinalDragon ? 'rgba(239, 68, 68, 0.2)' : (isDrunkBoss ? 'rgba(220, 38, 38, 0.22)' : (isTaxBoss ? 'rgba(146, 64, 14, 0.24)' : 'rgba(139, 92, 246, 0.22)'));
        ctx.strokeStyle = isFinalDragon ? 'rgba(245, 198, 59, 0.65)' : (isDrunkBoss ? 'rgba(220, 38, 38, 0.72)' : (isTaxBoss ? 'rgba(217, 119, 6, 0.72)' : 'rgba(167, 139, 250, 0.7)'));
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(mx + DRAW_TILE / 2, my + DRAW_TILE - 4, DRAW_TILE * 0.95, DRAW_TILE * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (isSlowed) {
        ctx.save();
        ctx.fillStyle = 'rgba(125, 211, 252, 0.24)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.88)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(mx + DRAW_TILE / 2, my + DRAW_TILE / 2, DRAW_TILE * (isGiantBoss ? 0.88 : 0.44), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (m.poisonUntil && nowMs < m.poisonUntil) {
        ctx.save();
        const pRad = DRAW_TILE * (isGiantBoss ? 0.90 : 0.46);
        const pcx = mx + DRAW_TILE / 2;
        const pcy = my + DRAW_TILE / 2;
        ctx.fillStyle = 'rgba(132, 204, 22, 0.22)';
        ctx.strokeStyle = '#84CC16';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(pcx, pcy, pRad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let bpi = 0; bpi < 3; bpi += 1) {
          const bpPhase = ((nowMs * 0.0018 + bpi * 0.33) % 1);
          const bx = pcx + (bpi - 1) * 14 + Math.sin(nowMs * 0.006 + bpi) * 4;
          const by = pcy + 14 - bpPhase * 34;
          ctx.fillStyle = 'rgba(190, 242, 100, ' + (0.9 * (1 - bpPhase)).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(bx, by, 3.5 + (1 - bpPhase) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.save();
      if (isPhantomMonster(m)) {
        ctx.globalAlpha = 0.62;
        ctx.filter = 'saturate(0.55) brightness(0.88) hue-rotate(215deg)';
      }
      if (nowMs < m.flashUntil) ctx.filter = 'brightness(3)';
      else if (isSlowed) ctx.filter = 'hue-rotate(15deg) saturate(1.25) brightness(1.12)';
      if (img) ctx.drawImage(img, ox, oy, size, size);
      else {
        ctx.fillStyle = m.noQuiz ? '#22C55E' : (m.isBoss ? '#EF4444' : '#8B5CF6');
        ctx.beginPath();
        ctx.arc(mx + DRAW_TILE / 2, my + DRAW_TILE / 2, size * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const isAiming = (m.noQuiz || m.isBoss) && m.aimWarnUntil && nowMs < m.aimWarnUntil;
      if (m.noQuiz && isAiming && m.aimType === 'hell_bomb') {
        const sx = (m.x - camX) * DRAW_TILE + DRAW_TILE / 2;
        const sy = (m.y - camY) * DRAW_TILE + DRAW_TILE / 2;
        const pulseA = 0.5 + 0.45 * Math.sin(nowMs * 0.04);
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, ' + pulseA + ')';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(sx, sy, DRAW_TILE * 1.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      if (m.isBoss && isAiming) {
        const sx = (m.x - camX) * DRAW_TILE + DRAW_TILE / 2;
        const sy = (m.y - camY) * DRAW_TILE + DRAW_TILE / 2;
        const pulseA = 0.5 + 0.4 * Math.sin(nowMs * 0.03);
        ctx.save();
        if (m.aimType === 'boss_ai_core') {
          const ex = (m.x + Math.cos(m.aimAngle) * 28 - camX) * DRAW_TILE + DRAW_TILE / 2;
          const ey = (m.y + Math.sin(m.aimAngle) * 28 - camY) * DRAW_TILE + DRAW_TILE / 2;
          ctx.strokeStyle = 'rgba(239, 68, 68, ' + (0.55 + pulseA * 0.35) + ')';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (m.aimType === 'boss_biotech_golem') {
          const lx = (m.lockX - camX) * DRAW_TILE + DRAW_TILE / 2;
          const ly = (m.lockY - camY) * DRAW_TILE + DRAW_TILE / 2;
          ctx.strokeStyle = 'rgba(168, 85, 247, ' + (0.6 + pulseA * 0.3) + ')';
          ctx.fillStyle = 'rgba(74, 222, 128, 0.18)';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(lx, ly, DRAW_TILE * 1.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (m.aimType === 'boss_tax_blackhole') {
          // 漏稅衝擊波預警：暗金環形圈 + 8 方向刻度
          ctx.strokeStyle = 'rgba(217, 119, 6, ' + pulseA + ')';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(sx, sy, DRAW_TILE * 1.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 3;
          for (let k = 0; k < 8; k += 1) {
            const a = m.aimAngle + (k * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(sx + Math.cos(a) * DRAW_TILE * 1.1, sy + Math.sin(a) * DRAW_TILE * 1.1);
            ctx.lineTo(sx + Math.cos(a) * DRAW_TILE * 1.9, sy + Math.sin(a) * DRAW_TILE * 1.9);
            ctx.stroke();
          }
        } else if (m.aimType === 'boss_drunk_speedking') {
          if (m.drunkAtk === 1) {
            // 踢皮球衝擊波預警：橘色環形圈 + 8 方向刻度
            ctx.strokeStyle = 'rgba(249, 115, 22, ' + pulseA + ')';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(sx, sy, DRAW_TILE * 1.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.lineWidth = 3;
            for (let k = 0; k < 8; k += 1) {
              const a = m.aimAngle + (k * Math.PI) / 4;
              ctx.beginPath();
              ctx.moveTo(sx + Math.cos(a) * DRAW_TILE * 1.1, sy + Math.sin(a) * DRAW_TILE * 1.1);
              ctx.lineTo(sx + Math.cos(a) * DRAW_TILE * 1.9, sy + Math.sin(a) * DRAW_TILE * 1.9);
              ctx.stroke();
            }
          } else if (m.drunkAtk === 2) {
            // 紅燈衝刺預警：紅色虛線衝刺軌道
            const exD = sx + Math.cos(m.aimAngle) * DRAW_TILE * 5.2;
            const eyD = sy + Math.sin(m.aimAngle) * DRAW_TILE * 5.2;
            ctx.strokeStyle = 'rgba(220, 38, 38, ' + (0.55 + pulseA * 0.4) + ')';
            ctx.lineWidth = DRAW_TILE * 0.7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(exD, eyD);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255, 255, 255, ' + pulseA + ')';
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(exD, eyD);
            ctx.stroke();
            ctx.setLineDash([]);
          } else {
            // 酒霧火球預警：紫紅扇形三向線
            ctx.strokeStyle = 'rgba(192, 38, 211, ' + pulseA + ')';
            ctx.lineWidth = 3.5;
            [-16, 0, 16].forEach(function (deg) {
              const a = m.aimAngle + (deg * Math.PI) / 180;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx + Math.cos(a) * DRAW_TILE * 2.4, sy + Math.sin(a) * DRAW_TILE * 2.4);
              ctx.stroke();
            });
            ctx.beginPath();
            ctx.arc(sx, sy, DRAW_TILE * 0.72, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (m.aimType === FINAL_BOSS_ID) {
          if ((m.phase || 1) === 3) {
            // 碎片雨預警：全場紅色落點標記＋綠色安全區
            const safeX = (m.dkSafeX || 12);
            ctx.fillStyle = 'rgba(16, 185, 129, 0.30)';
            ctx.strokeStyle = 'rgba(52, 211, 153, ' + pulseA + ')';
            ctx.lineWidth = 3;
            const bandX = (safeX - 1.6 - camX) * DRAW_TILE;
            ctx.fillRect(bandX, 0, DRAW_TILE * 3.2, CANVAS_H);
            ctx.strokeRect(bandX, 0, DRAW_TILE * 3.2, CANVAS_H);
            ctx.fillStyle = '#A7F3D0';
            ctx.font = 'bold 15px "Noto Sans TC", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🟢 安全區', bandX + DRAW_TILE * 1.6, 26);
            ctx.fillStyle = 'rgba(239, 68, 68, ' + (0.35 + pulseA * 0.3) + ')';
            for (let rx = 4; rx <= 21; rx += 1.7) {
              if (Math.abs(rx - safeX) <= 1.6) continue;
              const px2 = (rx - camX) * DRAW_TILE + DRAW_TILE / 2;
              ctx.beginPath();
              ctx.arc(px2, 18, 7, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            // 碎片散射預警：紫色扇形線
            ctx.strokeStyle = 'rgba(167, 139, 250, ' + (0.55 + pulseA * 0.35) + ')';
            ctx.lineWidth = 2.5;
            ctx.setLineDash([8, 6]);
            [-24, 0, 24].forEach(function (deg) {
              const a = m.aimAngle + (deg * Math.PI) / 180;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx + Math.cos(a) * DRAW_TILE * 6, sy + Math.sin(a) * DRAW_TILE * 6);
              ctx.stroke();
            });
            ctx.setLineDash([]);
          }
        } else {
          ctx.strokeStyle = m.aimType === 'boss_energy_golem'
            ? ('rgba(56, 189, 248, ' + pulseA + ')')
            : (isFinalDragon ? ('rgba(239, 68, 68, ' + pulseA + ')') : ('rgba(249, 115, 22, ' + pulseA + ')'));
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(sx, sy, DRAW_TILE * 0.72, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      if (isStunned) {
        ctx.fillText('💫', mx + DRAW_TILE / 2, oy - 14);
      } else if (isSlowed) {
        ctx.fillText('❄️', mx + DRAW_TILE / 2, oy - 14);
      } else if (isAiming) {
        const warnMap = {
          boss_energy_golem: { icon: '⚡!', color: '#38BDF8' },
          boss_biotech_golem: { icon: '☣️!', color: '#C084FC' },
          boss_clickfarm_hydra: { icon: '🔥!', color: '#FB923C' },
          boss_ai_core: { icon: '🎯!', color: '#EF4444' },
          boss_tech_dragon: { icon: '🔥!', color: '#EF4444' },
          boss_dark_tudigong: { icon: '🧿!', color: '#A855F7' },
          boss_unbalanced_scale: { icon: '⚖️!', color: '#F59E0B' },
          boss_bias_shadow: { icon: '📣!', color: '#A78BFA' },
          boss_tax_blackhole: { icon: '🕳️!', color: '#D97706' },
          boss_drunk_speedking: { icon: '🚗!', color: '#DC2626' }
        };
        const hellMobWarn = {
          hell_bomb: { icon: '💣!', color: '#EF4444' },
          hell_dash: { icon: '⚡!', color: '#38BDF8' },
          dual_shot: { icon: '📡!', color: '#E879F9' }
        };
        const wMeta = (m.isBoss && warnMap[m.aimType || (m.def && m.def.id)]) || hellMobWarn[m.aimType] || { icon: '🏹!', color: '#FB923C' };
        ctx.fillStyle = wMeta.color;
        ctx.fillText(wMeta.icon, mx + DRAW_TILE / 2, oy - 6);
      } else if (m.noQuiz) {
        ctx.fillStyle = '#4ADE80';
        ctx.fillText('⚔️', mx + DRAW_TILE / 2, oy - 4);
      } else if (!m.isBoss) {
        ctx.fillStyle = '#FDE047';
        ctx.fillText('❓', mx + DRAW_TILE / 2, oy - 4);
      }
      ctx.restore();

      if (m.hp < m.maxHp) {
        const barW = isGiantBoss ? 96 : (m.noQuiz ? 40 : 52);
        const barX = mx + Math.round((DRAW_TILE - barW) / 2);
        const barY = Math.max(8, oy - 10);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(barX, barY, barW, 6);
        ctx.fillStyle = m.noQuiz ? '#22C55E' : '#EF4444';
        ctx.fillRect(barX + 1, barY + 1, Math.round((barW - 2) * (m.hp / m.maxHp)), 4);
      }
      const mShieldState = m.isBoss ? ((typeof m.segment === 'number') ? getBossShieldStatus(m) : bossShieldState) : null;
      if (m.isBoss && mShieldState && mShieldState.shielded) {
        const cx = mx + DRAW_TILE / 2;
        const cy = my + DRAW_TILE / 2;
        const shRad = isGiantBoss ? DRAW_TILE * 1.15 : DRAW_TILE * 0.72;
        const shFlash = nowMs < (m.shieldFlashUntil || 0);
        const shPulse = 0.72 + 0.28 * Math.sin(nowMs * 0.008);
        ctx.save();
        ctx.fillStyle = shFlash ? 'rgba(250, 204, 21, 0.28)' : ('rgba(56, 189, 248, ' + (0.14 + 0.08 * shPulse) + ')');
        ctx.beginPath();
        ctx.arc(cx, cy, shRad, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = shFlash ? '#FEF08A' : ('rgba(56, 189, 248, ' + (0.72 + 0.25 * shPulse) + ')');
        ctx.lineWidth = shFlash ? 4.5 : 3;
        ctx.beginPath();
        ctx.arc(cx, cy, shRad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.68)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        const hexRot = nowMs * 0.0009;
        for (let hi = 0; hi < 6; hi += 1) {
          const ha = hexRot + (hi * Math.PI) / 3;
          const hx = cx + Math.cos(ha) * (shRad * 0.86);
          const hy = cy + Math.sin(ha) * (shRad * 0.86);
          if (hi === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();

        const labelText = '🛡️ 剩 ' + mShieldState.remainingMobs + '怪·' + mShieldState.remainingLandmarks + '線索';
        ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
        const pillW = Math.ceil(ctx.measureText(labelText).width) + 16;
        const pillH = 22;
        const pillX = Math.max(8, Math.min(CANVAS_W - pillW - 8, Math.round(cx - pillW / 2)));
        const pillY = Math.max(8, Math.round(oy - (m.hp < m.maxHp ? 36 : 26)));
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FEF08A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, pillX + pillW / 2, pillY + pillH / 2);
        ctx.restore();
      }
    });

    // 7.8 傳說對決式 360° 技能瞄準指示器（長按滑動 A 鍵時顯示）
    if (state.aimSkill && state.aimSkill.aiming && !state.battle && !state.modalType && !state.dialog && !state.activeLandmark) {
      const prof = getWeaponAimProfile();
      const acx = (state.px - camX) * DRAW_TILE + DRAW_TILE / 2;
      const acy = (state.py - camY) * DRAW_TILE + DRAW_TILE / 2;
      const baseColor = state.aimSkill.canceling ? '#EF4444' : prof.color;
      const accentColor = state.aimSkill.canceling ? '#FCA5A5' : prof.accent;
      const rangePx = DRAW_TILE * prof.range;
      const aimAng = state.aimSkill.angle;

      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(acx, acy, rangePx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (prof.shape === 'circle') {
        ctx.save();
        ctx.globalAlpha = 0.24;
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.arc(acx, acy, rangePx, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(acx, acy, rangePx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (prof.shape === 'cone') {
        ctx.save();
        ctx.globalAlpha = 0.26;
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.moveTo(acx, acy);
        ctx.arc(acx, acy, rangePx, aimAng - prof.halfArc, aimAng + prof.halfArc);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(acx, acy);
        ctx.arc(acx, acy, rangePx, aimAng - prof.halfArc, aimAng + prof.halfArc);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      } else if (prof.shape === 'double_ray') {
        [-prof.spreadDeg, prof.spreadDeg].forEach(function (deg) {
          drawAimRay(ctx, acx, acy, aimAng + (deg * Math.PI) / 180, rangePx, baseColor, accentColor);
        });
      } else if (prof.shape === 'triple_ray') {
        [-prof.spreadDeg, 0, prof.spreadDeg].forEach(function (deg) {
          drawAimRay(ctx, acx, acy, aimAng + (deg * Math.PI) / 180, rangePx, baseColor, accentColor);
        });
      } else if (prof.shape === 'target_circle') {
        const minR = Number(prof.minRange || 1.5);
        const maxR = Number(prof.range || 5.5);
        const distTiles = minR + (maxR - minR) * (state.aimSkill.moved ? Math.min(1, Math.max(0, state.aimSkill.mag || 0)) : 0.625);
        const txPx = acx + Math.cos(aimAng) * distTiles * DRAW_TILE;
        const tyPx = acy + Math.sin(aimAng) * distTiles * DRAW_TILE;
        const blastPx = Number(prof.blastRadius || 1.8) * DRAW_TILE;
        ctx.save();
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.85;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(acx, acy);
        ctx.lineTo(txPx, tyPx);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.arc(txPx, tyPx, blastPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.72;
        ctx.strokeStyle = baseColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(txPx, tyPx, blastPx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.arc(txPx, tyPx, DRAW_TILE * 0.72, (nowMs * 0.004) % (Math.PI * 2), ((nowMs * 0.004) % (Math.PI * 2)) + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.arc(txPx, tyPx, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        drawAimRay(ctx, acx, acy, aimAng, rangePx, baseColor, accentColor);
      }

      if (state.aimSkill.canceling) {
        ctx.save();
        ctx.font = 'bold 13px "Noto Sans TC", sans-serif';
        const cTxt = '✕ 鬆手取消';
        const cw = Math.ceil(ctx.measureText(cTxt).width) + 18;
        ctx.fillStyle = 'rgba(153, 27, 27, 0.92)';
        ctx.strokeStyle = '#FCA5A5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(acx - cw / 2, acy - 68, cw, 24, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cTxt, acx, acy - 56);
        ctx.restore();
      }
    }

    // 8. 主角（無敵閃爍 + 揮劍微步前衝 + 5 層離屏預合成紙娃娃）
    const heroSprite = state.composedHero[state.dir] || state.composedHero.down;
    const isSlashing = state.slashAnim && nowMs < state.slashAnim.until;
    const lungePx = isSlashing ? Math.sin(((nowMs - state.slashAnim.bornMs) / (state.slashAnim.until - state.slashAnim.bornMs)) * Math.PI) * 5 : 0;
    const isHeroHitFlash = nowMs < (state.heroHitFlashUntil || 0);
    const heroDrawVisible = isHeroHitFlash || nowMs >= state.invulnUntil || Math.floor(nowMs / 90) % 2 === 0;
    if (heroSprite && heroDrawVisible) {
      const drawSize = Math.round(DRAW_TILE * 1.52);
      const movingNow = Math.hypot(state.joyVec.x, state.joyVec.y) > 0.1 || state.keysDown.ArrowLeft || state.keysDown.ArrowRight || state.keysDown.ArrowUp || state.keysDown.ArrowDown || state.keysDown.KeyA || state.keysDown.KeyD || state.keysDown.KeyW || state.keysDown.KeyS;
      const walkBob = movingNow ? Math.abs(Math.sin(state.walkDist * 4)) * -5 : 0;
      const tilt = movingNow ? Math.sin(state.walkDist * 4) * 0.045 : 0;
      const hx = Math.round((state.px - camX) * DRAW_TILE + (DRAW_TILE - drawSize) / 2 + (isSlashing ? state.slashAnim.dx * lungePx : 0));
      const hy = Math.round((state.py - camY) * DRAW_TILE + (DRAW_TILE - drawSize) + 4 + walkBob + (isSlashing ? state.slashAnim.dy * lungePx : 0));

      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse((state.px - camX) * DRAW_TILE + DRAW_TILE / 2, (state.py - camY) * DRAW_TILE + DRAW_TILE - 6, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawCivicAuraBadges(ctx, hx + drawSize / 2, hy + drawSize * 0.52, drawSize, nowMs, false);
      drawAuraOrbit(ctx, hx + drawSize / 2, hy + drawSize * 0.52, drawSize, nowMs, false);
      ctx.save();
      ctx.translate(hx + drawSize / 2, hy + drawSize);
      if (tilt) ctx.rotate(tilt);
      if (isHeroHitFlash) ctx.filter = 'brightness(1.85) sepia(1) saturate(6) hue-rotate(-50deg)';
      ctx.drawImage(heroSprite, -drawSize / 2, -drawSize, drawSize, drawSize);
      if (isHeroHitFlash) ctx.filter = 'none';
      ctx.restore();

      drawCivicAuraBadges(ctx, hx + drawSize / 2, hy + drawSize * 0.52, drawSize, nowMs, true);
      drawAuraOrbit(ctx, hx + drawSize / 2, hy + drawSize * 0.52, drawSize, nowMs, true);
    }
    if (heroSprite && !heroDrawVisible) {
      // 無敵閃爍隱藏幀：仍畫後層徽章避免光環閃爍消失
      const drawSizeB = Math.round(DRAW_TILE * 1.52);
      const hxB = Math.round((state.px - camX) * DRAW_TILE + (DRAW_TILE - drawSizeB) / 2);
      const hyB = Math.round((state.py - camY) * DRAW_TILE + (DRAW_TILE - drawSizeB) + 4);
      drawCivicAuraBadges(ctx, hxB + drawSizeB / 2, hyB + drawSizeB * 0.52, drawSizeB, nowMs, false);
      drawAuraOrbit(ctx, hxB + drawSizeB / 2, hyB + drawSizeB * 0.52, drawSizeB, nowMs, false);
      drawCivicAuraBadges(ctx, hxB + drawSizeB / 2, hyB + drawSizeB * 0.52, drawSizeB, nowMs, true);
      drawAuraOrbit(ctx, hxB + drawSizeB / 2, hyB + drawSizeB * 0.52, drawSizeB, nowMs, true);
    }

    // 9. 薩爾達式實體武器動態掃掠揮砍／獵鷹弓平舉瞄準 ＋ 雙層劍氣弧光
    if (isSlashing) {
      const sa = state.slashAnim;
      const p = Math.min(1, Math.max(0, (nowMs - sa.bornMs) / (sa.until - sa.bornMs)));
      const cx = (state.px - camX) * DRAW_TILE + DRAW_TILE / 2 + sa.dx * lungePx;
      const cy = (state.py - camY) * DRAW_TILE + DRAW_TILE / 2 + sa.dy * lungePx;
      const wSrc = art.WEAPON_SWING_SPRITES && (art.WEAPON_SWING_SPRITES[sa.weaponKey] || art.WEAPON_SWING_SPRITES.starter);
      const wImg = getLoadedImg(wSrc);

      if (sa.aimOnly) {
        // 弓箭：沿面朝方向平舉瞄準（不作 110° 甩動），附青色放弦微閃
        ctx.save();
        ctx.globalAlpha = 1 - p * 0.55;
        ctx.strokeStyle = '#22D3EE';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(sa.angle) * 26, cy + Math.sin(sa.angle) * 26, 16 + p * 12, sa.angle - 0.75, sa.angle + 0.75);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.translate(cx + Math.cos(sa.angle) * 22, cy + Math.sin(sa.angle) * 22);
        ctx.rotate(sa.angle + Math.PI / 2);
        if (wImg) ctx.drawImage(wImg, -48, -56, 96, 96);
        ctx.restore();
      } else {
        const isBotdSwing = sa.weaponKey === 'eq_wpn_d2_botd';
        const curAngle = (sa.angle - 1.15) + p * 2.2;
        ctx.save();
        ctx.globalAlpha = 1 - p * 0.45;
        ctx.strokeStyle = sa.color;
        ctx.lineWidth = ((sa.isDragonFlame ? 18 : 14) + (isBotdSwing ? 4 : 0)) * (1 - p * 0.35);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, (sa.isDragonFlame ? 62 : 56) + (isBotdSwing ? 10 : 0) + p * 14, sa.angle - 1.1, curAngle + 0.15);
        ctx.stroke();
        ctx.strokeStyle = sa.secondaryColor || (sa.isDragonFlame ? '#FCA5A5' : '#FFFFFF');
        ctx.lineWidth = (sa.isDragonFlame ? 5.5 : 4.5) + (isBotdSwing ? 1.5 : 0);
        ctx.beginPath();
        ctx.arc(cx, cy, (sa.isDragonFlame ? 66 : 60) + (isBotdSwing ? 10 : 0) + p * 14, sa.angle - 0.9, curAngle + 0.15);
        ctx.stroke();
        ctx.restore();

        // 實體武器圖檔（96x96 預設朝上，握把位於 (48, 84)；死亡呼吸巨劍放大為 124x124）
        ctx.save();
        ctx.translate(cx + Math.cos(curAngle) * 14, cy + Math.sin(curAngle) * 14);
        ctx.rotate(curAngle + Math.PI / 2);
        if (wImg) {
          if (isBotdSwing) ctx.drawImage(wImg, -62, -108, 124, 124);
          else ctx.drawImage(wImg, -48, -84, 96, 96);
        } else {
          ctx.fillStyle = sa.color;
          ctx.fillRect(-5, -62, 10, 50);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-2, -60, 4, 44);
          ctx.fillStyle = '#F59E0B';
          ctx.fillRect(-12, -14, 24, 6);
        }
        ctx.restore();
      }
    }

    // 9.5 土地神杖 360° 四周 1 格金翠神光波（雙層擴散環）
    if (state.slashAnim && state.slashAnim.isEarthPulse && nowMs < state.slashAnim.until) {
      const sa2 = state.slashAnim;
      const prog = Math.min(1, Math.max(0, (nowMs - sa2.bornMs) / (sa2.until - sa2.bornMs)));
      const cx2 = Math.round((state.px - camX) * DRAW_TILE + DRAW_TILE / 2);
      const cy2 = Math.round((state.py - camY) * DRAW_TILE + DRAW_TILE / 2);
      ctx.save();
      ctx.globalAlpha = (1 - prog) * 0.28;
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.arc(cx2, cy2, DRAW_TILE * 1.35 * prog + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1 - prog;
      ctx.strokeStyle = '#EAB308';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx2, cy2, DRAW_TILE * 1.35 * prog + 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx2, cy2, DRAW_TILE * 1.0 * prog + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 9.6 守序天平杖前方 3 格 60 度扇形三道金藍秩序光束
    if (state.slashAnim && state.slashAnim.isOrderBeam && nowMs < state.slashAnim.until) {
      const sa3 = state.slashAnim;
      const prog3 = Math.min(1, Math.max(0, (nowMs - sa3.bornMs) / (sa3.until - sa3.bornMs)));
      const cx3 = Math.round((state.px - camX) * DRAW_TILE + DRAW_TILE / 2);
      const cy3 = Math.round((state.py - camY) * DRAW_TILE + DRAW_TILE / 2);
      const baseAng = Math.atan2(sa3.dy, sa3.dx);
      const halfArc3 = Math.PI / 6;
      const curR = DRAW_TILE * 3.0 * Math.min(1, prog3 * 2.2);
      const fade3 = 1 - prog3;
      ctx.save();

      // 扇形金藍漸層光幕
      const grad3 = ctx.createRadialGradient(cx3, cy3, 8, cx3, cy3, Math.max(12, curR));
      grad3.addColorStop(0, 'rgba(250, 204, 21, 0.36)');
      grad3.addColorStop(0.65, 'rgba(56, 189, 248, 0.24)');
      grad3.addColorStop(1, 'rgba(56, 189, 248, 0.04)');
      ctx.globalAlpha = fade3;
      ctx.fillStyle = grad3;
      ctx.beginPath();
      ctx.moveTo(cx3, cy3);
      ctx.arc(cx3, cy3, curR, baseAng - halfArc3, baseAng + halfArc3);
      ctx.closePath();
      ctx.fill();

      // 兩道秩序弧形光紋
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = fade3 * 0.65;
      ctx.beginPath();
      ctx.arc(cx3, cy3, curR * 0.62, baseAng - halfArc3, baseAng + halfArc3);
      ctx.stroke();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx3, cy3, curR, baseAng - halfArc3, baseAng + halfArc3);
      ctx.stroke();

      // 三道金藍秩序光束（-30° / 0° / +30°）
      ctx.lineCap = 'round';
      [-halfArc3, 0, halfArc3].forEach(function (off) {
        const ang = baseAng + off;
        const ex3 = cx3 + Math.cos(ang) * curR;
        const ey3 = cy3 + Math.sin(ang) * curR;
        ctx.globalAlpha = fade3 * 0.35;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 18;
        ctx.beginPath(); ctx.moveTo(cx3, cy3); ctx.lineTo(ex3, ey3); ctx.stroke();
        ctx.globalAlpha = fade3;
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(cx3, cy3); ctx.lineTo(ex3, ey3); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(cx3, cy3); ctx.lineTo(ex3, ey3); ctx.stroke();
      });
      ctx.restore();
    }

    // 9.65 五院星輝秩序槌：第 1 段前方 6.5 格金藍貫穿星光束 → 第 2 段終點爆開成五道五院星輝雷射
    (state.fivePowerBursts || []).forEach(function (sa5) {
      if (!sa5 || nowMs >= sa5.until) return;
      const ox5 = Math.round((sa5.originX - camX) * DRAW_TILE + DRAW_TILE / 2);
      const oy5 = Math.round((sa5.originY - camY) * DRAW_TILE + DRAW_TILE / 2);
      const bx5 = Math.round((sa5.burstX - camX) * DRAW_TILE + DRAW_TILE / 2);
      const by5 = Math.round((sa5.burstY - camY) * DRAW_TILE + DRAW_TILE / 2);
      const gemColors = ['#EF4444', '#38BDF8', '#34D399', '#FACC15', '#A78BFA'];
      ctx.save();

      if (nowMs < sa5.splitMs) {
        const p1 = Math.min(1, Math.max(0, (nowMs - sa5.bornMs) / Math.max(1, (sa5.splitMs || sa5.until) - sa5.bornMs)));
        const beamLen5 = DRAW_TILE * 6.5 * Math.min(1, p1 * 1.45);
        const ex5 = ox5 + sa5.dx * beamLen5;
        const ey5 = oy5 + sa5.dy * beamLen5;

        ctx.globalAlpha = 0.42;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ox5, oy5);
        ctx.lineTo(ex5, ey5);
        ctx.stroke();

        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(ox5, oy5);
        ctx.lineTo(ex5, ey5);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(ox5, oy5);
        ctx.lineTo(ex5, ey5);
        ctx.stroke();

        for (let gi = 0; gi < 5; gi += 1) {
          const gt = (gi + 1) / 6;
          ctx.fillStyle = gemColors[gi];
          ctx.beginPath();
          ctx.arc(ox5 + sa5.dx * beamLen5 * gt, oy5 + sa5.dy * beamLen5 * gt, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        const splitDur = Math.max(1, sa5.until - sa5.splitMs);
        const p2 = Math.min(1, Math.max(0, (nowMs - sa5.splitMs) / splitDur));
        const fade2 = 1 - p2;

        // 殘留主光束淡出
        if (p2 < 0.45) {
          ctx.globalAlpha = (1 - p2 / 0.45) * 0.45;
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 8 * (1 - p2);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(ox5, oy5);
          ctx.lineTo(bx5, by5);
          ctx.stroke();
        }

        // 終點爆開光環
        const ringR = DRAW_TILE * (0.4 + p2 * 1.45);
        ctx.globalAlpha = fade2 * 0.85;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 5 * fade2;
        ctx.beginPath();
        ctx.arc(bx5, by5, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // 五道象徵五院的星輝雷射（每 72° 一道）
        const laserLen = DRAW_TILE * 2.6 * Math.min(1, p2 * 2.4);
        ctx.lineCap = 'round';
        for (let i = 0; i < 5; i += 1) {
          const ang = sa5.angle + (i * Math.PI * 2) / 5;
          const lx = bx5 + Math.cos(ang) * laserLen;
          const ly = by5 + Math.sin(ang) * laserLen;

          ctx.globalAlpha = fade2 * 0.42;
          ctx.strokeStyle = gemColors[i];
          ctx.lineWidth = 16 * (0.5 + 0.5 * fade2);
          ctx.beginPath();
          ctx.moveTo(bx5, by5);
          ctx.lineTo(lx, ly);
          ctx.stroke();

          ctx.globalAlpha = fade2;
          ctx.strokeStyle = gemColors[i];
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(bx5, by5);
          ctx.lineTo(lx, ly);
          ctx.stroke();

          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(bx5, by5);
          ctx.lineTo(lx, ly);
          ctx.stroke();

          ctx.fillStyle = gemColors[i];
          ctx.beginPath();
          ctx.arc(lx, ly, 5.5 * (0.5 + 0.5 * fade2), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    });

    // 9.7 秩序警棍前方 1 格藍紅光波（近戰光波，非遠距）
    if (state.slashAnim && state.slashAnim.isBatonWave && nowMs < state.slashAnim.until) {
      const sa4 = state.slashAnim;
      const prog4 = Math.min(1, Math.max(0, (nowMs - sa4.bornMs) / (sa4.until - sa4.bornMs)));
      const cx4 = Math.round((state.px - camX) * DRAW_TILE + DRAW_TILE / 2);
      const cy4 = Math.round((state.py - camY) * DRAW_TILE + DRAW_TILE / 2);
      const waveR = DRAW_TILE * (0.35 + 0.9 * prog4);
      const spread = 0.78;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = (1 - prog4) * 0.45;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(cx4, cy4, waveR, sa4.angle - spread, sa4.angle + spread);
      ctx.stroke();
      ctx.globalAlpha = (1 - prog4) * 0.85;
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx4, cy4, Math.max(8, waveR - 5), sa4.angle - spread * 0.85, sa4.angle + spread * 0.85);
      ctx.stroke();
      ctx.globalAlpha = 1 - prog4;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx4, cy4, waveR, sa4.angle - spread * 0.9, sa4.angle + spread * 0.9);
      ctx.stroke();
      ctx.restore();
    }

    // 9.8 ⚡ 三段式「勇者聖光」聚氣衝擊波（發光蓄力 → 十字星芒閃爆 → 多層聖光波紋）
    if (state.magicBurstAnim && nowMs < state.magicBurstAnim.until && !state.magicBurstAnim.isBlackDragon) {
      const mb = state.magicBurstAnim;
      const cxB = Math.round((mb.x - camX) * DRAW_TILE + DRAW_TILE / 2);
      const cyB = Math.round((mb.y - camY) * DRAW_TILE + DRAW_TILE / 2);
      ctx.save();

      if (nowMs < mb.burstMs) {
        // 第 1 段：慢速華麗聚氣 ＋ 地面衝天聖光柱（0 ~ 850ms）
        const chargeP = Math.min(1, Math.max(0, (nowMs - mb.bornMs) / Math.max(1, mb.burstMs - mb.bornMs)));
        const dimAlpha = (0.42 * Math.sin(chargeP * Math.PI * 0.88)).toFixed(3);
        const spot = ctx.createRadialGradient(cxB, cyB, DRAW_TILE * 0.5, cxB, cyB, DRAW_TILE * 5.6);
        spot.addColorStop(0, 'rgba(15, 23, 42, 0)');
        spot.addColorStop(1, 'rgba(15, 23, 42, ' + dimAlpha + ')');
        ctx.fillStyle = spot;
        ctx.fillRect(-20, -20, CANVAS_W + 40, CANVAS_H + 40);

        const footY = cyB + DRAW_TILE * 0.30;
        const pulse = 0.88 + 0.12 * Math.sin(nowMs * 0.04);

        // 地面旋轉聖光魔法陣（透視橢圓雙環＋核心輝光）
        const circleRx = DRAW_TILE * (0.72 + 0.32 * Math.sin(chargeP * Math.PI * 0.5));
        const circleRy = circleRx * 0.42;
        const gCore = ctx.createRadialGradient(cxB, footY, 2, cxB, footY, circleRx * 1.15);
        gCore.addColorStop(0, 'rgba(255, 255, 255, ' + (0.45 + 0.45 * chargeP).toFixed(3) + ')');
        gCore.addColorStop(0.5, 'rgba(250, 204, 21, ' + (0.35 + 0.35 * chargeP).toFixed(3) + ')');
        gCore.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = gCore;
        ctx.beginPath();
        ctx.ellipse(cxB, footY, circleRx * 1.15, circleRy * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 3 + chargeP * 2.5;
        ctx.globalAlpha = 0.55 + 0.45 * chargeP;
        ctx.setLineDash([12, 7]);
        ctx.lineDashOffset = -nowMs * 0.08;
        ctx.beginPath();
        ctx.ellipse(cxB, footY, circleRx, circleRy, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.lineDashOffset = nowMs * 0.06;
        ctx.beginPath();
        ctx.ellipse(cxB, footY, circleRx * 0.68, circleRy * 0.68, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 從地面直衝天際的多層聖光柱（随 chargeP 漸強）
        const ramp = chargeP < 0.35 ? (chargeP / 0.35) * 0.45 : (0.45 + ((chargeP - 0.35) / 0.65) * 0.55);
        const outerW = (28 + ramp * 52) * pulse;
        const midW = outerW * 0.56;
        const coreW = outerW * 0.24;

        const pOuter = ctx.createLinearGradient(cxB - outerW, footY, cxB + outerW, footY);
        pOuter.addColorStop(0, 'rgba(56, 189, 248, 0)');
        pOuter.addColorStop(0.5, 'rgba(56, 189, 248, ' + (0.25 + 0.45 * ramp).toFixed(3) + ')');
        pOuter.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = pOuter;
        ctx.fillRect(cxB - outerW, -20, outerW * 2, footY + 28);

        const pMid = ctx.createLinearGradient(cxB - midW, footY, cxB + midW, footY);
        pMid.addColorStop(0, 'rgba(250, 204, 21, 0)');
        pMid.addColorStop(0.5, 'rgba(250, 204, 21, ' + (0.35 + 0.50 * ramp).toFixed(3) + ')');
        pMid.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = pMid;
        ctx.fillRect(cxB - midW, -20, midW * 2, footY + 24);

        const pCore = ctx.createLinearGradient(cxB - coreW, footY, cxB + coreW, footY);
        pCore.addColorStop(0, 'rgba(255, 255, 255, 0)');
        pCore.addColorStop(0.5, 'rgba(255, 255, 255, ' + (0.45 + 0.50 * ramp).toFixed(3) + ')');
        pCore.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = pCore;
        ctx.fillRect(cxB - coreW, -20, coreW * 2, footY + 22);

        // 8 道從地面高速向上竄升的聖光流光束
        for (let r = 0; r < 8; r++) {
          const rxOff = Math.sin(r * 2.1 + chargeP * 4.5) * (circleRx * 0.85);
          const streakPhase = (chargeP * 2.4 + r * 0.19) % 1;
          const syBottom = footY - streakPhase * (footY + 60);
          const syTop = syBottom - (55 + ramp * 85);
          const sg = ctx.createLinearGradient(cxB + rxOff, syBottom, cxB + rxOff, syTop);
          sg.addColorStop(0, 'rgba(255, 255, 255, 0)');
          sg.addColorStop(0.5, r % 2 === 0 ? 'rgba(255, 255, 255, 0.85)' : 'rgba(250, 204, 21, 0.85)');
          sg.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.strokeStyle = sg;
          ctx.lineWidth = r % 2 === 0 ? 3.5 : 2.5;
          ctx.beginPath();
          ctx.moveTo(cxB + rxOff, syBottom);
          ctx.lineTo(cxB + rxOff, syTop);
          ctx.stroke();
        }

        // 角色全身聖光暈與向內收縮聚氣光環
        const auraR = DRAW_TILE * (0.72 + 0.52 * chargeP) * pulse;
        const aura = ctx.createRadialGradient(cxB, cyB, 4, cxB, cyB, auraR);
        aura.addColorStop(0, 'rgba(255, 255, 255, ' + (0.60 + 0.35 * chargeP).toFixed(3) + ')');
        aura.addColorStop(0.45, 'rgba(250, 204, 21, ' + (0.48 + 0.32 * chargeP).toFixed(3) + ')');
        aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cxB, cyB, auraR, 0, Math.PI * 2);
        ctx.fill();

        const ringR = DRAW_TILE * (2.4 * (1 - chargeP) + 0.25);
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 4 + chargeP * 4.5;
        ctx.globalAlpha = 0.35 + 0.65 * chargeP;
        ctx.beginPath();
        ctx.arc(cxB, cyB, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // 28 顆從地面盤旋向上升騰的金色/純白星芒粒子
        for (let i = 0; i < 28; i++) {
          const pCycle = (chargeP * 1.9 + i * 0.11) % 1;
          const swirlAng = (i * Math.PI * 2) / 14 + pCycle * 4.2;
          const radius = circleRx * (0.95 - pCycle * 0.45);
          const px = cxB + Math.cos(swirlAng) * radius;
          const py = footY - pCycle * DRAW_TILE * 3.6;
          ctx.globalAlpha = Math.sin(pCycle * Math.PI) * (0.65 + 0.35 * chargeP);
          ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : (i % 3 === 1 ? '#FDE68A' : '#38BDF8');
          ctx.beginPath();
          ctx.arc(px, py, 2.5 + (1 - pCycle) * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // 第 2～3 段：超新星衝天聖光柱 ＋ 十字星芒閃爆 ＋ 多層勇者聖光衝擊波（850ms ~ 1700ms）
        const burstDur = Math.max(1, mb.until - mb.burstMs);
        const burstElapsed = nowMs - mb.burstMs;
        const progB = Math.min(1, Math.max(0, burstElapsed / burstDur));
        const footY = cyB + DRAW_TILE * 0.30;

        // 第 2 段瞬間全畫面柔白金閃光（前 120ms）
        if (burstElapsed < 120) {
          const flashAlpha = (1 - burstElapsed / 120) * 0.52;
          ctx.fillStyle = 'rgba(255, 251, 235, ' + flashAlpha.toFixed(3) + ')';
          ctx.fillRect(-20, -20, CANVAS_W + 40, CANVAS_H + 40);
        }

        // 爆發瞬間超強地面衝天光柱（前 340ms）
        if (burstElapsed < 340) {
          const pFade = 1 - burstElapsed / 340;
          const bOuterW = 96 * (0.45 + 0.55 * pFade);
          const bCoreW = 36 * pFade;
          const bOuter = ctx.createLinearGradient(cxB - bOuterW, footY, cxB + bOuterW, footY);
          bOuter.addColorStop(0, 'rgba(56, 189, 248, 0)');
          bOuter.addColorStop(0.35, 'rgba(250, 204, 21, ' + (0.75 * pFade).toFixed(3) + ')');
          bOuter.addColorStop(0.5, 'rgba(255, 255, 255, ' + (0.95 * pFade).toFixed(3) + ')');
          bOuter.addColorStop(0.65, 'rgba(250, 204, 21, ' + (0.75 * pFade).toFixed(3) + ')');
          bOuter.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = bOuter;
          ctx.fillRect(cxB - bOuterW, -20, bOuterW * 2, footY + 32);

          if (bCoreW > 1) {
            ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.9 * pFade).toFixed(3) + ')';
            ctx.fillRect(cxB - bCoreW, -20, bCoreW * 2, footY + 26);
          }
        }

        // 十字高能星芒（Cross Flare，前 280ms）
        if (burstElapsed < 280) {
          const flareP = burstElapsed / 280;
          const flareLen = DRAW_TILE * (2.8 - flareP * 1.5);
          ctx.globalAlpha = 1 - flareP;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(cxB, cyB, flareLen, 9 * (1 - flareP * 0.5), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(cxB, cyB, 9 * (1 - flareP * 0.5), flareLen, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // 第 3 段：多層擴散衝擊波（最大 3.5 格）
        const maxR = DRAW_TILE * 3.5;
        const curR = Math.max(16, maxR * Math.pow(progB, 0.58));

        const grad = ctx.createRadialGradient(cxB, cyB, curR * 0.18, cxB, cyB, curR);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.58, 'rgba(250, 204, 21, ' + ((1 - progB) * 0.30).toFixed(3) + ')');
        grad.addColorStop(0.84, 'rgba(56, 189, 248, ' + ((1 - progB) * 0.25).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cxB, cyB, curR, 0, Math.PI * 2);
        ctx.fill();

        // 主層金黃聖光波紋
        ctx.globalAlpha = 1 - progB;
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 16 * (1 - progB * 0.5);
        ctx.beginPath();
        ctx.arc(cxB, cyB, curR, 0, Math.PI * 2);
        ctx.stroke();

        // 內核純白高能氣浪環
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 6 * (1 - progB * 0.45);
        ctx.beginPath();
        ctx.arc(cxB, cyB, Math.max(10, curR * 0.90), 0, Math.PI * 2);
        ctx.stroke();

        // 電光天藍內環與追蹤餘波環
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 7 * (1 - progB * 0.4);
        ctx.beginPath();
        ctx.arc(cxB, cyB, Math.max(8, curR * 0.78), 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = (1 - progB) * 0.55;
        ctx.strokeStyle = '#BAE6FD';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cxB, cyB, Math.max(6, curR * 0.62), 0, Math.PI * 2);
        ctx.stroke();

        // 12 道放射鋸齒電弧光束
        ctx.globalAlpha = 1 - progB;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 12; i++) {
          const ang = (i * Math.PI * 2) / 12 + progB * 0.35;
          const midR = curR * 0.68;
          const jitterAng = ang + ((i % 2 === 0 ? 1 : -1) * 0.08);
          ctx.beginPath();
          ctx.moveTo(cxB + Math.cos(ang) * (curR * 0.35), cyB + Math.sin(ang) * (curR * 0.35));
          ctx.lineTo(cxB + Math.cos(jitterAng) * midR, cyB + Math.sin(jitterAng) * midR);
          ctx.lineTo(cxB + Math.cos(ang) * curR, cyB + Math.sin(ang) * curR);
          ctx.stroke();
        }

        // 24 顆高速飛散金色星塵粒子
        for (let p = 0; p < 24; p++) {
          const pAng = (p * Math.PI * 2) / 24 + 0.14;
          const pDist = curR * (0.72 + (p % 3) * 0.15);
          const px = cxB + Math.cos(pAng) * pDist;
          const py = cyB + Math.sin(pAng) * pDist;
          ctx.fillStyle = p % 3 === 0 ? '#FFFFFF' : (p % 3 === 1 ? '#FACC15' : '#38BDF8');
          ctx.beginPath();
          ctx.arc(px, py, (4.2 - progB * 2.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    if (state.lightningBurstAnim && nowMs < state.lightningBurstAnim.until) {
      const lb = state.lightningBurstAnim;
      const lp = 1 - (lb.until - nowMs) / 480;
      const hxL = (lb.x - camX) * DRAW_TILE + DRAW_TILE / 2;
      const hyL = (lb.y - camY) * DRAW_TILE + DRAW_TILE / 2;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - lp * 0.85);
      const boltImg = getLoadedImg((getArt().AURA_FX || {}).lightning_bolt);
      const drawBolt = function (tx, ty) {
        ctx.strokeStyle = '#7DD3FC';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(hxL, hyL);
        const segs = 5;
        for (let sIdx = 1; sIdx < segs; sIdx += 1) {
          const t = sIdx / segs;
          ctx.lineTo(hxL + (tx - hxL) * t + (Math.random() - 0.5) * 14, hyL + (ty - hyL) * t + (Math.random() - 0.5) * 14);
        }
        ctx.lineTo(tx, ty);
        ctx.stroke();
        if (boltImg) ctx.drawImage(boltImg, tx - 16, ty - 34, 32, 44);
      };
      if (lb.targets && lb.targets.length) {
        lb.targets.forEach(function (t) { drawBolt((t.x - camX) * DRAW_TILE + DRAW_TILE / 2, (t.y - camY) * DRAW_TILE + DRAW_TILE / 2); });
      } else {
        for (let bi = 0; bi < 8; bi += 1) {
          const ba = (bi * Math.PI) / 4 + lp * 0.4;
          drawBolt(hxL + Math.cos(ba) * DRAW_TILE * 2.6, hyL + Math.sin(ba) * DRAW_TILE * 2.6);
        }
      }
      ctx.restore();
    }
    if (Array.isArray(state.hellFxAnims) && state.hellFxAnims.length > 0) {
      const auraFxMap = getArt().AURA_FX || {};
      for (let hi = state.hellFxAnims.length - 1; hi >= 0; hi -= 1) {
        const hf = state.hellFxAnims[hi];
        if (nowMs >= hf.until) { state.hellFxAnims.splice(hi, 1); continue; }
        const dur = Math.max(1, hf.until - hf.bornMs);
        const prog = Math.min(1, Math.max(0, (nowMs - hf.bornMs) / dur));
        const fxImg = getLoadedImg(auraFxMap[hf.fxKey]);
        const cxF = (hf.x - camX) * DRAW_TILE + DRAW_TILE / 2;
        const cyF = (hf.y - camY) * DRAW_TILE + DRAW_TILE / 2;
        const drawR = hf.radiusTiles * DRAW_TILE * (0.75 + prog * 0.35);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - prog * 0.85);
        ctx.translate(cxF, cyF);
        if (hf.angle) ctx.rotate(hf.angle);
        if (fxImg) ctx.drawImage(fxImg, -drawR, -drawR, drawR * 2, drawR * 2);
        ctx.restore();
      }
    }
    if (Array.isArray(state.waterWaves) && state.waterWaves.length > 0) {
      for (let wi = state.waterWaves.length - 1; wi >= 0; wi -= 1) {
        const wv = state.waterWaves[wi];
        if (nowMs >= wv.until) { state.waterWaves.splice(wi, 1); continue; }
        const dur = Math.max(1, wv.until - wv.bornMs);
        const prog = Math.min(1, Math.max(0, (nowMs - wv.bornMs) / dur));
        const ease = 1 - Math.pow(1 - prog, 2.2);
        const fade = prog < 0.72 ? 1 : Math.max(0, 1 - (prog - 0.72) / 0.28);
        const headDistPx = (0.35 + wv.range * ease) * DRAW_TILE;
        const halfWPx = wv.halfW * DRAW_TILE * (wv.isTsunami ? (0.85 + ease * 0.25) : (0.78 + ease * 0.22));
        const oxW = (wv.x - camX) * DRAW_TILE + DRAW_TILE / 2;
        const oyW = (wv.y - camY) * DRAW_TILE + DRAW_TILE / 2;

        ctx.save();
        ctx.translate(oxW, oyW);
        ctx.rotate(wv.angle);
        ctx.globalAlpha = fade;

        // 1. 水流尾跡帶（顯示實際攻擊範圍）
        const wakeGrad = ctx.createLinearGradient(0, 0, headDistPx, 0);
        wakeGrad.addColorStop(0, 'rgba(2, 132, 199, 0.04)');
        wakeGrad.addColorStop(0.45, wv.isTsunami ? 'rgba(14, 165, 233, 0.36)' : 'rgba(14, 165, 233, 0.26)');
        wakeGrad.addColorStop(0.88, wv.isTsunami ? 'rgba(56, 189, 248, 0.62)' : 'rgba(56, 189, 248, 0.50)');
        wakeGrad.addColorStop(1, 'rgba(224, 242, 254, 0.78)');
        ctx.fillStyle = wakeGrad;
        ctx.beginPath();
        ctx.moveTo(0, -halfWPx * 0.42);
        ctx.quadraticCurveTo(headDistPx * 0.55, -halfWPx * 0.85, headDistPx, -halfWPx * 0.92);
        ctx.quadraticCurveTo(headDistPx + halfWPx * 0.34, 0, headDistPx, halfWPx * 0.92);
        ctx.quadraticCurveTo(headDistPx * 0.55, halfWPx * 0.85, 0, halfWPx * 0.42);
        ctx.closePath();
        ctx.fill();

        // 尾跡動態水流紋（3 條波光絲帶）
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.58)';
        ctx.lineWidth = wv.isTsunami ? 3.2 : 2.1;
        for (let ri = -1; ri <= 1; ri += 1) {
          const laneY = ri * halfWPx * 0.42;
          ctx.beginPath();
          for (let sx = 0; sx <= headDistPx * 0.94; sx += 18) {
            const waveOff = Math.sin(sx * 0.065 - nowMs * 0.022 + ri * 1.4) * (wv.isTsunami ? 6.5 : 4.2);
            const tScale = 0.48 + (sx / Math.max(1, headDistPx)) * 0.46;
            if (sx === 0) ctx.moveTo(sx, laneY * tScale + waveOff);
            else ctx.lineTo(sx, laneY * tScale + waveOff);
          }
          ctx.stroke();
        }

        // 2. A+C 奔騰立體弧形浪頭（深藍底 → 天藍浪身 → 亮青光暈）
        const drawCrest = function (offsetX, widthScale, alphaMul) {
          const cxC = headDistPx + offsetX;
          const hwC = halfWPx * widthScale;
          const depthC = wv.isTsunami ? 32 : 20;
          ctx.save();
          ctx.globalAlpha = fade * alphaMul;
          ctx.shadowColor = '#38BDF8';
          ctx.shadowBlur = wv.isTsunami ? 16 : 11;

          // 深海藍浪壁
          const crestGrad = ctx.createLinearGradient(cxC - depthC, 0, cxC + depthC * 0.75, 0);
          crestGrad.addColorStop(0, '#0369A1');
          crestGrad.addColorStop(0.55, '#0EA5E9');
          crestGrad.addColorStop(0.85, '#7DD3FC');
          crestGrad.addColorStop(1, '#FFFFFF');
          ctx.fillStyle = crestGrad;
          ctx.beginPath();
          ctx.moveTo(cxC - depthC * 0.95, -hwC);
          ctx.quadraticCurveTo(cxC + depthC * 0.85, -hwC * 0.55, cxC + depthC * 0.95, 0);
          ctx.quadraticCurveTo(cxC + depthC * 0.85, hwC * 0.55, cxC - depthC * 0.95, hwC);
          ctx.quadraticCurveTo(cxC + depthC * 0.12, hwC * 0.4, cxC + depthC * 0.18, 0);
          ctx.quadraticCurveTo(cxC + depthC * 0.12, -hwC * 0.4, cxC - depthC * 0.95, -hwC);
          ctx.closePath();
          ctx.fill();

          // C 風格捲曲白色浪尖爪（浮世繪 / 動漫水之呼吸感）
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = wv.isTsunami ? 4.2 : 2.8;
          ctx.lineCap = 'round';
          [-1, 1].forEach(function (side) {
            ctx.beginPath();
            ctx.moveTo(cxC - depthC * 0.3, side * hwC * 0.65);
            ctx.bezierCurveTo(
              cxC + depthC * 0.75, side * hwC * 1.05,
              cxC + depthC * 1.15, side * hwC * 0.52,
              cxC + depthC * 0.62, side * hwC * 0.25
            );
            ctx.stroke();
          });

          // 浪頭前端白色翻騰泡沫顆粒
          const foamN = wv.isTsunami ? 9 : 6;
          for (let fi = 0; fi < foamN; fi += 1) {
            const frac = (fi / (foamN - 1)) * 2 - 1;
            const fy = frac * hwC * 0.92;
            const bulge = Math.cos(frac * Math.PI * 0.48) * depthC * 0.82;
            const jitter = Math.sin(nowMs * 0.03 + fi * 2.1) * 3.5;
            const fr = (wv.isTsunami ? 6.5 : 4.2) + (fi % 2) * 2.2;
            ctx.fillStyle = fi % 2 === 0 ? '#FFFFFF' : '#E0F2FE';
            ctx.beginPath();
            ctx.arc(cxC + bulge + jitter, fy, fr, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        };

        if (wv.isTsunami) {
          drawCrest(-28, 1.06, 0.72);
        }
        drawCrest(0, 1.0, 0.98);

        ctx.restore();
      }
    }

    // 9.85 🔥 黑龍波專屬：主角週邊黑色紫炎氣場
    if (state.blackFlameAura && nowMs < state.blackFlameAura.until) {
      const bfa = state.blackFlameAura;
      const bTot = Math.max(1, bfa.until - bfa.bornMs);
      const bProg = Math.min(1, Math.max(0, (nowMs - bfa.bornMs) / bTot));
      const fade = bProg > 0.82 ? Math.max(0, 1 - (bProg - 0.82) / 0.18) : Math.min(1, bProg / 0.12);
      const bxF = Math.round((state.px - camX) * DRAW_TILE + DRAW_TILE / 2);
      const byF = Math.round((state.py - camY) * DRAW_TILE + DRAW_TILE * 0.62);
      ctx.save();
      ctx.globalAlpha = 0.92 * fade;
      const poolR = DRAW_TILE * (1.45 + 0.18 * Math.sin(nowMs * 0.015));
      const poolG = ctx.createRadialGradient(bxF, byF, DRAW_TILE * 0.15, bxF, byF, poolR);
      poolG.addColorStop(0, 'rgba(9, 9, 11, 0.85)');
      poolG.addColorStop(0.55, 'rgba(88, 28, 135, 0.55)');
      poolG.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = poolG;
      ctx.beginPath();
      ctx.ellipse(bxF, byF + 6, poolR, poolR * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(192, 38, 211, ' + (0.65 * fade).toFixed(2) + ')';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.ellipse(bxF, byF + 6, poolR * 0.78, poolR * 0.42, nowMs * 0.004, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let fi = 0; fi < 16; fi += 1) {
        const fAng = (fi * Math.PI * 2) / 16 + nowMs * 0.0032;
        const rad = DRAW_TILE * (0.52 + 0.36 * Math.sin(nowMs * 0.012 + fi * 1.3));
        const fxP = bxF + Math.cos(fAng) * rad;
        const fyP = byF + Math.sin(fAng) * rad * 0.58;
        const fH = DRAW_TILE * (0.48 + 0.28 * Math.sin(nowMs * 0.02 + fi * 2.1));
        const fW = 10 + (fi % 3) * 3;
        ctx.fillStyle = fi % 3 === 0 ? 'rgba(168, 85, 247, 0.85)' : 'rgba(9, 9, 11, 0.92)';
        ctx.strokeStyle = fi % 2 === 0 ? '#E879F9' : '#7E22CE';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(fxP - fW * 0.5, fyP + 4);
        ctx.quadraticCurveTo(fxP - fW * 0.35, fyP - fH * 0.55, fxP + Math.sin(nowMs * 0.025 + fi) * 5, fyP - fH);
        ctx.quadraticCurveTo(fxP + fW * 0.35, fyP - fH * 0.55, fxP + fW * 0.5, fyP + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      for (let ei = 0; ei < 10; ei += 1) {
        const ePhase = ((nowMs * 0.0018 + ei * 0.17) % 1);
        const eAng = ei * 0.63 + nowMs * 0.004;
        const ex = bxF + Math.cos(eAng) * DRAW_TILE * (0.38 + ePhase * 0.55);
        const ey = byF - ePhase * DRAW_TILE * 1.35;
        ctx.fillStyle = ei % 2 === 0 ? '#E879F9' : '#18181B';
        ctx.beginPath();
        ctx.arc(ex, ey, (1 - ePhase) * 4.2 + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 10. 遠距光波／星光／弓箭／火球／冰晶彈渲染
    state.projectiles.forEach(function (pr) {
      const px = Math.round((pr.x - camX) * DRAW_TILE + DRAW_TILE / 2);
      const py = Math.round((pr.y - camY) * DRAW_TILE + DRAW_TILE / 2);
      ctx.save();
      ctx.translate(px, py);
      if (pr.kind === 'arrow') {
        ctx.rotate(pr.angle);
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(14, 0);
        ctx.stroke();
        ctx.fillStyle = '#22D3EE';
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(8, -8);
        ctx.lineTo(11, 0);
        ctx.lineTo(8, 8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(-26, -6);
        ctx.moveTo(-18, 0);
        ctx.lineTo(-26, 6);
        ctx.stroke();
      } else if (pr.kind === 'boomerang' || pr.kind === 'd2_javelin') {
        const bKey = pr.kind === 'd2_javelin' ? 'eq_wpn_d2_titan' : 'eq_wpn_hell_boomerang';
        const bImg = getLoadedImg((getArt().WEAPON_SWING_SPRITES || {})[bKey]);
        ctx.rotate((nowMs - pr.bornMs) * 0.022);
        ctx.shadowColor = pr.kind === 'd2_javelin' ? '#60A5FA' : '#34D399';
        ctx.shadowBlur = 12;
        if (bImg) ctx.drawImage(bImg, -26, -26, 52, 52);
        else { ctx.strokeStyle = pr.color || '#10B981'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 1.4); ctx.stroke(); }
      } else if (pr.kind === 'd2_ice_arrow' || pr.kind === 'd2_wind_arrow' || pr.kind === 'd2_titan_fan' || pr.kind === 'd2_hydra_fire' || pr.kind === 'd2_hydra_burst_fire' || pr.kind === 'd2_quake_wave') {
        ctx.rotate(pr.angle);
        if (pr.kind === 'd2_hydra_fire') {
          ctx.shadowColor = '#F97316';
          ctx.shadowBlur = 14;
          ctx.fillStyle = 'rgba(234, 88, 12, 0.72)';
          ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-4, -8); ctx.lineTo(-4, 8); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#F97316';
          ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath(); ctx.arc(2, 0, 5, 0, Math.PI * 2); ctx.fill();
        } else if (pr.kind === 'd2_hydra_burst_fire') {
          const pulseB = 1 + Math.sin((nowMs - pr.bornMs) * 0.03) * 0.12;
          ctx.shadowColor = '#EA580C';
          ctx.shadowBlur = 18;
          ctx.fillStyle = 'rgba(234, 88, 12, 0.55)';
          ctx.beginPath(); ctx.moveTo(-28 * pulseB, 0); ctx.lineTo(-5, -13 * pulseB); ctx.lineTo(-5, 13 * pulseB); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#EA580C';
          ctx.beginPath(); ctx.arc(0, 0, 15 * pulseB, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#F97316';
          ctx.beginPath(); ctx.arc(2, 0, 10.5 * pulseB, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath(); ctx.arc(4, 0, 5.5 * pulseB, 0, Math.PI * 2); ctx.fill();
        } else if (pr.kind === 'd2_quake_wave') {
          ctx.shadowColor = '#FACC15';
          ctx.shadowBlur = 16;
          ctx.fillStyle = 'rgba(217, 119, 6, 0.42)';
          ctx.beginPath(); ctx.ellipse(-4, 0, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 9;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-8, -24); ctx.lineTo(14, -8); ctx.lineTo(20, 0); ctx.lineTo(14, 8); ctx.lineTo(-8, 24); ctx.stroke();
          ctx.strokeStyle = '#FACC15';
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.strokeStyle = '#BAE6FD';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-12, -14); ctx.lineTo(0, -6); ctx.lineTo(-4, 2); ctx.lineTo(10, 12);
          ctx.stroke();
        } else {
          ctx.shadowColor = pr.color || '#7DD3FC';
          ctx.shadowBlur = 10;
          ctx.fillStyle = pr.color || '#7DD3FC';
          ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-14, -6); ctx.lineTo(-9, 0); ctx.lineTo(-14, 6); ctx.closePath(); ctx.fill();
        }
      } else if (pr.kind === 'd2_hydra_cast') {
        const arcPx = (pr.arcZ || 0) * DRAW_TILE;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.ellipse(0, 10, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.translate(0, -arcPx);
        ctx.shadowColor = '#F97316';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#F97316';
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      } else if (pr.kind === 'grenade') {
        const gImg = getLoadedImg((getArt().WEAPON_SWING_SPRITES || {}).eq_wpn_hell_grenade);
        const arcPx = (pr.arcZ || 0) * DRAW_TILE;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.ellipse(0, 12, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.translate(0, -arcPx);
        ctx.rotate((nowMs - pr.bornMs) * 0.014);
        ctx.shadowColor = '#4ADE80';
        ctx.shadowBlur = 10;
        if (gImg) ctx.drawImage(gImg, -20, -20, 40, 40);
        else { ctx.fillStyle = '#22C55E'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); }
      } else if (pr.kind === 'black_dragon') {
        const dImg = getLoadedImg((getArt().AURA_FX || {}).black_dragon_proj);
        if (Array.isArray(pr.trail) && pr.trail.length && dImg) {
          const step = Math.max(1, Math.floor(pr.trail.length / 3));
          for (let ti = 0; ti < pr.trail.length; ti += step) {
            const tr = pr.trail[ti];
            const ratio = (ti + 1) / (pr.trail.length + 1);
            const sc = 0.72 + ratio * 0.22;
            ctx.save();
            ctx.translate((tr.x - pr.x) * DRAW_TILE, (tr.y - pr.y) * DRAW_TILE);
            ctx.rotate(tr.angle);
            if (Math.cos(tr.angle) < 0) ctx.scale(1, -1);
            ctx.globalAlpha = 0.14 + ratio * 0.22;
            ctx.drawImage(dImg, -74 * sc, -36 * sc, 136 * sc, 72 * sc);
            ctx.restore();
          }
        }
        const pop = Math.min(1, 0.45 + ((nowMs - pr.bornMs) / 220) * 0.55);
        ctx.rotate(pr.angle);
        if (Math.cos(pr.angle) < 0) ctx.scale(1, -1);
        ctx.shadowColor = '#C026D3';
        ctx.shadowBlur = 16;
        if (dImg) {
          ctx.drawImage(dImg, -74 * pop, -36 * pop, 136 * pop, 72 * pop);
        } else {
          ctx.fillStyle = '#1E293B';
          ctx.beginPath(); ctx.ellipse(0, 0, 48 * pop, 20 * pop, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#A855F7';
          ctx.beginPath(); ctx.arc(32 * pop, 0, 10 * pop, 0, Math.PI * 2); ctx.fill();
        }
      } else if (pr.kind === 'dragon_flame') {
        const pulse = 1 + Math.sin((nowMs - pr.bornMs) * 0.035) * 0.18;
        ctx.rotate(pr.angle);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.48)';
        ctx.beginPath();
        ctx.ellipse(-4, 0, 30 * pulse, 20 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.moveTo(26 * pulse, 0);
        ctx.lineTo(-10, -14 * pulse);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-10, 14 * pulse);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FCA5A5';
        ctx.beginPath();
        ctx.arc(6, 0, 7 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'fire') {
        const pulse = 1 + Math.sin((nowMs - pr.bornMs) * 0.03) * 0.16;
        ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
        ctx.beginPath();
        ctx.arc(0, 0, 24 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.arc(0, 0, 16 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(2, 0, 8 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'ice') {
        ctx.rotate((nowMs - pr.bornMs) * 0.012);
        ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 3.5;
        for (let i = 0; i < 3; i += 1) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * -17, Math.sin(a) * -17);
          ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
          ctx.stroke();
        }
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.kind === 'star') {
        ctx.rotate((nowMs - pr.bornMs) * 0.015);
        ctx.fillStyle = '#F472B6';
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 10; i += 1) {
          const r = i % 2 === 0 ? 22 : 10;
          const a = (i * Math.PI) / 5;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (pr.kind === 'tornado') {
        const spin = (nowMs - pr.bornMs) * 0.022;
        const gWind = ctx.createRadialGradient(0, 0, 3, 0, 0, 26);
        gWind.addColorStop(0, 'rgba(224, 242, 254, 0.55)');
        gWind.addColorStop(0.55, 'rgba(56, 189, 248, 0.35)');
        gWind.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = gWind;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();

        const rings = [
          { y: 12, rx: 6, ry: 3, c: '#34D399' },
          { y: 5, rx: 10, ry: 4, c: '#38BDF8' },
          { y: -2, rx: 14, ry: 5, c: '#7DD3FC' },
          { y: -9, rx: 18, ry: 5.5, c: '#BAE6FD' },
          { y: -16, rx: 22, ry: 6.5, c: '#E0F2FE' }
        ];
        rings.forEach(function (rg, idx) {
          const swayX = Math.sin(spin + idx * 1.25) * (3 + idx * 0.9);
          ctx.strokeStyle = rg.c;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(swayX, rg.y, rg.rx, rg.ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        });

        for (let w = 0; w < 3; w += 1) {
          const wa = spin + (w * Math.PI * 2) / 3;
          ctx.strokeStyle = w % 2 === 0 ? '#FFFFFF' : '#34D399';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, -3, 21, wa, wa + 0.85);
          ctx.stroke();
        }
      } else if (pr.kind === 'ink') {
        const pulse = 1 + Math.sin((nowMs - pr.bornMs) * 0.03) * 0.14;
        ctx.rotate(pr.angle);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
        ctx.beginPath();
        ctx.ellipse(-2, 0, 20 * pulse, 15 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.moveTo(18 * pulse, 0);
        ctx.quadraticCurveTo(2, -13 * pulse, -14, -7 * pulse);
        ctx.quadraticCurveTo(-19, 0, -14, 7 * pulse);
        ctx.quadraticCurveTo(2, 13 * pulse, 18 * pulse, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#64748B';
        ctx.beginPath();
        ctx.arc(4, -3, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.arc(-20, -6, 3, 0, Math.PI * 2);
        ctx.arc(-22, 5, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.rotate(pr.angle);
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-8, 0, 26, -1.0, 1.0);
        ctx.stroke();
        ctx.strokeStyle = '#ECFDF5';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(-6, 0, 28, -0.85, 0.85);
        ctx.stroke();
      }
      ctx.restore();
    });

    // 10.4 魔王區域危害（變異毒霧圈、高能雷射束）渲染
    state.enemyHazards.forEach(function (hz) {
      ctx.save();
      if (hz.kind === 'poison_mist') {
        const hx = Math.round((hz.x - camX) * DRAW_TILE + DRAW_TILE / 2);
        const hy = Math.round((hz.y - camY) * DRAW_TILE + DRAW_TILE / 2);
        const rPx = hz.radius * DRAW_TILE;
        const pulse = 0.92 + 0.08 * Math.sin(nowMs * 0.02);
        ctx.fillStyle = 'rgba(168, 85, 247, 0.28)';
        ctx.beginPath();
        ctx.arc(hx, hy, rPx * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(74, 222, 128, 0.24)';
        ctx.beginPath();
        ctx.arc(hx, hy, rPx * 0.65 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (hz.kind === 'laser_beam') {
        const x0 = Math.round((hz.x0 - camX) * DRAW_TILE + DRAW_TILE / 2);
        const y0 = Math.round((hz.y0 - camY) * DRAW_TILE + DRAW_TILE / 2);
        const x1 = Math.round((hz.x1 - camX) * DRAW_TILE + DRAW_TILE / 2);
        const y1 = Math.round((hz.y1 - camY) * DRAW_TILE + DRAW_TILE / 2);
        const fade = Math.max(0.15, (hz.until - nowMs) / 280);
        ctx.globalAlpha = fade;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 24;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = '#22D3EE';
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      ctx.restore();
    });

    if (Array.isArray(state.grenadeBlasts) && state.grenadeBlasts.length) {
      for (let bi = state.grenadeBlasts.length - 1; bi >= 0; bi -= 1) {
        const gb = state.grenadeBlasts[bi];
        if (nowMs >= gb.until) { state.grenadeBlasts.splice(bi, 1); continue; }
        const p = Math.min(1, (nowMs - gb.bornMs) / Math.max(1, gb.until - gb.bornMs));
        const gx = Math.round((gb.x - camX) * DRAW_TILE + DRAW_TILE / 2);
        const gy = Math.round((gb.y - camY) * DRAW_TILE + DRAW_TILE / 2);
        const r = gb.radius * DRAW_TILE * (0.35 + 0.65 * p);
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = gb.fillColor || 'rgba(74, 222, 128, 0.28)';
        ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = gb.strokeColor || '#BEF264';
        ctx.lineWidth = 4 * (1 - p) + 1;
        ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
    if (Array.isArray(state.chainLightningAnims) && state.chainLightningAnims.length) {
      for (let ci = state.chainLightningAnims.length - 1; ci >= 0; ci -= 1) {
        const cl = state.chainLightningAnims[ci];
        if (nowMs >= cl.until) { state.chainLightningAnims.splice(ci, 1); continue; }
        const p = Math.min(1, (nowMs - cl.bornMs) / Math.max(1, cl.until - cl.bornMs));
        const ptsArr = cl.points || [];
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p * 0.9);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#38BDF8';
        ctx.shadowBlur = 10;
        for (let i = 0; i < ptsArr.length - 1; i += 1) {
          const x0 = Math.round((ptsArr[i].x - camX) * DRAW_TILE + DRAW_TILE / 2);
          const y0 = Math.round((ptsArr[i].y - camY) * DRAW_TILE + DRAW_TILE / 2);
          const x1 = Math.round((ptsArr[i + 1].x - camX) * DRAW_TILE + DRAW_TILE / 2);
          const y1 = Math.round((ptsArr[i + 1].y - camY) * DRAW_TILE + DRAW_TILE / 2);
          const mx1 = x0 + (x1 - x0) * 0.33 + (Math.random() - 0.5) * 18;
          const my1 = y0 + (y1 - y0) * 0.33 + (Math.random() - 0.5) * 18;
          const mx2 = x0 + (x1 - x0) * 0.66 + (Math.random() - 0.5) * 18;
          const my2 = y0 + (y1 - y0) * 0.66 + (Math.random() - 0.5) * 18;
          ctx.beginPath();
          ctx.moveTo(x0, y0); ctx.lineTo(mx1, my1); ctx.lineTo(mx2, my2); ctx.lineTo(x1, y1);
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 8.5 * (1 - p * 0.35);
          ctx.stroke();
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 3.6 * (1 - p * 0.35);
          ctx.stroke();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        for (let vi = 1; vi < ptsArr.length; vi += 1) {
          const vx = Math.round((ptsArr[vi].x - camX) * DRAW_TILE + DRAW_TILE / 2);
          const vy = Math.round((ptsArr[vi].y - camY) * DRAW_TILE + DRAW_TILE / 2);
          ctx.strokeStyle = '#E0F2FE';
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(vx, vy, 8 + p * 16, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 10.5 敵方遠程投射物（箭矢／電漿球／孢子彈／流言彈／巨龍散彈火球）渲染
    const enemyArrowImg = getLoadedImg(propsArt.enemy_arrow);
    state.enemyProjectiles.forEach(function (epr) {
      const px = Math.round((epr.x - camX) * DRAW_TILE + DRAW_TILE / 2);
      const py = Math.round((epr.y - camY) * DRAW_TILE + DRAW_TILE / 2);
      ctx.save();
      if (epr.kind === 'spore') {
        // 地上陰影 + 拋物線離地高度
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.beginPath();
        ctx.ellipse(px, py + 6, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(px, py - Math.round((epr.arcZ || 0) * DRAW_TILE));
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.03) * 0.14;
        ctx.fillStyle = 'rgba(168, 85, 247, 0.5)';
        ctx.beginPath(); ctx.arc(0, 0, 20 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9333EA';
        ctx.beginPath(); ctx.arc(0, 0, 14 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4ADE80';
        ctx.beginPath(); ctx.arc(-3, -3, 6 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }
      ctx.translate(px, py);
      if (epr.kind === 'plasma') {
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.04) * 0.16;
        ctx.fillStyle = 'rgba(14, 165, 233, 0.48)';
        ctx.beginPath(); ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath(); ctx.arc(0, 0, 14 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath(); ctx.arc(0, 0, 7 * pulse, 0, Math.PI * 2); ctx.fill();
      } else if (epr.kind === 'rumor') {
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.035) * 0.15;
        ctx.rotate(epr.angle);
        ctx.fillStyle = 'rgba(234, 88, 12, 0.45)';
        ctx.beginPath(); ctx.ellipse(-3, 0, 22 * pulse, 15 * pulse, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F97316';
        ctx.beginPath(); ctx.arc(0, 0, 13 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath(); ctx.arc(4, 0, 6 * pulse, 0, Math.PI * 2); ctx.fill();
      } else if (epr.kind === 'magenta_bolt') {
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.04) * 0.14;
        ctx.rotate(epr.angle);
        ctx.fillStyle = 'rgba(232, 121, 249, 0.45)';
        ctx.beginPath(); ctx.ellipse(-2, 0, 18 * pulse, 9 * pulse, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#E879F9';
        ctx.beginPath(); ctx.ellipse(2, 0, 12 * pulse, 5.5 * pulse, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FDF4FF';
        ctx.beginPath(); ctx.arc(6, 0, 3.5 * pulse, 0, Math.PI * 2); ctx.fill();
      } else if (epr.kind === 'dragon_flame') {
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.035) * 0.18;
        ctx.rotate(epr.angle);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.5)';
        ctx.beginPath();
        ctx.ellipse(-4, 0, 28 * pulse, 20 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.arc(3, 0, 11 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(5, 0, 5.5 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (epr.kind === 'dark_talisman') {
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.038) * 0.16;
        ctx.fillStyle = 'rgba(168, 85, 247, 0.48)';
        ctx.beginPath();
        ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7E22CE';
        ctx.beginPath();
        ctx.arc(0, 0, 14 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(0, 0, 6.5 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (epr.kind === 'tax_shockwave') {
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.04) * 0.16;
        ctx.rotate(epr.angle);
        ctx.fillStyle = 'rgba(69, 26, 3, 0.55)';
        ctx.beginPath(); ctx.ellipse(-3, 0, 23 * pulse, 16 * pulse, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1C0A00';
        ctx.beginPath(); ctx.arc(0, 0, 13 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 16 * pulse, -0.9, 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 20 * pulse, -0.9, 0.9); ctx.stroke();
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath(); ctx.arc(3, 0, 4.5 * pulse, 0, Math.PI * 2); ctx.fill();
      } else if (epr.kind === 'wine_fireball') {
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.04) * 0.18;
        ctx.rotate(epr.angle);
        ctx.fillStyle = 'rgba(147, 51, 234, 0.5)';
        ctx.beginPath();
        ctx.ellipse(-4, 0, 26 * pulse, 18 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#C026D3';
        ctx.beginPath();
        ctx.arc(0, 0, 15 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.arc(3, 0, 9 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(5, 0, 4.5 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (epr.kind === 'buckpass_wave') {
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.04) * 0.16;
        ctx.rotate(epr.angle);
        ctx.fillStyle = 'rgba(154, 52, 18, 0.5)';
        ctx.beginPath(); ctx.ellipse(-3, 0, 22 * pulse, 15 * pulse, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#EA580C';
        ctx.beginPath(); ctx.arc(0, 0, 13 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255, 237, 213, 0.95)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 8 * pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8 * pulse, -6 * pulse); ctx.lineTo(8 * pulse, 6 * pulse);
        ctx.moveTo(8 * pulse, -6 * pulse); ctx.lineTo(-8 * pulse, 6 * pulse);
        ctx.stroke();
      } else if (epr.kind === 'rumor_wave') {
        const pulse = 1 + Math.sin((nowMs - epr.bornMs) * 0.04) * 0.16;
        ctx.rotate(epr.angle);
        ctx.fillStyle = 'rgba(76, 29, 149, 0.5)';
        ctx.beginPath(); ctx.ellipse(-3, 0, 23 * pulse, 16 * pulse, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#6D28D9';
        ctx.beginPath(); ctx.arc(0, 0, 13 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(196, 181, 253, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(2, 0, 8 * pulse, -0.9, 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(4, 0, 11.5 * pulse, -0.9, 0.9); ctx.stroke();
        ctx.fillStyle = '#EDE9FE';
        ctx.beginPath(); ctx.arc(3, 0, 5 * pulse, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.rotate(epr.angle + Math.PI / 2);
        if (enemyArrowImg) {
          ctx.drawImage(enemyArrowImg, -20, -20, 40, 40);
        } else {
          ctx.strokeStyle = '#92400E';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(0, 16);
          ctx.lineTo(0, -14);
          ctx.stroke();
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(-5, 10, 10, 6);
        }
      }
      ctx.restore();
    });

    if (Array.isArray(state.d2Hydras) && state.d2Hydras.length > 0) {
      const hImg = getLoadedImg((getArt().AURA_FX || {}).fx_d2_fire_dragon);
      state.d2Hydras.forEach(function (hy) {
        const timeLeft = hy.until - nowMs;
        const isAboutToBoom = timeLeft <= 500;
        const boomProg = isAboutToBoom ? Math.min(1, (500 - Math.max(0, timeLeft)) / 500) : 0;
        const scale = 1 + boomProg * 0.18;
        const jitterX = isAboutToBoom ? (Math.random() - 0.5) * 6 : 0;
        const jitterY = isAboutToBoom ? (Math.random() - 0.5) * 6 : 0;
        const hx = (hy.x - camX) * DRAW_TILE + DRAW_TILE / 2 + jitterX;
        const hyP = (hy.y - camY) * DRAW_TILE + DRAW_TILE / 2 + Math.sin(nowMs * 0.01) * 4 + jitterY;
        const drawSz = 96 * scale;
        ctx.save();
        ctx.fillStyle = isAboutToBoom ? 'rgba(234, 88, 12, 0.45)' : 'rgba(249, 115, 22, 0.28)';
        ctx.beginPath(); ctx.ellipse(hx, hyP + 32, 34 * scale, 12 * scale, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save();
        ctx.translate(hx, hyP + 26);
        ctx.scale(1, 0.42);
        ctx.rotate(nowMs * (isAboutToBoom ? 0.012 : 0.005));
        ctx.strokeStyle = isAboutToBoom ? '#FEF08A' : '#F97316';
        ctx.lineWidth = isAboutToBoom ? 5 : 3.5;
        ctx.setLineDash([12, 8]);
        ctx.beginPath(); ctx.arc(0, 0, 38 * scale, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        if (isAboutToBoom) {
          ctx.shadowColor = '#FEF08A';
          ctx.shadowBlur = 22;
        } else {
          ctx.shadowColor = '#F97316';
          ctx.shadowBlur = 10;
        }
        if (hImg) ctx.drawImage(hImg, hx - drawSz / 2, hyP - drawSz / 2, drawSz, drawSz);
        else { ctx.fillStyle = '#F97316'; ctx.beginPath(); ctx.arc(hx, hyP, 26 * scale, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      });
    }
    if (state.d2InfernoDragon && nowMs < state.d2InfernoDragon.until) {
      const dImg = getLoadedImg((getArt().AURA_FX || {}).fx_d2_fire_dragon);
      const angD = (nowMs - state.d2InfernoDragon.bornMs) * 0.005;
      const dxD = (state.px - camX) * DRAW_TILE + DRAW_TILE / 2 + Math.cos(angD) * DRAW_TILE * 1.4;
      const dyD = (state.py - camY) * DRAW_TILE + DRAW_TILE / 2 + Math.sin(angD) * DRAW_TILE * 1.4;
      ctx.save();
      ctx.shadowColor = '#F97316';
      ctx.shadowBlur = 16;
      if (dImg) ctx.drawImage(dImg, dxD - 42, dyD - 42, 84, 84);
      ctx.restore();
    }
    // 死亡呼吸巨劍：吸血回復飛心與主角回血微光
    if (state.d2HealGlowUntil && nowMs < state.d2HealGlowUntil) {
      const gp = Math.min(1, (state.d2HealGlowUntil - nowMs) / 560);
      const hpxG = (state.px - camX) * DRAW_TILE + DRAW_TILE / 2;
      const hpyG = (state.py - camY) * DRAW_TILE + DRAW_TILE / 2;
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 113, 133, ' + (0.75 * gp).toFixed(3) + ')';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(hpxG, hpyG, 24 + (1 - gp) * 18, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(132, 204, 22, ' + (0.20 * gp).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(hpxG, hpyG, 28, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (Array.isArray(state.d2LifeStealHearts) && state.d2LifeStealHearts.length > 0) {
      const drawMiniHeart = function (cxH, cyH, rH, fillC) {
        ctx.beginPath();
        ctx.moveTo(cxH, cyH + rH * 0.8);
        ctx.bezierCurveTo(cxH - rH * 1.35, cyH - rH * 0.1, cxH - rH * 0.75, cyH - rH * 1.2, cxH, cyH - rH * 0.35);
        ctx.bezierCurveTo(cxH + rH * 0.75, cyH - rH * 1.2, cxH + rH * 1.35, cyH - rH * 0.1, cxH, cyH + rH * 0.8);
        ctx.closePath();
        ctx.fillStyle = fillC;
        ctx.fill();
      };
      for (let lhi = state.d2LifeStealHearts.length - 1; lhi >= 0; lhi -= 1) {
        const ht = state.d2LifeStealHearts[lhi];
        const p = (nowMs - ht.bornMs) / Math.max(1, ht.durMs || 480);
        if (p >= 1) {
          spawnFloatText(state.px, state.py - 0.95, '❤️ +' + (ht.healAmt || 2), '#FB7185');
          state.d2LifeStealHearts.splice(lhi, 1);
          continue;
        }
        const sx = (ht.x0 - camX) * DRAW_TILE + DRAW_TILE / 2;
        const sy = (ht.y0 - camY) * DRAW_TILE + DRAW_TILE / 2 - 14;
        const ex = (state.px - camX) * DRAW_TILE + DRAW_TILE / 2;
        const ey = (state.py - camY) * DRAW_TILE + DRAW_TILE / 2 - 14;
        const arcH = Math.sin(p * Math.PI) * 38;
        const hxC = sx + (ex - sx) * p;
        const hyC = sy + (ey - sy) * p - arcH;
        ctx.save();
        ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
        const p1 = Math.max(0, p - 0.12);
        const p2 = Math.max(0, p - 0.22);
        ctx.beginPath(); ctx.arc(sx + (ex - sx) * p1, sy + (ey - sy) * p1 - Math.sin(p1 * Math.PI) * 38, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(sx + (ex - sx) * p2, sy + (ey - sy) * p2 - Math.sin(p2 * Math.PI) * 38, 3, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = '#FB7185';
        ctx.shadowBlur = 12;
        drawMiniHeart(hxC, hyC, 9.5 + Math.sin(p * Math.PI) * 3, '#F43F5E');
        drawMiniHeart(hxC, hyC - 1, 5.5, '#FDA4AF');
        ctx.restore();
      }
    }

    // 10.9 主角受擊衝擊波圈
    (state.heroHitRings || []).forEach(function (hr) {
      const prog = Math.min(1, Math.max(0, (nowMs - hr.bornMs) / Math.max(1, hr.until - hr.bornMs)));
      const rx = (hr.x - camX) * DRAW_TILE + DRAW_TILE / 2;
      const ry = (hr.y - camY) * DRAW_TILE + DRAW_TILE / 2;
      const rad = 16 + prog * (hr.heavy ? 72 : 52);
      const alpha = Math.max(0, 1 - prog);
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, ' + (0.9 * alpha).toFixed(3) + ')';
      ctx.lineWidth = (hr.heavy ? 6 : 4.5) * (1 - prog * 0.45);
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(254, 240, 138, ' + (0.75 * alpha).toFixed(3) + ')';
      ctx.lineWidth = 2.5 * (1 - prog * 0.5);
      ctx.beginPath();
      ctx.arc(rx, ry, rad * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // 11. 碎葉粒子與漂浮數字
    state.particles.forEach(function (pt) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round((pt.x - camX) * DRAW_TILE + 36), Math.round((pt.y - camY) * DRAW_TILE + 36), 8, 8);
    });
    state.floatTexts.forEach(function (ft) {
      ctx.save();
      const fx = Math.round((ft.x - camX) * DRAW_TILE + DRAW_TILE / 2);
      const fy = Math.round((ft.y - camY) * DRAW_TILE);
      if (ft.big) {
        const popAge = Math.max(0, nowMs - (ft.bornMs || 0));
        const popScale = 1 + 0.28 * Math.max(0, 1 - popAge / 180);
        ctx.translate(fx, fy);
        ctx.scale(popScale, popScale);
        ctx.font = '900 26px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(220, 38, 38, 0.8)';
        ctx.shadowBlur = 10;
        ctx.strokeStyle = '#450A0A';
        ctx.lineWidth = 5.5;
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
      } else {
        ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 4;
        ctx.strokeText(ft.text, fx, fy);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, fx, fy);
      }
      ctx.restore();
    });
    ctx.restore();

    if (nowMs < (state.heroVignetteUntil || 0)) {
      const vRatio = Math.min(1, Math.max(0, (state.heroVignetteUntil - nowMs) / 360));
      ctx.save();
      const grad = ctx.createRadialGradient(
        CANVAS_W / 2, CANVAS_H / 2, Math.min(CANVAS_W, CANVAS_H) * 0.28,
        CANVAS_W / 2, CANVAS_H / 2, Math.max(CANVAS_W, CANVAS_H) * 0.68
      );
      grad.addColorStop(0, 'rgba(220, 38, 38, 0)');
      grad.addColorStop(0.62, 'rgba(220, 38, 38, ' + (0.14 * vRatio).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(220, 38, 38, ' + (0.58 * vRatio).toFixed(3) + ')');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.strokeStyle = 'rgba(248, 113, 113, ' + (0.65 * vRatio).toFixed(3) + ')';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, CANVAS_W - 10, CANVAS_H - 10);
      ctx.restore();
    }
  }

  /* ---------- 創角面板與登入 ---------- */
  function renderCharCreateUI(deltas) {
    const heroList = getHeroList();
    const grid = document.getElementById('heroPickerGrid');
    const art = getArt();
    if (grid) {
      grid.innerHTML = heroList.map(function (h) {
        const pSrc = (art.PORTRAITS && art.PORTRAITS[h.id]) || '';
        return '<button type="button" class="hero-card ' + (state.draftHeroId === h.id ? 'is-selected' : '') + '" data-pick-hero="' + escapeHtml(h.id) + '">' +
          '<span class="hero-thumb-box">' + (pSrc ? '<img class="hero-thumb-img" src="' + escapeHtml(pSrc) + '" alt="">' : '🧑') + '</span>' +
          '<span class="hero-card-meta"><strong class="hero-card-title">' + escapeHtml(h.fullName || h.name) + '</strong><span class="hero-card-sub">' + escapeHtml(h.archetype || h.title || h.desc) + '</span></span>' +
        '</button>';
      }).join('');
    }

    const hDef = getHeroDef(state.draftHeroId);
    const pImg = document.getElementById('createPortraitImg');
    const pSrc = (art.PORTRAITS && art.PORTRAITS[state.draftHeroId]) || '';
    if (pImg) { pImg.src = pSrc; pImg.style.display = pSrc ? 'block' : 'none'; }
    document.getElementById('createHeroStyleTag').textContent = hDef.archetype || hDef.title || hDef.name;

    const defs = [
      { key: 'pAtk', name: '⚔️ 攻擊力 (ATK)', spec: state.draftHeroId === 'boy', color: '#F97316' },
      { key: 'pHp', name: '❤️ 體力愛心 (HP)', spec: state.draftHeroId === 'girl', color: '#10B981' },
      { key: 'pFocus', name: '⚡ 反應專注 (FOCUS)', spec: state.draftHeroId === 'zhen' || state.draftHeroId === 'boy', color: '#38BDF8' },
      { key: 'pLuck', name: '🍀 幸運尋寶 (LUCK)', spec: state.draftHeroId === 'girl', color: '#F5C63B' }
    ];
    const barsEl = document.getElementById('createStatBars');
    if (barsEl) {
      barsEl.innerHTML = defs.map(function (d) {
        const val = state.draftStats[d.key];
        const prev = deltas && state.draftPrevStats ? state.draftPrevStats[d.key] : val;
        const diff = val - prev;
        const deltaHtml = diff > 0 ? '<span class="reroll-delta is-up">▲+' + diff + '</span>' : (diff < 0 ? '<span class="reroll-delta is-down">▼' + diff + '</span>' : '');
        const pct = Math.round((val / 8) * 100);
        const extra = d.key === 'pHp' ? (' (' + ((50 + val * 10) / 20).toFixed(1) + '❤️)') : '';
        return '<div class="reroll-stat-row">' +
          '<div class="reroll-stat-top"><span class="reroll-stat-name">' + d.name + (d.spec ? '<span class="spec-tag">★ 專長</span>' : '') + '</span>' +
          '<span>' + val + ' ★' + extra + deltaHtml + '</span></div>' +
          '<div class="reroll-bar-track"><div class="reroll-bar-fill ' + (deltas ? 'is-rolling' : '') + '" style="width:' + pct + '%;background:' + d.color + ';"></div></div>' +
        '</div>';
      }).join('');
      if (deltas) {
        setTimeout(function () {
          document.querySelectorAll('.reroll-bar-fill.is-rolling').forEach(function (el) { el.classList.remove('is-rolling'); });
        }, 350);
      }
    }
    const sum = state.draftStats.pAtk + state.draftStats.pHp + state.draftStats.pFocus + state.draftStats.pLuck;
    document.getElementById('poolBalanceBadge').textContent = '⚖️ 總戰力平衡：' + sum + ' / 20 ★';
  }

  function showTitlePane(paneId) {
    const ov = document.getElementById('titleOverlay');
    if (ov) ov.classList.remove('hidden');
    ['loginStepPane', 'slotSelectStepPane', 'charCreateStepPane'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', id !== paneId);
    });
  }

  function formatAccountLabel(cc, seat) {
    if (window.U3_SAVE && window.U3_SAVE.isGuestClass(cc)) {
      return '訪客「' + seat + '」';
    }
    return (cc || '607') + ' 班座號 ' + seat;
  }

  function setLoginMode(mode) {
    const isGuest = mode === 'guest';
    state.loginMode = isGuest ? 'guest' : 'class';
    const tabClass = document.getElementById('loginTabClass');
    const tabGuest = document.getElementById('loginTabGuest');
    const classFields = document.getElementById('classLoginFields');
    const guestFields = document.getElementById('guestLoginFields');
    const guestAdminBtn = document.getElementById('openGuestAdminBtn');
    const row = document.getElementById('loginFieldsRow');
    const sub = document.getElementById('loginSubtitle');
    const errEl = document.getElementById('loginErrorMsg');
    if (tabClass) {
      tabClass.classList.toggle('is-active', !isGuest);
      tabClass.setAttribute('aria-selected', isGuest ? 'false' : 'true');
    }
    if (tabGuest) {
      tabGuest.classList.toggle('is-active', isGuest);
      tabGuest.setAttribute('aria-selected', isGuest ? 'true' : 'false');
    }
    if (classFields) classFields.classList.toggle('hidden', isGuest);
    if (guestFields) guestFields.classList.toggle('hidden', !isGuest);
    if (guestAdminBtn) guestAdminBtn.classList.toggle('hidden', !isGuest);
    if (row) {
      row.classList.toggle('three-cols', !isGuest);
      row.classList.toggle('two-cols', isGuest);
    }
    if (sub) {
      sub.innerHTML = isGuest
        ? '免填班級座號！輸入自訂 <strong>訪客暱稱（2～12 字）</strong> 與 <strong>4 位數 PIN 碼</strong>，一樣享有雲端跨裝置存檔！'
        : '輸入 <strong>班級（如 607、601）</strong>、<strong>座號（01～40）</strong> 與自訂 <strong>4 位數 PIN 碼</strong>；各班資料獨立儲存！';
    }
    if (errEl) errEl.classList.add('hidden');
  }

  let slotResetTimer = null;

  function clearSlotResetTimer() {
    if (slotResetTimer) {
      clearInterval(slotResetTimer);
      slotResetTimer = null;
    }
  }

  function isSlotPinValid(typedPin) {
    const p = String(typedPin || '').trim();
    if (!/^\d{4}$/.test(p)) return false;
    if (state.pinCode && p === state.pinCode) return true;
    if (window.U3_SAVE && state.pinHash) {
      return window.U3_SAVE.hashPin(state.seatNo, p, state.classCode) === state.pinHash;
    }
    return false;
  }

  function updateSlotConfirmBtnState() {
    const btn = document.getElementById('confirmResetActionBtn');
    const pinInp = document.getElementById('slotConfirmPinInput');
    const pinErr = document.getElementById('slotConfirmPinErr');
    if (!btn) return;
    if (!state.pendingResetAction) {
      btn.disabled = true;
      return;
    }
    const now = Date.now();
    const rem = Math.max(0, (state.pendingResetUnlockAt || 0) - now);
    const typed = pinInp ? String(pinInp.value || '').trim() : '';
    if (rem > 0) {
      btn.disabled = true;
      btn.textContent = '⏳ 請冷靜 ' + Math.ceil(rem / 1000) + ' 秒…';
      if (pinErr) pinErr.textContent = '';
      return;
    }
    clearSlotResetTimer();
    if (!/^\d{4}$/.test(typed)) {
      btn.disabled = true;
      btn.textContent = '🔐 請輸入 4 位數 PIN 碼';
      if (pinErr) pinErr.textContent = typed.length > 0 ? '須輸入完整 4 位數字' : '';
      return;
    }
    if (!isSlotPinValid(typed)) {
      btn.disabled = true;
      btn.textContent = '❌ PIN 碼不符';
      if (pinErr) pinErr.textContent = 'PIN 碼錯誤，請重新確認';
      return;
    }
    btn.disabled = false;
    btn.textContent = '🗑️ 確認刪除角色';
    if (pinErr) pinErr.textContent = '';
  }

  function renderSlotSelectUI() {
    const cc = state.classCode || '607';
    const isGuest = window.U3_SAVE && window.U3_SAVE.isGuestClass(cc);
    const titleEl = document.getElementById('slotSelectTitle');
    if (titleEl) {
      titleEl.textContent = isGuest
        ? ('☁️ 訪客「' + state.seatNo + '」的專屬冒險紀錄室')
        : ('🎓 ' + cc + ' 班 · 座號 ' + state.seatNo + ' 的專屬冒險紀錄室');
    }

    const acc = state.accountRecord || (window.U3_SAVE ? window.U3_SAVE.createEmptyAccount(state.seatNo, state.pinHash, cc) : { slots: {} });
    const slots = acc.slots || {};
    const totalLandmarks = listFromCollection(getContent().LANDMARKS).length || 14;

    const confirmBox = document.getElementById('slotConfirmBox');
    const confirmText = document.getElementById('slotConfirmText');
    if (confirmBox && confirmText) {
      if (state.pendingResetAction) {
        const sid = state.pendingResetAction.slotId;
        const targetSlot = slots[sid];
        const heroName = targetSlot && targetSlot.heroBuild ? getHeroDef(targetSlot.heroBuild.heroId).name : '此紀錄檔';
        const lv = targetSlot && targetSlot.progress ? (targetSlot.progress.level || 1) : 1;
        const ansCnt = targetSlot && targetSlot.progress ? Number(targetSlot.progress.totalAnswered || 0) : 0;
        confirmText.textContent = '⚠️ 確定要刪除「紀錄檔 ' + sid + '（' + heroName + ' Lv.' + lv + '・已答 ' + ansCnt + ' 題）」嗎？為防誤刪，請等待 3 秒並輸入自己的 4 位數 PIN 碼確認：';
        confirmBox.classList.remove('hidden');
        updateSlotConfirmBtnState();
      } else {
        clearSlotResetTimer();
        confirmBox.classList.add('hidden');
      }
    }

    const grid = document.getElementById('slotCardsGrid');
    if (!grid) return;
    const art = getArt();
    const slotIds = ['1', '2', '3'];
    grid.innerHTML = slotIds.map(function (sid) {
      const slot = slots[sid];
      if (!slot || !slot.heroBuild || !slot.heroBuild.buildLocked) {
        return '<div class="slot-card is-empty">' +
          '<div class="slot-card-top"><span class="slot-badge">紀錄檔 ' + sid + '</span><span style="font-size:0.74rem;color:#94A3B8;">空白欄位</span></div>' +
          '<div style="font-size:0.84rem;color:rgba(248,246,238,0.78);line-height:1.45;">尚未建立勇者紀錄，可自由挑選角色與 20★ 能力出發！</div>' +
          '<div class="slot-card-actions">' +
            '<button type="button" class="dq-btn dq-btn-primary" data-create-slot="' + sid + '">➕ 建立新勇者紀錄</button>' +
          '</div>' +
        '</div>';
      }

      const hb = slot.heroBuild;
      const p = slot.progress || {};
      const heroDef = getHeroDef(hb.heroId);
      const zoneDef = getZoneDef(p.zone || 'zone_1_energy');
      const portraitSrc = (art.PORTRAITS && art.PORTRAITS[hb.heroId]) || '';
      const readCnt = Object.keys(p.readLandmarks || {}).length;
      const bossCnt = (p.defeatedBosses || []).length;
      const totalBosses = Math.max(1, listFromCollection(getContent().BOSSES).length);
      const hellTier = Math.max(0, Number(p.hellTier || 0));
      const slotLv = Math.max(1, Number(p.level || 1));
      const canStudentDelete = (slotLv <= 2) && (hellTier === 0);
      const coins = Number(p.coins || 0);

      return '<div class="slot-card is-filled">' +
        '<div class="slot-card-top"><span class="slot-badge">紀錄檔 ' + sid + '</span>' + (hellTier > 0 ? ('<span style="padding:2px 7px;border-radius:999px;background:rgba(249,115,22,0.3);border:1px solid #F97316;color:#FDBA74;font-size:0.7rem;font-weight:900;">🔥 地獄級 ' + hellTier + '</span>') : '') + '<span class="slot-hero-lv">Lv.' + slotLv + '</span></div>' +
        '<div class="slot-hero-row">' +
          '<div class="slot-avatar-frame">' + (portraitSrc ? '<img src="' + escapeHtml(portraitSrc) + '" alt="' + escapeHtml(heroDef.name) + '">' : '⚔️') + '</div>' +
          '<div>' +
            '<div class="slot-hero-name">' + escapeHtml(heroDef.name) + '</div>' +
            '<div style="font-size:0.74rem;color:#BAE6FD;">📍 ' + escapeHtml(zoneDef.name) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="slot-meta-list">📖 地標 ' + readCnt + '/' + totalLandmarks + ' ・ 👑 Boss ' + bossCnt + '/' + totalBosses + '<br>🪙 金幣 ' + coins + '</div>' +
        '<div class="slot-card-actions">' +
          '<button type="button" class="dq-btn dq-btn-primary" data-play-slot="' + sid + '">▶ 繼續冒險</button>' +
          (canStudentDelete
            ? '<button type="button" class="dq-btn slot-danger-btn" data-reset-slot="' + sid + '" aria-label="刪除紀錄檔 ' + sid + '">🗑️ 刪除</button>'
            : '<button type="button" class="dq-btn" disabled title="Lv.3 以上或地獄級角色已自動鎖定保護，如需刪除請找老師於後臺處理" style="opacity:0.7;cursor:not-allowed;font-size:0.72rem;padding:4px 8px;">🔒 已保護</button>') +
        '</div>' +
      '</div>';
    }).join('');
  }

  let openingVideoUnlockHandler = null;
  function clearOpeningVideoUnlock() {
    const ov = document.getElementById('openingVideoOverlay');
    if (ov && openingVideoUnlockHandler) {
      ov.removeEventListener('pointerdown', openingVideoUnlockHandler);
    }
    openingVideoUnlockHandler = null;
  }

  function syncOpeningVideoSoundBtn(autoBlocked) {
    const video = document.getElementById('openingVideoEl');
    const unmuteBtn = document.getElementById('unmuteOpeningVideoBtn');
    if (!unmuteBtn || !video) return;
    unmuteBtn.classList.remove('hidden');
    if (video.muted) {
      unmuteBtn.textContent = autoBlocked ? '🔇 瀏覽器暫時靜音（點此開聲）' : '🔇 已靜音（點此開聲）';
    } else {
      unmuteBtn.textContent = '🔊 聲音開（點此靜音）';
    }
  }

  function enterHellMode(targetTier) {
    const nextTier = Math.max(1, Number(targetTier || ((state.hellTier || 0) + 1)));
    state.hellTier = nextTier;
    state.defeatedBosses = [];
    state.finalPhantomsDefeated = [];
    state.finalCheckpointSeg = 0;
    state.finalCorridorCleared = false;
    state.finalBossIntroSeen = false;
    state.bossShieldUnlockedZone = {};
    state.endingGateLatch = false;
    state.bossBurstUsedIds = {};
    state.magic = 0;
    state.hellSupplyUsedInZone = 0;
    state.hellSupplyCdUntil = 0;
    state.hellUsedFountains = {};
    state.hp = getMaxHp();
    closeModal();
    enterZone('zone_1_energy', 'spawn');
    updateHud();
    saveProgress(true);
    showToast('🔥 已進入【地獄級 ' + nextTier + '】！保留等級、裝備與已讀地標，全圖小怪、強化魔王與傳送點已重置！');
  }

  function closeOpeningVideo() {
    const ov = document.getElementById('openingVideoOverlay');
    const video = document.getElementById('openingVideoEl');
    const skipBtn = document.getElementById('skipOpeningVideoBtn');
    const wasEnding = state.activeVideoKind === 'ending';
    clearOpeningVideoUnlock();
    state.openingVideoOpen = false;
    state.activeVideoKind = 'intro';
    if (skipBtn) {
      skipBtn.classList.remove('hidden');
      skipBtn.textContent = '⏭️ 略過動畫';
    }
    if (video) {
      try { video.pause(); video.currentTime = 0; } catch (_e) {}
      if (wasEnding) {
        video.src = './assets/video/intro.mp4?v=4';
      }
    }
    if (ov) ov.classList.add('hidden');
    blurActiveControl();
    if (wasEnding) {
      saveProgress(true);
      openModal('hell_clear');
      showToast('🏆 恭喜通關！獲得稱號「知識守護者」與【回歸之鑰・智慧冠冕】！');
    }
  }

  function playOverlayVideoSrc(videoSrc, kind, skipLabel) {
    const ov = document.getElementById('openingVideoOverlay');
    const video = document.getElementById('openingVideoEl');
    const playBtn = document.getElementById('playOpeningVideoBtn');
    const skipBtn = document.getElementById('skipOpeningVideoBtn');
    if (!ov || !video) return;

    clearOpeningVideoUnlock();
    state.activeVideoKind = kind || 'intro';
    if (skipBtn) {
      skipBtn.classList.remove('hidden');
      skipBtn.textContent = skipLabel || '⏭️ 略過動畫';
    }
    if (videoSrc && video.getAttribute('src') !== videoSrc) {
      video.setAttribute('src', videoSrc);
      try { video.load(); } catch (_e0) {}
    }
    state.openingVideoOpen = true;
    ov.classList.remove('hidden');
    if (playBtn) playBtn.classList.add('hidden');
    try { video.currentTime = 0; } catch (_e) {}

    if (!video.dataset.u3Bound) {
      video.dataset.u3Bound = '1';
      video.addEventListener('ended', closeOpeningVideo);
      video.addEventListener('error', closeOpeningVideo);
      video.addEventListener('playing', function () {
        if (playBtn) playBtn.classList.add('hidden');
      });
    }

    video.muted = false;
    video.volume = 1;
    syncOpeningVideoSoundBtn(false);
    let playPromise;
    try { playPromise = video.play(); } catch (err) { playPromise = Promise.reject(err); }
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(function () {
        syncOpeningVideoSoundBtn(false);
      }).catch(function () {
        // 瀏覽器阻擋首次有聲自動播放時，暫時靜音播放並於點選畫面任意處時自動開聲
        video.muted = true;
        syncOpeningVideoSoundBtn(true);
        openingVideoUnlockHandler = function (ev) {
          if (ev.target && ev.target.closest('#unmuteOpeningVideoBtn, #skipOpeningVideoBtn, #playOpeningVideoBtn')) return;
          clearOpeningVideoUnlock();
          video.muted = false;
          video.volume = 1;
          video.play().catch(function () {});
          syncOpeningVideoSoundBtn(false);
        };
        ov.addEventListener('pointerdown', openingVideoUnlockHandler);
        try {
          const mutedP = video.play();
          if (mutedP && typeof mutedP.catch === 'function') {
            mutedP.catch(function () {
              if (playBtn) playBtn.classList.remove('hidden');
            });
          }
        } catch (_e2) {
          if (playBtn) playBtn.classList.remove('hidden');
        }
      });
    }
  }

  function startOpeningVideo(fromInit) {
    if (fromInit && window.U3_TEST_MODE) {
      closeOpeningVideo();
      return;
    }
    playOverlayVideoSrc('./assets/video/intro.mp4?v=4', 'intro', '⏭️ 略過動畫');
  }

  function startEndingVideo() {
    AudioEngine.stopBgm();
    playOverlayVideoSrc('./assets/video/ending.mp4?v=1', 'ending', '⏭️ 跳過破關動畫');
  }

  function isWarpZoneUnlocked(zid) {
    if (window.U3_TEST_MODE) return true;
    if (zid === 'zone_1_energy') return true;
    if (zid === 'zone_final_corridor') {
      return allFinalPhantomsDefeated() || !!state.finalCorridorCleared;
    }
    if (zid === 'zone_final_boss') {
      return state.defeatedBosses.indexOf(FINAL_BOSS_ID) !== -1;
    }
    const zDef = getZoneDef(zid);
    return Boolean(zDef && zDef.bossId && state.defeatedBosses.indexOf(zDef.bossId) !== -1);
  }

  function isUnit4PortalUnlocked() {
    if (state.zoneId !== 'zone_5_future') return false;
    const zDef = getZoneDef('zone_5_future');
    const bossId = zDef ? zDef.bossId : 'boss_tech_dragon';
    return !!window.U3_TEST_MODE || state.defeatedBosses.indexOf(bossId) !== -1;
  }

  function openWorldIntro() {
    const ov = document.getElementById('worldIntroOverlay');
    if (!ov) { AudioEngine.startBgm(); return; }
    const art = getArt();
    const heroId = (state.heroBuild && state.heroBuild.heroId) || state.draftHeroId || 'zhen';
    const pImg = document.getElementById('worldIntroPortrait');
    const pSrc = (art.PORTRAITS && art.PORTRAITS[heroId]) || '';
    if (pImg) {
      pImg.src = pSrc;
      pImg.style.display = pSrc ? 'block' : 'none';
    }
    state.worldIntroActive = true;
    state.keysDown = {};
    state.tapNudge = null;
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
    ov.classList.remove('hidden');
    const btn = document.getElementById('startAdventureBtn');
    if (btn) setTimeout(function () { try { btn.focus(); } catch (_e) {} }, 40);
  }

  function resetViewportScroll() {
    try {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      const gv = document.querySelector('.game-viewport');
      if (gv) gv.scrollTop = 0;
    } catch (_e) {}
  }

  function closeWorldIntro() {
    const ov = document.getElementById('worldIntroOverlay');
    state.worldIntroActive = false;
    if (ov) ov.classList.add('hidden');
    resetViewportScroll();
    if (state.started) AudioEngine.startBgm();
    blurActiveControl();
  }

  function openUnit4PortalOverlay() {
    const ov = document.getElementById('unit4PortalOverlay');
    if (!ov) return;
    const dropBanner = document.getElementById('unit4DragonDropBanner');
    const equipBtn = document.getElementById('equipDragonSetBtn');
    const hasDragonDrop = state.defeatedBosses.indexOf('boss_tech_dragon') !== -1 || state.inventory.indexOf('eq_wpn_black_dragon_sword') !== -1;
    if (dropBanner) dropBanner.classList.toggle('hidden', !hasDragonDrop);
    if (equipBtn) equipBtn.classList.toggle('hidden', !hasDragonDrop);
    state.unit4PortalOpen = true;
    state.unit4PortalLatch = true;
    state.keysDown = {};
    state.tapNudge = null;
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
    AudioEngine.playVictory();
    ov.classList.remove('hidden');
  }

  function closeUnit4PortalOverlay() {
    const ov = document.getElementById('unit4PortalOverlay');
    state.unit4PortalOpen = false;
    if (ov) ov.classList.add('hidden');
    blurActiveControl();
  }

  function returnToSlotHome() {
    if (state.started) saveProgress(true);
    if (window.U3_SAVE) window.U3_SAVE.stopAutoSaveLoop();
    AudioEngine.stopBgm();
    closeWorldIntro();
    closeUnit4PortalOverlay();
    state.unit4PortalLatch = false;
    closeModal();
    state.battle = null;
    renderBattleOverlay();
    state.dialog = null;
    renderDialog();
    state.activeLandmark = null;
    clearTimeout(state.landmarkUnlockTimer);
    const lmOv = document.getElementById('landmarkOverlay');
    if (lmOv) lmOv.classList.add('hidden');
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
    state.keysDown = {};
    state.tapNudge = null;
    state.started = false;
    state.pendingResetAction = null;
    blurActiveControl();
    resetViewportScroll();
    showTitlePane('slotSelectStepPane');
    renderSlotSelectUI();
    showToast('🏠 已安全存檔並返回個人冒險紀錄室！');
  }

  function enterGameWithCurrentState() {
    state.started = true;
    state.bossShieldUnlockedZone = {};
    state.drops = [];
    state.projectiles = [];
    clearEnemyAttacks();
    state.particles = [];
    state.ripples = [];
    state.floatTexts = [];
    state.lockedPortalLatch = null;
    state.unit4PortalLatch = false;
    closeUnit4PortalOverlay();
    composeHeroSprites();
    document.getElementById('titleOverlay').classList.add('hidden');
    const zMap = window.U3_MAPS.getZoneMap(state.zoneId);
    state.zoneLandmarks = buildZoneLandmarks(state.zoneId);
    state.zoneNpcs = buildZoneNpcs(state.zoneId);
    state.zoneProps = (zMap.props || []).map(function (p) { return { id: p.id, type: p.type, x: p.x, y: p.y, cut: false }; });
    state.zoneChests = (zMap.chests || []).map(function (c) {
      return { id: c.id, x: c.x, y: c.y, coins: c.coins || 35, opened: state.openedChests.indexOf(c.id) !== -1 };
    });
    state.zoneMonsters = spawnZoneMonsters(state.zoneId);
    ensureHeroUnstuck();
    bakeZoneTerrain(state.zoneId);
    updateHud();
    blurActiveControl();
    resetViewportScroll();
    window.U3_SAVE.startAutoSaveLoop(buildSaveRecord);
    openWorldIntro();
  }

  function setTestMenuOpen(open) {
    const drawer = document.getElementById('testMenuDrawer');
    const toggle = document.getElementById('testMenuToggleBtn');
    if (drawer) drawer.classList.toggle('hidden', !open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? '▴ 收合選單' : '▾ 測試選單';
    }
  }

  /* ---------- 虛擬搖桿與事件綁定 ---------- */
  function setupControls() {
    const analogWrap = document.querySelector('.analog-joystick');
    const analogBase = document.getElementById('analogBase');
    const analogKnob = document.getElementById('analogKnob');
    const dirEls = {
      up: document.getElementById('analogDirUp'),
      down: document.getElementById('analogDirDown'),
      left: document.getElementById('analogDirLeft'),
      right: document.getElementById('analogDirRight')
    };

    function resetAnalog() {
      state.joyVec = { x: 0, y: 0 };
      if (analogKnob) {
        analogKnob.classList.remove('is-dragging');
        analogKnob.style.transform = 'translate(0px, 0px)';
      }
      Object.keys(dirEls).forEach(function (k) { if (dirEls[k]) dirEls[k].classList.remove('is-active'); });
    }
    state.resetAnalog = resetAnalog;

    const analogTarget = analogWrap || analogBase;
    if (analogTarget) {
      analogTarget.addEventListener('touchstart', function (ev) { ev.preventDefault(); }, { passive: false });
      analogTarget.addEventListener('touchmove', function (ev) { ev.preventDefault(); }, { passive: false });
    }

    if (analogBase && analogTarget) {
      let activePid = null;
      let downAtMs = 0;
      function handleMove(cx, cy, isDown) {
        const rect = analogBase.getBoundingClientRect();
        const dx = cx - (rect.left + rect.width / 2);
        const dy = cy - (rect.top + rect.height / 2);
        const maxR = rect.width * 0.34;
        const dist = Math.hypot(dx, dy);
        const scale = dist > maxR ? maxR / dist : 1;
        if (analogKnob) analogKnob.style.transform = 'translate(' + (dx * scale) + 'px,' + (dy * scale) + 'px)';
        if (dist < 5) {
          state.joyVec = { x: 0, y: 0 };
          Object.keys(dirEls).forEach(function (k) { if (dirEls[k]) dirEls[k].classList.remove('is-active'); });
          return;
        }
        const vx = dx / Math.max(1, dist);
        const vy = dy / Math.max(1, dist);
        state.joyVec = { x: vx, y: vy };
        if (isDown) {
          state.tapNudge = { vx: vx, vy: vy, until: performance.now() + 180 };
        }
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        Object.keys(dirEls).forEach(function (k) { if (dirEls[k]) dirEls[k].classList.toggle('is-active', k === dir); });
      }
      analogTarget.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        if (activePid !== null && activePid !== ev.pointerId) resetAnalog();
        activePid = ev.pointerId;
        downAtMs = performance.now();
        try { analogTarget.setPointerCapture(ev.pointerId); } catch (_e) {}
        if (analogKnob) analogKnob.classList.add('is-dragging');
        handleMove(ev.clientX, ev.clientY, true);
      });
      window.addEventListener('pointermove', function (ev) {
        if (activePid !== null && ev.pointerId === activePid) handleMove(ev.clientX, ev.clientY, false);
      });
      function endAnalog(ev) {
        if (activePid === null || (ev && ev.pointerId !== undefined && ev.pointerId !== activePid)) return;
        activePid = null;
        if (performance.now() - downAtMs >= 160) state.tapNudge = null;
        resetAnalog();
      }
      window.addEventListener('pointerup', endAnalog);
      window.addEventListener('pointercancel', endAnalog);
      analogTarget.addEventListener('lostpointercapture', function (ev) {
        if (activePid !== null && ev.pointerId === activePid) { activePid = null; resetAnalog(); }
      });
      window.addEventListener('blur', function () { activePid = null; state.keysDown = {}; resetAnalog(); });
      document.addEventListener('visibilitychange', function () { if (document.hidden) { activePid = null; state.keysDown = {}; resetAnalog(); } });
    }

    // 傳說對決式 A 鍵技能輪盤（獨立 pointerId，支援左手搖桿移動＋右手長按滑動 360° 瞄準與取消）
    const skillAimPad = document.getElementById('skillAimPad');
    const skillCancelZone = document.getElementById('skillCancelZone');
    const btnAEl = document.getElementById('btnA');
    function dirToAngle(d) {
      if (d === 'up') return -Math.PI / 2;
      if (d === 'left') return Math.PI;
      if (d === 'right') return 0;
      return Math.PI / 2;
    }
    function resetSkillAim() {
      state.aimSkill.active = false;
      state.aimSkill.aiming = false;
      state.aimSkill.moved = false;
      state.aimSkill.canceling = false;
      state.aimSkill.mag = 0.65;
      if (btnAEl) {
        btnAEl.classList.remove('is-pressed', 'is-aiming', 'is-canceling');
        btnAEl.style.transform = '';
      }
      if (skillAimPad) skillAimPad.classList.remove('is-aiming', 'is-canceling');
      if (skillCancelZone) skillCancelZone.classList.remove('is-visible', 'is-hovered');
    }
    state.resetSkillAim = resetSkillAim;

    if (skillAimPad && btnAEl) {
      let aimPid = null;
      let holdTimer = null;
      function canStartAiming() {
        return !!(state.started && !state.battle && !state.modalType && !state.dialog && !state.activeLandmark && !state.worldIntroActive && !state.unit4PortalOpen);
      }
      function updateAimVisuals(cx, cy) {
        const rect = skillAimPad.getBoundingClientRect();
        const padCx = rect.left + rect.width / 2;
        const padCy = rect.top + rect.height / 2;
        const dx = cx - padCx;
        const dy = cy - padCy;
        const maxR = Math.max(18, rect.width * 0.34);
        const dist = Math.hypot(dx, dy);
        const scale = dist > maxR ? maxR / dist : 1;

        if (dist >= 10) {
          state.aimSkill.aiming = true;
          state.aimSkill.moved = true;
          if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
          const ang = Math.atan2(dy, dx);
          state.aimSkill.angle = ang;
          state.aimSkill.dx = Math.cos(ang);
          state.aimSkill.dy = Math.sin(ang);
          state.aimSkill.mag = Math.min(1, Math.max(0, (dist - 10) / Math.max(12, maxR - 10)));
          state.dir = Math.abs(state.aimSkill.dx) >= Math.abs(state.aimSkill.dy)
            ? (state.aimSkill.dx >= 0 ? 'right' : 'left')
            : (state.aimSkill.dy >= 0 ? 'down' : 'up');
        }

        if (state.aimSkill.aiming) {
          btnAEl.style.transform = 'translate(' + (dx * scale).toFixed(1) + 'px,' + (dy * scale).toFixed(1) + 'px)';
          let isCancel = false;
          if (skillCancelZone) {
            skillCancelZone.classList.add('is-visible');
            const cRect = skillCancelZone.getBoundingClientRect();
            const pad = 10;
            if (cx >= cRect.left - pad && cx <= cRect.right + pad && cy >= cRect.top - pad && cy <= cRect.bottom + pad) {
              isCancel = true;
            }
          }
          if (!isCancel && dy < -rect.height * 1.15 && Math.abs(dx) < rect.width * 0.65) {
            isCancel = true;
          }
          state.aimSkill.canceling = isCancel;
          btnAEl.classList.toggle('is-aiming', !isCancel);
          btnAEl.classList.toggle('is-canceling', isCancel);
          skillAimPad.classList.toggle('is-aiming', !isCancel);
          skillAimPad.classList.toggle('is-canceling', isCancel);
          if (skillCancelZone) skillCancelZone.classList.toggle('is-hovered', isCancel);
        }
      }

      skillAimPad.addEventListener('touchstart', function (ev) { if (window.PointerEvent) ev.preventDefault(); }, { passive: false });
      skillAimPad.addEventListener('touchmove', function (ev) { ev.preventDefault(); }, { passive: false });
      skillAimPad.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });

      skillAimPad.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        blurActiveControl();
        if (!canStartAiming()) {
          state.suppressBtnAClickUntil = performance.now() + 350;
          handleActionA();
          return;
        }
        if (aimPid !== null && aimPid !== ev.pointerId) {
          if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
          resetSkillAim();
        }
        aimPid = ev.pointerId;
        state.aimSkill.active = true;
        state.aimSkill.aiming = false;
        state.aimSkill.moved = false;
        state.aimSkill.canceling = false;
        const initAng = dirToAngle(state.dir);
        state.aimSkill.angle = initAng;
        state.aimSkill.dx = Math.cos(initAng);
        state.aimSkill.dy = Math.sin(initAng);
        btnAEl.classList.add('is-pressed');
        if (ev.pointerType !== 'touch') {
          try { skillAimPad.setPointerCapture(ev.pointerId); } catch (_e) {}
        }

        if (holdTimer) clearTimeout(holdTimer);
        holdTimer = setTimeout(function () {
          holdTimer = null;
          if (aimPid === null || !canStartAiming()) return;
          state.aimSkill.aiming = true;
          btnAEl.classList.add('is-aiming');
          skillAimPad.classList.add('is-aiming');
          if (skillCancelZone) skillCancelZone.classList.add('is-visible');
        }, 170);
      });

      window.addEventListener('pointermove', function (ev) {
        if (aimPid !== null && ev.pointerId === aimPid) {
          updateAimVisuals(ev.clientX, ev.clientY);
        }
      });

      function finishSkillAim(ev, canceledBySystem) {
        if (aimPid === null || (ev && ev.pointerId !== undefined && ev.pointerId !== aimPid)) return;
        aimPid = null;
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
        const wasAiming = state.aimSkill.aiming;
        const wasMoved = state.aimSkill.moved;
        const wasCanceling = state.aimSkill.canceling;
        const releaseAngle = state.aimSkill.angle;
        const releaseMag = state.aimSkill.mag;
        resetSkillAim();
        if (canceledBySystem) return;
        state.suppressBtnAClickUntil = performance.now() + 350;
        if (wasCanceling) {
          spawnFloatText(state.px, state.py - 0.85, '✕ 已取消', '#FCA5A5');
          return;
        }
        if (wasAiming && wasMoved) {
          triggerSwordSlash(releaseAngle, { aimMag: releaseMag });
        } else {
          handleActionA();
        }
      }

      skillAimPad.addEventListener('pointerup', function (ev) { finishSkillAim(ev, false); });
      window.addEventListener('pointerup', function (ev) { finishSkillAim(ev, false); });
      skillAimPad.addEventListener('pointercancel', function (ev) { finishSkillAim(ev, true); });
      window.addEventListener('pointercancel', function (ev) { finishSkillAim(ev, true); });
      skillAimPad.addEventListener('touchend', function (ev) {
        if (aimPid === null) return;
        if (ev.targetTouches && ev.targetTouches.length > 0) return;
        const pendingPid = aimPid;
        setTimeout(function () {
          if (aimPid === pendingPid) {
            finishSkillAim({ pointerId: pendingPid }, false);
          }
        }, 40);
      }, { passive: true });
      window.addEventListener('blur', function () { aimPid = null; if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } resetSkillAim(); });
      document.addEventListener('visibilitychange', function () { if (document.hidden) { aimPid = null; if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; } resetSkillAim(); } });
    }

    const moveCodes = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', KeyW: 'KeyW', KeyS: 'KeyS', KeyA: 'KeyA', KeyD: 'KeyD' };
    const keyFallback = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', w: 'KeyW', W: 'KeyW', s: 'KeyS', S: 'KeyS', a: 'KeyA', A: 'KeyA', d: 'KeyD', D: 'KeyD' };
    window.addEventListener('keydown', function (ev) {
      const activeTag = (document.activeElement && document.activeElement.tagName) || '';
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;

      if (state.openingVideoOpen) {
        if (!ev.repeat && (ev.code === 'Escape' || ev.code === 'Enter' || ev.key === 'Escape' || ev.key === 'Enter')) {
          ev.preventDefault();
          closeOpeningVideo();
        }
        return;
      }
      if (state.worldIntroActive) {
        if (!ev.repeat && (ev.code === 'Space' || ev.code === 'Enter' || ev.key === ' ' || ev.key === 'Enter')) {
          ev.preventDefault();
          closeWorldIntro();
        }
        return;
      }
      if (state.unit4PortalOpen) {
        if (!ev.repeat && ev.code === 'Escape') {
          ev.preventDefault();
          closeUnit4PortalOverlay();
        }
        return;
      }

      const mapped = moveCodes[ev.code] || keyFallback[ev.key];
      if (mapped) {
        if (state.started && !state.battle && !state.dialog && !state.activeLandmark && !state.modalType) {
          ev.preventDefault();
          state.keysDown[mapped] = true;
        }
        return;
      }
      if (ev.repeat) return;
      if (ev.code === 'Space' || ev.code === 'Enter' || ev.key === ' ' || ev.key === 'Enter') {
        if (state.started && !state.battle && !state.modalType) { ev.preventDefault(); handleActionA(); }
      } else if ((ev.code === 'KeyE' || ev.key === 'e' || ev.key === 'E') && state.started && !state.battle) {
        openModal('equip');
      } else if ((ev.code === 'KeyQ' || ev.key === 'q' || ev.key === 'Q') && state.started && !state.battle && !state.modalType && !state.dialog) {
        ev.preventDefault();
        triggerMagicBurst();
      } else if (ev.code === 'Escape' && state.modalType) {
        closeModal();
      } else if (ev.code === 'Escape' && window.U3_TEST_MODE) {
        setTestMenuOpen(false);
      }
    });
    window.addEventListener('keyup', function (ev) {
      const mapped = moveCodes[ev.code] || keyFallback[ev.key];
      if (mapped) delete state.keysDown[mapped];
      delete state.keysDown[ev.code];
    });

    const canvas = document.getElementById('gameCanvas');
    if (canvas) {
      canvas.addEventListener('mousemove', function (ev) {
        if (!state.started || state.worldIntroActive || state.unit4PortalOpen || state.battle || state.dialog || state.activeLandmark) return;
        const lm = hitTestLandmarkAtClient(canvas, ev.clientX, ev.clientY);
        state.hoverLandmarkId = lm ? lm.id : null;
        let overU4 = false;
        if (!lm && isUnit4PortalUnlocked()) {
          const pt = clientToCanvasCoords(canvas, ev.clientX, ev.clientY);
          const cam = getCameraPos(state.px, state.py);
          const wx = pt.x / DRAW_TILE + cam.camX;
          const wy = pt.y / DRAW_TILE + cam.camY;
          overU4 = Math.hypot(wx - (UNIT4_PORTAL_POS.x + 0.5), wy - (UNIT4_PORTAL_POS.y + 0.5)) <= 0.85;
        }
        canvas.style.cursor = (lm || overU4) ? 'pointer' : 'default';
      });
      canvas.addEventListener('click', function (ev) {
        if (!state.started || state.worldIntroActive || state.unit4PortalOpen || state.battle || state.activeLandmark || state.modalType) return;
        if (state.dialog) { advanceDialog(); return; }
        const lmHit = hitTestLandmarkAtClient(canvas, ev.clientX, ev.clientY);
        if (lmHit) { openLandmarkCard(lmHit); return; }

        // 點擊第五區「第四單元傳送點」開啟 Coming Soon 過場
        const pt = clientToCanvasCoords(canvas, ev.clientX, ev.clientY);
        const cam = getCameraPos(state.px, state.py);
        const wx = pt.x / DRAW_TILE + cam.camX;
        const wy = pt.y / DRAW_TILE + cam.camY;
        if (isUnit4PortalUnlocked() && Math.hypot(wx - (UNIT4_PORTAL_POS.x + 0.5), wy - (UNIT4_PORTAL_POS.y + 0.5)) <= 0.9) {
          openUnit4PortalOverlay();
          return;
        }

        // 點擊視野內的 NPC 或寶箱若在身邊則互動；炎龍召喚杖支援滑鼠遠距點擊落點召喚
        const dx = wx - state.px - 0.5;
        const dy = wy - state.py - 0.5;
        if (hasD2Skill('d2_hydra_staff')) {
          const clickDist = Math.hypot(wx - state.px, wy - state.py);
          const clickedNpcOrChest = (state.zoneNpcs || []).some(function (n) { return Math.hypot(n.x - wx, n.y - wy) <= 1.15; }) ||
            (state.zoneChests || []).some(function (c) { return !c.opened && Math.hypot(c.x - wx, c.y - wy) <= 1.15; });
          if (clickDist >= 1.0 && !clickedNpcOrChest) {
            triggerSwordSlash(Math.atan2(dy, dx), { targetX: wx, targetY: wy });
            return;
          }
        }
        state.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        handleActionA();
      });
    }

    const tabClassBtn = document.getElementById('loginTabClass');
    const tabGuestBtn = document.getElementById('loginTabGuest');
    if (tabClassBtn) tabClassBtn.addEventListener('click', function () { setLoginMode('class'); });
    if (tabGuestBtn) tabGuestBtn.addEventListener('click', function () { setLoginMode('guest'); });

    document.getElementById('loginForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      const isGuest = state.loginMode === 'guest';
      const rawClassEl = document.getElementById('playerClassInput');
      const rawGuestEl = document.getElementById('playerGuestInput');
      const classCode = isGuest
        ? (window.U3_SAVE.GUEST_CLASS || 'GUEST')
        : window.U3_SAVE.normalizeClassCode(rawClassEl ? rawClassEl.value : '607');
      if (!isGuest && rawClassEl) rawClassEl.value = classCode;
      const seat = isGuest
        ? window.U3_SAVE.normalizeGuestId(rawGuestEl ? rawGuestEl.value : '')
        : window.U3_SAVE.normalizeSeatNo(document.getElementById('playerSeatInput').value);
      if (isGuest && rawGuestEl && seat) rawGuestEl.value = seat;
      const pin = String(document.getElementById('playerPinInput').value || '').trim();
      const errEl = document.getElementById('loginErrorMsg');
      errEl.classList.add('hidden');
      const kickEl = document.getElementById('sessionKickBanner');
      if (kickEl) kickEl.classList.add('hidden');

      if (!isGuest && !/^[A-Z0-9_-]{3,8}$/.test(classCode)) { errEl.textContent = '班級代碼須為 3～8 碼英文或數字（如 607、601）'; errEl.classList.remove('hidden'); return; }
      if (!seat) {
        errEl.textContent = isGuest
          ? '請輸入 2～12 字的訪客暱稱或代號（可中英文，不可含空白或 . # $ [ ] /）'
          : '請輸入有效座號（01～40，測試可用 99）';
        errEl.classList.remove('hidden');
        return;
      }
      if (!/^\d{4}$/.test(pin)) { errEl.textContent = 'PIN 碼須為 4 位數字（例：1234）'; errEl.classList.remove('hidden'); return; }

      const btn = document.getElementById('loginSubmitBtn');
      btn.disabled = true;
      btn.textContent = '⏳ 正在比對雲端進度…';

      const pinHash = window.U3_SAVE.hashPin(seat, pin, classCode);
      window.U3_SAVE.loadStudentStateOnce(seat, classCode).then(function (res) {
        btn.disabled = false;
        btn.innerHTML = '<span class="dq-cursor" aria-hidden="true">▶</span>讀取進度 ／ 進入創角';

        if (res.record && res.record.pinHash && res.record.pinHash !== pinHash) {
          errEl.textContent = formatAccountLabel(classCode, seat) + ' 的 4 位數 PIN 碼不正確，請重新輸入！';
          errEl.classList.remove('hidden');
          return;
        }

        const acc = res.record || window.U3_SAVE.createEmptyAccount(seat, pinHash, classCode, pin);
        if (!acc.pinHash) acc.pinHash = pinHash;
        if (/^\d{4}$/.test(pin) && !acc.pinCode) acc.pinCode = pin;
        acc.classCode = classCode;
        state.accountRecord = acc;
        state.classCode = classCode;
        if (!isGuest) state.teacherClassCode = classCode;
        state.seatNo = seat;
        state.pinHash = acc.pinHash;
        state.pinCode = acc.pinCode || pin || '';
        state.pendingResetAction = null;
        state.sessionLocked = false;
        window.U3_SAVE.saveNowLocal(acc);
        if (window.U3_SAVE.claimActiveSession) {
          window.U3_SAVE.claimActiveSession(seat, classCode, showSessionConflictModal);
        }

        const badge = document.getElementById('coverClassBadge');
        if (badge) badge.textContent = isGuest ? '☁️ 訪客雲端' : (classCode + ' 班專屬');

        showTitlePane('slotSelectStepPane');
        renderSlotSelectUI();
        const acctLabel = formatAccountLabel(classCode, seat);
        showToast(res.record ? ('☁️ 歡迎回來，' + acctLabel + '！') : ('🎓 已為 ' + acctLabel + ' 建立冒險紀錄室！'));
      });
    });

    document.getElementById('heroPickerGrid').addEventListener('click', function (ev) {
      const btn = ev.target.closest('[data-pick-hero]');
      if (!btn) return;
      state.draftHeroId = btn.getAttribute('data-pick-hero');
      state.draftPrevStats = Object.assign({}, state.draftStats);
      state.draftStats = rollBalancedStats(state.draftHeroId);
      AudioEngine.playCursor();
      renderCharCreateUI(true);
    });

    document.getElementById('rerollStatsBtn').addEventListener('click', function () {
      const now = Date.now();
      if (now - state.lastRerollMs < 150) return;
      state.lastRerollMs = now;
      state.draftPrevStats = Object.assign({}, state.draftStats);
      state.draftStats = rollBalancedStats(state.draftHeroId);
      AudioEngine.playCursor();
      renderCharCreateUI(true);
    });

    document.getElementById('recommendStatsBtn').addEventListener('click', function () {
      const rec = RECOMMENDED_20_MAP[state.draftHeroId] || [5, 5, 5, 5];
      state.draftPrevStats = Object.assign({}, state.draftStats);
      state.draftStats = { pAtk: rec[0], pHp: rec[1], pFocus: rec[2], pLuck: rec[3] };
      AudioEngine.playCodex();
      renderCharCreateUI(true);
    });

    document.getElementById('backToLoginBtn').addEventListener('click', function () {
      showTitlePane('slotSelectStepPane');
      renderSlotSelectUI();
    });

    document.getElementById('logoutToLoginBtn').addEventListener('click', function () {
      if (window.U3_SAVE && window.U3_SAVE.stopSessionGuard) window.U3_SAVE.stopSessionGuard();
      state.sessionLocked = false;
      state.accountRecord = null;
      state.seatNo = '';
      state.pinHash = '';
      state.pinCode = '';
      clearSlotResetTimer();
      state.pendingResetAction = null;
      const pinEl = document.getElementById('playerPinInput');
      if (pinEl) pinEl.value = '';
      showTitlePane('loginStepPane');
    });

    const slotConfirmPinInp = document.getElementById('slotConfirmPinInput');
    if (slotConfirmPinInp) {
      slotConfirmPinInp.addEventListener('input', updateSlotConfirmBtnState);
    }

    document.getElementById('cancelResetActionBtn').addEventListener('click', function () {
      clearSlotResetTimer();
      state.pendingResetAction = null;
      AudioEngine.playCursor();
      renderSlotSelectUI();
    });

    document.getElementById('confirmResetActionBtn').addEventListener('click', function () {
      const act = state.pendingResetAction;
      if (!act || !window.U3_SAVE) return;
      const now = Date.now();
      if (now < (state.pendingResetUnlockAt || 0)) {
        updateSlotConfirmBtnState();
        return;
      }
      const pinInp = document.getElementById('slotConfirmPinInput');
      const typed = pinInp ? String(pinInp.value || '').trim() : '';
      if (!isSlotPinValid(typed)) {
        updateSlotConfirmBtnState();
        return;
      }
      clearSlotResetTimer();
      state.pendingResetAction = null;
      if (act.type === 'slot') {
        window.U3_SAVE.resetSlot(state.seatNo, act.slotId, state.accountRecord, state.classCode, 'student').then(function (acc) {
          if (acc) state.accountRecord = acc;
          renderSlotSelectUI();
          showToast('🗑️ 已刪除紀錄檔 ' + act.slotId + '（若誤刪可請老師於後臺救回）');
        });
      }
    });

    document.getElementById('slotCardsGrid').addEventListener('click', function (ev) {
      const createBtn = ev.target.closest('[data-create-slot]');
      if (createBtn) {
        const sid = createBtn.getAttribute('data-create-slot');
        clearSlotResetTimer();
        state.activeSlotId = sid;
        state.pendingResetAction = null;
        state.draftHeroId = 'zhen';
        state.draftStats = rollBalancedStats('zhen');
        state.draftPrevStats = null;
        AudioEngine.playCursor();
        showTitlePane('charCreateStepPane');
        document.getElementById('charCreateWelcomeLabel').textContent = '🎭 ' + formatAccountLabel(state.classCode, state.seatNo) + '・紀錄檔 ' + sid + ' 新勇者！請選角與骰出均衡能力';
        renderCharCreateUI(false);
        return;
      }

      const playBtn = ev.target.closest('[data-play-slot]');
      if (playBtn) {
        const sid = playBtn.getAttribute('data-play-slot');
        const slot = state.accountRecord && state.accountRecord.slots && state.accountRecord.slots[sid];
        if (!slot) return;
        clearSlotResetTimer();
        state.activeSlotId = sid;
        state.pendingResetAction = null;
        applySlotRecord(slot, state.seatNo, state.pinHash, state.classCode);
        window.U3_SAVE.markLoadReady();
        AudioEngine.playVictory();
        enterGameWithCurrentState();
        showToast('🚀 已載入紀錄檔 ' + sid + '，繼續冒險！');
        return;
      }

      const resetBtn = ev.target.closest('[data-reset-slot]');
      if (resetBtn) {
        const sid = resetBtn.getAttribute('data-reset-slot');
        const slot = state.accountRecord && state.accountRecord.slots && state.accountRecord.slots[sid];
        const lv = slot && slot.progress ? Math.max(1, Number(slot.progress.level || 1)) : 1;
        const ht = slot && slot.progress ? Math.max(0, Number(slot.progress.hellTier || 0)) : 0;
        if (lv > 2 || ht > 0) {
          showToast('🔒 Lv.3 以上或地獄級角色已自動鎖定保護，如需刪除請找老師於後臺處理！');
          return;
        }
        clearSlotResetTimer();
        state.pendingResetAction = { type: 'slot', slotId: sid };
        state.pendingResetUnlockAt = Date.now() + 3000;
        const pinInp = document.getElementById('slotConfirmPinInput');
        const pinErr = document.getElementById('slotConfirmPinErr');
        if (pinInp) pinInp.value = '';
        if (pinErr) pinErr.textContent = '';
        slotResetTimer = setInterval(updateSlotConfirmBtnState, 250);
        AudioEngine.playCursor();
        renderSlotSelectUI();
      }
    });

    document.getElementById('confirmStartBtn').addEventListener('click', function () {
      if (!validateStats20(state.draftStats)) { showToast('⚠️ 能力點數校驗異常'); return; }
      state.heroBuild = { heroId: state.draftHeroId, stats: Object.assign({}, state.draftStats), buildLocked: true, lockedAt: Date.now() };
      state.level = 1; state.exp = 0; state.hp = getMaxHp(); state.magic = 0; state.coins = 30;
      state.zoneId = 'zone_1_energy'; state.px = 2; state.py = 4;
      state.heroEquipped = createDefaultHeroEquipped();
      syncActiveHeroEquippedRef();
      state.inventory = []; state.defeatedBosses = []; state.openedChests = []; state.droppedEquip = null; state.lostBossDrops = []; state.readLandmarks = {}; state.questionStats = {};
    state.equalityGuardUsedZones = {};
      state.slowReadMode = false; state.hellTier = 0; state.totalAnswered = 0; state.totalCorrect = 0; state.correctStreak = 0; state.lightningCharge = 0; state.lightningBurstAnim = null; state.blackFlameAura = null; state.recentQIds = [];
      window.U3_SAVE.markLoadReady();
      enterGameWithCurrentState();
      saveProgress(true);
      showToast('🚀 紀錄檔 ' + state.activeSlotId + ' 已鎖定出發！按 [A] 或空白鍵揮劍冒險！');
    });

    document.addEventListener('click', function (ev) {
      if (window.U3_TEST_MODE && !ev.target.closest('#teacherTestBar')) {
        setTestMenuOpen(false);
      }
      const target = ev.target.closest('button');
      if (!target) { if (ev.target.id === 'modalBackdrop') closeModal(); return; }
      const id = target.id;
      if (id === 'btnA') {
        blurActiveControl();
        if (performance.now() < (state.suppressBtnAClickUntil || 0)) return;
        handleActionA();
      }
      else if (id === 'btnB') {
        blurActiveControl();
        if (state.modalType) closeModal();
        else if (state.started && !state.battle) openModal('codex');
      } else if (id === 'openEquipBtn' && state.started) openModal('equip');
      else if (id === 'openCodexBtn' && state.started) openModal('codex');
      else if (id === 'zoneWarpBtn' && state.started) openModal('warp');
      else if ((id === 'returnHomeTopBtn' || id === 'returnHomeCodexBtn') && state.started) returnToSlotHome();
      else if (id === 'openTeacherBtn' || id === 'openTeacherFromTitleBtn') openModal('teacher');
      else if (id === 'openLeaderboardBtn' || id === 'openLeaderboardFromTitleBtn') openModal('leaderboard');
      else if (id === 'lbRefreshBtn') refreshLeaderboardList();
      else if (target.hasAttribute('data-lb-tab')) {
        state.leaderboardTab = target.getAttribute('data-lb-tab') || 'all';
        renderModal();
      } else if (target.hasAttribute('data-lb-class')) {
        state.leaderboardClassCode = target.getAttribute('data-lb-class') || '607';
        state.leaderboardTab = 'class';
        renderModal();
      }
      else if (id === 'openGuestAdminBtn') openModal('guestAdmin');
      else if (id === 'guestAdminUnlockBtn') handleGuestAdminUnlockAttempt();
      else if (id === 'guestAdminRefreshBtn') refreshGuestAdminList();
      else if (id === 'guestAdminLockBtn') {
        state.guestAdminUnlocked = false;
        state.guestAdminError = '';
        renderModal();
      } else if (target.hasAttribute('data-delete-guest')) {
        const gid = target.getAttribute('data-delete-guest');
        if (gid && window.confirm('確定要刪除訪客「' + gid + '」的雲端存檔嗎？此操作無法復原。')) {
          window.U3_SAVE.deleteGuestSave(gid).then(function (ok) {
            showToast(ok ? ('🗑️ 已刪除訪客「' + gid + '」存檔') : '❌ 刪除失敗，請稍後再試');
            refreshGuestAdminList();
          });
        }
      }
      else if (id === 'openSaveCodeFromTitleBtn' || id === 'openSaveCodeInModalBtn') openModal('savecode');
      else if (id === 'skipOpeningVideoBtn') closeOpeningVideo();
      else if (id === 'replayOpeningVideoBtn') startOpeningVideo(false);
      else if (id === 'unmuteOpeningVideoBtn') {
        const video = document.getElementById('openingVideoEl');
        clearOpeningVideoUnlock();
        if (video) {
          video.muted = !video.muted;
          if (!video.muted) {
            video.volume = 1;
            video.play().catch(function () {});
          }
          syncOpeningVideoSoundBtn(false);
        }
        const pb = document.getElementById('playOpeningVideoBtn');
        if (pb) pb.classList.add('hidden');
      } else if (id === 'playOpeningVideoBtn') {
        const video = document.getElementById('openingVideoEl');
        clearOpeningVideoUnlock();
        if (video) {
          video.muted = false;
          video.volume = 1;
          syncOpeningVideoSoundBtn(false);
          video.play().catch(function () {
            video.muted = true;
            syncOpeningVideoSoundBtn(true);
            return video.play();
          }).catch(function () {});
        }
        target.classList.add('hidden');
      } else if (id === 'startAdventureBtn') closeWorldIntro();
      else if (id === 'stayUnit3Btn') closeUnit4PortalOverlay();
      else if (id === 'enterUnit4CustomsBtn') {
        closeUnit4PortalOverlay();
        enterZone('zone_4_1_customs', 'next');
        showToast('🏯 歡迎進入第四單元 4-1「風俗與信仰」！');
      }
      else if (id === 'equipDragonSetBtn') {
        equipDragonSet();
        closeUnit4PortalOverlay();
        showToast('🔥 已穿戴全套【黑龍套裝】！揮劍可釋放紅色龍焰！');
      }
      else if (id === 'unit4ReturnHomeBtn') { closeUnit4PortalOverlay(); returnToSlotHome(); }
      else if (id === 'testMenuToggleBtn' && window.U3_TEST_MODE) {
        const drawer = document.getElementById('testMenuDrawer');
        const nextOpen = drawer ? drawer.classList.contains('hidden') : false;
        setTestMenuOpen(nextOpen);
      } else if ((id === 'testQuickEnterBtn' || target.hasAttribute('data-test-quick-enter')) && window.U3_TEST_MODE) {
        ensureTestSandboxStarted();
        setTestMenuOpen(false);
        blurActiveControl();
        showToast('🧪 已一鍵進入教師開發測試沙盒！');
      } else if (id === 'testWarpBossBtn' && window.U3_TEST_MODE) {
        ensureTestSandboxStarted();
        const boss = state.zoneMonsters.find(function (m) { return m.isBoss && !m.defeated; });
        if (boss) {
          const candX = isPosFreeForHero(boss.x + 1, boss.y) ? boss.x + 1 : (isPosFreeForHero(boss.x - 1, boss.y) ? boss.x - 1 : boss.x);
          state.px = candX;
          state.py = boss.y;
          state.dir = candX >= boss.x ? 'left' : 'right';
          showToast('👑 已傳送至「' + boss.def.name + '」身旁！');
        } else {
          showToast('ℹ️ 本區魔王已擊敗，可按「測試擊敗本區魔王」或切換其他關卡');
        }
        setTestMenuOpen(false);
        blurActiveControl();
      } else if (id === 'testDefeatBossBtn' && window.U3_TEST_MODE) {
        ensureTestSandboxStarted();
        const boss = state.zoneMonsters.find(function (m) { return m.isBoss && !m.defeated; });
        if (boss) {
          applyDamageAndKnockbackToMonster(boss, boss.hp + 999, true, '🧪 測試必殺');
        } else if (state.zoneId === 'zone_5_future') {
          grantDragonSetRewards();
          updateHud();
          saveProgress(false);
          openUnit4PortalOverlay();
        } else if (state.zoneId === 'zone_4_1_customs') {
          grantEarthGodStaffReward();
          updateHud();
          saveProgress(false);
          showToast('🪄 已取得限定 T4 武器【土地神杖】！');
        } else if (state.zoneId === 'zone_4_2_law') {
          grantOrderScaleStaffReward();
          updateHud();
          saveProgress(false);
          showToast('⚖️ 已取得限定 T4 武器【守序天平杖】！');
        } else if (state.zoneId === 'zone_4_3_constitution') {
          grantEqualityShieldReward();
          updateHud();
          saveProgress(false);
          showToast('🛡️ 已取得限定 T4 盾牌【憲法平權聖盾】！');
        } else if (state.zoneId === 'zone_4_4_tax') {
          grantCivicAuraReward();
          updateHud();
          saveProgress(false);
          showToast('🏅 已取得限定光環【公民三印守護環】！');
        } else if (state.zoneId === 'zone_4_5_democracy') {
          grantFivePowerGunReward();
          updateHud();
          saveProgress(false);
          showToast('🌟 已取得限定 T4.5 神兵【五院星輝秩序槌】！');
        } else if (state.zoneId === 'zone_final_boss') {
          grantWisdomCrownReward();
          updateHud();
          saveProgress(false);
          showToast('👑 已取得限定【回歸之鑰・智慧冠冕】！');
        } else {
          showToast('✅ 本區魔王已擊敗！');
        }
        setTestMenuOpen(false);
        blurActiveControl();
      } else if (id === 'testHealCoinsBtn' && window.U3_TEST_MODE) {
        ensureTestSandboxStarted();
        state.hp = getMaxHp();
        state.coins += 500;
        state.magic = 100;
        updateHud();
        showToast('❤️ 已補滿體力、聚氣 100% 並 +500 金幣！');
        setTestMenuOpen(false);
        blurActiveControl();
      } else if (target.hasAttribute('data-test-zone') && window.U3_TEST_MODE) {
        ensureTestSandboxStarted();
        closeModal();
        const zid = target.getAttribute('data-test-zone');
        if (zid && zid !== state.zoneId) enterZone(zid, 'next');
        showToast('🧪 已切換至 ' + (getZoneDef(zid).name || zid));
        setTestMenuOpen(false);
        blurActiveControl();
      }
      else if (id === 'modalCloseBtn') closeModal();
      else if (id === 'enterHellModeBtn' || id === 'openHellFromWarpBtn') enterHellMode((state.hellTier || 0) + 1);
      else if (id === 'hellReturnHomeBtn') { closeModal(); returnToSlotHome(); }
      else if (id === 'landmarkConfirmBtn') confirmLandmarkCard();
      else if (id === 'landmarkTtsBtn' && state.activeLandmark) {
        speakText(state.activeLandmark.title + '。' + state.activeLandmark.summary + '。優點：' + state.activeLandmark.pros + '。挑戰：' + state.activeLandmark.cons);
      } else if (id === 'dialogTtsBtn' && state.dialog) speakText(state.dialog.pages[state.dialog.idx]);
      else if (id === 'magicBurstBtn' || target.closest('#hudMagicBox')) {
        triggerMagicBurst();
        blurActiveControl();
      }
      else if (id === 'audioToggleBtn') { AudioEngine.sfxEnabled = !AudioEngine.sfxEnabled; target.textContent = AudioEngine.sfxEnabled ? '🔊 音效開' : '🔇 音效關'; blurActiveControl(); }
      else if (id === 'bgmToggleBtn') {
        AudioEngine.bgmEnabled = !AudioEngine.bgmEnabled;
        target.textContent = AudioEngine.bgmEnabled ? '🎵 配樂開' : '🎵 配樂關';
        if (AudioEngine.bgmEnabled) AudioEngine.startBgm(); else AudioEngine.stopBgm();
        blurActiveControl();
      } else if (id === 'quickHealBtn' && state.started) {
        blurActiveControl();
        if (state.hp >= getMaxHp()) { showToast('❤️ 愛心已是滿值囉！'); return; }
        const isHellS = (state.hellTier || 0) > 0;
        if (isHellS) {
          const maxUses = getSupplyHealMaxPerZone();
          const used = Number(state.hellSupplyUsedInZone || 0);
          if (used >= maxUses) {
            showToast('🩸 地獄級每區限補給 ' + maxUses + ' 次！請靠走位與答題過關');
            return;
          }
          const nowS = performance.now();
          if (nowS < (state.hellSupplyCdUntil || 0)) {
            showToast('⏳ 地獄級補給冷卻中（剩餘 ' + Math.ceil((state.hellSupplyCdUntil - nowS) / 1000) + ' 秒）');
            return;
          }
          const cost = getSupplyHealCost();
          if (state.coins < cost) { showToast('🪙 金幣不足（地獄級 ' + state.hellTier + ' 補給需 ' + cost + ' 金幣）'); return; }
          const healVal = scaleHellHeal(40);
          state.coins -= cost;
          state.hellSupplyUsedInZone = used + 1;
          state.hellSupplyCdUntil = nowS + 25000;
          state.hp = Math.min(getMaxHp(), state.hp + healVal);
          AudioEngine.playPickup();
          updateHud();
          saveProgress(false);
          showToast('🔋 地獄補給 +' + healVal + ' HP（本區剩餘 ' + Math.max(0, maxUses - state.hellSupplyUsedInZone) + '/' + maxUses + ' 次，冷卻 25 秒）');
          return;
        }
        if (state.coins < 25) { showToast('🪙 金幣不足（需 25 金幣）'); return; }
        state.coins -= 25;
        state.hp = Math.min(getMaxHp(), state.hp + 40);
        AudioEngine.playPickup();
        updateHud();
        saveProgress(false);
        showToast('🔋 回復 +2 顆愛心（+40 HP）！');
      } else if (id === 'battleTtsBtn' && state.battle && state.battle.q) speakText(state.battle.q.stem);
      else if (id === 'slowReadToggleBtn' && state.battle) { state.slowReadMode = !state.slowReadMode; saveProgress(false); renderBattleOverlay(); }
      else if (id === 'battleFleeBtn' && state.battle) {
        resetCivicBattleState(state.battle.monObj, true); // 逃跑：公德循環連對與金幣加成一併清除
        if (state.battle.monObj && state.battle.monObj.iceSlowPending) {
          state.battle.monObj.slowUntil = performance.now() + 3000;
          state.battle.monObj.iceSlowPending = false;
        }
        state.invulnUntil = performance.now() + 1000;
        state.d2HydraQuizCdUntil = performance.now() + 1800;
        state.battle = null;
        renderBattleOverlay();
      } else if (id === 'useMagnifierBtn' && state.battle) {
        const b = state.battle;
        b.usedMagnifier = true;
        const wrongs = [];
        b.shuffledOpts.forEach(function (txt, idx) { if (!verifyAnswerWithHash(b.q, txt)) wrongs.push(idx); });
        b.eliminatedIdx = shuffleArray(wrongs).slice(0, 2);
        renderBattleOverlay();
      } else if (id === 'battleContinueBtn' && state.battle) {
        // 答錯後回地圖仍屬同一場戰鬥：連對已歸零，金幣加成保留至本場結算（不清除 civicCoinBonus）
        if (state.battle.monObj && state.battle.monObj.iceSlowPending) {
          state.battle.monObj.slowUntil = performance.now() + 3000;
          state.battle.monObj.iceSlowPending = false;
        }
        state.invulnUntil = performance.now() + 1500;
        state.d2HydraQuizCdUntil = performance.now() + 1800;
        state.battle = null;
        renderBattleOverlay();
      } else if (id === 'battleDefeatReviveBtn') {
        clearAllCivicBattleStates(); // 死亡復活：公德循環計數全部清除
        const pen = (state.battle && state.battle.defeatPenalty) || buildDefeatPenaltyPreview();
        if (pen.equalityGuardSaved) {
          if (!state.equalityGuardUsedZones) state.equalityGuardUsedZones = {};
          state.equalityGuardUsedZones[getEqualityGuardKey(state.zoneId, pen.deathPos ? pen.deathPos.x : state.px)] = true;
        }
        state.coins = Math.max(0, state.coins - Number(pen.coinCost || 0));
        if (state.droppedEquip) {
          const oldDrop = state.droppedEquip;
          const bossForOld = getBossForExclusiveEquip(oldDrop.eqId);
          if (bossForOld && Array.isArray(state.lostBossDrops) && state.lostBossDrops.indexOf(oldDrop.eqId) === -1) {
            state.lostBossDrops.push(oldDrop.eqId);
          }
          state.droppedEquip = null;
          showToast('💥 未撿回的【' + oldDrop.name + '】已永久遺失！' + (bossForOld ? '（可重打該區魔王重新取得）' : ''));
        }
        const zMap = window.U3_MAPS.getZoneMap(state.zoneId);
        if (pen.dropItem) {
          const dropId = pen.dropItem.id;
          const invIdx = state.inventory.indexOf(dropId);
          if (invIdx !== -1) state.inventory.splice(invIdx, 1);
          HERO_IDS.forEach(function (hid) {
            const hMap = state.heroEquipped && state.heroEquipped[hid];
            if (hMap && hMap[pen.dropItem.slot] === dropId) hMap[pen.dropItem.slot] = null;
          });
          syncActiveHeroEquippedRef();
          composeHeroSprites();
          const dp = pen.deathPos || { zoneId: state.zoneId, x: zMap.spawn.x, y: zMap.spawn.y };
          const dropZoneMap = window.U3_MAPS.getZoneMap(dp.zoneId);
          const rx = Math.round(dp.x);
          const ry = Math.round(dp.y);
          const validDropTile = window.U3_MAPS.isTileWalkable(dp.zoneId, rx, ry);
          state.droppedEquip = {
            eqId: dropId,
            name: pen.dropItem.name,
            slot: pen.dropItem.slot,
            zoneId: dp.zoneId,
            x: validDropTile ? dp.x : dropZoneMap.spawn.x,
            y: validDropTile ? dp.y : dropZoneMap.spawn.y,
            prevHeroId: (state.heroBuild && state.heroBuild.heroId) || 'zhen',
            droppedAtMs: Date.now()
          };
          showToast('💸 支付 ' + pen.coinCost + ' 🪙 復活！🎒【' + pen.dropItem.name + '】掉落在陣亡地點，快走回去撿回！');
        } else {
          showToast(pen.equalityGuardSaved ? ('🛡️ 平等守護生效：本次死亡不掉裝備！支付 ' + pen.coinCost + ' 🪙 滿心復活！') : ('💸 支付 ' + pen.coinCost + ' 🪙 滿心復活回到起點！'));
        }
        state.battle = null;
        state.enemyProjectiles = [];
        state.enemyHazards = [];
        if (typeof state.resetAnalog === 'function') state.resetAnalog();
        if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
        state.keysDown = {};
        if (state.zoneId === 'zone_final_corridor') {
          const cp = getCorridorCheckpointPos();
          state.px = cp.x;
          state.py = cp.y;
        } else {
          state.px = zMap.spawn.x;
          state.py = zMap.spawn.y;
        }
        state.hellSupplyUsedInZone = 0;
        state.hellSupplyCdUntil = 0;
        state.hellUsedFountains = {};
        state.hp = getMaxHp();
        state.invulnUntil = performance.now() + 2000;
        updateHud();
        renderBattleOverlay();
        saveProgress(true);
      } else if (id === 'copySaveCodeBtn') {
        const ta = document.getElementById('exportSaveText');
        if (ta) { ta.select(); try { navigator.clipboard.writeText(ta.value); } catch (_e) {} showToast('📋 已複製存檔碼！'); }
      } else if (id === 'doImportSaveBtn') {
        const txt = (document.getElementById('importSaveText') || {}).value;
        try {
          const imp = window.U3_SAVE.importSaveCode(
            txt,
            state.started ? state.seatNo : '',
            state.started ? state.activeSlotId : '',
            state.started ? state.pinHash : '',
            state.started ? state.classCode : ''
          );
          state.accountRecord = imp.accountRec;
          state.activeSlotId = imp.slotId;
          applySlotRecord(imp.slotRecord, imp.accountRec.seatNo, imp.accountRec.pinHash, imp.accountRec.classCode);
          window.U3_SAVE.markLoadReady();
          closeModal();
          enterGameWithCurrentState();
          saveProgress(true);
          showToast('✅ 存檔碼已匯入至 ' + imp.accountRec.classCode + ' 班座號 ' + imp.accountRec.seatNo + ' 紀錄檔 ' + imp.slotId + '！');
        } catch (err) { showToast('❌ ' + err.message); }
      } else if (id === 'teacherLoadClassBtn') {
        const inp = document.getElementById('teacherClassInput');
        const nextCc = window.U3_SAVE ? window.U3_SAVE.resolveClassCode(inp ? inp.value : '607') : '607';
        state.teacherClassCode = nextCc;
        renderModal();
      } else if (target.hasAttribute('data-teacher-class')) {
        const nextCc = window.U3_SAVE ? window.U3_SAVE.resolveClassCode(target.getAttribute('data-teacher-class')) : '607';
        state.teacherClassCode = nextCc;
        renderModal();
      } else if (id === 'teacherUnlockPinBtn') {
        handleTeacherPinUnlockAttempt();
      } else if (target.hasAttribute('data-change-pin-seat')) {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師管理密碼解鎖！'); return; }
        const seat = target.getAttribute('data-change-pin-seat');
        const tc = target.getAttribute('data-change-pin-class') || state.teacherClassCode || state.classCode || '607';
        if (!seat || !window.U3_SAVE || typeof window.U3_SAVE.updateStudentPin !== 'function') return;
        const raw = window.prompt('請為 ' + tc + ' 班座號 ' + seat + ' 輸入新的 4 位數 PIN 碼（例：1234）：', '');
        if (raw === null) return;
        const newPin = String(raw).trim();
        if (!/^\d{4}$/.test(newPin)) {
          showToast('❌ PIN 碼須為 4 位數字（例：1234）！');
          return;
        }
        window.U3_SAVE.updateStudentPin(seat, newPin, tc).then(function (res) {
          if (res && res.ok) {
            (window.__U3_LAST_STUDENTS || []).forEach(function (row) {
              if (row && row.seatNo === seat) {
                row.pinCode = newPin;
                row.pinHash = res.pinHash;
                row._recoveredPin = newPin;
              }
            });
            if (state.seatNo === seat && (state.classCode || '607') === tc) {
              state.pinHash = res.pinHash;
              state.pinCode = newPin;
              if (state.accountRecord) {
                state.accountRecord.pinHash = res.pinHash;
                state.accountRecord.pinCode = newPin;
              }
            }
            renderTeacherDashBody(window.__U3_LAST_STUDENTS || [], tc);
            showToast('✅ 已將 ' + tc + ' 班座號 ' + seat + ' 的 PIN 碼更新為 ' + newPin + '！');
          } else {
            showToast('❌ 更換 PIN 碼失敗：' + ((res && res.error) ? res.error : '請檢查網路後重試'));
          }
        });
      } else if (target.hasAttribute('data-teacher-del-seat')) {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師管理密碼解鎖！'); return; }
        const seat = target.getAttribute('data-teacher-del-seat');
        const sid = target.getAttribute('data-teacher-del-slot') || '1';
        const tc = target.getAttribute('data-teacher-del-class') || state.teacherClassCode || state.classCode || '607';
        if (!seat || !window.U3_SAVE || typeof window.U3_SAVE.teacherDeleteStudentSlot !== 'function') return;
        if (!window.confirm('確定要刪除 ' + tc + ' 班座號 ' + seat + ' 的紀錄檔 ' + sid + ' 嗎？\n（刪除前將自動備份至下方回收桶，隨時可一鍵救回）')) return;
        window.U3_SAVE.teacherDeleteStudentSlot(seat, sid, tc).then(function (res) {
          if (res && res.ok) {
            if (state.seatNo === seat && (state.classCode || '607') === tc && res.account) {
              state.accountRecord = res.account;
            }
            window.U3_SAVE.loadAllStudentsOnce(tc).then(function (students) {
              window.__U3_LAST_STUDENTS = students;
              renderTeacherDashBody(students, tc);
            });
            showToast('🗑️ 已刪除 ' + tc + ' 班座號 ' + seat + ' 紀錄檔 ' + sid + '（已備份至回收桶）');
          } else {
            showToast('❌ 刪除失敗：' + ((res && res.error) ? res.error : '請檢查網路'));
          }
        });
      } else if (target.hasAttribute('data-restore-backup-id')) {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師管理密碼解鎖！'); return; }
        const seat = target.getAttribute('data-restore-seat');
        const bkid = target.getAttribute('data-restore-backup-id');
        const tc = target.getAttribute('data-restore-class') || state.teacherClassCode || state.classCode || '607';
        if (!seat || !bkid || !window.U3_SAVE || typeof window.U3_SAVE.restoreDeletedBackup !== 'function') return;
        if (!window.confirm('確定要一鍵救回 ' + tc + ' 班座號 ' + seat + ' 的已刪除角色嗎？')) return;
        window.U3_SAVE.restoreDeletedBackup(seat, bkid, tc).then(function (res) {
          if (res && res.ok) {
            if (state.seatNo === seat && (state.classCode || '607') === tc && res.account) {
              state.accountRecord = res.account;
            }
            window.U3_SAVE.loadAllStudentsOnce(tc).then(function (students) {
              window.__U3_LAST_STUDENTS = students;
              renderTeacherDashBody(students, tc);
            });
            showToast('♻️ 已成功救回 ' + tc + ' 班座號 ' + seat + ' 並還原至紀錄檔 ' + (res.slotId || '') + '！');
          } else {
            showToast('❌ 救回失敗：' + ((res && res.error) ? res.error : '請檢查網路'));
          }
        });
      } else if (target.hasAttribute('data-grant-coins-seat')) {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師管理密碼解鎖！'); return; }
        const seat = target.getAttribute('data-grant-coins-seat');
        const sid = target.getAttribute('data-grant-coins-slot') || '1';
        const tc = target.getAttribute('data-grant-coins-class') || state.teacherClassCode || state.classCode || '607';
        const curCoins = Number(target.getAttribute('data-grant-coins-cur') || 0);
        if (seat) openTeacherCoinGrantPanel(seat, sid, tc, curCoins);
      } else if (target.hasAttribute('data-grant-preset')) {
        const inp = document.getElementById('teacherGrantAmountInput');
        if (inp) inp.value = String(Number(target.getAttribute('data-grant-preset') || 0));
      } else if (id === 'closeTeacherGrantBtn') {
        const box = document.getElementById('teacherGrantBox');
        if (box) box.innerHTML = '';
      } else if (id === 'confirmTeacherGrantBtn') {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師管理密碼解鎖！'); return; }
        const seat = target.getAttribute('data-seat');
        const sid = target.getAttribute('data-slot') || '1';
        const tc = target.getAttribute('data-class') || state.teacherClassCode || state.classCode || '607';
        const amtInp = document.getElementById('teacherGrantAmountInput');
        const rsnInp = document.getElementById('teacherGrantReasonInput');
        const amount = Math.floor(Number(amtInp ? amtInp.value : 0));
        const reason = String(rsnInp ? rsnInp.value : '').trim() || '教師補償';
        if (!isFinite(amount) || amount < 1 || amount > 999999) {
          showToast('❌ 補償金幣須為 1 ～ 999,999 之間的整數！');
          return;
        }
        if (!window.U3_SAVE || typeof window.U3_SAVE.teacherGrantCoins !== 'function') return;
        if (!window.confirm('確定要補償 ' + tc + ' 班座號 ' + seat + '（紀錄檔 ' + sid + '）+' + amount.toLocaleString('zh-TW') + ' 知識金幣嗎？\n原因：' + reason)) return;
        target.disabled = true;
        target.textContent = '⏳ 發放中…';
        window.U3_SAVE.teacherGrantCoins(seat, sid, amount, reason, tc).then(function (res) {
          if (res && res.ok) {
            if (state.seatNo === seat && (state.classCode || '607') === tc) {
              if (res.account) state.accountRecord = res.account;
              if (state.started && String(state.activeSlotId || '1') === sid) {
                state.coins = res.afterCoins;
                updateHud();
              }
            }
            window.U3_SAVE.loadAllStudentsOnce(tc).then(function (students) {
              window.__U3_LAST_STUDENTS = students;
              renderTeacherDashBody(students, tc);
              loadAndRenderStudentAuditPanel(seat, tc);
            });
            showToast('🎁 已發放補償金幣給 ' + tc + ' 班座號 ' + seat + '（檔' + sid + '）：+' + amount.toLocaleString('zh-TW') + ' 🪙（' + res.beforeCoins.toLocaleString('zh-TW') + ' → ' + res.afterCoins.toLocaleString('zh-TW') + '）');
          } else {
            target.disabled = false;
            target.textContent = '✅ 確認發放補償金幣';
            showToast('❌ 補償發放失敗：' + ((res && res.error) ? res.error : '請檢查網路'));
          }
        });
      } else if (target.hasAttribute('data-audit-seat')) {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師管理密碼解鎖！'); return; }
        const seat = target.getAttribute('data-audit-seat');
        const tc = target.getAttribute('data-audit-class') || state.teacherClassCode || state.classCode || '607';
        if (seat) loadAndRenderStudentAuditPanel(seat, tc);
      } else if (id === 'closeTeacherAuditBtn') {
        const box = document.getElementById('teacherAuditBox');
        if (box) box.innerHTML = '';
      } else if (target.hasAttribute('data-restore-snap-id')) {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師管理密碼解鎖！'); return; }
        const seat = target.getAttribute('data-restore-snap-seat');
        const snapId = target.getAttribute('data-restore-snap-id');
        const tc = target.getAttribute('data-restore-snap-class') || state.teacherClassCode || state.classCode || '607';
        if (!seat || !snapId || !window.U3_SAVE || typeof window.U3_SAVE.restoreStudentSnapshot !== 'function') return;
        if (!window.confirm('確定要將 ' + tc + ' 班座號 ' + seat + ' 的雲端進度還原為這份快照嗎？\n（還原前會先將目前進度自動另存一份「還原前備份」，隨時可復原）')) return;
        window.U3_SAVE.restoreStudentSnapshot(seat, snapId, tc).then(function (res) {
          if (res && res.ok) {
            if (state.seatNo === seat && (state.classCode || '607') === tc && res.account) {
              state.accountRecord = res.account;
            }
            window.U3_SAVE.loadAllStudentsOnce(tc).then(function (students) {
              window.__U3_LAST_STUDENTS = students;
              renderTeacherDashBody(students, tc);
              loadAndRenderStudentAuditPanel(seat, tc);
            });
            showToast('♻️ 已成功還原 ' + tc + ' 班座號 ' + seat + ' 的快照進度！');
          } else {
            showToast('❌ 還原快照失敗：' + ((res && res.error) ? res.error : '請檢查網路'));
          }
        });
      } else if (id === 'teacherHidePinBtn') {
        state.teacherPinUnlocked = false;
        state.teacherPinError = '';
        const bar = document.getElementById('teacherPinBar');
        if (bar) bar.outerHTML = buildTeacherPinBarHtml();
        const tc = state.teacherClassCode || state.classCode || '607';
        renderTeacherDashBody(window.__U3_LAST_STUDENTS || [], tc);
        showToast('🔒 已隱藏學生 PIN 碼');
      } else if (id === 'exportCsvBtn') {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師 PIN 碼解鎖後再下載！'); return; }
        try {
          const tc = state.teacherClassCode || state.classCode || '607';
          const csv = window.U3_SAVE.exportClassCsv(window.__U3_LAST_STUDENTS || [], tc, !!state.teacherPinUnlocked);
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = tc + '班_社會勇者傳說_進度與知識準確率.csv';
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
          showToast('📥 已匯出全班 CSV 進度與準確率表！');
        } catch (err) {
          showToast('❌ 匯出失敗：' + (err && err.message ? err.message : String(err)));
        }
      } else if (id === 'openLiveReportBtn') {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師 PIN 碼解鎖後再檢視！'); return; }
        const tc = state.teacherClassCode || state.classCode || '607';
        try { sessionStorage.setItem('u3_report_unlocked', '1'); } catch (_err) {}
        window.open('report.html?class=' + encodeURIComponent(tc), '_blank', 'noopener');
      } else if (id === 'exportReportBtn') {
        if (!state.teacherPinUnlocked) { showToast('🔐 請先輸入教師 PIN 碼解鎖後再下載！'); return; }
        try {
          const tc = state.teacherClassCode || state.classCode || '607';
          const html = window.U3_SAVE.exportClassDiagnosticHtml(window.__U3_LAST_STUDENTS || [], tc, !!state.teacherPinUnlocked);
          const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = tc + '班_社會勇者傳說_學習診斷報告書.html';
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
          showToast('📄 已下載學習診斷報告書，點開即可直接列印或另存 PDF！');
        } catch (err) {
          showToast('❌ 匯出失敗：' + (err && err.message ? err.message : String(err)));
        }
      } else if (id === 'dismissPortraitOverlayBtn') document.body.classList.add('allow-portrait-preview');
      else if (id === 'tryLandscapeLockBtn') {
        if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
        document.body.classList.add('allow-portrait-preview');
      } else if (target.hasAttribute('data-opt-idx')) handleBattleAnswer(Number(target.getAttribute('data-opt-idx')));
      else if (target.hasAttribute('data-buy-id')) {
        const eq = getEquipDef(target.getAttribute('data-buy-id'));
        if (eq && eq.requiresFinalClear && !hasClearedFinalBoss()) {
          showToast('🔒 須先擊敗最終魔王「暗黑知識」後才能解鎖購買！');
          return;
        }
        if (eq && !eq.bossDropOnly && state.coins >= eq.price) {
          syncActiveHeroEquippedRef();
          const curHeroId = (state.heroBuild && state.heroBuild.heroId) || 'zhen';
          const holder = getEquipHolder(eq.id);
          state.coins -= eq.price;
          if (state.inventory.indexOf(eq.id) === -1) state.inventory.push(eq.id);
          if (!holder || holder === curHeroId) {
            if (window.U3_TEST_MODE && state.inventory.indexOf(eq.id) === -1) {
            state.inventory.push(eq.id);
          }
          state.equipped[eq.slot] = eq.id;
            state.hp = Math.min(getMaxHp(), state.hp + Number(eq.hpBonus || 0));
          }
          composeHeroSprites();
          maybeToastSetChange();
          AudioEngine.playVictory();
          updateHud();
          saveProgress(true);
          renderModal();
        }
      } else if (target.hasAttribute('data-switch-hero-id')) {
        const nextId = target.getAttribute('data-switch-hero-id');
        const nextHero = getHeroList().find(function (h) { return h.id === nextId; });
        if (nextHero && state.heroBuild && state.heroBuild.heroId !== nextHero.id) {
          state.heroBuild.heroId = nextHero.id;
          syncActiveHeroEquippedRef();
          state.hp = Math.min(getMaxHp(), state.hp);
          composeHeroSprites();
          AudioEngine.playCursor();
          updateHud();
          saveProgress(true);
          renderModal();
          showToast('⚔️ 已切換為「' + (nextHero.fullName || nextHero.name) + '」出戰！');
        }
      } else if (target.hasAttribute('data-equip-id')) {
        const eq = getEquipDef(target.getAttribute('data-equip-id'));
        if (eq) {
          syncActiveHeroEquippedRef();
          const curHeroId = (state.heroBuild && state.heroBuild.heroId) || 'zhen';
          const holder = getEquipHolder(eq.id);
          if (holder && holder !== curHeroId) {
            showToast('🔒 此裝備目前由「' + getHeroShortName(holder) + '」穿戴中，須先卸下才能裝備！');
            return;
          }
          if (window.U3_TEST_MODE && state.inventory.indexOf(eq.id) === -1) {
            state.inventory.push(eq.id);
          }
          state.equipped[eq.slot] = eq.id;
          state.hp = Math.min(getMaxHp(), state.hp);
          composeHeroSprites();
          maybeToastSetChange();
          AudioEngine.playCursor();
          updateHud();
          saveProgress(true);
          renderModal();
        }
      } else if (target.hasAttribute('data-locked-eq-id')) {
        const lHolder = target.getAttribute('data-locked-holder');
        showToast('🔒 此裝備目前由「' + getHeroShortName(lHolder || '') + '」穿戴中，須先卸下才能裝備！');
      } else if (target.hasAttribute('data-unequip-id') || target.hasAttribute('data-unequip-slot')) {
        syncActiveHeroEquippedRef();
        const uId = target.getAttribute('data-unequip-id');
        const uSlot = target.getAttribute('data-unequip-slot');
        const eq = uId ? getEquipDef(uId) : null;
        if (eq && state.equipped[eq.slot] === eq.id) {
          state.equipped[eq.slot] = null;
          if (eq.slot === 'aura') { state.rockShield = false; state.rockShieldReadyMs = 0; }
          state.hp = Math.min(getMaxHp(), state.hp);
          composeHeroSprites();
          maybeToastSetChange();
          AudioEngine.playCursor();
          updateHud();
          saveProgress(true);
          renderModal();
        } else if (uSlot && state.equipped[uSlot]) {
          state.equipped[uSlot] = null;
          state.hp = Math.min(getMaxHp(), state.hp);
          composeHeroSprites();
          AudioEngine.playCursor();
          updateHud();
          saveProgress(true);
          renderModal();
        }
      } else if (target.hasAttribute('data-shop-tab')) { state.shopTab = target.getAttribute('data-shop-tab') || 'weapon'; AudioEngine.playCursor(); renderModal(); }
      else if (target.hasAttribute('data-shop-owned')) { state.shopOwnedFilter = target.getAttribute('data-shop-owned') || 'all'; AudioEngine.playCursor(); renderModal(); }
      else if (target.hasAttribute('data-codex-tab')) { state.modalTab = target.getAttribute('data-codex-tab'); renderModal(); }
      else if (target.hasAttribute('data-warp-zone')) {
        const zid = target.getAttribute('data-warp-zone');
        if (!isWarpZoneUnlocked(zid) && zid !== state.zoneId) {
          showToast('🔒 須先在本輪擊敗該地圖魔王，才會點亮此傳送點！');
          return;
        }
        closeModal();
        if (zid !== state.zoneId) enterZone(zid, 'next');
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && ev.target && ev.target.id === 'guestAdminCodeInput') {
        ev.preventDefault();
        handleGuestAdminUnlockAttempt();
      }
    });

    document.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'guestAdminSearchInput') {
        const pos = ev.target.selectionStart || 0;
        state.guestAdminQuery = ev.target.value || '';
        renderModal();
        const nextInp = document.getElementById('guestAdminSearchInput');
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos, pos); } catch (_e) {}
        }
      }
    });

    document.getElementById('dialogBox').addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest('.dialog-controls')) return;
      advanceDialog();
    });
    const modalContentEl = document.getElementById('modalContent');
    if (modalContentEl) {
      modalContentEl.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && ev.target && ev.target.id === 'teacherAdminPinInput') {
          ev.preventDefault();
          handleTeacherPinUnlockAttempt();
        }
      });
    }
  }

  function ensureTestSandboxStarted() {
    if (!window.U3_TEST_MODE) return;
    closeOpeningVideo();
    if (state.started) {
      closeWorldIntro();
      closeUnit4PortalOverlay();
      closeModal();
      return;
    }
    state.classCode = 'TEST';
    state.teacherClassCode = '607';
    state.seatNo = '99';
    state.pinHash = '';
    state.pinCode = '';
    state.activeSlotId = '1';
    if (window.U3_SAVE) {
      state.accountRecord = window.U3_SAVE.createEmptyAccount('99', '', 'TEST');
      window.U3_SAVE.markLoadReady();
    }
    state.heroBuild = { heroId: 'zhen', stats: { pAtk: 6, pHp: 6, pFocus: 4, pLuck: 4 }, buildLocked: true, lockedAt: Date.now() };
    state.level = 10;
    state.exp = 0;
    state.coins = 999;
    state.magic = 0;
    state.zoneId = 'zone_1_energy';
    state.px = 2;
    state.py = 4;
    state.heroEquipped = createDefaultHeroEquipped();
    syncActiveHeroEquippedRef();
    state.inventory = [];
    state.defeatedBosses = [];
    state.openedChests = [];
    state.droppedEquip = null;
    state.lostBossDrops = [];
    state.equalityGuardUsedZones = {};
    state.readLandmarks = {};
    state.questionStats = {};
    state.hp = getMaxHp();
    enterGameWithCurrentState();
    closeWorldIntro();
  }

  /* ---------- 初始化與 60fps 主迴圈 ---------- */
  function hideSessionKickBanner() {
    const banner = document.getElementById('sessionKickBanner');
    if (banner) banner.classList.add('hidden');
  }

  function forceAutoLogoutForSessionConflict(reason, cloudSessionId, cloudDevice) {
    if (window.U3_SAVE && window.U3_SAVE.stopSessionGuard) window.U3_SAVE.stopSessionGuard();
    if (window.U3_SAVE && window.U3_SAVE.stopAutoSaveLoop) window.U3_SAVE.stopAutoSaveLoop();
    state.keysDown = {};
    if (typeof state.resetAnalog === 'function') state.resetAnalog();
    if (typeof state.resetSkillAim === 'function') state.resetSkillAim();
    if (typeof closeModal === 'function') closeModal();
    if (typeof closeWorldIntro === 'function') closeWorldIntro();
    if (typeof closeUnit4PortalOverlay === 'function') closeUnit4PortalOverlay();
    if (typeof clearSlotResetTimer === 'function') clearSlotResetTimer();
    const drawer = document.getElementById('mobileMenuDrawer');
    if (drawer) drawer.classList.add('hidden');
    const menuBtn = document.getElementById('mobileMenuBtn');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    const dialogBox = document.getElementById('dialogBox');
    if (dialogBox) dialogBox.classList.add('hidden');
    const ov = document.getElementById('sessionConflictOverlay');
    if (ov) ov.classList.add('hidden');

    state.sessionLocked = false;
    state.started = false;
    state.accountRecord = null;
    state.seatNo = '';
    state.pinHash = '';
    state.pinCode = '';
    state.activeSlotId = '1';
    state.pendingResetAction = null;
    const pinEl = document.getElementById('playerPinInput');
    if (pinEl) pinEl.value = '';

    const titleOv = document.getElementById('titleOverlay');
    if (titleOv) titleOv.classList.remove('hidden');
    showTitlePane('loginStepPane');

    const sid = String(cloudSessionId || '');
    const devLabel = String(cloudDevice || '').trim();
    let msg = '';
    if (sid.indexOf('teacher_grant_') === 0) {
      msg = '🎁 老師已發放補償金幣至您的雲端紀錄，本機已自動登出以確保入帳成功；請重新輸入座號與 PIN 碼登入領取！';
    } else if (sid.indexOf('teacher_restore_') === 0) {
      msg = '♻️ 老師已為您還原雲端進度快照，本機已自動登出以保護最新進度；請重新輸入座號與 PIN 碼登入！';
    } else if (reason === 'same_browser_tab') {
      msg = '🚪 此帳號已在同一瀏覽器的另一個分頁登入，本分頁已自動安全登出以防進度衝突；若要在此繼續，請重新登入。';
    } else {
      msg = '🚪 您的帳號已在其他裝置' + (devLabel ? ('（' + devLabel + '）') : '') + '登入（或雲端已有更新進度），本機已自動安全登出以保護進度；若要在此裝置繼續，請重新輸入座號與 PIN 碼登入。';
    }
    const banner = document.getElementById('sessionKickBanner');
    const bannerText = document.getElementById('sessionKickBannerText');
    if (bannerText) bannerText.textContent = msg;
    if (banner) banner.classList.remove('hidden');
    showToast('🚪 本機已自動安全登出，請重新登入以讀取最新雲端進度');
  }

  function showSessionConflictModal(reason, cloudSessionId, cloudDevice) {
    forceAutoLogoutForSessionConflict(reason, cloudSessionId, cloudDevice);
  }

  function init() {
    const closeKickBtn = document.getElementById('closeSessionKickBannerBtn');
    if (closeKickBtn) {
      closeKickBtn.addEventListener('click', hideSessionKickBanner);
    }
    let lastWakeVerifyMs = 0;
    function checkCloudSessionOnWakeup() {
      const now = Date.now();
      if (now - lastWakeVerifyMs < 3000) return;
      if (!document.hidden && state.seatNo && !state.sessionLocked && window.U3_SAVE && window.U3_SAVE.verifyCloudSessionNow) {
        lastWakeVerifyMs = now;
        window.U3_SAVE.verifyCloudSessionNow(state.seatNo, state.classCode);
      }
    }
    document.addEventListener('visibilitychange', checkCloudSessionOnWakeup);
    window.addEventListener('focus', checkCloudSessionOnWakeup);
    window.addEventListener('pageshow', checkCloudSessionOnWakeup);
    const reloadLatestBtn = document.getElementById('reloadLatestCloudBtn');
    if (reloadLatestBtn) {
      reloadLatestBtn.addEventListener('click', function () {
        if (!state.seatNo || !window.U3_SAVE) return;
        reloadLatestBtn.disabled = true;
        reloadLatestBtn.textContent = '⏳ 正在同步最新進度…';
        window.U3_SAVE.loadStudentStateOnce(state.seatNo, state.classCode, { preferCloud: true }).then(function (res) {
          reloadLatestBtn.disabled = false;
          reloadLatestBtn.textContent = '🔄 載入最新進度並繼續玩';
          const ov = document.getElementById('sessionConflictOverlay');
          if (ov) ov.classList.add('hidden');
          state.sessionLocked = false;
          const acc = res && res.record ? res.record : state.accountRecord;
          if (acc) state.accountRecord = acc;
          if (window.U3_SAVE.claimActiveSession) {
            window.U3_SAVE.claimActiveSession(state.seatNo, state.classCode, showSessionConflictModal);
          }
          const activeSlot = acc && acc.slots && state.activeSlotId ? acc.slots[state.activeSlotId] : null;
          if (state.started && activeSlot) {
            applySlotRecord(activeSlot, state.seatNo, state.pinHash, state.classCode);
            window.U3_SAVE.markLoadReady();
            enterGameWithCurrentState();
            showToast('✅ 已成功載入最新雲端進度！');
          } else {
            showTitlePane('slotSelectStepPane');
            renderSlotSelectUI();
            showToast('✅ 已同步最新雲端紀錄！');
          }
        });
      });
    }
    const conflictLogoutBtn = document.getElementById('conflictLogoutBtn');
    if (conflictLogoutBtn) {
      conflictLogoutBtn.addEventListener('click', function () {
        const ov = document.getElementById('sessionConflictOverlay');
        if (ov) ov.classList.add('hidden');
        state.sessionLocked = false;
        state.started = false;
        if (window.U3_SAVE && window.U3_SAVE.stopSessionGuard) window.U3_SAVE.stopSessionGuard();
        if (window.U3_SAVE && window.U3_SAVE.stopAutoSaveLoop) window.U3_SAVE.stopAutoSaveLoop();
        state.accountRecord = null;
        state.seatNo = '';
        state.pinHash = '';
        state.pinCode = '';
        const titleOv = document.getElementById('titleOverlay');
        if (titleOv) titleOv.classList.remove('hidden');
        showTitlePane('loginStepPane');
      });
    }
    try {
      const ua = navigator.userAgent || '';
      const isIphone = /iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 && window.innerWidth <= 719);
      if (isIphone && !window.navigator.standalone && document.body) {
        document.body.classList.add('is-ios-safari');
      }
    } catch (_e) {}
    preloadAllArt();
    setupControls();

    const params = new URLSearchParams(window.location.search);
    const paramClass = params.get('class') && window.U3_SAVE ? window.U3_SAVE.normalizeClassCode(params.get('class')) : '';
    const initClass = paramClass || (window.U3_SAVE ? window.U3_SAVE.getLastClass() : '607') || '607';
    state.classCode = initClass;
    state.teacherClassCode = initClass;
    const classInput = document.getElementById('playerClassInput');
    if (classInput) classInput.value = initClass;
    const badge = document.getElementById('coverClassBadge');
    if (badge) badge.textContent = initClass + ' 班專屬';

    const lastSeat = window.U3_SAVE ? window.U3_SAVE.getLastSeat() : '';
    if (lastSeat) {
      const seatInput = document.getElementById('playerSeatInput');
      if (seatInput) seatInput.value = lastSeat;
    }
    const lastGuest = (window.U3_SAVE && typeof window.U3_SAVE.getLastGuestId === 'function') ? window.U3_SAVE.getLastGuestId() : '';
    if (lastGuest) {
      const guestInput = document.getElementById('playerGuestInput');
      if (guestInput) guestInput.value = lastGuest;
    }

    if (params.get('mode') === 'guest') setLoginMode('guest');
    else setLoginMode('class');
    if (params.get('mode') === 'teacher') openModal('teacher');
    startOpeningVideo(true);

    let lastMs = performance.now();
    function loop(nowMs) {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (nowMs - lastMs) / 1000));
      lastMs = nowMs;
      if (state.started) {
        try {
          updateWorld(dt, nowMs);
          drawScene(nowMs);
        } catch (err) {
          console.error('[U3 Loop Error]', err);
        }
      }
    }
    requestAnimationFrame(loop);
  }

  window.U3_GET_HERO_ID = function () {
    return state.heroBuild && state.heroBuild.heroId;
  };

  window.U3_GET_HERO_POS = function () {
    return { x: state.px, y: state.py, zoneId: state.zoneId, dir: state.dir };
  };

  window.U3_GET_BOSS_SHIELD = function () {
    return getBossShieldStatus();
  };

  window.U3_GET_MONSTER_METRICS = function () {
    return state.zoneMonsters.map(function (m) {
      return {
        id: m.def && m.def.id,
        isBoss: !!m.isBoss,
        defeated: !!m.defeated,
        drawSize: getMonsterDrawSize(m),
        meleeRadius: getMonsterMeleeRadius(m),
        projRadius: getMonsterProjRadius(m),
        giantBoss: isGiantBossMonster(m),
        contactDist: getMonsterContactDist(m),
        civicStreak: m.civicStreak || 0,
        civicCoinBonus: !!m.civicCoinBonus,
        x: m.x,
        y: m.y
      };
    });
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
