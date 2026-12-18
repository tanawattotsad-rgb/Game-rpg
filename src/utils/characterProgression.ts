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
  ItemStatBonuses,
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

/**
 * Computes consistent Level, EXP progress, Rank Title, and Level-scaled HP/MP/ATK/DEF
 * for any of the 4 RPG classes using LEVEL_PROGRESSION_TIERS.
 * Never mutates permanent base stats when equipment is equipped or unequipped.
 */
export function computeCharacterProgression(
  classId: CharacterClassId,
  rawXp: number,
): CharacterProgressionSummary {
  const safeXp = Number.isFinite(rawXp) && rawXp >= 0 ? Math.floor(rawXp) : 0;
  const classInfo =
    CHARACTER_CLASSES.find((c) => c.id === classId) ?? CHARACTER_CLASSES[0];

  let currentIdx = 0;
  for (let i = 0; i < LEVEL_PROGRESSION_TIERS.length; i++) {
    if (safeXp >= LEVEL_PROGRESSION_TIERS[i].requiredXp) {
      currentIdx = i;
    }
  }

  const currentTier = LEVEL_PROGRESSION_TIERS[currentIdx];
  const nextTier =
    currentIdx + 1 < LEVEL_PROGRESSION_TIERS.length
      ? LEVEL_PROGRESSION_TIERS[currentIdx + 1]
      : null;

  const xpIntoLevel = safeXp - currentTier.requiredXp;
  const xpNeededForLevel = nextTier
    ? Math.max(1, nextTier.requiredXp - currentTier.requiredXp)
    : 1;
  const xpRemainingToNext = nextTier
    ? Math.max(0, nextTier.requiredXp - safeXp)
    : 0;
  const progressPercent = nextTier
    ? Math.max(0, Math.min(100, Math.round((xpIntoLevel / xpNeededForLevel) * 100)))
    : 100;

  const bonusLevels = Math.max(0, currentTier.level - 1);
  const maxHp = classInfo.stats.hp + bonusLevels * 15;
  const maxMp = classInfo.stats.mp + bonusLevels * 12;
  const atk = classInfo.stats.atk + bonusLevels * 6;
  const def = classInfo.stats.def + bonusLevels * 5;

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
 * Purely sums bonuses across the 6 distinct equipment slots without double counting.
 */
export function computeEquipmentStatBonuses(
  classId: CharacterClassId,
  equipped: EquippedGearMap,
): ItemStatBonuses {
  let hp = 0;
  let mp = 0;
  let atk = 0;
  let def = 0;

  const seenItemIds = new Set<string>();

  for (const slot of GEAR_SLOTS) {
    const itemId = equipped[slot];
    if (!itemId || seenItemIds.has(itemId)) continue;
    const item = getItemDefinition(itemId);
    if (!item || !isItemCompatibleWithSlot(item, slot)) continue;
    if (!isItemCompatibleWithClass(item, classId)) continue;

    seenItemIds.add(itemId);
    hp += item.statBonuses.hp;
    mp += item.statBonuses.mp;
    atk += item.statBonuses.atk;
    def += item.statBonuses.def;
  }

  return {hp, mp, atk, def};
}

/**
 * Computes Base stats + Equipment Bonuses = Effective Totals deterministically.
 */
export function computeEffectiveCharacterStats(
  classId: CharacterClassId,
  rawXp: number,
  equipped: EquippedGearMap,
): {
  base: CharacterProgressionSummary;
  totals: ComputedEquipmentTotals;
} {
  const base = computeCharacterProgression(classId, rawXp);
  const bonuses = computeEquipmentStatBonuses(classId, equipped);

  return {
    base,
    totals: {
      bonusHp: bonuses.hp,
      bonusMp: bonuses.mp,
      bonusAtk: bonuses.atk,
      bonusDef: bonuses.def,
      maxHp: base.maxHp + bonuses.hp,
      maxMp: base.maxMp + bonuses.mp,
      atk: base.atk + bonuses.atk,
      def: base.def + bonuses.def,
    },
  };
}
