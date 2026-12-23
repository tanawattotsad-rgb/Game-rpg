import type {
  EnhancementRequirement,
  EquipmentSlotId,
  GameItemDefinition,
  InventoryStackEntry,
  ItemStatBonuses,
} from '../types/rpg';

export const MIN_ENHANCEMENT_LEVEL = 0;
export const MAX_ENHANCEMENT_LEVEL = 10;

export const ENHANCEMENT_STONE_ITEM_ID = 'mat-forge-stone';
export const ENHANCEMENT_CRYSTAL_ITEM_ID = 'mat-star-crystal';

/**
 * Exact Enhancement Success Rates from +0->+1 through +9->+10:
 * +0->+1: 100%, +1->+2: 95%, +2->+3: 90%, +3->+4: 85%, +4->+5: 80%,
 * +5->+6: 70%,  +6->+7: 60%, +7->+8: 50%, +8->+9: 40%, +9->+10: 30%
 */
export const ENHANCEMENT_SUCCESS_RATES: readonly number[] = [
  100, // +0 -> +1
  95,  // +1 -> +2
  90,  // +2 -> +3
  85,  // +3 -> +4
  80,  // +4 -> +5
  70,  // +5 -> +6
  60,  // +6 -> +7
  50,  // +7 -> +8
  40,  // +8 -> +9
  30,  // +9 -> +10
];

const ENHANCEMENT_GOLD_COSTS: readonly number[] = [
  40,  // +0 -> +1
  65,  // +1 -> +2
  95,  // +2 -> +3
  130, // +3 -> +4
  175, // +4 -> +5
  230, // +5 -> +6
  300, // +6 -> +7
  380, // +7 -> +8
  480, // +8 -> +9
  600, // +9 -> +10
];

const ENHANCEMENT_STONE_COSTS: readonly number[] = [
  1, // +0 -> +1
  1, // +1 -> +2
  2, // +2 -> +3
  2, // +3 -> +4
  3, // +4 -> +5
  3, // +5 -> +6
  4, // +6 -> +7
  4, // +7 -> +8
  5, // +8 -> +9
  6, // +9 -> +10
];

const ENHANCEMENT_CRYSTAL_COSTS: readonly number[] = [
  0, // +0 -> +1
  0, // +1 -> +2
  0, // +2 -> +3
  0, // +3 -> +4
  0, // +4 -> +5
  1, // +5 -> +6
  1, // +6 -> +7
  2, // +7 -> +8
  2, // +8 -> +9
  3, // +9 -> +10
];

export function clampEnhancementLevel(rawLevel: unknown): number {
  if (typeof rawLevel !== 'number' || !Number.isFinite(rawLevel)) {
    return MIN_ENHANCEMENT_LEVEL;
  }
  return Math.max(
    MIN_ENHANCEMENT_LEVEL,
    Math.min(MAX_ENHANCEMENT_LEVEL, Math.floor(rawLevel)),
  );
}

export function getEnhancementRequirement(
  currentLevel: number,
): EnhancementRequirement | null {
  const safeLevel = clampEnhancementLevel(currentLevel);
  if (safeLevel >= MAX_ENHANCEMENT_LEVEL) {
    return null;
  }

  const materials: Array<{itemId: string; quantity: number}> = [
    {
      itemId: ENHANCEMENT_STONE_ITEM_ID,
      quantity: ENHANCEMENT_STONE_COSTS[safeLevel],
    },
  ];

  const crystalQty = ENHANCEMENT_CRYSTAL_COSTS[safeLevel];
  if (crystalQty > 0) {
    materials.push({
      itemId: ENHANCEMENT_CRYSTAL_ITEM_ID,
      quantity: crystalQty,
    });
  }

  return {
    fromLevel: safeLevel,
    toLevel: safeLevel + 1,
    successRatePercent: ENHANCEMENT_SUCCESS_RATES[safeLevel],
    goldCost: ENHANCEMENT_GOLD_COSTS[safeLevel],
    materials,
  };
}

/**
 * Pure cumulative enhancement stat bonus calculator by equipment slot and enhancement level (+0..+10).
 * Deterministic and stateless — never mutates base item catalog definitions or double-counts stats.
 */
export function getEnhancementStatBonus(
  item: GameItemDefinition | undefined | null,
  enhancementLevel: number,
): ItemStatBonuses {
  const level = clampEnhancementLevel(enhancementLevel);
  if (!item?.equipSlot || level <= 0) {
    return {hp: 0, mp: 0, atk: 0, def: 0};
  }

  const lowTiers = Math.min(level, 5); // +1..+5
  const highTiers = Math.max(0, level - 5); // +6..+10
  const hasMagicAffinity = item.statBonuses.mp > 0;

  switch (item.equipSlot) {
    case 'weapon':
      return {
        atk: lowTiers * 3 + highTiers * 5,
        def: 0,
        hp: level * 4,
        mp: hasMagicAffinity ? level * 3 : 0,
      };
    case 'armor':
      return {
        atk: 0,
        def: lowTiers * 2 + highTiers * 3,
        hp: lowTiers * 8 + highTiers * 12,
        mp: hasMagicAffinity ? level * 3 : 0,
      };
    case 'helmet':
      return {
        atk: hasMagicAffinity ? level * 1 : 0,
        def: lowTiers * 2 + highTiers * 3,
        hp: lowTiers * 5 + highTiers * 8,
        mp: hasMagicAffinity ? level * 3 : 0,
      };
    case 'boots':
      return {
        atk: lowTiers * 1 + highTiers * 2,
        def: lowTiers * 1 + highTiers * 2,
        hp: lowTiers * 5 + highTiers * 7,
        mp: hasMagicAffinity ? level * 2 : 0,
      };
    case 'accessory':
      return {
        atk: lowTiers * 2 + highTiers * 3,
        def: lowTiers * 1 + highTiers * 2,
        hp: lowTiers * 5 + highTiers * 8,
        mp: lowTiers * 4 + highTiers * 6,
      };
  }
}

export function getEffectiveItemStatBonuses(
  item: GameItemDefinition | undefined | null,
  enhancementLevel: number = 0,
): ItemStatBonuses {
  if (!item) {
    return {hp: 0, mp: 0, atk: 0, def: 0};
  }
  const bonus = getEnhancementStatBonus(item, enhancementLevel);
  return {
    hp: item.statBonuses.hp + bonus.hp,
    mp: item.statBonuses.mp + bonus.mp,
    atk: item.statBonuses.atk + bonus.atk,
    def: item.statBonuses.def + bonus.def,
  };
}

export function buildEnhancementLevelMap(
  itemsOrMap?:
    | InventoryStackEntry[]
    | Record<string, number>
    | null,
): Record<string, number> {
  const result: Record<string, number> = {};
  if (!itemsOrMap) return result;

  if (Array.isArray(itemsOrMap)) {
    for (const entry of itemsOrMap) {
      if (entry && typeof entry.itemId === 'string') {
        const lvl = clampEnhancementLevel(entry.enhancementLevel);
        if (lvl > 0) {
          result[entry.itemId] = Math.max(result[entry.itemId] ?? 0, lvl);
        }
      }
    }
    return result;
  }

  for (const [itemId, val] of Object.entries(itemsOrMap)) {
    const lvl = clampEnhancementLevel(val);
    if (lvl > 0) {
      result[itemId] = lvl;
    }
  }
  return result;
}

export function getItemEnhancementLevel(
  itemsOrMap:
    | InventoryStackEntry[]
    | Record<string, number>
    | undefined
    | null,
  itemId: string | undefined | null,
): number {
  if (!itemsOrMap || !itemId) return 0;
  if (Array.isArray(itemsOrMap)) {
    const entry = itemsOrMap.find((e) => e.itemId === itemId);
    return clampEnhancementLevel(entry?.enhancementLevel);
  }
  return clampEnhancementLevel(itemsOrMap[itemId]);
}

export function formatEnhancedItemName(
  nameThai: string,
  enhancementLevel: number,
): string {
  const lvl = clampEnhancementLevel(enhancementLevel);
  return lvl > 0 ? `${nameThai} +${lvl}` : nameThai;
}

export function getEnhancementTierStyle(level: number): {
  textHex: string;
  borderHex: string;
  bgHex: string;
  tierLabel: string;
} {
  const lvl = clampEnhancementLevel(level);
  if (lvl >= 10) {
    return {
      textHex: '#FDE047',
      borderHex: '#F5B82E',
      bgHex: '#3B2506',
      tierLabel: 'MAX +10',
    };
  }
  if (lvl >= 7) {
    return {
      textHex: '#DDD6FE',
      borderHex: '#A78BFA',
      bgHex: '#231942',
      tierLabel: `HIGH +${lvl}`,
    };
  }
  if (lvl >= 4) {
    return {
      textHex: '#BAE6FD',
      borderHex: '#38BDF8',
      bgHex: '#0E243D',
      tierLabel: `MID +${lvl}`,
    };
  }
  if (lvl >= 1) {
    return {
      textHex: '#A7F3D0',
      borderHex: '#2EE59D',
      bgHex: '#0F2B23',
      tierLabel: `PLUS +${lvl}`,
    };
  }
  return {
    textHex: '#CBD5E1',
    borderHex: '#475596',
    bgHex: '#151B36',
    tierLabel: 'BASE +0',
  };
}

export function getSlotFocusDescriptionThai(slot: EquipmentSlotId | GameItemDefinition['equipSlot']): string {
  switch (slot) {
    case 'weapon':
      return 'เน้นเพิ่ม ATK (+HP / +MP สายเวท)';
    case 'armor':
      return 'เน้นเพิ่ม DEF และ HP (+MP สายเวท)';
    case 'helmet':
      return 'เน้นเพิ่ม DEF และ HP (+ATK/MP สายเวท)';
    case 'boots':
      return 'เสริมสมดุล ATK, DEF และ HP';
    case 'accessory':
    case 'accessory1':
    case 'accessory2':
      return 'เสริมครบทั้ง ATK, DEF, HP และ MP';
    default:
      return 'เพิ่มค่าสถานะอุปกรณ์';
  }
}
