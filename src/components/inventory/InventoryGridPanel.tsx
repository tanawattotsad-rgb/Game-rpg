import {ArrowUpDown, Backpack} from 'lucide-react';
import {
  getItemDefinition,
  isItemCompatibleWithClass,
  ITEM_CATEGORY_LABELS,
  RARITY_STYLES,
} from '../../data/itemData';
import type {
  CharacterClassId,
  EquippedGearMap,
  GameItemDefinition,
  InventorySortMode,
  InventoryStackEntry,
} from '../../types/rpg';
import {ItemPixelSprite} from './ItemPixelSprite';

export type InventoryCategoryFilter = 'all' | 'gear' | 'consumable' | 'quest';

interface InventoryGridPanelProps {
  items: InventoryStackEntry[];
  equipped: EquippedGearMap;
  classId: CharacterClassId;
  categoryFilter: InventoryCategoryFilter;
  sortMode: InventorySortMode;
  onFilterChange: (next: InventoryCategoryFilter) => void;
  onSortChange: (next: InventorySortMode) => void;
  onSelectItem: (item: GameItemDefinition) => void;
}

export function InventoryGridPanel({
  items,
  equipped,
  classId,
  categoryFilter,
  sortMode,
  onFilterChange,
  onSortChange,
  onSelectItem,
}: InventoryGridPanelProps) {
  const equippedSet = new Set(
    Object.values(equipped).filter((v): v is string => Boolean(v)),
  );

  const enriched = items
    .map((entry) => {
      const def = getItemDefinition(entry.itemId);
      return def ? {entry, def} : null;
    })
    .filter((x): x is {entry: InventoryStackEntry; def: GameItemDefinition} => x !== null)
    .filter(({def}) => {
      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'gear') {
        return (
          def.category === 'weapon' ||
          def.category === 'helmet' ||
          def.category === 'armor' ||
          def.category === 'boots' ||
          def.category === 'accessory'
        );
      }
      if (categoryFilter === 'consumable') {
        return def.category === 'hp_potion' || def.category === 'mp_potion';
      }
      return def.category === 'quest';
    });

  const sorted = [...enriched].sort((a, b) => {
    if (sortMode === 'rarity') {
      const diff =
        RARITY_STYLES[b.def.rarity].rank - RARITY_STYLES[a.def.rarity].rank;
      if (diff !== 0) return diff;
    } else if (sortMode === 'name') {
      return a.def.nameThai.localeCompare(b.def.nameThai, 'th');
    } else if (sortMode === 'quantity') {
      const diff = b.entry.quantity - a.entry.quantity;
      if (diff !== 0) return diff;
    }
    return 0;
  });

  return (
    <div className="pixel-frame p-4 sm:p-5 bg-[#12162F] space-y-4">
      {/* Header + Item Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#252D57]">
        <div className="flex items-center gap-2">
          <Backpack className="w-4 h-4 text-[#A78BFA] shrink-0" />
          <h2 className="font-pixel text-xs sm:text-sm text-[#F5B82E]">
            กระเป๋าเก็บไอเทม (INVENTORY BAG)
          </h2>
        </div>
        <span className="font-pixel text-[10px] text-[#9AA6D6] tabular-nums">
          {sorted.length} รายการ
        </span>
      </div>

      {/* Category Filter + Sort Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              {id: 'all', label: 'ทั้งหมด'},
              {id: 'gear', label: 'อุปกรณ์'},
              {id: 'consumable', label: 'ยาฟื้นฟู'},
              {id: 'quest', label: 'ภารกิจ'},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`px-3 py-2 min-h-[44px] text-xs border cursor-pointer whitespace-nowrap ${
                categoryFilter === tab.id
                  ? 'bg-[#1F274D] border-[#F5B82E] text-[#F5B82E] font-bold'
                  : 'bg-[#0D1021] border-[#27305F] text-[#C8D0F0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#9AA6D6] shrink-0" />
          <select
            aria-label="เรียงลำดับไอเทม"
            value={sortMode}
            onChange={(e) => onSortChange(e.target.value as InventorySortMode)}
            className="bg-[#0D1021] border border-[#2C3668] text-xs text-white px-2.5 py-2 min-h-[44px] cursor-pointer"
          >
            <option value="default">เรียง: ค่าเริ่มต้น</option>
            <option value="rarity">เรียง: ความหายากสูงสุด</option>
            <option value="name">เรียง: ชื่อ (ก-ฮ)</option>
            <option value="quantity">เรียง: จำนวนมากสุด</option>
          </select>
        </div>
      </div>

      {/* Grid Slots */}
      {sorted.length === 0 ? (
        <div className="p-6 bg-[#0D1021] border border-[#27305F] text-center text-sm text-[#9AA6D6]">
          ไม่พบไอเทมในหมวดหมู่นี้
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">
          {sorted.map(({entry, def}) => {
            const rarity = RARITY_STYLES[def.rarity];
            const isEquipped = equippedSet.has(def.id);
            const isCompatible = def.equipSlot
              ? isItemCompatibleWithClass(def, classId)
              : true;

            return (
              <button
                key={def.id}
                type="button"
                onClick={() => onSelectItem(def)}
                className="p-3 bg-[#161B36] hover:bg-[#1C2245] border-2 text-left flex flex-col justify-between gap-2.5 transition-colors cursor-pointer min-h-[120px]"
                style={{borderColor: rarity.borderHex}}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div
                    className="w-11 h-11 bg-[#0D1021] border flex items-center justify-center shrink-0"
                    style={{borderColor: rarity.borderHex}}
                  >
                    <ItemPixelSprite iconType={def.iconType} className="w-8 h-8" />
                  </div>

                  <div className="flex flex-col items-end gap-0.5">
                    <span className="font-pixel text-[10px] text-[#F5B82E] tabular-nums">
                      x{entry.quantity}
                    </span>
                    {isEquipped && (
                      <span className="font-pixel text-[9px] text-[#2EE59D]">
                        EQUIPPED
                      </span>
                    )}
                    {def.equipSlot && !isCompatible && (
                      <span className="font-pixel text-[9px] text-[#FB7185]">
                        LOCKED
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-0.5 min-w-0">
                  <div
                    className="font-pixel text-[9px] truncate"
                    style={{color: rarity.textHex}}
                  >
                    {rarity.labelThai} · {ITEM_CATEGORY_LABELS[def.category]}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-white truncate">
                    {def.nameThai}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
