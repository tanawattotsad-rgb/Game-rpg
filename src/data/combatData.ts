import type {
  CharacterClassId,
  CombatSkillDefinition,
  DamageCalculationResult,
  MapId,
  MonsterDefinition,
  MonsterId,
} from '../types/rpg';

export const MONSTER_INTERACT_RADIUS = 1.65;

export const MONSTERS: MonsterDefinition[] = [
  {
    id: 'slime',
    nameThai: 'สไลม์มรกต',
    nameEnglish: 'Slime',
    titleThai: 'อสูรวุ้นแห่งทุ่งหญ้า',
    difficulty: 'Easy',
    recommendedLevel: 1,
    maxHp: 165,
    atk: 28,
    def: 10,
    expReward: 35,
    goldReward: 25,
    dropItemId: 'pot-hp-small',
    materialDrop: {itemId: 'mat-forge-stone', quantity: 1},
    zoneNameThai: 'ลานหญ้าใต้หมู่บ้าน',
    spawnX: 10,
    spawnY: 15,
    accentHex: '#2EE59D',
    descriptionThai:
      'มอนสเตอร์เริ่มต้นที่เคลื่อนไหวตามจังหวะชัดเจน เหมาะสำหรับฝึกคอมโบสกิลและเก็บ HP Potion',
    attackPatterns: [
      {
        id: 'slime-bounce',
        nameThai: 'พุ่งกระแทกเหนียวหนึบ',
        nameEnglish: 'Acid Bounce',
        powerMultiplier: 1.0,
        windupMs: 1150,
        recoveryMs: 1200,
        critChanceBonus: 0.04,
      },
      {
        id: 'slime-splash',
        nameThai: 'สาดกรดมรกต',
        nameEnglish: 'Sticky Splash',
        powerMultiplier: 1.22,
        windupMs: 1450,
        recoveryMs: 1350,
        critChanceBonus: 0.08,
      },
    ],
  },
  {
    id: 'goblin',
    nameThai: 'ก็อบลินลาดตระเวน',
    nameEnglish: 'Goblin',
    titleThai: 'จอมป่วนชายป่าตะวันออก',
    difficulty: 'Easy',
    recommendedLevel: 2,
    maxHp: 230,
    atk: 40,
    def: 16,
    expReward: 55,
    goldReward: 42,
    dropItemId: 'pot-mp-small',
    materialDrop: {itemId: 'mat-forge-stone', quantity: 1},
    zoneNameThai: 'ทุ่งหญ้าตะวันออก',
    spawnX: 17,
    spawnY: 6,
    accentHex: '#84CC16',
    descriptionThai:
      'ก็อบลินจอมซุ่มโจมตีแถบย่านกิลด์ ใช้มีดสั้นโจมตีไวแต่เกราะไม่หนา มักพกผลึกมานาติดตัว',
    attackPatterns: [
      {
        id: 'goblin-slash',
        nameThai: 'ฟันมีดสั้นฉับพลัน',
        nameEnglish: 'Dagger Slash',
        powerMultiplier: 1.0,
        windupMs: 1000,
        recoveryMs: 1150,
        critChanceBonus: 0.08,
      },
      {
        id: 'goblin-ambush',
        nameThai: 'พุ่งแทงซุ่มโจมตี',
        nameEnglish: 'Ambush Lunge',
        powerMultiplier: 1.28,
        windupMs: 1350,
        recoveryMs: 1300,
        critChanceBonus: 0.12,
      },
    ],
  },
  {
    id: 'wolf',
    nameThai: 'หมาป่าเงาไม้',
    nameEnglish: 'Wolf',
    titleThai: 'นักล่าแห่งแนวป่าตะวันตก',
    difficulty: 'Normal',
    recommendedLevel: 3,
    maxHp: 310,
    atk: 56,
    def: 22,
    expReward: 80,
    goldReward: 65,
    dropItemId: 'pot-hp-medium',
    materialDrop: {itemId: 'mat-forge-stone', quantity: 2},
    zoneNameThai: 'แนวป่าตะวันตกเฉียงใต้',
    spawnX: 3,
    spawnY: 16,
    accentHex: '#38BDF8',
    descriptionThai:
      'หมาป่าปราดเปรียวที่ขู่คำรามก่อนกระโจนกัดอย่างรุนแรง ควรเตรียมสกิลป้องกันหรือน้ำยาฟื้นฟูไว้พร้อม',
    attackPatterns: [
      {
        id: 'wolf-bite',
        nameThai: 'เขี้ยวขย้ำว่องไว',
        nameEnglish: 'Swift Bite',
        powerMultiplier: 1.05,
        windupMs: 950,
        recoveryMs: 1100,
        critChanceBonus: 0.1,
      },
      {
        id: 'wolf-pounce',
        nameThai: 'กระโจนขย้ำดุร้าย',
        nameEnglish: 'Feral Pounce',
        powerMultiplier: 1.38,
        windupMs: 1400,
        recoveryMs: 1350,
        critChanceBonus: 0.14,
      },
    ],
  },
  {
    id: 'skeleton',
    nameThai: 'นักรบโครงกระดูก',
    nameEnglish: 'Skeleton',
    titleThai: 'องครักษ์ซากศิลาโบราณ',
    difficulty: 'Hard',
    recommendedLevel: 4,
    maxHp: 405,
    atk: 68,
    def: 32,
    expReward: 115,
    goldReward: 95,
    dropItemId: 'pot-mp-medium',
    materialDrop: {itemId: 'mat-star-crystal', quantity: 1},
    zoneNameThai: 'ซากศิลาเหนือหมู่บ้าน',
    spawnX: 12,
    spawnY: 2,
    accentHex: '#A78BFA',
    descriptionThai:
      'อัศวินโครงกระดูกผู้มีค่า DEF สูง เหมาะกับการใช้สกิลเจาะเกราะ เวทมนตร์ หรืออุปกรณ์ระดับสูงเข้าปะทะ',
    attackPatterns: [
      {
        id: 'skeleton-cleave',
        nameThai: 'ดาบกระดูกฟาดหนัก',
        nameEnglish: 'Bone Cleave',
        powerMultiplier: 1.1,
        windupMs: 1150,
        recoveryMs: 1200,
        critChanceBonus: 0.08,
      },
      {
        id: 'skeleton-bash',
        nameThai: 'โล่ศิลาทุบกระแทก',
        nameEnglish: 'Shield Slam',
        powerMultiplier: 1.42,
        windupMs: 1550,
        recoveryMs: 1400,
        critChanceBonus: 0.1,
      },
    ],
  },
  {
    id: 'forest_guardian',
    nameThai: 'ผู้พิทักษ์แห่งพงไพร',
    nameEnglish: 'Forest Guardian',
    titleThai: 'บอสศิลาพฤกษาโบราณ',
    difficulty: 'Boss',
    recommendedLevel: 5,
    maxHp: 580,
    atk: 86,
    def: 40,
    expReward: 185,
    goldReward: 160,
    dropItemId: 'eq-acc-guardian',
    fallbackDropItemId: 'pot-hp-medium',
    materialDrop: {itemId: 'mat-star-crystal', quantity: 2},
    zoneNameThai: 'ป่าลึกตะวันออกเฉียงใต้',
    spawnX: 21,
    spawnY: 15,
    accentHex: '#F5B82E',
    descriptionThai:
      'มินิบอสผู้พิทักษ์พงไพร มี HP สูงและท่าทุบพสุธาที่เตือนล่วงหน้า (Telegraph) ให้ตั้งรับหรือฮีลทันท่วงที',
    attackPatterns: [
      {
        id: 'guardian-swipe',
        nameThai: 'กรงเล็บพฤกษาฟาด',
        nameEnglish: 'Timber Swipe',
        powerMultiplier: 1.05,
        windupMs: 1100,
        recoveryMs: 1200,
        critChanceBonus: 0.1,
      },
      {
        id: 'guardian-slam',
        nameThai: 'พสุธารากไม้ถล่ม',
        nameEnglish: 'Root Earthquake Slam',
        powerMultiplier: 1.5,
        windupMs: 1750,
        recoveryMs: 1650,
        critChanceBonus: 0.15,
      },
    ],
  },
  {
    id: 'moss_sprite',
    nameThai: 'ภูตมอสมรกต',
    nameEnglish: 'Moss Sprite',
    titleThai: 'วิญญาณพฤกษาแห่งทุ่งหิ่งห้อย',
    difficulty: 'Normal',
    recommendedLevel: 5,
    maxHp: 620,
    atk: 64,
    def: 30,
    expReward: 110,
    goldReward: 88,
    dropItemId: 'pot-mp-medium',
    materialDrop: {itemId: 'mat-forge-stone', quantity: 2},
    zoneNameThai: 'ทุ่งหิ่งห้อยตอนใต้',
    mapId: 'emerald_forest',
    spawnX: 12,
    spawnY: 14,
    accentHex: '#34D399',
    descriptionThai:
      'ภูตวิญญาณแห่งป่ามรกตที่ล่องลอยเหนือทุ่งหิ่งห้อยตอนใต้ ปล่อยละอองสปอร์และฟาดแส้มอสได้อย่างคล่องแคล่ว',
    attackPatterns: [
      {
        id: 'moss-whip',
        nameThai: 'แส้มอสสะบัด',
        nameEnglish: 'Vine Whip',
        powerMultiplier: 1.05,
        windupMs: 1050,
        recoveryMs: 1180,
        critChanceBonus: 0.08,
      },
      {
        id: 'moss-spore-burst',
        nameThai: 'ละอองสปอร์เรืองแสง',
        nameEnglish: 'Luminous Spore Burst',
        powerMultiplier: 1.32,
        windupMs: 1420,
        recoveryMs: 1320,
        critChanceBonus: 0.12,
      },
    ],
  },
  {
    id: 'ancient_treant',
    nameThai: 'พฤกษาโบราณ',
    nameEnglish: 'Ancient Treant',
    titleThai: 'จ้าวพงไพรฝั่งตะวันออก',
    difficulty: 'Boss',
    recommendedLevel: 7,
    maxHp: 1350,
    atk: 98,
    def: 52,
    expReward: 240,
    goldReward: 210,
    dropItemId: 'eq-acc-guardian',
    fallbackDropItemId: 'pot-hp-medium',
    materialDrop: {itemId: 'mat-star-crystal', quantity: 2},
    zoneNameThai: 'ลานลึกฝั่งตะวันออก · ป่ามรกตโบราณ',
    mapId: 'emerald_forest',
    spawnX: 24,
    spawnY: 10,
    accentHex: '#10B981',
    descriptionThai:
      'บอสพฤกษาโบราณผู้หลับใหลข้ามสะพานฝั่งตะวันออกแห่งป่ามรกต มีพลังชีวิตสูงและท่าฟาดรากไม้ที่รุนแรง',
    attackPatterns: [
      {
        id: 'treant-lash',
        nameThai: 'เถาวัลย์มรกตฟาด',
        nameEnglish: 'Emerald Lash',
        powerMultiplier: 1.1,
        windupMs: 1150,
        recoveryMs: 1250,
        critChanceBonus: 0.1,
      },
      {
        id: 'treant-wrath',
        nameThai: 'รากพสุธาคำราม',
        nameEnglish: 'Ancient Root Wrath',
        powerMultiplier: 1.56,
        windupMs: 1750,
        recoveryMs: 1600,
        critChanceBonus: 0.16,
      },
    ],
  },
  {
    id: 'sanctum_sentinel',
    nameThai: 'องครักษ์วิหารมรกต',
    nameEnglish: 'Sanctum Sentinel',
    titleThai: 'อัศวินศิลาเฝ้าสะพานวิหาร',
    difficulty: 'Hard',
    recommendedLevel: 9,
    maxHp: 1080,
    atk: 112,
    def: 44,
    expReward: 290,
    goldReward: 260,
    dropItemId: 'pot-hp-medium',
    materialDrop: {itemId: 'mat-star-crystal', quantity: 2},
    zoneNameThai: 'โถงหน้าสะพานมรกต',
    mapId: 'emerald_sanctum',
    spawnX: 8,
    spawnY: 6,
    accentHex: '#2DD4BF',
    descriptionThai:
      'อัศวินศิลาโบราณผู้สวมเกราะมรกตหนาทึบและถือหอกผลึก คอยเฝ้าทางเข้าสู่สะพานวิหารรากมรกต',
    attackPatterns: [
      {
        id: 'sentinel-halberd',
        nameThai: 'ทวนมรกตสะบั้น',
        nameEnglish: 'Jade Halberd Cleave',
        powerMultiplier: 1.12,
        windupMs: 1120,
        recoveryMs: 1220,
        critChanceBonus: 0.1,
      },
      {
        id: 'sentinel-aegis-bash',
        nameThai: 'โล่ศิลาพิฆาต',
        nameEnglish: 'Sanctum Aegis Bash',
        powerMultiplier: 1.48,
        windupMs: 1550,
        recoveryMs: 1450,
        critChanceBonus: 0.14,
      },
    ],
  },
  {
    id: 'emerald_archon',
    nameThai: 'จอมผู้พิทักษ์รากมรกต',
    nameEnglish: 'Emerald Archon',
    titleThai: 'ราชันย์แห่งวิหารรากมรกต',
    difficulty: 'Boss',
    recommendedLevel: 10,
    maxHp: 2650,
    atk: 132,
    def: 62,
    expReward: 520,
    goldReward: 480,
    dropItemId: 'eq-acc-guardian',
    fallbackDropItemId: 'pot-hp-medium',
    materialDrop: {itemId: 'mat-star-crystal', quantity: 4},
    zoneNameThai: 'โถงบัลลังก์รากมรกต',
    mapId: 'emerald_sanctum',
    spawnX: 16,
    spawnY: 8,
    accentHex: '#F5B82E',
    descriptionThai:
      'บอสสูงสุดประจำดันเจียนวิหารรากมรกต พลังชีวิตและเกราะสูงลิ่ว พร้อม 3 ท่าโจมตีหนักที่มีจังหวะ Telegraph ชัดเจน',
    attackPatterns: [
      {
        id: 'archon-scythe',
        nameThai: 'เคียวแสงมรกตฟาด',
        nameEnglish: 'Archon Jade Scythe',
        powerMultiplier: 1.12,
        windupMs: 1150,
        recoveryMs: 1250,
        critChanceBonus: 0.12,
      },
      {
        id: 'archon-root-cataclysm',
        nameThai: 'รากวิหารสะท้านภพ',
        nameEnglish: 'Root Cataclysm',
        powerMultiplier: 1.58,
        windupMs: 1750,
        recoveryMs: 1600,
        critChanceBonus: 0.16,
      },
      {
        id: 'archon-sanctum-nova',
        nameThai: 'พิพากษาคริสตัลมรกต',
        nameEnglish: 'Sanctum Crystal Nova',
        powerMultiplier: 1.72,
        windupMs: 2000,
        recoveryMs: 1750,
        critChanceBonus: 0.18,
      },
    ],
  },
];

export const MONSTER_BY_ID = new Map<MonsterId, MonsterDefinition>(
  MONSTERS.map((m) => [m.id, m]),
);

export function getMonsterById(monsterId: MonsterId | string | null | undefined): MonsterDefinition | undefined {
  if (!monsterId) return undefined;
  return MONSTER_BY_ID.get(monsterId as MonsterId);
}

export function getMonstersForMap(mapId: MapId = 'starter_village'): MonsterDefinition[] {
  return MONSTERS.filter((monster) => (monster.mapId ?? 'starter_village') === mapId);
}

export function findNearestMonsterSpawn(
  px: number,
  py: number,
  mapId: MapId = 'starter_village',
): MonsterDefinition | null {
  let closest: MonsterDefinition | null = null;
  let closestDist = MONSTER_INTERACT_RADIUS;
  for (const monster of getMonstersForMap(mapId)) {
    const dist = Math.hypot(px - monster.spawnX, py - monster.spawnY);
    if (dist <= closestDist) {
      closestDist = dist;
      closest = monster;
    }
  }
  return closest;
}

export const CLASS_COMBAT_SKILLS: Record<CharacterClassId, CombatSkillDefinition[]> = {
  warrior: [
    {
      id: 'warrior-normal-attack',
      classId: 'warrior',
      nameEnglish: 'Sword Slash',
      nameThai: 'ฟันดาบพื้นฐาน',
      descriptionThai: 'ฟันดาบโจมตีศัตรูระยะประชิดโดยไม่ใช้ MP',
      mpCost: 0,
      cooldownMs: 650,
      powerMultiplier: 1.0,
      hitCount: 1,
      critChanceBonus: 0.06,
      effectType: 'damage',
      accentHex: '#60A5FA',
      isBasicAttack: true,
      delivery: 'melee',
      vfxType: 'slash',
      range: 4.1,
    },
    {
      id: 'warrior-whirlwind',
      classId: 'warrior',
      nameEnglish: 'Whirlwind',
      nameThai: 'พายุดาบหมุน',
      descriptionThai: 'หมุนดาบโจมตีศัตรูรอบตัวทั้งหมดในระยะ 4.4 ช่อง (1.35x)',
      mpCost: 16,
      cooldownMs: 2600,
      powerMultiplier: 1.35,
      hitCount: 1,
      critChanceBonus: 0.1,
      effectType: 'aoe_damage',
      accentHex: '#38BDF8',
      delivery: 'aoe_self',
      vfxType: 'whirlwind',
      range: 4.4,
      aoeRadius: 4.4,
    },
    {
      id: 'warrior-power-strike',
      classId: 'warrior',
      nameEnglish: 'Power Strike',
      nameThai: 'ฟาดฟันพลังสูง',
      descriptionThai: 'ทุ่มกำลังฟาดดาบอย่างรุนแรง 1.85x และเพิ่มโอกาสคริติคอล',
      mpCost: 20,
      cooldownMs: 3100,
      powerMultiplier: 1.85,
      hitCount: 1,
      critChanceBonus: 0.18,
      effectType: 'heavy_damage',
      accentHex: '#F59E0B',
      delivery: 'melee',
      vfxType: 'power_slash',
      range: 4.5,
    },
    {
      id: 'warrior-defensive-stance',
      classId: 'warrior',
      nameEnglish: 'Defensive Stance',
      nameThai: 'ตั้งท่าป้องกัน',
      descriptionThai: 'ยกโล่ลดความเสียหายที่ได้รับลง 55% นาน 4.2 วินาที พร้อมกระแทกสวน 0.6x',
      mpCost: 14,
      cooldownMs: 5000,
      powerMultiplier: 0.6,
      hitCount: 1,
      critChanceBonus: 0,
      defenseBuffPercent: 55,
      defenseBuffDurationMs: 4200,
      effectType: 'defense_stance',
      accentHex: '#2EE59D',
      delivery: 'aoe_self',
      vfxType: 'shield',
      range: 3.8,
      aoeRadius: 3.8,
    },
  ],
  mage: [
    {
      id: 'mage-magic-bolt',
      classId: 'mage',
      nameEnglish: 'Magic Bolt',
      nameThai: 'ศรเวทมนตร์',
      descriptionThai: 'ยิงพลังเวทพื้นฐานใส่ศัตรูโดยไม่เสีย MP',
      mpCost: 0,
      cooldownMs: 700,
      powerMultiplier: 0.96,
      hitCount: 1,
      critChanceBonus: 0.06,
      effectType: 'damage',
      accentHex: '#38BDF8',
      isBasicAttack: true,
      delivery: 'projectile',
      vfxType: 'ice_shard',
      range: 14,
    },
    {
      id: 'mage-fireball',
      classId: 'mage',
      nameEnglish: 'Fireball',
      nameThai: 'ลูกบอลเพลิง',
      descriptionThai: 'ยิงลูกไฟระเบิดใส่เป้าหมายและศัตรูใกล้เคียง (1.85x)',
      mpCost: 22,
      cooldownMs: 2800,
      powerMultiplier: 1.85,
      hitCount: 1,
      critChanceBonus: 0.14,
      effectType: 'heavy_damage',
      accentHex: '#FB7185',
      delivery: 'projectile',
      vfxType: 'fireball',
      range: 14,
      aoeRadius: 2.6,
    },
    {
      id: 'mage-ice-shard',
      classId: 'mage',
      nameEnglish: 'Ice Shard',
      nameThai: 'ศรน้ำแข็ง',
      descriptionThai: 'ยิงผลึกน้ำแข็ง 1.4x พร้อมโอกาส 75% ลดความเร็ว/แช่แข็งศัตรู',
      mpCost: 18,
      cooldownMs: 2600,
      powerMultiplier: 1.4,
      hitCount: 1,
      critChanceBonus: 0.1,
      effectType: 'damage',
      accentHex: '#38BDF8',
      delivery: 'projectile',
      vfxType: 'ice_shard',
      range: 14,
      statusEffect: {
        type: 'slow',
        chance: 0.75,
        durationMs: 3600,
        speedMultiplier: 0.45,
      },
    },
    {
      id: 'mage-lightning',
      classId: 'mage',
      nameEnglish: 'Lightning',
      nameThai: 'อสนีบาตพิโรธ',
      descriptionThai: 'เรียกสายฟ้าผ่าเป้าหมายเจาะเกราะ 35% สร้างความเสียหาย 2.25x',
      mpCost: 30,
      cooldownMs: 4200,
      powerMultiplier: 2.25,
      hitCount: 1,
      critChanceBonus: 0.2,
      ignoreDefFraction: 0.35,
      effectType: 'pierce_damage',
      accentHex: '#F5B82E',
      delivery: 'lightning',
      vfxType: 'lightning',
      range: 15,
      aoeRadius: 1.9,
      statusEffect: {
        type: 'freeze',
        chance: 0.28,
        durationMs: 1400,
        speedMultiplier: 0,
      },
    },
  ],
  archer: [
    {
      id: 'archer-quick-shot',
      classId: 'archer',
      nameEnglish: 'Quick Shot',
      nameThai: 'ยิงธนูเร็ว',
      descriptionThai: 'ยิงธนูว่องไวคูลดาวน์สั้น ไม่ใช้ MP และโอกาสคริติคอลสูง',
      mpCost: 0,
      cooldownMs: 560,
      powerMultiplier: 0.94,
      hitCount: 1,
      critChanceBonus: 0.12,
      effectType: 'damage',
      accentHex: '#2EE59D',
      isBasicAttack: true,
      delivery: 'projectile',
      vfxType: 'arrow',
      range: 15,
    },
    {
      id: 'archer-multi-shot',
      classId: 'archer',
      nameEnglish: 'Multi Shot',
      nameThai: 'ยิงธนูหลายลูก',
      descriptionThai: 'ระดมยิงศร 3 ดอกซ้อน (ดอกละ 0.72x) ลุ้นคริติคอลแยกทุกดอก',
      mpCost: 24,
      cooldownMs: 3600,
      powerMultiplier: 0.72,
      hitCount: 3,
      critChanceBonus: 0.14,
      effectType: 'multi_hit',
      accentHex: '#F5B82E',
      delivery: 'projectile',
      vfxType: 'multi_arrow',
      range: 15,
      aoeRadius: 3.0,
    },
    {
      id: 'archer-piercing-arrow',
      classId: 'archer',
      nameEnglish: 'Piercing Arrow',
      nameThai: 'ศรทะลวงแนว',
      descriptionThai: 'ยิงลูกศรทะลุศัตรูทุกตัวในแนวเส้นตรง เจาะเกราะ 55% (1.72x)',
      mpCost: 22,
      cooldownMs: 2900,
      powerMultiplier: 1.72,
      hitCount: 1,
      critChanceBonus: 0.16,
      ignoreDefFraction: 0.55,
      effectType: 'pierce_damage',
      accentHex: '#38BDF8',
      delivery: 'line_pierce',
      vfxType: 'piercing_arrow',
      range: 16,
    },
  ],
  healer: [
    {
      id: 'healer-holy-strike',
      classId: 'healer',
      nameEnglish: 'Holy Strike',
      nameThai: 'โจมตีแสงศักดิ์สิทธิ์',
      descriptionThai: 'ยิงแสงศักดิ์สิทธิ์ไม่เสีย MP พร้อมฟื้นฟู +6 HP',
      mpCost: 0,
      cooldownMs: 740,
      powerMultiplier: 0.94,
      hitCount: 1,
      critChanceBonus: 0.06,
      healHpAmount: 6,
      effectType: 'damage',
      accentHex: '#38BDF8',
      isBasicAttack: true,
      delivery: 'projectile',
      vfxType: 'holy_light',
      range: 13,
    },
    {
      id: 'healer-holy-light',
      classId: 'healer',
      nameEnglish: 'Holy Light',
      nameThai: 'ลำแสงพิพากษา',
      descriptionThai: 'โจมตีเป้าหมายด้วยลำแสง 1.72x พร้อมฟื้นฟู HP ตนเอง (+24 + 30% ATK)',
      mpCost: 26,
      cooldownMs: 3600,
      powerMultiplier: 1.72,
      hitCount: 1,
      critChanceBonus: 0.12,
      healHpAmount: 24,
      healHpScalingAtk: 0.3,
      effectType: 'holy_burst_heal',
      accentHex: '#F5B82E',
      delivery: 'lightning',
      vfxType: 'holy_light',
      range: 14,
    },
    {
      id: 'healer-heal',
      classId: 'healer',
      nameEnglish: 'Heal',
      nameThai: 'ฟื้นฟูพลังชีวิต',
      descriptionThai: 'ร่ายเวทฟื้นฟู HP ทันที (+42 + 48% ของ ATK)',
      mpCost: 18,
      cooldownMs: 3000,
      powerMultiplier: 0,
      hitCount: 0,
      critChanceBonus: 0,
      healHpAmount: 42,
      healHpScalingAtk: 0.48,
      effectType: 'heal_self',
      accentHex: '#2EE59D',
      delivery: 'heal',
      vfxType: 'heal',
      range: 0,
    },
    {
      id: 'healer-holy-nova',
      classId: 'healer',
      nameEnglish: 'Holy Nova',
      nameThai: 'วงแหวนแสงศักดิ์สิทธิ์',
      descriptionThai: 'ระเบิดวงแหวนพลังแสงรอบตัวโจมตีศัตรูทั้งหมด (1.45x) และฟื้น +14 HP',
      mpCost: 28,
      cooldownMs: 4100,
      powerMultiplier: 1.45,
      hitCount: 1,
      critChanceBonus: 0.12,
      healHpAmount: 14,
      healHpScalingAtk: 0.15,
      effectType: 'aoe_damage',
      accentHex: '#FDE68A',
      delivery: 'aoe_self',
      vfxType: 'holy_nova',
      range: 4.8,
      aoeRadius: 4.8,
    },
  ],
};

export function getSkillsForClass(classId: CharacterClassId): CombatSkillDefinition[] {
  return CLASS_COMBAT_SKILLS[classId] ?? CLASS_COMBAT_SKILLS.warrior;
}

const BASE_HERO_CRIT_CHANCE = 0.08;
const BASE_ENEMY_CRIT_CHANCE = 0.06;
const CRIT_DAMAGE_MULTIPLIER = 1.5;

/**
 * Pure Damage Formula linking Hero Effective ATK (Base + Level + Equipped Gear),
 * Skill Multiplier, DEF mitigation (respecting ignoreDefFraction), and Critical Hit check.
 * Always clamps per-hit damage >= 1 so values are never negative.
 */
export function calculateHeroAttackDamage(params: {
  attackerAtk: number;
  defenderDef: number;
  skill: CombatSkillDefinition;
  rng?: () => number;
}): DamageCalculationResult {
  const {attackerAtk, defenderDef, skill, rng = Math.random} = params;
  if (skill.hitCount <= 0 || skill.powerMultiplier <= 0) {
    return {
      totalDamage: 0,
      perHitDamages: [],
      isCritical: false,
      mitigatedByDefense: 0,
    };
  }

  const safeAtk = Math.max(1, attackerAtk);
  const effectiveDef = Math.max(
    0,
    defenderDef * (1 - Math.max(0, Math.min(0.95, skill.ignoreDefFraction ?? 0))),
  );
  const defMitigationPerHit = Math.round(effectiveDef * 0.42);
  const critChance = Math.min(0.75, BASE_HERO_CRIT_CHANCE + skill.critChanceBonus);

  const perHitDamages: number[] = [];
  let anyCrit = false;
  let totalMitigated = 0;

  for (let i = 0; i < skill.hitCount; i += 1) {
    const rawPower = safeAtk * skill.powerMultiplier;
    const isHitCrit = rng() < critChance;
    if (isHitCrit) anyCrit = true;

    const variance = 0.94 + rng() * 0.12;
    const afterDef = Math.max(4, rawPower - defMitigationPerHit);
    const critScaled = isHitCrit ? afterDef * CRIT_DAMAGE_MULTIPLIER : afterDef;
    const finalHitDamage = Math.max(1, Math.round(critScaled * variance));

    perHitDamages.push(finalHitDamage);
    totalMitigated += Math.min(Math.round(rawPower), defMitigationPerHit);
  }

  const totalDamage = perHitDamages.reduce((sum, dmg) => sum + dmg, 0);
  return {
    totalDamage,
    perHitDamages,
    isCritical: anyCrit,
    mitigatedByDefense: totalMitigated,
  };
}

/**
 * Pure Enemy Retaliation Damage Formula factoring Hero DEF (including Equipment DEF)
 * plus temporary Defensive Stance mitigation, strictly clamped >= 1 on active strikes.
 */
export function calculateEnemyAttackDamage(params: {
  monsterAtk: number;
  monsterCritBonus: number;
  powerMultiplier: number;
  heroDef: number;
  defenseBuffPercent?: number;
  rng?: () => number;
}): DamageCalculationResult {
  const {
    monsterAtk,
    monsterCritBonus,
    powerMultiplier,
    heroDef,
    defenseBuffPercent = 0,
    rng = Math.random,
  } = params;

  const safeAtk = Math.max(1, monsterAtk);
  const safeDef = Math.max(0, heroDef);
  const rawPower = safeAtk * Math.max(0.5, powerMultiplier);
  const defMitigation = Math.round(safeDef * 0.46);
  const afterDef = Math.max(3, rawPower - defMitigation);

  const critChance = Math.min(0.5, BASE_ENEMY_CRIT_CHANCE + Math.max(0, monsterCritBonus));
  const isCritical = rng() < critChance;
  const variance = 0.94 + rng() * 0.12;
  const stanceFactor = Math.max(0.2, 1 - Math.max(0, Math.min(80, defenseBuffPercent)) / 100);

  const finalDamage = Math.max(
    1,
    Math.round(afterDef * (isCritical ? 1.4 : 1) * stanceFactor * variance),
  );

  return {
    totalDamage: finalDamage,
    perHitDamages: [finalDamage],
    isCritical,
    mitigatedByDefense: defMitigation,
  };
}

export function calculateSkillHealAmount(
  skill: CombatSkillDefinition,
  heroAtk: number,
): number {
  const flat = Math.max(0, skill.healHpAmount ?? 0);
  const scaled = Math.max(0, Math.round(heroAtk * (skill.healHpScalingAtk ?? 0)));
  return Math.max(0, flat + scaled);
}
