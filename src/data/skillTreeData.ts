import {MAX_CHARACTER_LEVEL} from './landingData';
import {CLASS_COMBAT_SKILLS} from './combatData';
import type {
  CharacterClassId,
  CombatSkillDefinition,
  SkillTreeNodeDefinition,
  SkillTreePassiveBonuses,
  SkillTreePointsSummary,
  SkillUpgradeCheckResult,
} from '../types/rpg';

export const SKILL_TREE_BY_CLASS: Record<CharacterClassId, SkillTreeNodeDefinition[]> = {
  warrior: [
    {
      id: 'war-vitality',
      classId: 'warrior',
      nameThai: 'เกราะกายเหล็ก',
      nameEnglish: 'Iron Body',
      descriptionThai: 'เสริมความทนทาน เพิ่ม MAX HP และ DEF ถาวรต่อแรงก์',
      kind: 'passive',
      tier: 1,
      lane: 0,
      maxRank: 4,
      requiredLevel: 1,
      accentHex: '#2EE59D',
      passivePerRank: {hp: 25, def: 4},
    },
    {
      id: 'war-might',
      classId: 'warrior',
      nameThai: 'พลังขุนศึก',
      nameEnglish: 'Warlord Might',
      descriptionThai: 'ฝึกกำลังกล้ามเนื้อ เพิ่มพลังโจมตี ATK ถาวรต่อแรงก์',
      kind: 'passive',
      tier: 1,
      lane: 1,
      maxRank: 4,
      requiredLevel: 1,
      accentHex: '#F59E0B',
      passivePerRank: {atk: 6},
    },
    {
      id: 'war-iron-bastion',
      classId: 'warrior',
      nameThai: 'ปราการเหล็กนิรันดร์',
      nameEnglish: 'Iron Bastion',
      descriptionThai: 'อัปเกรดสกิล Defensive Stance ลดดาเมจเพิ่ม นานขึ้น และใช้ MP น้อยลง',
      kind: 'active_upgrade',
      tier: 2,
      lane: 0,
      maxRank: 3,
      requiredLevel: 4,
      prerequisiteSkillId: 'war-vitality',
      accentHex: '#2EE59D',
      activeUpgradePerRank: {
        targetSkillId: 'warrior-defensive-stance',
        defenseBuffPercentDelta: 5,
        defenseBuffDurationMsDelta: 500,
        mpCostDelta: -2,
      },
    },
    {
      id: 'war-whirlwind-mastery',
      classId: 'warrior',
      nameThai: 'พายุดาบคลั่ง',
      nameEnglish: 'Cyclone Mastery',
      descriptionThai: 'อัปเกรดสกิล Whirlwind เพิ่มความแรงและลดคูลดาวน์',
      kind: 'active_upgrade',
      tier: 2,
      lane: 1,
      maxRank: 4,
      requiredLevel: 3,
      prerequisiteSkillId: 'war-might',
      accentHex: '#38BDF8',
      activeUpgradePerRank: {
        targetSkillId: 'warrior-whirlwind',
        powerMultiplierDelta: 0.1,
        cooldownMsDelta: -200,
      },
    },
    {
      id: 'war-warlord-spirit',
      classId: 'warrior',
      nameThai: 'จิตวิญญาณราชันย์',
      nameEnglish: 'Warlord Spirit',
      descriptionThai: 'ปลุกจิตนักรบขั้นสูง เพิ่ม HP, ATK และ DEF อย่างสมดุล',
      kind: 'passive',
      tier: 3,
      lane: 0,
      maxRank: 3,
      requiredLevel: 8,
      prerequisiteSkillId: 'war-iron-bastion',
      accentHex: '#F5B82E',
      passivePerRank: {hp: 35, atk: 8, def: 6},
    },
    {
      id: 'war-power-strike-mastery',
      classId: 'warrior',
      nameThai: 'ดาบผ่าปฐพี',
      nameEnglish: 'Earthbreaker Strike',
      descriptionThai: 'อัปเกรดสกิล Power Strike เพิ่มตัวคูณดาเมจ คริติคอล และลดคูลดาวน์',
      kind: 'active_upgrade',
      tier: 3,
      lane: 1,
      maxRank: 4,
      requiredLevel: 6,
      prerequisiteSkillId: 'war-whirlwind-mastery',
      accentHex: '#F59E0B',
      activeUpgradePerRank: {
        targetSkillId: 'warrior-power-strike',
        powerMultiplierDelta: 0.16,
        critChanceBonusDelta: 0.03,
        cooldownMsDelta: -250,
      },
    },
  ],
  mage: [
    {
      id: 'mag-mana-flow',
      classId: 'mage',
      nameThai: 'ธารามานาลึก',
      nameEnglish: 'Deep Mana Flow',
      descriptionThai: 'ขยายบ่อมานา เพิ่ม MAX MP และ DEF ถาวรต่อแรงก์',
      kind: 'passive',
      tier: 1,
      lane: 0,
      maxRank: 4,
      requiredLevel: 1,
      accentHex: '#38BDF8',
      passivePerRank: {mp: 22, def: 3},
    },
    {
      id: 'mag-arcane-focus',
      classId: 'mage',
      nameThai: 'สมาธิอาคม',
      nameEnglish: 'Arcane Focus',
      descriptionThai: 'บีบอัดพลังเวท เพิ่มพลังโจมตี ATK ถาวรต่อแรงก์',
      kind: 'passive',
      tier: 1,
      lane: 1,
      maxRank: 4,
      requiredLevel: 1,
      accentHex: '#A78BFA',
      passivePerRank: {atk: 7},
    },
    {
      id: 'mag-frost-mastery',
      classId: 'mage',
      nameThai: 'ผลึกเยือกแข็งนิรันดร์',
      nameEnglish: 'Glacial Mastery',
      descriptionThai: 'อัปเกรดสกิล Ice Shard ให้แรงขึ้น คูลดาวน์สั้นลง และประหยัด MP',
      kind: 'active_upgrade',
      tier: 2,
      lane: 0,
      maxRank: 3,
      requiredLevel: 4,
      prerequisiteSkillId: 'mag-mana-flow',
      accentHex: '#38BDF8',
      activeUpgradePerRank: {
        targetSkillId: 'mage-ice-shard',
        powerMultiplierDelta: 0.12,
        cooldownMsDelta: -220,
        mpCostDelta: -2,
      },
    },
    {
      id: 'mag-fireball-mastery',
      classId: 'mage',
      nameThai: 'ลูกบอลเพลิงนรก',
      nameEnglish: 'Inferno Orb',
      descriptionThai: 'อัปเกรดสกิล Fireball เพิ่มพลังระเบิด คริติคอล และลด MP',
      kind: 'active_upgrade',
      tier: 2,
      lane: 1,
      maxRank: 4,
      requiredLevel: 3,
      prerequisiteSkillId: 'mag-arcane-focus',
      accentHex: '#FB7185',
      activeUpgradePerRank: {
        targetSkillId: 'mage-fireball',
        powerMultiplierDelta: 0.14,
        critChanceBonusDelta: 0.025,
        mpCostDelta: -2,
      },
    },
    {
      id: 'mag-archmage-aura',
      classId: 'mage',
      nameThai: 'ออร่ามหาจอมเวท',
      nameEnglish: 'Archmage Aura',
      descriptionThai: 'เสริมพลังเวทสูงสุด เพิ่ม MAX MP, ATK และ HP อย่างโดดเด่น',
      kind: 'passive',
      tier: 3,
      lane: 0,
      maxRank: 3,
      requiredLevel: 8,
      prerequisiteSkillId: 'mag-frost-mastery',
      accentHex: '#C084FC',
      passivePerRank: {mp: 25, atk: 10, hp: 18},
    },
    {
      id: 'mag-lightning-mastery',
      classId: 'mage',
      nameThai: 'อสนีบาตทลายเกราะ',
      nameEnglish: 'Tempest Judgment',
      descriptionThai: 'อัปเกรดสกิล Lightning เพิ่มดาเมจ เจาะเกราะ และลดคูลดาวน์',
      kind: 'active_upgrade',
      tier: 3,
      lane: 1,
      maxRank: 4,
      requiredLevel: 6,
      prerequisiteSkillId: 'mag-fireball-mastery',
      accentHex: '#F5B82E',
      activeUpgradePerRank: {
        targetSkillId: 'mage-lightning',
        powerMultiplierDelta: 0.18,
        ignoreDefFractionDelta: 0.05,
        cooldownMsDelta: -300,
      },
    },
  ],
  archer: [
    {
      id: 'arc-wind-stride',
      classId: 'archer',
      nameThai: 'ฝีเท้าสายลม',
      nameEnglish: 'Wind Stride',
      descriptionThai: 'เคลื่อนที่คล่องแคล่ว เพิ่ม MAX MP และ DEF ถาวรต่อแรงก์',
      kind: 'passive',
      tier: 1,
      lane: 0,
      maxRank: 4,
      requiredLevel: 1,
      accentHex: '#2EE59D',
      passivePerRank: {mp: 14, def: 4},
    },
    {
      id: 'arc-keen-eye',
      classId: 'archer',
      nameThai: 'เนตรเหยี่ยวคมกริบ',
      nameEnglish: 'Hawk Eye',
      descriptionThai: 'เพิ่มความแม่นยำและพลังโจมตี ATK พร้อมเสริม HP ต่อแรงก์',
      kind: 'passive',
      tier: 1,
      lane: 1,
      maxRank: 4,
      requiredLevel: 1,
      accentHex: '#F5B82E',
      passivePerRank: {atk: 7, hp: 10},
    },
    {
      id: 'arc-multi-shot-mastery',
      classId: 'archer',
      nameThai: 'ห่าธนูทองคำ',
      nameEnglish: 'Golden Volley',
      descriptionThai: 'อัปเกรดสกิล Multi Shot เพิ่มพลังยิงต่อดอก ลดคูลดาวน์และ MP',
      kind: 'active_upgrade',
      tier: 2,
      lane: 0,
      maxRank: 3,
      requiredLevel: 4,
      prerequisiteSkillId: 'arc-wind-stride',
      accentHex: '#F5B82E',
      activeUpgradePerRank: {
        targetSkillId: 'archer-multi-shot',
        powerMultiplierDelta: 0.08,
        cooldownMsDelta: -280,
        mpCostDelta: -2,
      },
    },
    {
      id: 'arc-quick-shot-mastery',
      classId: 'archer',
      nameThai: 'ธนูวายุต่อเนื่อง',
      nameEnglish: 'Rapid Gale',
      descriptionThai: 'อัปเกรดสกิล Quick Shot ยิงเร็วขึ้น แรงขึ้น และโอกาสคริสูงขึ้น',
      kind: 'active_upgrade',
      tier: 2,
      lane: 1,
      maxRank: 4,
      requiredLevel: 3,
      prerequisiteSkillId: 'arc-keen-eye',
      accentHex: '#2EE59D',
      activeUpgradePerRank: {
        targetSkillId: 'archer-quick-shot',
        powerMultiplierDelta: 0.08,
        critChanceBonusDelta: 0.02,
        cooldownMsDelta: -40,
      },
    },
    {
      id: 'arc-piercing-mastery',
      classId: 'archer',
      nameThai: 'ศรทะลวงสวรรค์',
      nameEnglish: 'Sky Piercer',
      descriptionThai: 'อัปเกรดสกิล Piercing Arrow เพิ่มดาเมจ เจาะเกราะ และคริติคอล',
      kind: 'active_upgrade',
      tier: 3,
      lane: 0,
      maxRank: 4,
      requiredLevel: 6,
      prerequisiteSkillId: 'arc-multi-shot-mastery',
      accentHex: '#38BDF8',
      activeUpgradePerRank: {
        targetSkillId: 'archer-piercing-arrow',
        powerMultiplierDelta: 0.15,
        ignoreDefFractionDelta: 0.06,
        critChanceBonusDelta: 0.03,
      },
    },
    {
      id: 'arc-deadeye-focus',
      classId: 'archer',
      nameThai: 'จิตสังหารไร้พลาด',
      nameEnglish: 'Deadeye Instinct',
      descriptionThai: 'พัฒนาสัญชาตญาณนักล่า เพิ่ม ATK, HP และ DEF อย่างมั่นคง',
      kind: 'passive',
      tier: 3,
      lane: 1,
      maxRank: 3,
      requiredLevel: 8,
      prerequisiteSkillId: 'arc-quick-shot-mastery',
      accentHex: '#FB923C',
      passivePerRank: {atk: 9, hp: 18, def: 4},
    },
  ],
  healer: [
    {
      id: 'hea-sacred-vigor',
      classId: 'healer',
      nameThai: 'กายศักดิ์สิทธิ์',
      nameEnglish: 'Sacred Vigor',
      descriptionThai: 'พรคุ้มครองกาย เพิ่ม MAX HP และ DEF ถาวรต่อแรงก์',
      kind: 'passive',
      tier: 1,
      lane: 0,
      maxRank: 4,
      requiredLevel: 1,
      accentHex: '#2EE59D',
      passivePerRank: {hp: 22, def: 5},
    },
    {
      id: 'hea-divine-wisdom',
      classId: 'healer',
      nameThai: 'ปัญญาแห่งแสง',
      nameEnglish: 'Divine Wisdom',
      descriptionThai: 'เสริมแสงศักดิ์สิทธิ์ เพิ่ม MAX MP และ ATK ต่อแรงก์',
      kind: 'passive',
      tier: 1,
      lane: 1,
      maxRank: 4,
      requiredLevel: 1,
      accentHex: '#FDE68A',
      passivePerRank: {mp: 18, atk: 5},
    },
    {
      id: 'hea-holy-light-mastery',
      classId: 'healer',
      nameThai: 'แสงพิพากษาเมตตา',
      nameEnglish: 'Radiant Judgment',
      descriptionThai: 'อัปเกรดสกิล Holy Light เพิ่มดาเมจ พลังฟื้นฟู และลด MP',
      kind: 'active_upgrade',
      tier: 2,
      lane: 0,
      maxRank: 3,
      requiredLevel: 4,
      prerequisiteSkillId: 'hea-sacred-vigor',
      accentHex: '#F5B82E',
      activeUpgradePerRank: {
        targetSkillId: 'healer-holy-light',
        powerMultiplierDelta: 0.12,
        healHpAmountDelta: 8,
        mpCostDelta: -2,
      },
    },
    {
      id: 'hea-heal-mastery',
      classId: 'healer',
      nameThai: 'พลังฟื้นฟูบริสุทธิ์',
      nameEnglish: 'Pure Renewal',
      descriptionThai: 'อัปเกรดสกิล Heal ให้ฟื้นฟูแรงขึ้น สเกล ATK ดีขึ้น และคูลดาวน์สั้นลง',
      kind: 'active_upgrade',
      tier: 2,
      lane: 1,
      maxRank: 4,
      requiredLevel: 3,
      prerequisiteSkillId: 'hea-divine-wisdom',
      accentHex: '#2EE59D',
      activeUpgradePerRank: {
        targetSkillId: 'healer-heal',
        healHpAmountDelta: 10,
        healHpScalingAtkDelta: 0.06,
        cooldownMsDelta: -200,
      },
    },
    {
      id: 'hea-seraph-blessing',
      classId: 'healer',
      nameThai: 'พรแห่งทูตสวรรค์',
      nameEnglish: 'Seraph Blessing',
      descriptionThai: 'ยกระดับพลังทุกด้าน เพิ่ม HP, MP, ATK และ DEF ถาวร',
      kind: 'passive',
      tier: 3,
      lane: 0,
      maxRank: 3,
      requiredLevel: 8,
      prerequisiteSkillId: 'hea-holy-light-mastery',
      accentHex: '#FDE68A',
      passivePerRank: {hp: 28, mp: 22, atk: 6, def: 5},
    },
    {
      id: 'hea-holy-nova-mastery',
      classId: 'healer',
      nameThai: 'รัศมีวงแหวนศักดิ์สิทธิ์',
      nameEnglish: 'Celestial Nova',
      descriptionThai: 'อัปเกรดสกิล Holy Nova เพิ่มดาเมจรอบตัว พลังฮีล และลดคูลดาวน์',
      kind: 'active_upgrade',
      tier: 3,
      lane: 1,
      maxRank: 4,
      requiredLevel: 6,
      prerequisiteSkillId: 'hea-heal-mastery',
      accentHex: '#38BDF8',
      activeUpgradePerRank: {
        targetSkillId: 'healer-holy-nova',
        powerMultiplierDelta: 0.14,
        healHpAmountDelta: 6,
        cooldownMsDelta: -280,
      },
    },
  ],
};

export function getSkillTreeForClass(classId: CharacterClassId): SkillTreeNodeDefinition[] {
  return SKILL_TREE_BY_CLASS[classId] ?? SKILL_TREE_BY_CLASS.warrior;
}

export function getSkillTreeNodeById(
  classId: CharacterClassId,
  nodeId: string,
): SkillTreeNodeDefinition | undefined {
  return getSkillTreeForClass(classId).find((node) => node.id === nodeId);
}

/**
 * Total skill points derived strictly from current character level (1..50).
 * Formula: totalPoints = Math.max(0, clampedLevel - 1)
 * Backward-compatible: existing saves gain points automatically from their real level.
 */
export function computeTotalSkillPoints(level: number): number {
  if (!Number.isFinite(level)) return 0;
  const clampedLevel = Math.max(1, Math.min(MAX_CHARACTER_LEVEL, Math.floor(level)));
  return Math.max(0, clampedLevel - 1);
}

export function sanitizeSkillRanksForClass(
  classId: CharacterClassId,
  rawRanks?: Record<string, number> | null,
): Record<string, number> {
  const nodes = getSkillTreeForClass(classId);
  const clean: Record<string, number> = {};
  if (!rawRanks || typeof rawRanks !== 'object') return clean;

  for (const node of nodes) {
    const val = rawRanks[node.id];
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      clean[node.id] = Math.min(node.maxRank, Math.floor(val));
    }
  }
  return clean;
}

export function computeSpentSkillPoints(
  classId: CharacterClassId,
  ranksBySkillId?: Record<string, number> | null,
): number {
  const clean = sanitizeSkillRanksForClass(classId, ranksBySkillId);
  let total = 0;
  for (const value of Object.values(clean)) {
    total += value;
  }
  return total;
}

export function computeSkillPointSummary(
  classId: CharacterClassId,
  level: number,
  ranksBySkillId?: Record<string, number> | null,
): SkillTreePointsSummary {
  const clampedLevel = Number.isFinite(level)
    ? Math.max(1, Math.min(MAX_CHARACTER_LEVEL, Math.floor(level)))
    : 1;
  const totalPoints = computeTotalSkillPoints(clampedLevel);
  const spentPoints = computeSpentSkillPoints(classId, ranksBySkillId);
  const availablePoints = Math.max(0, totalPoints - spentPoints);
  return {
    level: clampedLevel,
    totalPoints,
    spentPoints,
    availablePoints,
  };
}

export function computeSkillTreePassiveBonuses(
  classId: CharacterClassId,
  ranksBySkillId?: Record<string, number> | null,
): SkillTreePassiveBonuses {
  const nodes = getSkillTreeForClass(classId);
  const clean = sanitizeSkillRanksForClass(classId, ranksBySkillId);

  let hp = 0;
  let mp = 0;
  let atk = 0;
  let def = 0;

  for (const node of nodes) {
    if (node.kind !== 'passive' || !node.passivePerRank) continue;
    const rank = clean[node.id] ?? 0;
    if (rank <= 0) continue;
    hp += (node.passivePerRank.hp ?? 0) * rank;
    mp += (node.passivePerRank.mp ?? 0) * rank;
    atk += (node.passivePerRank.atk ?? 0) * rank;
    def += (node.passivePerRank.def ?? 0) * rank;
  }

  return {hp, mp, atk, def};
}

function roundDecimal(value: number, digits = 3): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/**
 * Returns the class combat skills adjusted by upgraded Skill Tree ranks.
 * At rank 0 (or empty map), every skill is guaranteed to match CLASS_COMBAT_SKILLS identically.
 */
export function getEffectiveSkillsForClass(
  classId: CharacterClassId,
  ranksBySkillId?: Record<string, number> | null,
): CombatSkillDefinition[] {
  const baseSkills = CLASS_COMBAT_SKILLS[classId] ?? CLASS_COMBAT_SKILLS.warrior;
  const clean = sanitizeSkillRanksForClass(classId, ranksBySkillId);
  const nodes = getSkillTreeForClass(classId);

  const hasAnyUpgrade = nodes.some(
    (node) => node.kind === 'active_upgrade' && (clean[node.id] ?? 0) > 0,
  );
  if (!hasAnyUpgrade) {
    return baseSkills;
  }

  return baseSkills.map((skill) => {
    let next: CombatSkillDefinition = {...skill};
    for (const node of nodes) {
      if (node.kind !== 'active_upgrade' || !node.activeUpgradePerRank) continue;
      if (node.activeUpgradePerRank.targetSkillId !== skill.id) continue;
      const rank = clean[node.id] ?? 0;
      if (rank <= 0) continue;
      const up = node.activeUpgradePerRank;

      if (up.powerMultiplierDelta) {
        next.powerMultiplier = roundDecimal(
          next.powerMultiplier + up.powerMultiplierDelta * rank,
          2,
        );
      }
      if (up.cooldownMsDelta) {
        next.cooldownMs = Math.max(
          300,
          Math.round(next.cooldownMs + up.cooldownMsDelta * rank),
        );
      }
      if (up.mpCostDelta) {
        next.mpCost = Math.max(0, Math.round(next.mpCost + up.mpCostDelta * rank));
      }
      if (up.critChanceBonusDelta) {
        next.critChanceBonus = Math.min(
          0.75,
          roundDecimal(next.critChanceBonus + up.critChanceBonusDelta * rank, 3),
        );
      }
      if (up.healHpAmountDelta) {
        next.healHpAmount = Math.max(
          0,
          Math.round((next.healHpAmount ?? 0) + up.healHpAmountDelta * rank),
        );
      }
      if (up.healHpScalingAtkDelta) {
        next.healHpScalingAtk = roundDecimal(
          (next.healHpScalingAtk ?? 0) + up.healHpScalingAtkDelta * rank,
          2,
        );
      }
      if (up.ignoreDefFractionDelta) {
        next.ignoreDefFraction = Math.min(
          0.9,
          roundDecimal(
            (next.ignoreDefFraction ?? 0) + up.ignoreDefFractionDelta * rank,
            2,
          ),
        );
      }
      if (up.defenseBuffPercentDelta) {
        next.defenseBuffPercent = Math.min(
          85,
          Math.round(
            (next.defenseBuffPercent ?? 0) + up.defenseBuffPercentDelta * rank,
          ),
        );
      }
      if (up.defenseBuffDurationMsDelta) {
        next.defenseBuffDurationMs = Math.round(
          (next.defenseBuffDurationMs ?? 0) + up.defenseBuffDurationMsDelta * rank,
        );
      }
    }
    return next;
  });
}

export function canUpgradeSkillNode(
  classId: CharacterClassId,
  level: number,
  ranksBySkillId: Record<string, number> | null | undefined,
  nodeId: string,
): SkillUpgradeCheckResult {
  const node = getSkillTreeNodeById(classId, nodeId);
  if (!node) {
    return {ok: false, reason: 'node_not_found'};
  }

  const clean = sanitizeSkillRanksForClass(classId, ranksBySkillId);
  const currentRank = clean[node.id] ?? 0;
  if (currentRank >= node.maxRank) {
    return {ok: false, reason: 'max_rank'};
  }

  if (level < node.requiredLevel) {
    return {ok: false, reason: 'level_locked'};
  }

  if (node.prerequisiteSkillId) {
    const prereqRank = clean[node.prerequisiteSkillId] ?? 0;
    if (prereqRank < 1) {
      const prereqNode = getSkillTreeNodeById(classId, node.prerequisiteSkillId);
      return {
        ok: false,
        reason: 'prerequisite_locked',
        missingPrerequisiteNameThai: prereqNode?.nameThai ?? node.prerequisiteSkillId,
      };
    }
  }

  const points = computeSkillPointSummary(classId, level, clean);
  if (points.availablePoints < 1) {
    return {ok: false, reason: 'no_points'};
  }

  return {ok: true};
}
