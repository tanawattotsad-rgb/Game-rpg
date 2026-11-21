import {Eye, Shield, X} from 'lucide-react';
import {
  EQUIPMENT_SLOTS,
  getItemDefinition,
  RARITY_STYLES,
} from '../../data/itemData';
import type {
  EquipmentSlotId,
  EquippedGearMap,
  GameItemDefinition,
} from '../../types/rpg';
import {ItemPixelSprite} from './ItemPixelSprite';

interface EquipmentSlotsPanelProps {
  equipped: EquippedGearMap;
  onInspectItem: (item: GameItemDefinition) => void;
  onUnequipSlot: (slot: EquipmentSlotId) => void;
}

export function EquipmentSlotsPanel({
  equipped,
  onInspectItem,
  onUnequipSlot,
}: EquipmentSlotsPanelProps) {
  return (
    <div className="pixel-frame p-4 sm:p-5 bg-[#12162F] space-y-3.5">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#252D57]">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#F5B82E] shrink-0" />
          <h2 className="font-pixel text-xs sm:text-sm text-[#F5B82E]">
            อุปกรณ์ที่สวมใส่ (EQUIPMENT SLOTS)
          </h2>
        </div>
        <span className="font-pixel text-[10px] text-[#9AA6D6] tabular-nums">
          {Object.values(equipped).filter(Boolean).length}/5 ช่อง
        </span>
      </div>

      <div className="space-y-2.5">
        {EQUIPMENT_SLOTS.map((slot) => {
          const itemId = equipped[slot.id];
          const item = getItemDefinition(itemId);
          const rarityStyle = item ? RARITY_STYLES[item.rarity] : null;

          const statPills: string[] = [];
          if (item) {
            if (item.statBonuses.hp > 0) statPills.push(`+${item.statBonuses.hp} HP`);
            if (item.statBonuses.mp > 0) statPills.push(`+${item.statBonuses.mp} MP`);
            if (item.statBonuses.atk > 0) statPills.push(`+${item.statBonuses.atk} ATK`);
            if (item.statBonuses.def > 0) statPills.push(`+${item.statBonuses.def} DEF`);
          }

          return (
            <div
              key={slot.id}
              className="p-3 bg-[#161B36] border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{
                borderColor: rarityStyle ? rarityStyle.borderHex : '#27305F',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-12 h-12 bg-[#0D1021] border-2 flex items-center justify-center shrink-0"
                  style={{
                    borderColor: rarityStyle ? rarityStyle.borderHex : '#334075',
                  }}
                >
                  {item ? (
                    <ItemPixelSprite iconType={item.iconType} className="w-8 h-8" />
                  ) : (
                    <span className="font-pixel text-[9px] text-[#5B6799]">EMPTY</span>
                  )}
                </div>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="font-pixel text-[#9AA6D6]">{slot.labelThai}</span>
                    {rarityStyle && (
                      <>
                        <span className="text-[#475596]">·</span>
                        <span
                          className="font-pixel font-bold"
                          style={{color: rarityStyle.textHex}}
                        >
                          {rarityStyle.labelThai}
                        </span>
                      </>
                    )}
                  </div>

                  {item ? (
                    <>
                      <div className="text-sm font-bold text-white truncate">
                        {item.nameThai}
                      </div>
                      <div className="text-[11px] text-[#2EE59D] font-pixel tabular-nums">
                        {statPills.join(' · ')}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-[#6471A8]">
                      ยังไม่ได้สวมใส่อุปกรณ์ในช่องนี้
                    </div>
                  )}
                </div>
              </div>

              {item && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onInspectItem(item)}
                    aria-label={`ดูรายละเอียด ${item.nameThai}`}
                    className="pixel-btn-secondary inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] text-xs font-semibold cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>ดู</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUnequipSlot(slot.id)}
                    className="pixel-btn-secondary inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] text-xs font-bold text-[#FCA5A5] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Unequip</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
