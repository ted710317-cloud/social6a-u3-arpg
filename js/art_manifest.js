(function () {
  'use strict';

  function buildZoneTileset(zoneId) {
    return {
      ground_0: 'assets/tiles/' + zoneId + '_ground_0.png',
      ground_1: 'assets/tiles/' + zoneId + '_ground_1.png',
      ground_2: 'assets/tiles/' + zoneId + '_ground_2.png',
      path: 'assets/tiles/' + zoneId + '_path.png',
      wall_top: 'assets/tiles/' + zoneId + '_wall_top.png',
      wall_face: 'assets/tiles/' + zoneId + '_wall_face.png',
      water_0: 'assets/tiles/' + zoneId + '_water_0.png',
      water_1: 'assets/tiles/' + zoneId + '_water_1.png',
      bridge: 'assets/tiles/' + zoneId + '_bridge.png',
      tree: 'assets/tiles/' + zoneId + '_tree.png',
      portal: 'assets/tiles/' + zoneId + '_portal.png',
      stall: 'assets/tiles/' + zoneId + '_stall.png',
    };
  }

  /**
   * 國小六上社會第三單元《迎向科技發展新挑戰》薩爾達 2.0 美術資產清單
   * 延續《田園詩勇者傳》192×192 HD 16-bit 像素畫風，涵蓋紙娃娃圖層、9 組 NPC、15 隻怪物、14 座地標、5 區像素磚片與互動物件。
   */
  window.U3_ART = {
    SPRITE_SIZE: 192,
    TILE_SIZE: 80,
    ANCHOR: { x: 96, y: 168 },
    DIRECTIONS: ['down', 'up', 'right'],

    PORTRAITS: {
      zhen: 'assets/portraits/hero-zhen-portrait.png',
      boy: 'assets/portraits/hero-boy-portrait.png',
      girl: 'assets/portraits/hero-girl-portrait.png',
    },

    HERO_BODIES: {
      zhen: {
        name: '朕老師',
        down: 'assets/sprites/heroes/zhen-down.png',
        up: 'assets/sprites/heroes/zhen-up.png',
        right: 'assets/sprites/heroes/zhen-right.png',
      },
      boy: {
        name: '男學生・阿凱',
        down: 'assets/sprites/heroes/boy-down.png',
        up: 'assets/sprites/heroes/boy-up.png',
        right: 'assets/sprites/heroes/boy-right.png',
      },
      girl: {
        name: '女學生・小晴',
        down: 'assets/sprites/heroes/girl-down.png',
        up: 'assets/sprites/heroes/girl-up.png',
        right: 'assets/sprites/heroes/girl-right.png',
      },
    },

    EQUIP_LAYERS: {
      eq_head_ar: {
        slot: 'head',
        layer: 2,
        down: 'assets/sprites/equip/eq_head_ar-down.png',
        up: 'assets/sprites/equip/eq_head_ar-up.png',
        right: 'assets/sprites/equip/eq_head_ar-right.png',
      },
      eq_wpn_ai_saber: {
        slot: 'weapon',
        layer: 3,
        down: 'assets/sprites/equip/eq_wpn_ai_saber-down.png',
        up: 'assets/sprites/equip/eq_wpn_ai_saber-up.png',
        right: 'assets/sprites/equip/eq_wpn_ai_saber-right.png',
      },
      eq_wpn_magnifier: {
        slot: 'weapon',
        layer: 3,
        down: 'assets/sprites/equip/eq_wpn_magnifier-down.png',
        up: 'assets/sprites/equip/eq_wpn_magnifier-up.png',
        right: 'assets/sprites/equip/eq_wpn_magnifier-right.png',
      },
      eq_off_shield: {
        slot: 'offhand',
        layer: 4,
        down: 'assets/sprites/equip/eq_off_shield-down.png',
        up: 'assets/sprites/equip/eq_off_shield-up.png',
        right: 'assets/sprites/equip/eq_off_shield-right.png',
      },
      eq_cape_ethics: {
        slot: 'cape',
        layer: 0,
        down: 'assets/sprites/equip/eq_cape_ethics-down.png',
        up: 'assets/sprites/equip/eq_cape_ethics-up.png',
        right: 'assets/sprites/equip/eq_cape_ethics-right.png',
      },
      eq_aura_drone: {
        slot: 'aura',
        layer: 4,
        down: 'assets/sprites/equip/eq_aura_drone-down.png',
        up: 'assets/sprites/equip/eq_aura_drone-up.png',
        right: 'assets/sprites/equip/eq_aura_drone-right.png',
      },
    },

    NPC_SPRITES: {
      npc_supplier: 'assets/sprites/npcs/npc_supplier.png',
      npc_guard: 'assets/sprites/npcs/npc_guard.png',
      npc_farmer: 'assets/sprites/npcs/npc_farmer.png',
      npc_herdboy: 'assets/sprites/npcs/npc_herdboy.png',
      npc_child: 'assets/sprites/npcs/npc_child.png',
      npc_friend: 'assets/sprites/npcs/npc_friend.png',
      npc_wife: 'assets/sprites/npcs/npc_wife.png',
      hero_dufu: 'assets/sprites/npcs/hero_dufu.png',
      hero_meng: 'assets/sprites/npcs/hero_meng.png',
    },

    NPC_PORTRAITS: {
      npc_supplier: 'assets/portraits/npc-supplier-portrait.png',
      npc_guard: 'assets/portraits/npc-guard-portrait.png',
      npc_farmer: 'assets/portraits/npc-farmer-portrait.png',
      npc_herdboy: 'assets/portraits/npc-herdboy-portrait.png',
      npc_child: 'assets/portraits/npc-child-portrait.png',
      npc_friend: 'assets/portraits/npc-friend-portrait.png',
      npc_wife: 'assets/portraits/npc-wife-portrait.png',
      hero_dufu: 'assets/portraits/hero-dufu-portrait.png',
      hero_meng: 'assets/portraits/hero-meng-portrait.png',
    },

    LANDMARK_SPRITES: {
      lm_hydro: 'assets/sprites/landmarks/lm_hydro.png',
      lm_thermal: 'assets/sprites/landmarks/lm_thermal.png',
      lm_nuclear: 'assets/sprites/landmarks/lm_nuclear.png',
      lm_green_energy: 'assets/sprites/landmarks/lm_green_energy.png',
      lm_dolly: 'assets/sprites/landmarks/lm_dolly.png',
      lm_ferret: 'assets/sprites/landmarks/lm_ferret.png',
      lm_biotech_lab: 'assets/sprites/landmarks/lm_biotech_lab.png',
      lm_factcheck: 'assets/sprites/landmarks/lm_factcheck.png',
      lm_echo_tower: 'assets/sprites/landmarks/lm_echo_tower.png',
      lm_vault: 'assets/sprites/landmarks/lm_vault.png',
      lm_cc_museum: 'assets/sprites/landmarks/lm_cc_museum.png',
      lm_ai_terminal: 'assets/sprites/landmarks/lm_ai_terminal.png',
      lm_ewaste: 'assets/sprites/landmarks/lm_ewaste.png',
      lm_digital_detox: 'assets/sprites/landmarks/lm_digital_detox.png',
    },

    MONSTER_SPRITES: {
      mon_power_slime: 'assets/sprites/monsters/mon_power_slime.png',
      mon_carbon_smog: 'assets/sprites/monsters/mon_carbon_smog.png',
      boss_energy_golem: 'assets/sprites/monsters/boss_energy_golem.png',
      mon_gene_vine: 'assets/sprites/monsters/mon_gene_vine.png',
      mon_food_monster: 'assets/sprites/monsters/mon_food_monster.png',
      boss_biotech_golem: 'assets/sprites/monsters/boss_biotech_golem.png',
      mon_fake_bat: 'assets/sprites/monsters/mon_fake_bat.png',
      mon_clickbait_crow: 'assets/sprites/monsters/mon_clickbait_crow.png',
      boss_clickfarm_hydra: 'assets/sprites/monsters/boss_clickfarm_hydra.png',
      mon_phishing_goblin: 'assets/sprites/monsters/mon_phishing_goblin.png',
      mon_deepfake_chameleon: 'assets/sprites/monsters/mon_deepfake_chameleon.png',
      boss_ai_core: 'assets/sprites/monsters/boss_ai_core.png',
      mon_ewaste_golem: 'assets/sprites/monsters/mon_ewaste_golem.png',
      mon_screen_ghost: 'assets/sprites/monsters/mon_screen_ghost.png',
      boss_tech_dragon: 'assets/sprites/monsters/boss_tech_dragon.png',
    },

    MONSTER_PORTRAITS: {
      mon_power_slime: 'assets/portraits/mon_power_slime-portrait.png',
      mon_carbon_smog: 'assets/portraits/mon_carbon_smog-portrait.png',
      boss_energy_golem: 'assets/portraits/boss_energy_golem-portrait.png',
      mon_gene_vine: 'assets/portraits/mon_gene_vine-portrait.png',
      mon_food_monster: 'assets/portraits/mon_food_monster-portrait.png',
      boss_biotech_golem: 'assets/portraits/boss_biotech_golem-portrait.png',
      mon_fake_bat: 'assets/portraits/mon_fake_bat-portrait.png',
      mon_clickbait_crow: 'assets/portraits/mon_clickbait_crow-portrait.png',
      boss_clickfarm_hydra: 'assets/portraits/boss_clickfarm_hydra-portrait.png',
      mon_phishing_goblin: 'assets/portraits/mon_phishing_goblin-portrait.png',
      mon_deepfake_chameleon: 'assets/portraits/mon_deepfake_chameleon-portrait.png',
      boss_ai_core: 'assets/portraits/boss_ai_core-portrait.png',
      mon_ewaste_golem: 'assets/portraits/mon_ewaste_golem-portrait.png',
      mon_screen_ghost: 'assets/portraits/mon_screen_ghost-portrait.png',
      boss_tech_dragon: 'assets/portraits/boss_tech_dragon-portrait.png',
    },

    TILESETS: {
      zone_1_energy: buildZoneTileset('zone_1_energy'),
      zone_2_biotech: buildZoneTileset('zone_2_biotech'),
      zone_3_media: buildZoneTileset('zone_3_media'),
      zone_4_ai_sec: buildZoneTileset('zone_4_ai_sec'),
      zone_5_future: buildZoneTileset('zone_5_future'),
    },

    PROP_SPRITES: {
      bush: 'assets/sprites/props/bush.png',
      crate: 'assets/sprites/props/crate.png',
      chest_closed: 'assets/sprites/props/chest_closed.png',
      chest_open: 'assets/sprites/props/chest_open.png',
      heart_full: 'assets/sprites/props/heart_full.png',
      heart_half: 'assets/sprites/props/heart_half.png',
      coin_0: 'assets/sprites/props/coin_0.png',
      coin_1: 'assets/sprites/props/coin_1.png',
    },

    WEAPON_SWING_SPRITES: {
      starter: 'assets/sprites/weapons/wpn_starter_sword.png',
      eq_wpn_ai_saber: 'assets/sprites/weapons/wpn_ai_saber.png',
      eq_wpn_magnifier: 'assets/sprites/weapons/wpn_magnifier.png',
    },
  };
})();
