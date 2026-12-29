import {
  buildEnhancementLevelMap,
  getEffectiveItemStatBonuses,
} from '../data/enhancementData';
import {computeEquipmentSetBonuses} from '../data/equipmentSetData';
import {
  getItemDefinition,
  isItemCompatibleWithClass,
  isItemCompatibleWithSlot,
} from '../data/itemData';
import {CHARACTER_CLASSES, LEVEL_PROGRESSION_TIERS} from '../data/landingData';
import type {
  CharacterClassId,
  ComputedEquipmentTotals,
  EquipmentSlotId,
  EquippedGearMap,
  InventoryStackEntry,
  ItemStatBonuses,
  SkillTreePassiveBonuses,
} from '../types/rpg';

export interface CharacterProgressionSummary {
  level: number;
  rankTitle: string;
  totalXp: number;
  currentTierXp: number;
  nextTierXp: number | null;
  xpIntoLevel: number;
  xpNeededForLevel: number;
  xpRemainingToNext: number;
  progressPercent: number;
  isMaxTier: boolean;
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
}

export const CLASS_STAT_GROWTH_PER_LEVEL: Record<
  CharacterClassId,
  {hp: number; mp: number; atk: number; def: number}
> = {
  warrior: {hp: 22, mp: 8, atk: 7, def: 7},
  mage: {hp: 13, mp: 18, atk: 9, def: 4},
  archer: {hp: 16, mp: 12, atk: 8, def: 5},
  healer: {hp: 18, mp: 16, atk: 6, def: 6},
};

/**
 * Computes consistent Level (1..50), EXP progress (EXP Required = Current Level × 20),
 * Rank Title, and Class-scaled HP/MP/ATK/DEF deterministically from totalXp.
 * - Automatically migrates existing saves without resetting EXP, Gear, or Progress.
 * - Surplus EXP across multiple level-ups is always preserved.
 * - Strictly caps level at MAX LEVEL 50 (never becomes 51).
 */
export function computeCharacterProgression(
  classId: CharacterClassId,
  rawXp: number,
): CharacterProgressionSummary {
  const safeXp = Number.isFinite(rawXp) && rawXp >= 0 ? Math.floor(rawXp) : 0;
  const classInfo =
    CHARACTER_CLASSES.find((c) => c.id === classId) ?? CHARACTER_CLASSES[0];
  const growth =
    CLASS_STAT_GROWTH_PER_LEVEL[classId] ?? CLASS_STAT_GROWTH_PER_LEVEL.warrior;

  let currentIdx = 0;
  for (let i = 0; i < LEVEL_PROGRESSION_TIERS.length; i++) {
    if (safeXp >= LEVEL_PROGRESSION_TIERS[i].requiredXp) {
      currentIdx = i;
    } else {
      break;
    }
  }

  const currentTier = LEVEL_PROGRESSION_TIERS[currentIdx];
  const nextTier =
    currentIdx + 1 < LEVEL_PROGRESSION_TIERS.length
      ? LEVEL_PROGRESSION_TIERS[currentIdx + 1]
      : null;

  const xpIntoLevel = nextTier ? safeXp - currentTier.requiredXp : 0;
  const xpNeededForLevel = nextTier
    ? Math.max(1, nextTier.requiredXp - currentTier.requiredXp)
    : 0;
  const xpRemainingToNext = nextTier
    ? Math.max(0, nextTier.requiredXp - safeXp)
    : 0;
  const progressPercent = nextTier
    ? Math.max(0, Math.min(100, Math.round((xpIntoLevel / xpNeededForLevel) * 100)))
    : 100;

  const bonusLevels = Math.max(0, currentTier.level - 1);
  const maxHp = classInfo.stats.hp + bonusLevels * growth.hp;
  const maxMp = classInfo.stats.mp + bonusLevels * growth.mp;
  const atk = classInfo.stats.atk + bonusLevels * growth.atk;
  const def = classInfo.stats.def + bonusLevels * growth.def;

  return {
    level: currentTier.level,
    rankTitle: currentTier.rankTitle,
    totalXp: safeXp,
    currentTierXp: currentTier.requiredXp,
    nextTierXp: nextTier ? nextTier.requiredXp : null,
    xpIntoLevel,
    xpNeededForLevel,
    xpRemainingToNext,
    progressPercent,
    isMaxTier: nextTier === null,
    maxHp,
    maxMp,
    atk,
    def,
  };
}

const GEAR_SLOTS: EquipmentSlotId[] = [
  'weapon',
  'armor',
  'helmet',
  'boots',
  'accessory1',
  'accessory2',
];

/**
 * Purely sums bonuses (base gear + enhancement level) across the 6 distinct equipment slots without double counting.
 */
export function computeEquipmentStatBonuses(
  classId: CharacterClassId,
  equipped: EquippedGearMap,
  itemsOrEnhancements?: InventoryStackEntry[] | Record<string, number> | null,
): ItemStatBonuses {
  let hp = 0;
  let mp = 0;
  let atk = 0;
  let def = 0;

  const seenItemIds = new Set<string>();
  const enhancementLevelMap = buildEnhancementLevelMap(itemsOrEnhancements);

  for (const slot of GEAR_SLOTS) {
    const itemId = equipped[slot];
    if (!itemId || seenItemIds.has(itemId)) continue;
    const item = getItemDefinition(itemId);
    if (!item || !isItemCompatibleWithSlot(item, slot)) continue;
    if (!isItemCompatibleWithClass(item, classId)) continue;

    seenItemIds.add(itemId);
    const enhancementLevel = enhancementLevelMap[itemId] ?? 0;
    const effectiveBonuses = getEffectiveItemStatBonuses(item, enhancementLevel);
    hp += effectiveBonuses.hp;
    mp += effectiveBonuses.mp;
    atk += effectiveBonuses.atk;
    def += effectiveBonuses.def;
  }

  return {hp, mp, atk, def};
}

/**
 * Computes Base stats + Equipment Bonuses (including +N enhancements) + optional Skill Tree passives = Effective Totals deterministically.
 * When skillTreePassiveBonuses is omitted/null/zero, output is 100% identical to prior behavior.
 */
export function computeEffectiveCharacterStats(
  classId: CharacterClassId,
  rawXp: number,
  equipped: EquippedGearMap,
  itemsOrEnhancements?: InventoryStackEntry[] | Record<string, number> | null,
  skillTreePassiveBonuses?: Partial<SkillTreePassiveBonuses> | null,
): {
  base: CharacterProgressionSummary;
  totals: ComputedEquipmentTotals;
} {
  const base = computeCharacterProgression(classId, rawXp);
  const bonuses = computeEquipmentStatBonuses(
    classId,
    equipped,
    itemsOrEnhancements,
  );

  const skillHp =
    skillTreePassiveBonuses && Number.isFinite(skillTreePassiveBonuses.hp)
      ? Math.max(0, Math.floor(skillTreePassiveBonuses.hp ?? 0))
      : 0;
  const skillMp =
    skillTreePassiveBonuses && Number.isFinite(skillTreePassiveBonuses.mp)
      ? Math.max(0, Math.floor(skillTreePassiveBonuses.mp ?? 0))
      : 0;
  const skillAtk =
    skillTreePassiveBonuses && Number.isFinite(skillTreePassiveBonuses.atk)
      ? Math.max(0, Math.floor(skillTreePassiveBonuses.atk ?? 0))
      : 0;
  const skillDef =
    skillTreePassiveBonuses && Number.isFinite(skillTreePassiveBonuses.def)
      ? Math.max(0, Math.floor(skillTreePassiveBonuses.def ?? 0))
      : 0;

  const setResult = computeEquipmentSetBonuses(equipped, classId);
  const setHp = setResult.totalBonus.hp;
  const setMp = setResult.totalBonus.mp;
  const setAtk = setResult.totalBonus.atk;
  const setDef = setResult.totalBonus.def;
  const hasSetBonus = setHp > 0 || setMp > 0 || setAtk > 0 || setDef > 0;

  return {
    base,
    totals: {
      bonusHp: bonuses.hp,
      bonusMp: bonuses.mp,
      bonusAtk: bonuses.atk,
      bonusDef: bonuses.def,
      ...(skillHp > 0 || skillMp > 0 || skillAtk > 0 || skillDef > 0
        ? {
            skillBonusHp: skillHp,
            skillBonusMp: skillMp,
            skillBonusAtk: skillAtk,
            skillBonusDef: skillDef,
          }
        : {}),
      ...(hasSetBonus
        ? {
            setBonusHp: setHp,
            setBonusMp: setMp,
            setBonusAtk: setAtk,
            setBonusDef: setDef,
          }
        : {}),
      maxHp: base.maxHp + bonuses.hp + skillHp + setHp,
      maxMp: base.maxMp + bonuses.mp + skillMp + setMp,
      atk: base.atk + bonuses.atk + skillAtk + setAtk,
      def: base.def + bonuses.def + skillDef + setDef,
    },
  };
}
