import type {
  CraftingRecipeDefinition,
  InventoryStackEntry,
} from '../types/rpg';

export const CRAFTING_RECIPES: CraftingRecipeDefinition[] = [
  {
    id: 'craft-pot-hp-medium',
    nameThai: 'น้ำยาฟื้นฟูระดับกลาง',
    nameEnglish: 'Medium HP Potion',
    category: 'consumable',
    outputItemId: 'pot-hp-medium',
    outputQuantity: 1,
    goldCost: 30,
    materials: [
      {itemId: 'pot-hp-small', quantity: 2},
      {itemId: 'mat-forge-stone', quantity: 1},
    ],
    descriptionThai: 'กลั่นน้ำยาฟื้นฟู HP ระดับเล็กเข้ากับผงศิลาตีบวกเพื่อให้ฟื้นฟูได้แรงขึ้น',
    accentHex: '#EF4444',
  },
  {
    id: 'craft-pot-mp-medium',
    nameThai: 'น้ำยามานาบริสุทธิ์',
    nameEnglish: 'Medium MP Potion',
    category: 'consumable',
    outputItemId: 'pot-mp-medium',
    outputQuantity: 1,
    goldCost: 30,
    materials: [
      {itemId: 'pot-mp-small', quantity: 2},
      {itemId: 'mat-forge-stone', quantity: 1},
    ],
    descriptionThai: 'สกัดผลึกมานาบริสุทธิ์ให้เหมาะสำหรับการต่อสู้ในป่ามรกตและดันเจียน',
    accentHex: '#38BDF8',
  },
  {
    id: 'craft-eq-boot-02',
    nameThai: 'รองเท้าสายลมวายุ',
    nameEnglish: 'Galewind Boots',
    category: 'equipment',
    outputItemId: 'eq-boot-02',
    outputQuantity: 1,
    goldCost: 120,
    materials: [
      {itemId: 'mat-forge-stone', quantity: 4},
      {itemId: 'mat-star-crystal', quantity: 1},
    ],
    descriptionThai: 'ชิ้นส่วนเซตพงไพรมรกต (Emerald Warden) เพิ่ม HP, MP, ATK และ DEF',
    accentHex: '#2EE59D',
  },
  {
    id: 'craft-eq-helm-03',
    nameThai: 'หมวกเหล็กอัศวิน',
    nameEnglish: 'Knight Steel Helm',
    category: 'equipment',
    outputItemId: 'eq-helm-03',
    outputQuantity: 1,
    goldCost: 140,
    materials: [
      {itemId: 'mat-forge-stone', quantity: 5},
      {itemId: 'mat-star-crystal', quantity: 1},
    ],
    descriptionThai: 'ชิ้นส่วนเซตพงไพรมรกต (Emerald Warden) เพิ่ม HP และเกราะป้องกันสูง',
    accentHex: '#38BDF8',
  },
  {
    id: 'craft-eq-arm-02',
    nameThai: 'เกราะเกล็ดผู้กล้า',
    nameEnglish: 'Vanguard Scale Armor',
    category: 'equipment',
    outputItemId: 'eq-arm-02',
    outputQuantity: 1,
    goldCost: 220,
    materials: [
      {itemId: 'mat-forge-stone', quantity: 6},
      {itemId: 'mat-star-crystal', quantity: 2},
    ],
    descriptionThai: 'ชิ้นส่วนหลักเซตพงไพรมรกต (Emerald Warden) เพิ่ม HP +40, ATK +5, DEF +18',
    accentHex: '#F5B82E',
  },
  {
    id: 'craft-item-moss-charm',
    nameThai: 'เครื่องรางสปอร์มรกต',
    nameEnglish: 'Emerald Spore Charm',
    category: 'accessory',
    outputItemId: 'item-moss-charm',
    outputQuantity: 1,
    goldCost: 180,
    materials: [
      {itemId: 'mat-forge-stone', quantity: 4},
      {itemId: 'mat-star-crystal', quantity: 2},
    ],
    descriptionThai: 'เครื่องรางหายากจากศาสตร์ช่างตีเหล็ก เพิ่มทั้ง HP, MP, ATK และ DEF รอบด้าน',
    accentHex: '#A78BFA',
  },
];

export function getCraftingRecipeById(
  recipeId: string,
): CraftingRecipeDefinition | undefined {
  return CRAFTING_RECIPES.find((recipe) => recipe.id === recipeId);
}

export function getOwnedItemQuantity(
  inventoryItems: InventoryStackEntry[] | null | undefined,
  itemId: string,
): number {
  if (!Array.isArray(inventoryItems)) return 0;
  let total = 0;
  for (const entry of inventoryItems) {
    if (entry.itemId === itemId && Number.isFinite(entry.quantity) && entry.quantity > 0) {
      total += Math.floor(entry.quantity);
    }
  }
  return total;
}

export interface CanCraftCheckResult {
  ok: boolean;
  reason?: 'recipe_not_found' | 'insufficient_gold' | 'insufficient_material';
  missingMaterialItemId?: string;
}

/**
 * Pure check validating whether the player has sufficient materials and Gold to craft a recipe.
 */
export function canCraftRecipe(params: {
  recipe: CraftingRecipeDefinition | undefined;
  inventoryItems: InventoryStackEntry[];
  playerGold: number;
}): CanCraftCheckResult {
  const {recipe, inventoryItems, playerGold} = params;
  if (!recipe) {
    return {ok: false, reason: 'recipe_not_found'};
  }

  for (const mat of recipe.materials) {
    const owned = getOwnedItemQuantity(inventoryItems, mat.itemId);
    if (owned < mat.quantity) {
      return {
        ok: false,
        reason: 'insufficient_material',
        missingMaterialItemId: mat.itemId,
      };
    }
  }

  if (!Number.isFinite(playerGold) || playerGold < recipe.goldCost) {
    return {ok: false, reason: 'insufficient_gold'};
  }

  return {ok: true};
}
