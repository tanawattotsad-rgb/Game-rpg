import type {ShopCategoryId, ShopListingDefinition} from '../types/rpg';
import {getItemDefinition} from './itemData';

export const SHOP_CATEGORIES: Array<{
  id: ShopCategoryId;
  labelThai: string;
  labelEnglish: string;
}> = [
  {id: 'weapon', labelThai: 'อาวุธ', labelEnglish: 'WEAPON'},
  {id: 'armor', labelThai: 'เกราะ', labelEnglish: 'ARMOR'},
  {id: 'helmet', labelThai: 'หมวก', labelEnglish: 'HELMET'},
  {id: 'boots', labelThai: 'รองเท้า', labelEnglish: 'BOOTS'},
  {id: 'accessory', labelThai: 'เครื่องประดับ', labelEnglish: 'ACCESSORY'},
  {id: 'hp_potion', labelThai: 'ยาฟื้นฟู HP', labelEnglish: 'HP POTION'},
  {id: 'mp_potion', labelThai: 'ยาฟื้นฟู MP', labelEnglish: 'MP POTION'},
  {id: 'material', labelThai: 'วัตถุดิบตีบวก', labelEnglish: 'MATERIAL'},
];

/**
 * Phase 4.6 Shop Catalog (22 items across all 7 categories).
 * Strictly enforces sellPrice < buyPrice (~40%–46%) to prevent infinite-Gold exploits,
 * scaled proportionally to Quest Gold income (50G–150G per quest; 630G across starter quests).
 */
export const SHOP_LISTINGS: ShopListingDefinition[] = [
  // === 1. WEAPON (8 items) ===
  {
    itemId: 'eq-wpn-warrior-01',
    category: 'weapon',
    buyPrice: 75,
    sellPrice: 34,
    maxStock: 2,
  },
  {
    itemId: 'eq-wpn-mage-01',
    category: 'weapon',
    buyPrice: 75,
    sellPrice: 34,
    maxStock: 2,
  },
  {
    itemId: 'eq-wpn-archer-01',
    category: 'weapon',
    buyPrice: 75,
    sellPrice: 34,
    maxStock: 2,
  },
  {
    itemId: 'eq-wpn-healer-01',
    category: 'weapon',
    buyPrice: 75,
    sellPrice: 34,
    maxStock: 2,
  },
  {
    itemId: 'eq-wpn-warrior-02',
    category: 'weapon',
    buyPrice: 185,
    sellPrice: 85,
    maxStock: 1,
  },
  {
    itemId: 'eq-wpn-mage-02',
    category: 'weapon',
    buyPrice: 185,
    sellPrice: 85,
    maxStock: 1,
  },
  {
    itemId: 'eq-wpn-archer-02',
    category: 'weapon',
    buyPrice: 185,
    sellPrice: 85,
    maxStock: 1,
  },
  {
    itemId: 'eq-wpn-healer-02',
    category: 'weapon',
    buyPrice: 185,
    sellPrice: 85,
    maxStock: 1,
  },

  // === 2. ARMOR (3 items) ===
  {
    itemId: 'eq-arm-01',
    category: 'armor',
    buyPrice: 60,
    sellPrice: 28,
    maxStock: 2,
  },
  {
    itemId: 'eq-arm-02',
    category: 'armor',
    buyPrice: 170,
    sellPrice: 78,
    maxStock: 1,
  },
  {
    itemId: 'eq-arm-03',
    category: 'armor',
    buyPrice: 170,
    sellPrice: 78,
    maxStock: 1,
  },

  // === 3. HELMET (3 items) ===
  {
    itemId: 'eq-helm-01',
    category: 'helmet',
    buyPrice: 55,
    sellPrice: 25,
    maxStock: 2,
  },
  {
    itemId: 'eq-helm-03',
    category: 'helmet',
    buyPrice: 110,
    sellPrice: 50,
    maxStock: 1,
  },
  {
    itemId: 'eq-helm-02',
    category: 'helmet',
    buyPrice: 160,
    sellPrice: 74,
    maxStock: 1,
  },

  // === 4. BOOTS (2 items) ===
  {
    itemId: 'eq-boot-01',
    category: 'boots',
    buyPrice: 55,
    sellPrice: 25,
    maxStock: 2,
  },
  {
    itemId: 'eq-boot-02',
    category: 'boots',
    buyPrice: 115,
    sellPrice: 52,
    maxStock: 1,
  },

  // === 5. ACCESSORY (2 items) ===
  {
    itemId: 'eq-acc-01',
    category: 'accessory',
    buyPrice: 95,
    sellPrice: 44,
    maxStock: 2,
  },
  {
    itemId: 'eq-acc-02',
    category: 'accessory',
    buyPrice: 175,
    sellPrice: 80,
    maxStock: 1,
  },

  // === 6. HP POTION (2 items) ===
  {
    itemId: 'pot-hp-small',
    category: 'hp_potion',
    buyPrice: 25,
    sellPrice: 10,
    maxStock: 20,
  },
  {
    itemId: 'pot-hp-medium',
    category: 'hp_potion',
    buyPrice: 55,
    sellPrice: 24,
    maxStock: 10,
  },

  // === 7. MP POTION (2 items) ===
  {
    itemId: 'pot-mp-small',
    category: 'mp_potion',
    buyPrice: 25,
    sellPrice: 10,
    maxStock: 20,
  },
  {
    itemId: 'pot-mp-medium',
    category: 'mp_potion',
    buyPrice: 55,
    sellPrice: 24,
    maxStock: 10,
  },

  // === 8. ENHANCEMENT MATERIALS (2 items) ===
  {
    itemId: 'mat-forge-stone',
    category: 'material',
    buyPrice: 45,
    sellPrice: 18,
    maxStock: 50,
  },
  {
    itemId: 'mat-star-crystal',
    category: 'material',
    buyPrice: 120,
    sellPrice: 50,
    maxStock: 30,
  },
];

export const SHOP_LISTING_BY_ITEM_ID = new Map<string, ShopListingDefinition>(
  SHOP_LISTINGS.map((listing) => [listing.itemId, listing]),
);

/**
 * Sell prices for non-shop equippable quest accessories (strictly below equivalent gear value).
 * Quest relics (`category === 'quest'`) are always unsellable and return 0.
 */
const EXTRA_SELL_PRICE_BY_ITEM_ID: Record<string, number> = {
  'item-novice-crest': 22,
  'item-golden-rune': 35,
  'item-vanguard-compass': 60,
  'item-tome-wisdom': 95,
  'item-arcane-core': 110,
  'item-hunter-badge': 38,
  'eq-acc-guardian': 85,
  'item-forest-heart': 125,
};

export function getShopListing(itemId: string): ShopListingDefinition | undefined {
  return SHOP_LISTING_BY_ITEM_ID.get(itemId);
}

export function getItemSellPrice(itemId: string): number {
  const def = getItemDefinition(itemId);
  if (!def || def.category === 'quest') {
    return 0;
  }

  const listing = SHOP_LISTING_BY_ITEM_ID.get(itemId);
  if (listing) {
    return listing.sellPrice;
  }

  return EXTRA_SELL_PRICE_BY_ITEM_ID[itemId] ?? 0;
}

export function createInitialShopStockMap(): Record<string, number> {
  const stock: Record<string, number> = {};
  for (const listing of SHOP_LISTINGS) {
    stock[listing.itemId] = listing.maxStock;
  }
  return stock;
}
