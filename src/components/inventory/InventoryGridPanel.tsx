import {ArrowUpDown, Backpack, Search, X} from 'lucide-react';
import {
  computeInventoryBagMetrics,
  filterAndSortInventoryEntries,
  getEquipmentSlotMeta,
  getItemDisplayLevel,
  INVENTORY_BAG_CAPACITY,
  INVENTORY_CATEGORY_TABS,
  INVENTORY_SORT_OPTIONS,
  isItemCompatibleWithClass,
  ITEM_CATEGORY_LABELS,
  RARITY_STYLES,
} from '../../data/itemData';
import {
  clampEnhancementLevel,
  formatEnhancedItemName,
  getEffectiveItemStatBonuses,
  getEnhancementTierStyle,
} from '../../data/enhancementData';
import type {
  CharacterClassId,
  EquipmentSlotId,
  EquippedGearMap,
  GameItemDefinition,
  InventoryCategoryFilter,
  InventorySortMode,
  InventoryStackEntry,
} from '../../types/rpg';
import {ItemPixelSprite} from './ItemPixelSprite';

export type {InventoryCategoryFilter};

interface InventoryGridPanelProps {
  items: InventoryStackEntry[];
  equipped: EquippedGearMap;
  classId: CharacterClassId;
  categoryFilter: InventoryCategoryFilter;
  searchQuery: string;
  targetSlotHint?: EquipmentSlotId | null;
  selectedItemId?: string | null;
  sortMode: InventorySortMode;
  onFilterChange: (next: InventoryCategoryFilter) => void;
  onSearchChange: (next: string) => void;
  onClearSlotHint?: () => void;
  onSortChange: (next: InventorySortMode) => void;
  onSelectItem: (item: GameItemDefinition) => void;
}

export function InventoryGridPanel({
  items,
  equipped,
  classId,
  categoryFilter,
  searchQuery,
  targetSlotHint = null,
  selectedItemId = null,
  sortMode,
  onFilterChange,
  onSearchChange,
  onClearSlotHint,
  onSortChange,
  onSelectItem,
}: InventoryGridPanelProps) {
  const hintSlotMeta = targetSlotHint ? getEquipmentSlotMeta(targetSlotHint) : null;
  const metrics = computeInventoryBagMetrics(items, equipped, INVENTORY_BAG_CAPACITY);

  const visibleEntries = filterAndSortInventoryEntries(metrics.unequippedEntries, {
    categoryFilter,
    searchQuery,
    targetSlotHint,
    sortMode,
  });

  const capacityPct =
    metrics.capacity > 0
      ? Math.min(100, Math.round((metrics.usedSlots / metrics.capacity) * 100))
      : 0;

  return (
    <div className="pixel-frame p-3.5 sm:p-5 [@media(orientation:landscape)_and_(max-height:560px)]:p-3 bg-[#12162F] space-y-3">
      {/* Header + Bag Metrics & Capacity */}
      <div className="space-y-2 pb-2.5 border-b border-[#252D57]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Backpack className="w-4 h-4 text-[#A78BFA] shrink-0" />
            <h2 className="font-pixel text-xs sm:text-sm text-[#F5B82E] truncate">
              กระเป๋าเก็บไอเทม (INVENTORY BAG)
            </h2>
          </div>
          <span className="font-pixel text-[10px] text-[#9AA6D6] tabular-nums shrink-0">
            แสดง {visibleEntries.length}/{metrics.usedSlots} ช่อง
          </span>
        </div>

        {/* Bag Capacity Summary Row: Total Items, Used Slots, Free Slots */}
        <div className="p-2.5 bg-[#0D1021] border border-[#27305F] space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] tabular-nums">
            <span className="text-[#C8D0F0]">
              ไอเทมทั้งหมด:{' '}
              <strong className="font-pixel text-[#F5B82E]">
                {metrics.totalItemQuantity}
              </strong>{' '}
              ชิ้น
            </span>
            <span className="text-[#C8D0F0]">
              ช่องใช้งาน:{' '}
              <strong className="font-pixel text-[#38BDF8]">
                {metrics.usedSlots}/{metrics.capacity}
              </strong>{' '}
              ช่อง
            </span>
            <span className="text-[#C8D0F0]">
              ช่องว่าง:{' '}
              <strong className="font-pixel text-[#2EE59D]">
                {metrics.freeSlots}
              </strong>{' '}
              ช่อง
            </span>
          </div>

          <div className="pixel-bar-track h-2.5 p-0.5" aria-label="ความจุกระเป๋า">
            <div
              className="h-full bg-[#38BDF8] transition-all duration-200"
              style={{width: `${capacityPct}%`}}
            />
          </div>
        </div>
      </div>

      {/* Active Slot Filter Banner (when clicking an empty equipment slot) */}
      {hintSlotMeta && (
        <div className="p-2.5 bg-[#172247] border-2 border-[#38BDF8] flex items-center justify-between gap-2 text-xs text-[#BAE6FD]">
          <span>
            กำลังแสดงเฉพาะอุปกรณ์ในกระเป๋าที่ใส่ในช่อง{' '}
            <strong className="text-[#F5B82E]">{hintSlotMeta.labelThai}</strong>
          </span>
          {onClearSlotHint && (
            <button
              type="button"
              onClick={onClearSlotHint}
              className="pixel-btn-secondary inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[40px] text-xs font-bold shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>แสดงทั้งหมด</span>
            </button>
          )}
        </div>
      )}

      {/* Search Bar + 8-Mode Sort Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <div className="sm:col-span-7 relative flex items-center">
          <Search className="w-4 h-4 text-[#9AA6D6] absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาชื่อไอเทม (ไทย / English)..."
            aria-label="ค้นหาไอเทมจากชื่อ"
            className="w-full bg-[#0D1021] border border-[#2C3668] focus:border-[#F5B82E] focus:outline-none text-xs sm:text-sm text-white pl-9 pr-11 py-2 min-h-[44px]"
          />
          {searchQuery.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="ล้างคำค้นหา"
              className="absolute right-1 w-9 h-9 flex items-center justify-center text-[#9AA6D6] hover:text-white bg-[#171E3E] border border-[#2C3668] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="sm:col-span-5 flex items-center gap-1.5">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#9AA6D6] shrink-0" />
          <select
            aria-label="เรียงลำดับไอเทม"
            value={sortMode}
            onChange={(e) => onSortChange(e.target.value as InventorySortMode)}
            className="w-full bg-[#0D1021] border border-[#2C3668] text-xs text-white px-2.5 py-2 min-h-[44px] cursor-pointer"
          >
            {INVENTORY_SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                เรียง: {opt.labelThai}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 9 Item Category Tabs (All, Weapon, Armor, Helmet, Boots, Accessory, Consumable, Material, Other) */}
      <div
        role="tablist"
        aria-label="หมวดหมู่ไอเทม"
        className="flex flex-wrap items-center gap-1.5"
      >
        {INVENTORY_CATEGORY_TABS.map((tab) => {
          const count = metrics.categoryCounts[tab.id];
          const isActive = !targetSlotHint && categoryFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onFilterChange(tab.id)}
              className={`px-2.5 py-1.5 min-h-[40px] [@media(orientation:landscape)_and_(max-height:560px)]:min-h-[38px] text-[11px] sm:text-xs border cursor-pointer whitespace-nowrap inline-flex items-center gap-1 tabular-nums ${
                isActive
                  ? 'bg-[#1F274D] border-[#F5B82E] text-[#F5B82E] font-bold'
                  : 'bg-[#0D1021] border-[#27305F] text-[#C8D0F0] hover:border-[#475596]'
              }`}
            >
              <span>{tab.labelShort}</span>
              <span className="text-[10px] opacity-85">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Item Grid */}
      {visibleEntries.length === 0 ? (
        <div className="p-6 bg-[#0D1021] border border-[#27305F] text-center space-y-2">
          <div className="text-sm text-[#9AA6D6]">
            {searchQuery.trim().length > 0
              ? `ไม่พบไอเทมที่ตรงกับ "${searchQuery.trim()}"`
              : 'ไม่มีไอเทมที่ยังไม่ได้สวมใส่ในหมวดหมู่นี้'}
          </div>
          {searchQuery.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="pixel-btn-secondary px-3 py-2 min-h-[40px] text-xs font-bold cursor-pointer"
            >
              ล้างคำค้นหา
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">
          {visibleEntries.map(({entry, def}) => {
            const rarity = RARITY_STYLES[def.rarity];
            const itemLevel = getItemDisplayLevel(def);
            const isCompatible = def.equipSlot
              ? isItemCompatibleWithClass(def, classId)
              : true;
            const isSelected = selectedItemId === def.id;
            const enhLevel = def.equipSlot
              ? clampEnhancementLevel(entry.enhancementLevel)
              : 0;
            const tierStyle = getEnhancementTierStyle(enhLevel);
            const effBonuses = getEffectiveItemStatBonuses(def, enhLevel);

            const statPreview: string[] = [];
            if (effBonuses.atk > 0) statPreview.push(`ATK+${effBonuses.atk}`);
            if (effBonuses.def > 0) statPreview.push(`DEF+${effBonuses.def}`);

            return (
              <button
                key={def.id}
                type="button"
                onClick={() => onSelectItem(def)}
                className={`p-2.5 sm:p-3 border-2 text-left flex flex-col justify-between gap-2 transition-colors cursor-pointer min-h-[124px] ${
                  isSelected
                    ? 'bg-[#222B59] ring-2 ring-[#F5B82E]'
                    : 'bg-[#161B36] hover:bg-[#1C2245]'
                }`}
                style={{borderColor: isSelected ? '#F5B82E' : rarity.borderHex}}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div
                    className="relative w-10 h-10 sm:w-11 sm:h-11 bg-[#0D1021] border flex items-center justify-center shrink-0"
                    style={{borderColor: enhLevel > 0 ? tierStyle.borderHex : rarity.borderHex}}
                  >
                    <ItemPixelSprite iconType={def.iconType} className="w-7 h-7 sm:w-8 sm:h-8" />
                    {enhLevel > 0 && (
                      <span
                        className="absolute -bottom-1 -right-1 px-1 py-px font-pixel text-[8px] font-bold leading-none border tabular-nums"
                        style={{
                          backgroundColor: tierStyle.bgHex,
                          borderColor: tierStyle.borderHex,
                          color: tierStyle.textHex,
                        }}
                      >
                        +{enhLevel}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-0.5 text-right">
                    <span className="font-pixel text-[10px] text-[#F5B82E] tabular-nums">
                      x{entry.quantity}
                    </span>
                    <span className="font-pixel text-[9px] text-[#38BDF8] tabular-nums">
                      LV.{itemLevel}
                    </span>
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
                    {formatEnhancedItemName(def.nameThai, enhLevel)}
                  </div>
                  {statPreview.length > 0 ? (
                    <div className="font-pixel text-[9px] text-[#2EE59D] truncate tabular-nums">
                      {statPreview.join(' · ')}
                    </div>
                  ) : def.stackable && entry.quantity > 1 ? (
                    <div className="font-pixel text-[9px] text-[#9AA6D6] truncate tabular-nums">
                      ซ้อนกัน {entry.quantity} ชิ้น
                    </div>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
