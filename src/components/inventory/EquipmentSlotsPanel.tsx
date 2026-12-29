import {Eye, Plus, Shield, Sparkles, X} from 'lucide-react';
import {
  formatEnhancedItemName,
  getEffectiveItemStatBonuses,
  getEnhancementTierStyle,
  getItemEnhancementLevel,
} from '../../data/enhancementData';
import {
  computeEquipmentSetBonuses,
  getEquipmentSetsForItem,
} from '../../data/equipmentSetData';
import {
  EQUIPMENT_SLOTS,
  getItemDefinition,
  RARITY_STYLES,
} from '../../data/itemData';
import type {
  CharacterClassId,
  EquipmentSlotId,
  EquippedGearMap,
  GameItemDefinition,
  InventoryStackEntry,
} from '../../types/rpg';
import {getRarityCardClass} from '../ui/PixelUi';
import {ItemPixelSprite} from './ItemPixelSprite';

interface EquipmentSlotsPanelProps {
  equipped: EquippedGearMap;
  classId?: CharacterClassId;
  inventoryItems?: InventoryStackEntry[];
  onInspectItem: (item: GameItemDefinition) => void;
  onUnequipSlot: (slot: EquipmentSlotId) => void;
  onSelectEmptySlot?: (slot: EquipmentSlotId) => void;
}

export function EquipmentSlotsPanel({
  equipped,
  classId,
  inventoryItems,
  onInspectItem,
  onUnequipSlot,
  onSelectEmptySlot,
}: EquipmentSlotsPanelProps) {
  const equippedCount = EQUIPMENT_SLOTS.filter((slot) => Boolean(equipped[slot.id])).length;
  const setBonusResult = computeEquipmentSetBonuses(equipped, classId);

  return (
    <div className="pixel-frame p-3.5 sm:p-5 [@media(orientation:landscape)_and_(max-height:560px)]:p-3 bg-[#12162F] space-y-3">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#252D57]">
        <div className="flex items-center gap-2 min-w-0">
          <Shield className="w-4 h-4 text-[#F5B82E] shrink-0" />
          <h2 className="font-pixel text-xs sm:text-sm text-[#F5B82E] truncate">
            อุปกรณ์ที่สวมใส่ (EQUIPMENT)
          </h2>
        </div>
        <span className="font-pixel text-[10px] text-[#9AA6D6] tabular-nums shrink-0">
          {equippedCount}/{EQUIPMENT_SLOTS.length} ช่อง
        </span>
      </div>

      {/* 6 Equipment Slots: Weapon, Armor, Helmet, Boots, Accessory 1, Accessory 2 */}
      <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-2">
        {EQUIPMENT_SLOTS.map((slot) => {
          const itemId = equipped[slot.id];
          const item = getItemDefinition(itemId);
          const rarityStyle = item ? RARITY_STYLES[item.rarity] : null;
          const enhLevel = item
            ? getItemEnhancementLevel(inventoryItems, item.id)
            : 0;
          const tierStyle = getEnhancementTierStyle(enhLevel);
          const effBonuses = item
            ? getEffectiveItemStatBonuses(item, enhLevel)
            : null;

          const statTexts: string[] = [];
          if (effBonuses) {
            if (effBonuses.hp > 0) statTexts.push(`+${effBonuses.hp} HP`);
            if (effBonuses.mp > 0) statTexts.push(`+${effBonuses.mp} MP`);
            if (effBonuses.atk > 0) statTexts.push(`+${effBonuses.atk} ATK`);
            if (effBonuses.def > 0) statTexts.push(`+${effBonuses.def} DEF`);
          }

          return (
            <div
              key={slot.id}
              className={`p-2.5 sm:p-3 [@media(orientation:landscape)_and_(max-height:560px)]:p-2 border-2 flex flex-col justify-between gap-2 ${
                item ? getRarityCardClass(item.rarity) : 'bg-[#141935] border-[#27305F]'
              }`}
              style={
                item && rarityStyle
                  ? {borderColor: rarityStyle.borderHex}
                  : undefined
              }
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="relative w-11 h-11 [@media(orientation:landscape)_and_(max-height:560px)]:w-9 [@media(orientation:landscape)_and_(max-height:560px)]:h-9 bg-[#0D1021] border-2 flex items-center justify-center shrink-0"
                  style={{
                    borderColor: rarityStyle ? rarityStyle.borderHex : '#334075',
                  }}
                >
                  {item ? (
                    <>
                      <ItemPixelSprite
                        iconType={item.iconType}
                        className="w-7 h-7 sm:w-8 sm:h-8"
                      />
                      {enhLevel > 0 && (
                        <span
                          className="absolute -top-1.5 -right-1.5 px-1 py-0.5 text-[8px] font-pixel border tabular-nums leading-none"
                          style={{
                            color: tierStyle.textHex,
                            borderColor: tierStyle.borderHex,
                            backgroundColor: tierStyle.bgHex,
                          }}
                        >
                          +{enhLevel}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="font-pixel text-[8px] text-[#5B6799]">
                      {slot.shortLabel}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1 text-[10px] leading-tight">
                    <span className="font-pixel text-[#9AA6D6] truncate">
                      {slot.labelThai}
                    </span>
                    {rarityStyle && (
                      <>
                        <span className="text-[#475596]">·</span>
                        <span
                          className="font-pixel font-bold shrink-0"
                          style={{color: rarityStyle.textHex}}
                        >
                          {rarityStyle.labelThai}
                        </span>
                      </>
                    )}
                  </div>

                  {item ? (
                    <>
                      <div className="text-xs sm:text-sm font-bold text-white truncate">
                        {formatEnhancedItemName(item.nameThai, enhLevel)}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-[#2EE59D] font-pixel tabular-nums truncate">
                        {statTexts.join(' · ')}
                      </div>
                      {getEquipmentSetsForItem(item.id).length > 0 && (
                        <div className="text-[9px] font-pixel text-[#F5B82E] truncate">
                          SET: {getEquipmentSetsForItem(item.id)[0].nameThai}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-[11px] text-[#6471A8] truncate">
                      ว่าง (ยังไม่ได้สวมใส่)
                    </div>
                  )}
                </div>
              </div>

              {item ? (
                <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-[#232B52]">
                  <button
                    type="button"
                    onClick={() => onInspectItem(item)}
                    aria-label={`ดูรายละเอียด ${item.nameThai}`}
                    className="pixel-btn-secondary flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[44px] text-xs font-semibold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                    <span>รายละเอียด</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUnequipSlot(slot.id)}
                    aria-label={`ถอด ${item.nameThai} ออกจากช่อง ${slot.labelThai}`}
                    className="pixel-btn-secondary flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[44px] text-xs font-bold text-[#FCA5A5] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 shrink-0" />
                    <span>ถอด (Unequip)</span>
                  </button>
                </div>
              ) : (
                onSelectEmptySlot && (
                  <button
                    type="button"
                    onClick={() => onSelectEmptySlot(slot.id)}
                    className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[44px] bg-[#0D1021] hover:bg-[#1A2144] border-2 border-[#313B70] text-[11px] font-semibold text-[#C8D0F0] hover:border-[#F5B82E] hover:text-[#F5B82E] active:translate-y-[1px] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 shrink-0" />
                    <span>เลือกไอเทมใส่ช่อง {slot.shortLabel}</span>
                  </button>
                )
              )}
            </div>
          );
        })}
      </div>

      {/* Phase 7.2: Equipment Set Bonuses Summary */}
      {setBonusResult.activeSets.length > 0 && (
        <div className="p-2.5 sm:p-3 bg-[#0D1021] border-2 border-[#F5B82E]/70 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#F5B82E]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>EQUIPMENT SET BONUSES</span>
            </span>
            {(setBonusResult.totalBonus.hp > 0 ||
              setBonusResult.totalBonus.mp > 0 ||
              setBonusResult.totalBonus.atk > 0 ||
              setBonusResult.totalBonus.def > 0) && (
              <span className="font-pixel text-[9px] text-[#2EE59D] tabular-nums">
                {setBonusResult.totalBonus.hp > 0 ? `+${setBonusResult.totalBonus.hp} HP ` : ''}
                {setBonusResult.totalBonus.mp > 0 ? `+${setBonusResult.totalBonus.mp} MP ` : ''}
                {setBonusResult.totalBonus.atk > 0 ? `+${setBonusResult.totalBonus.atk} ATK ` : ''}
                {setBonusResult.totalBonus.def > 0 ? `+${setBonusResult.totalBonus.def} DEF` : ''}
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            {setBonusResult.activeSets.map((entry) => {
              const isAnyActive = entry.activeTiers.length > 0;
              return (
                <div
                  key={entry.set.id}
                  className="p-2 bg-[#141935] border flex flex-col gap-1"
                  style={{
                    borderColor: isAnyActive ? entry.set.accentHex : '#27305F',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-bold truncate"
                      style={{
                        color: isAnyActive ? entry.set.accentHex : '#CBD5E1',
                      }}
                    >
                      {entry.set.nameThai}
                    </span>
                    <span className="font-pixel text-[10px] text-white tabular-nums shrink-0">
                      {entry.equippedCount}/{entry.totalPieces} ชิ้น
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] font-pixel">
                    {entry.set.tiers.map((tier) => {
                      const unlocked = entry.equippedCount >= tier.requiredPieces;
                      const parts = [
                        tier.bonuses.hp > 0 ? `+${tier.bonuses.hp} HP` : '',
                        tier.bonuses.mp > 0 ? `+${tier.bonuses.mp} MP` : '',
                        tier.bonuses.atk > 0 ? `+${tier.bonuses.atk} ATK` : '',
                        tier.bonuses.def > 0 ? `+${tier.bonuses.def} DEF` : '',
                      ]
                        .filter(Boolean)
                        .join(' ');
                      return (
                        <span
                          key={tier.requiredPieces}
                          className={
                            unlocked ? 'text-[#2EE59D]' : 'text-[#64748B]'
                          }
                        >
                          [{tier.labelThai}] {parts}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
