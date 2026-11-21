import {AlertTriangle, CheckCircle2, Shield, Sparkles, X} from 'lucide-react';
import {useEffect} from 'react';
import {
  formatAllowedClassesThai,
  isItemCompatibleWithClass,
  ITEM_CATEGORY_LABELS,
  RARITY_STYLES,
} from '../../data/itemData';
import type {
  CharacterClassId,
  EquipmentSlotId,
  EquippedGearMap,
  GameItemDefinition,
} from '../../types/rpg';
import {ItemPixelSprite} from './ItemPixelSprite';

interface ItemDetailModalProps {
  item: GameItemDefinition;
  quantity: number;
  classId: CharacterClassId;
  equipped: EquippedGearMap;
  currentHp: number;
  maxHp: number;
  currentMp: number;
  maxMp: number;
  onEquip: (itemId: string) => void;
  onUnequip: (slot: EquipmentSlotId) => void;
  onUseConsumable: (itemId: string) => void;
  onClose: () => void;
}

export function ItemDetailModal({
  item,
  quantity,
  classId,
  equipped,
  currentHp,
  maxHp,
  currentMp,
  maxMp,
  onEquip,
  onUnequip,
  onUseConsumable,
  onClose,
}: ItemDetailModalProps) {
  const rarity = RARITY_STYLES[item.rarity];
  const isEquipment = Boolean(item.equipSlot);
  const isConsumable =
    item.category === 'hp_potion' || item.category === 'mp_potion';
  const isEquippedHere = item.equipSlot
    ? equipped[item.equipSlot] === item.id
    : false;
  const classCompatible = isItemCompatibleWithClass(item, classId);

  const hpAlreadyFull = item.category === 'hp_potion' && currentHp >= maxHp;
  const mpAlreadyFull = item.category === 'mp_potion' && currentMp >= maxMp;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const statList: Array<{label: string; value: number; color: string}> = [
    {label: 'HP', value: item.statBonuses.hp, color: '#FCA5A5'},
    {label: 'MP', value: item.statBonuses.mp, color: '#7DD3FC'},
    {label: 'ATK', value: item.statBonuses.atk, color: '#FCD34D'},
    {label: 'DEF', value: item.statBonuses.def, color: '#6EE7B7'},
  ].filter((s) => s.value > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-detail-title"
      className="fixed inset-0 z-50 bg-[#070914]/75 backdrop-blur-[1px] flex items-center justify-center safe-inset-hud"
    >
      <div
        className="w-full max-w-lg [@media(orientation:landscape)_and_(max-height:560px)]:max-w-3xl max-h-[90dvh] overflow-y-auto modal-scroll-safe pixel-frame bg-[#12162F] p-4 sm:p-5 space-y-3.5 sm:space-y-4 shadow-2xl border-2"
        style={{borderColor: rarity.borderHex}}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#252D57]">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-14 h-14 sm:w-16 sm:h-16 bg-[#0D1021] border-2 flex items-center justify-center shrink-0"
              style={{borderColor: rarity.borderHex}}
            >
              <ItemPixelSprite iconType={item.iconType} className="w-10 h-10 sm:w-11 sm:h-11" />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-pixel font-bold" style={{color: rarity.textHex}}>
                  {rarity.labelThai}
                </span>
                <span className="text-[#475596]">·</span>
                <span className="text-[#C8D0F0]">
                  {ITEM_CATEGORY_LABELS[item.category]}
                </span>
                <span className="text-[#475596]">·</span>
                <span className="font-pixel text-[#F5B82E] tabular-nums">
                  จำนวน {quantity}
                </span>
              </div>

              <h2
                id="item-detail-title"
                className="text-base sm:text-xl font-bold text-white truncate"
              >
                {item.nameThai}
              </h2>
              <p className="font-pixel text-[10px] text-[#9AA6D6]">
                {item.nameEnglish} · ID: {item.id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดรายละเอียดไอเทม"
            className="pixel-btn-secondary w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Landscape 2-Column Details + Actions */}
        <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-3.5 sm:gap-4 items-start">
          <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 space-y-3">
            {/* Description */}
            <p className="text-sm text-[#D6DDF8] leading-relaxed p-3 bg-[#0D1021] border border-[#27305F]">
              {item.descriptionThai}
            </p>

            {/* Class Compatibility / Quest Note */}
            {isEquipment && (
              <div className="p-3 bg-[#0D1021] border border-[#27305F] space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <Shield className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  <span className="text-[#C8D0F0]">
                    อาชีพที่สวมใส่ได้:{' '}
                    <strong className="text-white">{formatAllowedClassesThai(item)}</strong>
                  </span>
                </div>

                {!classCompatible && (
                  <div className="p-2.5 bg-[#36141F] border border-[#FB7185] text-xs text-[#FECDD3] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#FB7185] shrink-0" />
                    <span>
                      อาชีพปัจจุบันของคุณไม่สามารถสวมใส่อุปกรณ์ชิ้นนี้ได้
                    </span>
                  </div>
                )}
              </div>
            )}

            {item.category === 'quest' && (
              <div className="p-3 bg-[#0D1021] border border-[#27305F] flex items-center gap-2 text-xs text-[#DDD6FE]">
                <CheckCircle2 className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <span>ไอเทมที่ระลึกและหลักฐานความสำเร็จจากภารกิจ (ไม่สามารถสวมใส่ได้)</span>
              </div>
            )}
          </div>

          <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 space-y-3">
            {/* Stat Bonuses or Restore Amount */}
            {isEquipment && (
              <div className="p-3.5 bg-[#0D1021] border border-[#27305F] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-pixel text-[#F5B82E] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    โบนัสค่าสถานะ (BONUSES)
                  </span>
                  <span className="font-pixel text-[#9AA6D6]">
                    ช่อง: {item.equipSlot?.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-2">
                  {statList.map((stat) => (
                    <div
                      key={stat.label}
                      className="p-2 bg-[#161B36] border border-[#2C3668] text-center"
                    >
                      <div className="font-pixel text-[10px] text-[#9AA6D6]">
                        {stat.label}
                      </div>
                      <div
                        className="font-pixel text-sm font-bold tabular-nums mt-0.5"
                        style={{color: stat.color}}
                      >
                        +{stat.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isConsumable && (
              <div className="p-3.5 bg-[#0D1021] border border-[#27305F] space-y-2 text-xs sm:text-sm">
                <div className="font-pixel text-xs text-[#2EE59D]">
                  ผลการใช้งาน (CONSUMABLE EFFECT)
                </div>
                <div className="text-[#D6DDF8]">
                  {item.category === 'hp_potion'
                    ? `ฟื้นฟู HP +${item.restoreAmount?.hp ?? 0} หน่วย (HP ปัจจุบัน: ${currentHp}/${maxHp})`
                    : `ฟื้นฟู MP +${item.restoreAmount?.mp ?? 0} หน่วย (MP ปัจจุบัน: ${currentMp}/${maxMp})`}
                </div>
                {(hpAlreadyFull || mpAlreadyFull) && (
                  <div className="p-2.5 bg-[#2A2112] border border-[#F5B82E] text-xs text-[#FDE68A] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#F5B82E] shrink-0" />
                    <span>
                      {hpAlreadyFull
                        ? 'HP เต็มอยู่แล้ว ไม่สามารถใช้ HP Potion ได้'
                        : 'MP เต็มอยู่แล้ว ไม่สามารถใช้ MP Potion ได้'}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="pixel-btn-secondary px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>

              {isEquipment && isEquippedHere && item.equipSlot && (
                <button
                  type="button"
                  onClick={() => onUnequip(item.equipSlot!)}
                  className="pixel-btn-secondary px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold text-[#FCA5A5] cursor-pointer"
                >
                  ถอดอุปกรณ์ (Unequip)
                </button>
              )}

              {isEquipment && !isEquippedHere && (
                <button
                  type="button"
                  onClick={() => onEquip(item.id)}
                  disabled={!classCompatible}
                  className={`${
                    classCompatible
                      ? 'pixel-btn-primary cursor-pointer'
                      : 'bg-[#1A2040] text-[#6471A8] border-2 border-[#2B3463] cursor-not-allowed'
                  } px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold`}
                >
                  {classCompatible ? 'สวมใส่อุปกรณ์ (Equip)' : 'อาชีพไม่ตรงเงื่อนไข'}
                </button>
              )}

              {isConsumable && (
                <button
                  type="button"
                  onClick={() => onUseConsumable(item.id)}
                  disabled={quantity <= 0 || hpAlreadyFull || mpAlreadyFull}
                  className={`${
                    quantity > 0 && !hpAlreadyFull && !mpAlreadyFull
                      ? 'pixel-btn-primary cursor-pointer'
                      : 'bg-[#1A2040] text-[#6471A8] border-2 border-[#2B3463] cursor-not-allowed'
                  } px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold`}
                >
                  ใช้งานไอเทม (Use)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
