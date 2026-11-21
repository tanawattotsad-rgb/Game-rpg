import type {
  CharacterClassId,
  EquipmentSlotId,
  GameItemDefinition,
  ItemCategory,
  ItemRarity,
  ItemStatBonuses,
} from '../types/rpg';

export const EQUIPMENT_SLOTS: Array<{
  id: EquipmentSlotId;
  labelThai: string;
  labelEnglish: string;
}> = [
  {id: 'weapon', labelThai: 'อาวุธ (Weapon)', labelEnglish: 'WEAPON'},
  {id: 'helmet', labelThai: 'หมวก (Helmet)', labelEnglish: 'HELMET'},
  {id: 'armor', labelThai: 'เกราะ (Armor)', labelEnglish: 'ARMOR'},
  {id: 'boots', labelThai: 'รองเท้า (Boots)', labelEnglish: 'BOOTS'},
  {id: 'accessory', labelThai: 'เครื่องประดับ (Accessory)', labelEnglish: 'ACCESSORY'},
];

export const ITEM_CATEGORY_LABELS: Record<ItemCategory, string> = {
  weapon: 'อาวุธ',
  helmet: 'หมวก',
  armor: 'เกราะ',
  boots: 'รองเท้า',
  accessory: 'เครื่องประดับ',
  hp_potion: 'ยาฟื้นฟู HP',
  mp_potion: 'ยาฟื้นฟู MP',
  quest: 'ไอเทมภารกิจ',
};

export const RARITY_STYLES: Record<
  ItemRarity,
  {labelThai: string; borderHex: string; textHex: string; bgHex: string; rank: number}
> = {
  Common: {
    labelThai: 'Common',
    borderHex: '#64748B',
    textHex: '#CBD5E1',
    bgHex: '#151B36',
    rank: 1,
  },
  Uncommon: {
    labelThai: 'Uncommon',
    borderHex: '#2EE59D',
    textHex: '#A7F3D0',
    bgHex: '#0F2B23',
    rank: 2,
  },
  Rare: {
    labelThai: 'Rare',
    borderHex: '#38BDF8',
    textHex: '#BAE6FD',
    bgHex: '#0E243D',
    rank: 3,
  },
  Epic: {
    labelThai: 'Epic',
    borderHex: '#A78BFA',
    textHex: '#DDD6FE',
    bgHex: '#231942',
    rank: 4,
  },
};

export const CLASS_DISPLAY_NAMES: Record<CharacterClassId, string> = {
  warrior: 'Warrior',
  mage: 'Mage',
  archer: 'Archer',
  healer: 'Healer',
};

const ZERO_BONUSES: ItemStatBonuses = {hp: 0, mp: 0, atk: 0, def: 0};

/**
 * Complete Item Catalog (29 Items) — strictly separated from UI.
 * Covers Weapons, Helmets, Armor, Boots, Accessories, HP Potions, MP Potions, and Quest Items.
 */
export const ITEM_CATALOG: GameItemDefinition[] = [
  // === CLASS STARTER WEAPONS ===
  {
    id: 'eq-wpn-warrior-01',
    nameThai: 'ดาบเหล็กผู้พิทักษ์',
    nameEnglish: 'Iron Vanguard Blade',
    iconType: 'sword_iron',
    category: 'weapon',
    equipSlot: 'weapon',
    allowedClasses: ['warrior'],
    descriptionThai: 'ดาบเหล็กกล้ามาตรฐานของอัศวินประจำหมู่บ้าน เพิ่มพลังโจมตีและป้องกันแนวหน้า',
    rarity: 'Common',
    stackable: false,
    statBonuses: {hp: 10, mp: 0, atk: 18, def: 4},
  },
  {
    id: 'eq-wpn-mage-01',
    nameThai: 'คทารูนอาร์เคน',
    nameEnglish: 'Arcane Rune Staff',
    iconType: 'staff_arcane',
    category: 'weapon',
    equipSlot: 'weapon',
    allowedClasses: ['mage'],
    descriptionThai: 'คทาไม้โอ๊คประดับผลึกมานา เสริมพลังเวทมนตร์และการคำนวณสำหรับจอมเวท',
    rarity: 'Common',
    stackable: false,
    statBonuses: {hp: 5, mp: 25, atk: 16, def: 0},
  },
  {
    id: 'eq-wpn-archer-01',
    nameThai: 'ธนูไม้ไพรวายุ',
    nameEnglish: 'Windwood Shortbow',
    iconType: 'bow_wind',
    category: 'weapon',
    equipSlot: 'weapon',
    allowedClasses: ['archer'],
    descriptionThai: 'คันธนูน้ำหนักเบาแม่นยำสูง เหมาะสำหรับการยิงระยะไกลของสาย Archer',
    rarity: 'Common',
    stackable: false,
    statBonuses: {hp: 5, mp: 10, atk: 17, def: 2},
  },
  {
    id: 'eq-wpn-healer-01',
    nameThai: 'ไม้เท้าแสงรุ่งอรุณ',
    nameEnglish: 'Dawnlight Rod',
    iconType: 'rod_dawn',
    category: 'weapon',
    equipSlot: 'weapon',
    allowedClasses: ['healer'],
    descriptionThai: 'ไม้เท้าประดับตราแสงสีทองสำหรับผู้ฟื้นฟู เพิ่มทั้ง HP, MP และพลังป้องกัน',
    rarity: 'Common',
    stackable: false,
    statBonuses: {hp: 15, mp: 20, atk: 12, def: 5},
  },

  // === RARE TIER-2 SHOP WEAPONS ===
  {
    id: 'eq-wpn-warrior-02',
    nameThai: 'ดาบสุริยจักรพรรดิ',
    nameEnglish: 'Solar Knight Greatsword',
    iconType: 'sword_solar',
    category: 'weapon',
    equipSlot: 'weapon',
    allowedClasses: ['warrior'],
    descriptionThai: 'ดาบใหญ่ตีจากโลหะทองสุริยันโดยช่างตีเหล็กกิลด์ เพิ่มพลังโจมตีและพลังป้องกันระดับสูงสำหรับสาย Warrior',
    rarity: 'Rare',
    stackable: false,
    statBonuses: {hp: 20, mp: 0, atk: 32, def: 8},
  },
  {
    id: 'eq-wpn-mage-02',
    nameThai: 'คทาดาราจักรอาร์เคน',
    nameEnglish: 'Celestial Arc Staff',
    iconType: 'staff_celestial',
    category: 'weapon',
    equipSlot: 'weapon',
    allowedClasses: ['mage'],
    descriptionThai: 'คทาศิลาดาราที่รวมพลังมานาบริสุทธิ์ เพิ่ม Max MP และพลังโจมตีเวทมนตร์อย่างโดดเด่นสำหรับสาย Mage',
    rarity: 'Rare',
    stackable: false,
    statBonuses: {hp: 10, mp: 42, atk: 28, def: 2},
  },
  {
    id: 'eq-wpn-archer-02',
    nameThai: 'ธนูศรเงินประกายแสง',
    nameEnglish: 'Silverwind Longbow',
    iconType: 'bow_silver',
    category: 'weapon',
    equipSlot: 'weapon',
    allowedClasses: ['archer'],
    descriptionThai: 'คันธนูยาวแกะสลักด้วยโลหะเงินน้ำหนักเบา ยิงแม่นยำและรุนแรงยิ่งขึ้นสำหรับสาย Archer',
    rarity: 'Rare',
    stackable: false,
    statBonuses: {hp: 15, mp: 20, atk: 30, def: 4},
  },
  {
    id: 'eq-wpn-healer-02',
    nameThai: 'ไม้เท้าเซราฟิมรุ่งแสง',
    nameEnglish: 'Seraphic Light Rod',
    iconType: 'rod_seraph',
    category: 'weapon',
    equipSlot: 'weapon',
    allowedClasses: ['healer'],
    descriptionThai: 'ไม้เท้าศักดิ์สิทธิ์ประดับตราทองคำ เสริมทั้งพลังชีวิต มานา และเกราะคุ้มกันสำหรับสาย Healer',
    rarity: 'Rare',
    stackable: false,
    statBonuses: {hp: 30, mp: 36, atk: 22, def: 10},
  },

  // === HELMETS ===
  {
    id: 'eq-helm-01',
    nameThai: 'หมวกหนังนักเดินทาง',
    nameEnglish: 'Traveler Leather Cap',
    iconType: 'helm_leather',
    category: 'helmet',
    equipSlot: 'helmet',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'หมวกหนังเบาสบายที่นักผจญภัยทุกอาชีพสามารถสวมใส่ป้องกันแรงกระแทกได้',
    rarity: 'Common',
    stackable: false,
    statBonuses: {hp: 12, mp: 0, atk: 0, def: 6},
  },
  {
    id: 'eq-helm-02',
    nameThai: 'มงกุฎปราชญ์สีคราม',
    nameEnglish: 'Azure Scholar Crown',
    iconType: 'helm_crown',
    category: 'helmet',
    equipSlot: 'helmet',
    allowedClasses: ['mage', 'healer'],
    descriptionThai: 'ศิราภรณ์เสริมสมาธิและมานา ออกแบบเฉพาะสำหรับผู้ใช้เวทและผู้ฟื้นฟู',
    rarity: 'Rare',
    stackable: false,
    statBonuses: {hp: 15, mp: 22, atk: 6, def: 8},
  },
  {
    id: 'eq-helm-03',
    nameThai: 'หมวกเหล็กอัศวิน',
    nameEnglish: 'Knight Iron Helm',
    iconType: 'helm_knight',
    category: 'helmet',
    equipSlot: 'helmet',
    allowedClasses: ['warrior'],
    descriptionThai: 'หมวกเกราะเหล็กหนักทนทานสูง สวมใส่ได้เฉพาะสาย Warrior เท่านั้น',
    rarity: 'Uncommon',
    stackable: false,
    statBonuses: {hp: 30, mp: 0, atk: 2, def: 14},
  },

  // === ARMOR ===
  {
    id: 'eq-arm-01',
    nameThai: 'เสื้อคลุมผ้าทอเริ่มต้น',
    nameEnglish: 'Novice Linen Tunic',
    iconType: 'armor_tunic',
    category: 'armor',
    equipSlot: 'armor',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'ชุดเกราะฝึกหัดมาตรฐานของ EduSpace Academy ใช้ได้ทุกอาชีพ',
    rarity: 'Common',
    stackable: false,
    statBonuses: {hp: 15, mp: 5, atk: 0, def: 8},
  },
  {
    id: 'eq-arm-02',
    nameThai: 'เกราะเกล็ดผู้กล้า',
    nameEnglish: 'Vanguard Scale Mail',
    iconType: 'armor_scale',
    category: 'armor',
    equipSlot: 'armor',
    allowedClasses: ['warrior', 'archer'],
    descriptionThai: 'เกราะเกล็ดโลหะคล่องตัวสูง ออกแบบสำหรับสายปะทะ Warrior และ Archer',
    rarity: 'Rare',
    stackable: false,
    statBonuses: {hp: 40, mp: 0, atk: 5, def: 18},
  },
  {
    id: 'eq-arm-03',
    nameThai: 'อาภรณ์นักเวทแสงดาว',
    nameEnglish: 'Starlight Mage Robe',
    iconType: 'armor_robe',
    category: 'armor',
    equipSlot: 'armor',
    allowedClasses: ['mage', 'healer'],
    descriptionThai: 'เสื้อคลุมถักทอด้วยใยมานา เพิ่ม MP และพลังป้องกันเวทสำหรับ Mage และ Healer',
    rarity: 'Rare',
    stackable: false,
    statBonuses: {hp: 20, mp: 35, atk: 8, def: 12},
  },

  // === BOOTS ===
  {
    id: 'eq-boot-01',
    nameThai: 'รองเท้าบูทนักผจญภัย',
    nameEnglish: 'Adventurer Boots',
    iconType: 'boots_leather',
    category: 'boots',
    equipSlot: 'boots',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'รองเท้าเดินทางทนทานสำหรับก้าวข้ามสะพานและสำรวจพื้นที่หมู่บ้าน',
    rarity: 'Common',
    stackable: false,
    statBonuses: {hp: 10, mp: 0, atk: 4, def: 6},
  },
  {
    id: 'eq-boot-02',
    nameThai: 'รองเท้าสายลมวายุ',
    nameEnglish: 'Gale Striders',
    iconType: 'boots_gale',
    category: 'boots',
    equipSlot: 'boots',
    allowedClasses: ['archer', 'mage'],
    descriptionThai: 'รองเท้าเสริมความคล่องแคล่วและการตอบสนอง เหมาะสำหรับ Archer และ Mage',
    rarity: 'Uncommon',
    stackable: false,
    statBonuses: {hp: 15, mp: 15, atk: 10, def: 7},
  },

  // === ACCESSORIES ===
  {
    id: 'eq-acc-01',
    nameThai: 'แหวนศิลาพลังใจ',
    nameEnglish: 'Vitality Stone Ring',
    iconType: 'ring_stone',
    category: 'accessory',
    equipSlot: 'accessory',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'แหวนอัญมณีพื้นฐานที่ช่วยเสริมสมดุลพลังชีวิต มานา โจมตี และป้องกัน',
    rarity: 'Uncommon',
    stackable: false,
    statBonuses: {hp: 20, mp: 10, atk: 4, def: 4},
  },
  {
    id: 'eq-acc-02',
    nameThai: 'เครื่องรางปัญญาทองเหลือง',
    nameEnglish: 'Scholar Brass Amulet',
    iconType: 'amulet_brass',
    category: 'accessory',
    equipSlot: 'accessory',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'เครื่องรางโบราณจากคาราวานพ่อค้าบารอน เสริมค่า HP, MP, ATK และ DEF อย่างสมดุลทุกอาชีพ',
    rarity: 'Rare',
    stackable: false,
    statBonuses: {hp: 25, mp: 25, atk: 10, def: 8},
  },

  // === CONSUMABLE POTIONS ===
  {
    id: 'pot-hp-small',
    nameThai: 'น้ำยาฟื้นฟูพลังชีวิต',
    nameEnglish: 'Minor HP Potion',
    iconType: 'potion_hp',
    category: 'hp_potion',
    descriptionThai: 'ฟื้นฟู HP ทันที +45 หน่วย (ไม่สามารถใช้ได้หากพลังชีวิตเต็มอยู่แล้ว)',
    rarity: 'Common',
    stackable: true,
    statBonuses: ZERO_BONUSES,
    restoreAmount: {hp: 45},
  },
  {
    id: 'pot-hp-medium',
    nameThai: 'น้ำยาฟื้นฟูระดับกลาง',
    nameEnglish: 'Greater HP Potion',
    iconType: 'potion_hp_hi',
    category: 'hp_potion',
    descriptionThai: 'น้ำยาสูตรเข้มข้น ฟื้นฟู HP ทันที +90 หน่วย',
    rarity: 'Uncommon',
    stackable: true,
    statBonuses: ZERO_BONUSES,
    restoreAmount: {hp: 90},
  },
  {
    id: 'pot-mp-small',
    nameThai: 'คริสตัลเติมพลังเวท',
    nameEnglish: 'Minor MP Potion',
    iconType: 'potion_mp',
    category: 'mp_potion',
    descriptionThai: 'ฟื้นฟู MP ทันที +35 หน่วย (ไม่สามารถใช้ได้หากพลังเวทเต็มอยู่แล้ว)',
    rarity: 'Common',
    stackable: true,
    statBonuses: ZERO_BONUSES,
    restoreAmount: {mp: 35},
  },
  {
    id: 'pot-mp-medium',
    nameThai: 'น้ำยามานาบริสุทธิ์',
    nameEnglish: 'Greater MP Potion',
    iconType: 'potion_mp_hi',
    category: 'mp_potion',
    descriptionThai: 'น้ำยามานาความบริสุทธิ์สูง ฟื้นฟู MP ทันที +75 หน่วย',
    rarity: 'Uncommon',
    stackable: true,
    statBonuses: ZERO_BONUSES,
    restoreAmount: {mp: 75},
  },

  // === PHASE 4.4 QUEST REWARD ITEMS (Synced into Inventory & Equippable Accessories / Quest Relics) ===
  {
    id: 'item-novice-crest',
    nameThai: 'ตราศิษย์ใหม่',
    nameEnglish: 'Novice Crest',
    iconType: 'crest',
    category: 'accessory',
    equipSlot: 'accessory',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'เข็มกลัดประจำหอคอยอักขระ รางวัลจากภารกิจปฐมนิเทศ สวมใส่เป็นเครื่องประดับได้ทุกอาชีพ',
    rarity: 'Common',
    stackable: false,
    statBonuses: {hp: 15, mp: 8, atk: 4, def: 4},
  },
  {
    id: 'item-alchemy-flask',
    nameThai: 'ขวดแปรธาตุคริสตัล',
    nameEnglish: 'Alchemy Flask',
    iconType: 'flask',
    category: 'quest',
    descriptionThai: 'ไอเทมภารกิจล้ำค่าจากหอทดลองวิทยาศาสตร์ บันทึกความสำเร็จเส้นทางนักแปรธาตุ',
    rarity: 'Rare',
    stackable: true,
    statBonuses: ZERO_BONUSES,
  },
  {
    id: 'item-tome-wisdom',
    nameThai: 'คัมภีร์ปัญญา',
    nameEnglish: 'Tome of Wisdom',
    iconType: 'tome',
    category: 'accessory',
    equipSlot: 'accessory',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'ตำราโบราณที่รวบรวมศาสตร์ภาษาและอัลกอริทึม สวมใส่เสริม HP/MP และ ATK ได้สูง',
    rarity: 'Epic',
    stackable: false,
    statBonuses: {hp: 20, mp: 25, atk: 12, def: 6},
  },
  {
    id: 'item-golden-rune',
    nameThai: 'รูนคำนวณทองคำ',
    nameEnglish: 'Golden Abacus Rune',
    iconType: 'rune',
    category: 'accessory',
    equipSlot: 'accessory',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'แผ่นรูนสลักสมการโบราณสำหรับผู้ผ่านบททดสอบคณิตศาสตร์ เสริม MP และ ATK',
    rarity: 'Uncommon',
    stackable: false,
    statBonuses: {hp: 10, mp: 14, atk: 8, def: 2},
  },
  {
    id: 'item-arcane-core',
    nameThai: 'แกนพลังงานอาร์เคน',
    nameEnglish: 'Arcane Core',
    iconType: 'core',
    category: 'accessory',
    equipSlot: 'accessory',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'ผลึกพลังงานบริสุทธิ์ระดับ Epic จากกิลด์ EduSpace เพิ่มค่าสถานะรอบด้านอย่างโดดเด่น',
    rarity: 'Epic',
    stackable: false,
    statBonuses: {hp: 30, mp: 40, atk: 18, def: 10},
  },
  {
    id: 'item-explorer-map',
    nameThai: 'แผนที่นักสำรวจ',
    nameEnglish: 'Explorer Map',
    iconType: 'map',
    category: 'quest',
    descriptionThai: 'แผนที่หมู่บ้านเริ่มต้นฉบับละเอียดจากชาวเมือง เป็นหลักฐานการรู้จักชาวหมู่บ้านทุกคน',
    rarity: 'Common',
    stackable: true,
    statBonuses: ZERO_BONUSES,
  },
  {
    id: 'item-vanguard-compass',
    nameThai: 'เข็มทิศผู้กล้า',
    nameEnglish: 'Vanguard Compass',
    iconType: 'compass',
    category: 'accessory',
    equipSlot: 'accessory',
    allowedClasses: ['warrior', 'mage', 'archer', 'healer'],
    descriptionThai: 'เข็มทิศทองเหลืองแห่งกิลด์ เพิ่ม HP, ATK และ DEF สำหรับนักเดินทางข้ามแม่น้ำ',
    rarity: 'Rare',
    stackable: false,
    statBonuses: {hp: 25, mp: 15, atk: 10, def: 10},
  },
];

export const ITEM_BY_ID = new Map<string, GameItemDefinition>(
  ITEM_CATALOG.map((item) => [item.id, item]),
);

export function getItemDefinition(itemId: string | null | undefined): GameItemDefinition | undefined {
  if (!itemId) return undefined;
  return ITEM_BY_ID.get(itemId);
}

export function isEquippableCategory(category: ItemCategory): boolean {
  return (
    category === 'weapon' ||
    category === 'helmet' ||
    category === 'armor' ||
    category === 'boots' ||
    category === 'accessory'
  );
}

export function isItemCompatibleWithClass(
  item: GameItemDefinition,
  classId: CharacterClassId,
): boolean {
  if (!item.allowedClasses || item.allowedClasses.length === 0) {
    return true;
  }
  return item.allowedClasses.includes(classId);
}

export function formatAllowedClassesThai(item: GameItemDefinition): string {
  if (!item.allowedClasses || item.allowedClasses.length === 4) {
    return 'ใช้ได้ทุกอาชีพ (All Classes)';
  }
  return item.allowedClasses.map((c) => CLASS_DISPLAY_NAMES[c]).join(', ');
}

/**
 * Class-specific starter loadout + starter consumables + 1 cross-class Academy sample gear
 * so players immediately experience both compatible equipping and class restriction checks.
 */
export function getStarterInventoryEntriesForClass(
  classId: CharacterClassId,
): Array<{itemId: string; quantity: number}> {
  const starterWeaponByClass: Record<CharacterClassId, string> = {
    warrior: 'eq-wpn-warrior-01',
    mage: 'eq-wpn-mage-01',
    archer: 'eq-wpn-archer-01',
    healer: 'eq-wpn-healer-01',
  };

  // Provide 1 Academy reserve gear item belonging to another class so compatibility check is testable immediately
  const crossClassReserveItem =
    classId === 'warrior' ? 'eq-helm-02' : 'eq-helm-03';

  return [
    {itemId: starterWeaponByClass[classId], quantity: 1},
    {itemId: 'eq-helm-01', quantity: 1},
    {itemId: 'eq-arm-01', quantity: 1},
    {itemId: 'eq-boot-01', quantity: 1},
    {itemId: 'eq-acc-01', quantity: 1},
    {itemId: crossClassReserveItem, quantity: 1},
    {itemId: 'pot-hp-small', quantity: 3},
    {itemId: 'pot-hp-medium', quantity: 1},
    {itemId: 'pot-mp-small', quantity: 3},
    {itemId: 'pot-mp-medium', quantity: 1},
  ];
}

/**
 * Maps each Phase 4.4 Quest ID to the items unlocked in Inventory when claimed.
 * Always includes the exact Phase 4.4 quest reward item plus class/potion supply bonuses.
 */
export const QUEST_INVENTORY_GRANTS: Record<
  string,
  Array<{itemId: string; quantity: number}>
> = {
  'quest-learn-01': [
    {itemId: 'item-novice-crest', quantity: 1},
    {itemId: 'pot-hp-small', quantity: 2},
  ],
  'quest-learn-02': [
    {itemId: 'item-alchemy-flask', quantity: 1},
    {itemId: 'eq-arm-03', quantity: 1},
    {itemId: 'pot-mp-medium', quantity: 1},
  ],
  'quest-learn-03': [
    {itemId: 'item-tome-wisdom', quantity: 1},
    {itemId: 'eq-boot-02', quantity: 1},
  ],
  'quest-quiz-01': [
    {itemId: 'item-golden-rune', quantity: 1},
    {itemId: 'pot-mp-small', quantity: 2},
  ],
  'quest-quiz-02': [
    {itemId: 'item-arcane-core', quantity: 1},
    {itemId: 'eq-helm-02', quantity: 1},
  ],
  'quest-explore-01': [
    {itemId: 'item-explorer-map', quantity: 1},
    {itemId: 'pot-hp-medium', quantity: 1},
  ],
  'quest-explore-02': [
    {itemId: 'item-vanguard-compass', quantity: 1},
    {itemId: 'eq-arm-02', quantity: 1},
  ],
};
