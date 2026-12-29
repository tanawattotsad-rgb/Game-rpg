import {
  getItemDefinition,
  isItemCompatibleWithClass,
  isItemCompatibleWithSlot,
} from './itemData';
import type {
  ActiveEquipmentSetSummary,
  CharacterClassId,
  ComputedSetBonusResult,
  EquipmentSetDefinition,
  EquipmentSlotId,
  EquippedGearMap,
  ItemStatBonuses,
} from '../types/rpg';

export const EQUIPMENT_SETS: EquipmentSetDefinition[] = [
  {
    id: 'starter_traveler',
    nameThai: 'เซตผู้เริ่มต้น',
    nameEnglish: 'Traveler Set',
    descriptionThai: 'อุปกรณ์พื้นฐานสำหรับนักผจญภัยหน้าใหม่ เสริมพลังสมดุลช่วงต้นเกม',
    accentHex: '#2EE59D',
    itemIds: [
      'eq-helm-01',
      'eq-arm-01',
      'eq-boot-01',
      'item-novice-crest',
    ],
    tiers: [
      {
        requiredPieces: 2,
        labelThai: '2 ชิ้น',
        bonuses: {hp: 18, mp: 8, atk: 4, def: 4},
      },
      {
        requiredPieces: 4,
        labelThai: '4 ชิ้น',
        bonuses: {hp: 32, mp: 16, atk: 8, def: 8},
      },
    ],
  },
  {
    id: 'emerald_warden',
    nameThai: 'เซตพงไพรมรกต',
    nameEnglish: 'Emerald Warden Set',
    descriptionThai: 'ชุดเกราะผู้พิทักษ์แห่งป่ามรกต คราฟต์ได้ที่โรงตีเหล็กและดรอปจากบอสป่ามรกต',
    accentHex: '#38BDF8',
    itemIds: [
      'eq-helm-03',
      'eq-arm-02',
      'eq-boot-02',
      'eq-acc-guardian',
    ],
    tiers: [
      {
        requiredPieces: 2,
        labelThai: '2 ชิ้น',
        bonuses: {hp: 30, mp: 12, atk: 8, def: 8},
      },
      {
        requiredPieces: 3,
        labelThai: '3 ชิ้น',
        bonuses: {hp: 40, mp: 16, atk: 10, def: 10},
      },
      {
        requiredPieces: 4,
        labelThai: '4 ชิ้น',
        bonuses: {hp: 60, mp: 24, atk: 14, def: 16},
      },
    ],
  },
  {
    id: 'sanctum_relic',
    nameThai: 'เซตวิหารโบราณ',
    nameEnglish: 'Sanctum Relic Set',
    descriptionThai: 'ศาสตราวุธและโบราณวัตถุระดับสูงสำหรับผู้พิชิตดันเจียนวิหารรากมรกต',
    accentHex: '#F5B82E',
    itemIds: [
      'eq-helm-02',
      'eq-arm-03',
      'item-ancient-seed',
      'item-sanctum-relic',
    ],
    tiers: [
      {
        requiredPieces: 2,
        labelThai: '2 ชิ้น',
        bonuses: {hp: 45, mp: 30, atk: 12, def: 10},
      },
      {
        requiredPieces: 3,
        labelThai: '3 ชิ้น',
        bonuses: {hp: 55, mp: 35, atk: 16, def: 14},
      },
      {
        requiredPieces: 4,
        labelThai: '4 ชิ้น',
        bonuses: {hp: 85, mp: 55, atk: 24, def: 20},
      },
    ],
  },
];

export function getEquipmentSetsForItem(itemId: string): EquipmentSetDefinition[] {
  return EQUIPMENT_SETS.filter((set) => set.itemIds.includes(itemId));
}

/**
 * Pure helper computing active Equipment Set bonuses from currently equipped items.
 * - Strictly deduplicates itemId across slots so equipping the same item twice counts as 1 piece.
 * - Players who do not meet any tier threshold receive { hp: 0, mp: 0, atk: 0, def: 0 } (100% backward-compatible).
 */
export function computeEquipmentSetBonuses(
  equipped?: EquippedGearMap | null,
  classId?: CharacterClassId,
): ComputedSetBonusResult {
  const totalBonus: ItemStatBonuses = {hp: 0, mp: 0, atk: 0, def: 0};
  if (!equipped || typeof equipped !== 'object') {
    return {activeSets: [], totalBonus};
  }

  const uniqueEquippedIds = new Set<string>();
  for (const [slotKey, val] of Object.entries(equipped)) {
    if (typeof val !== 'string' || !val.trim()) continue;
    const itemDef = getItemDefinition(val);
    if (!itemDef) continue;
    if (!isItemCompatibleWithSlot(itemDef, slotKey as EquipmentSlotId)) continue;
    if (classId && !isItemCompatibleWithClass(itemDef, classId)) continue;
    uniqueEquippedIds.add(val);
  }

  const activeSets: ActiveEquipmentSetSummary[] = [];

  for (const set of EQUIPMENT_SETS) {
    let equippedCount = 0;
    for (const itemId of set.itemIds) {
      if (uniqueEquippedIds.has(itemId)) {
        equippedCount += 1;
      }
    }

    if (equippedCount <= 0) continue;

    const sortedTiers = [...set.tiers].sort(
      (a, b) => a.requiredPieces - b.requiredPieces,
    );
    const activeTiers = sortedTiers.filter(
      (tier) => equippedCount >= tier.requiredPieces,
    );
    const nextTier =
      sortedTiers.find((tier) => equippedCount < tier.requiredPieces) ?? null;

    const setBonus: ItemStatBonuses = {hp: 0, mp: 0, atk: 0, def: 0};
    for (const tier of activeTiers) {
      setBonus.hp += tier.bonuses.hp;
      setBonus.mp += tier.bonuses.mp;
      setBonus.atk += tier.bonuses.atk;
      setBonus.def += tier.bonuses.def;
    }

    totalBonus.hp += setBonus.hp;
    totalBonus.mp += setBonus.mp;
    totalBonus.atk += setBonus.atk;
    totalBonus.def += setBonus.def;

    activeSets.push({
      set,
      equippedCount,
      totalPieces: set.itemIds.length,
      activeTiers,
      nextTier,
      bonus: setBonus,
    });
  }

  return {activeSets, totalBonus};
}
