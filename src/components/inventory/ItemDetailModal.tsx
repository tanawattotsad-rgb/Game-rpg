import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Hammer,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  formatEnhancedItemName,
  getEffectiveItemStatBonuses,
  getEnhancementTierStyle,
  getItemEnhancementLevel,
} from '../../data/enhancementData';
import {
  CLASS_DISPLAY_NAMES,
  findEquippedSlotForItem,
  getAllowedTargetSlotsForItem,
  getEquipmentSlotMeta,
  getItemDefinition,
  getItemDisplayLevel,
  isItemCompatibleWithClass,
  ITEM_CATEGORY_LABELS,
  RARITY_STYLES,
} from '../../data/itemData';
import type {
  CharacterClassId,
  EquipmentSlotId,
  EquippedGearMap,
  GameItemDefinition,
  InventoryStackEntry,
} from '../../types/rpg';
import {ItemPixelSprite} from './ItemPixelSprite';

interface ItemDetailModalProps {
  item: GameItemDefinition;
  quantity: number;
  classId: CharacterClassId;
  equipped: EquippedGearMap;
  initialTargetSlot?: EquipmentSlotId | null;
  layoutMode?: 'panel' | 'modal';
  currentHp: number;
  maxHp: number;
  currentMp: number;
  maxMp: number;
  inventoryItems?: InventoryStackEntry[];
  onOpenBlacksmith?: () => void;
  onEquip: (itemId: string, targetSlot: EquipmentSlotId) => void;
  onUnequip: (slot: EquipmentSlotId) => void;
  onUseConsumable: (itemId: string) => void;
  onClose: () => void;
}

const ALL_CLASSES: CharacterClassId[] = ['warrior', 'mage', 'archer', 'healer'];

export function ItemDetailModal({
  item,
  quantity,
  classId,
  equipped,
  initialTargetSlot = null,
  layoutMode = 'panel',
  currentHp,
  maxHp,
  currentMp,
  maxMp,
  inventoryItems,
  onOpenBlacksmith,
  onEquip,
  onUnequip,
  onUseConsumable,
  onClose,
}: ItemDetailModalProps) {
  const rarity = RARITY_STYLES[item.rarity];
  const isEquipment = Boolean(item.equipSlot);
  const isConsumable =
    item.category === 'hp_potion' || item.category === 'mp_potion';

  const allowedTargetSlots = getAllowedTargetSlotsForItem(item);
  const currentlyEquippedSlot = findEquippedSlotForItem(equipped, item.id);
  const currentlyEquippedSlotMeta = currentlyEquippedSlot
    ? getEquipmentSlotMeta(currentlyEquippedSlot)
    : null;
  const classCompatible = isItemCompatibleWithClass(item, classId);
  const itemLevel = getItemDisplayLevel(item);
  const enhLevel = isEquipment
    ? getItemEnhancementLevel(inventoryItems, item.id)
    : 0;
  const tierStyle = getEnhancementTierStyle(enhLevel);
  const effectiveItemBonuses = getEffectiveItemStatBonuses(item, enhLevel);
  const displayItemName = formatEnhancedItemName(item.nameThai, enhLevel);

  const validInitialTarget =
    initialTargetSlot &&
    allowedTargetSlots.includes(initialTargetSlot) &&
    currentlyEquippedSlot !== initialTargetSlot
      ? initialTargetSlot
      : null;

  const [pendingConfirmSlot, setPendingConfirmSlot] =
    useState<EquipmentSlotId | null>(validInitialTarget);

  useEffect(() => {
    setPendingConfirmSlot(validInitialTarget);
  }, [item.id, validInitialTarget]);

  const hpAlreadyFull = item.category === 'hp_potion' && currentHp >= maxHp;
  const mpAlreadyFull = item.category === 'mp_potion' && currentMp >= maxMp;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (pendingConfirmSlot) {
          setPendingConfirmSlot(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, pendingConfirmSlot]);

  const statList: Array<{
    label: string;
    value: number;
    bonus: number;
    color: string;
  }> = [
    {
      label: 'ATK',
      value: effectiveItemBonuses.atk,
      bonus: effectiveItemBonuses.atk - item.statBonuses.atk,
      color: '#FCD34D',
    },
    {
      label: 'DEF',
      value: effectiveItemBonuses.def,
      bonus: effectiveItemBonuses.def - item.statBonuses.def,
      color: '#6EE7B7',
    },
    {
      label: 'HP',
      value: effectiveItemBonuses.hp,
      bonus: effectiveItemBonuses.hp - item.statBonuses.hp,
      color: '#FCA5A5',
    },
    {
      label: 'MP',
      value: effectiveItemBonuses.mp,
      bonus: effectiveItemBonuses.mp - item.statBonuses.mp,
      color: '#7DD3FC',
    },
  ];

  const pendingSlotMeta = pendingConfirmSlot
    ? getEquipmentSlotMeta(pendingConfirmSlot)
    : null;
  const pendingExistingItemId = pendingConfirmSlot
    ? equipped[pendingConfirmSlot]
    : null;
  const pendingExistingItem = pendingExistingItemId
    ? getItemDefinition(pendingExistingItemId)
    : undefined;
  const pendingExistingEnhLevel = pendingExistingItem
    ? getItemEnhancementLevel(inventoryItems, pendingExistingItem.id)
    : 0;
  const pendingExistingBonuses = pendingExistingItem
    ? getEffectiveItemStatBonuses(pendingExistingItem, pendingExistingEnhLevel)
    : {hp: 0, mp: 0, atk: 0, def: 0};

  const statDeltaEntries = pendingConfirmSlot
    ? (
        [
          {
            label: 'HP',
            delta:
              effectiveItemBonuses.hp -
              pendingExistingBonuses.hp -
              (currentlyEquippedSlot && currentlyEquippedSlot !== pendingConfirmSlot
                ? effectiveItemBonuses.hp
                : 0),
          },
          {
            label: 'MP',
            delta:
              effectiveItemBonuses.mp -
              pendingExistingBonuses.mp -
              (currentlyEquippedSlot && currentlyEquippedSlot !== pendingConfirmSlot
                ? effectiveItemBonuses.mp
                : 0),
          },
          {
            label: 'ATK',
            delta:
              effectiveItemBonuses.atk -
              pendingExistingBonuses.atk -
              (currentlyEquippedSlot && currentlyEquippedSlot !== pendingConfirmSlot
                ? effectiveItemBonuses.atk
                : 0),
          },
          {
            label: 'DEF',
            delta:
              effectiveItemBonuses.def -
              pendingExistingBonuses.def -
              (currentlyEquippedSlot && currentlyEquippedSlot !== pendingConfirmSlot
                ? effectiveItemBonuses.def
                : 0),
          },
        ] as const
      ).filter((s) => s.delta !== 0)
    : [];

  const isModalOverlay = layoutMode === 'modal';

  const cardContent = (
    <div
      aria-labelledby="item-detail-title"
      className={
        isModalOverlay
          ? 'pixel-modal-enter w-full max-w-xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-4xl max-h-[calc(100dvh-16px)] sm:max-h-[90dvh] flex flex-col overflow-hidden pixel-frame-gold bg-[#12162F] shadow-2xl border-2'
          : 'pixel-panel-enter pixel-frame bg-[#12162F] p-3.5 sm:p-4 space-y-3 border-2'
      }
      style={{borderColor: rarity.borderHex}}
    >
      {/* Header: Sprite, Name, Type, Required Level, Rarity, Quantity */}
      <div
        className={`flex items-start justify-between gap-2.5 border-b border-[#252D57] ${
          isModalOverlay
            ? 'shrink-0 px-3 py-2 sm:px-5 sm:py-3 bg-[#161B36]'
            : 'pb-2.5'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="relative w-13 h-13 sm:w-14 sm:h-14 bg-[#0D1021] border-2 flex items-center justify-center shrink-0"
            style={{borderColor: enhLevel > 0 ? tierStyle.borderHex : rarity.borderHex}}
          >
            <ItemPixelSprite
              iconType={item.iconType}
              className="w-9 h-9 sm:w-10 sm:h-10"
            />
            {enhLevel > 0 && (
              <span
                className="absolute -bottom-1 -right-1 px-1 py-0.5 font-pixel text-[9px] font-bold leading-none border tabular-nums"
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

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-pixel font-bold" style={{color: rarity.textHex}}>
                {rarity.labelThai}
              </span>
              <span className="text-[#475596]">·</span>
              <span className="text-[#C8D0F0]">
                ประเภท: {ITEM_CATEGORY_LABELS[item.category]}
              </span>
              <span className="text-[#475596]">·</span>
              <span className="font-pixel text-[#38BDF8] tabular-nums">
                ระดับที่ต้องการ LV.{itemLevel}
              </span>
              {enhLevel > 0 && (
                <>
                  <span className="text-[#475596]">·</span>
                  <span
                    className="font-pixel font-bold tabular-nums"
                    style={{color: tierStyle.textHex}}
                  >
                    ตีบวก +{enhLevel}
                  </span>
                </>
              )}
            </div>

            <h2
              id="item-detail-title"
              className="text-base sm:text-lg font-bold text-white truncate"
            >
              {displayItemName}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-[10px]">
              <span className="font-pixel text-[#9AA6D6] truncate">
                {item.nameEnglish}
              </span>
              <span className="text-[#475596]">·</span>
              <span className="font-pixel text-[#F5B82E] tabular-nums">
                จำนวนที่มี: {quantity} {item.stackable ? '(ซ้อนได้)' : '(ชิ้นเดี่ยว)'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดรายละเอียดไอเทม"
          className="pixel-btn-secondary px-2.5 py-2 min-h-[44px] inline-flex items-center gap-1 text-[11px] font-bold shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">ปิด</span>
        </button>
      </div>

      {/* Content Layout: scrollable body inside modal overlay; clean single-column flow in docked side panel */}
      <div
        className={
          isModalOverlay
            ? 'flex-1 min-h-0 overflow-y-auto modal-scroll-safe p-3 sm:p-4 [@media(orientation:landscape)_and_(max-height:560px)]:p-2.5 grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-3 items-start'
            : 'space-y-3'
        }
      >
        {/* Description, Class Compatibility, Stat Bonuses */}
        <div
          className={
            isModalOverlay
              ? '[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 space-y-3'
              : 'space-y-2.5'
          }
        >
          <p className="text-xs sm:text-sm text-[#D6DDF8] leading-relaxed p-2.5 sm:p-3 bg-[#0D1021] border border-[#27305F]">
            {item.descriptionThai}
          </p>

            {/* Class Compatibility List (Warrior, Mage, Archer, Healer) */}
            {isEquipment && (
              <div className="p-3 bg-[#0D1021] border border-[#27305F] space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#C8D0F0]">
                    <Shield className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                    <span>อาชีพที่ใช้งานได้</span>
                  </span>
                  <span className="font-pixel text-[10px] text-[#9AA6D6]">
                    ระดับ LV.{itemLevel}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-pixel">
                  {ALL_CLASSES.map((cid) => {
                    const allowed = isItemCompatibleWithClass(item, cid);
                    const isCurrent = cid === classId;
                    return (
                      <div
                        key={cid}
                        className={`px-1.5 py-1.5 border ${
                          allowed
                            ? isCurrent
                              ? 'bg-[#0F2B23] border-[#2EE59D] text-[#A7F3D0]'
                              : 'bg-[#161B36] border-[#334075] text-[#E2E8F0]'
                            : 'bg-[#1E1320] border-[#4A2033] text-[#7D6676] line-through'
                        }`}
                      >
                        {CLASS_DISPLAY_NAMES[cid]}
                      </div>
                    );
                  })}
                </div>

                {!classCompatible && (
                  <div className="p-2.5 bg-[#36141F] border border-[#FB7185] text-xs text-[#FECDD3] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#FB7185] shrink-0" />
                    <span>
                      อาชีพปัจจุบัน ({CLASS_DISPLAY_NAMES[classId]}) ไม่สามารถสวมใส่อุปกรณ์ชิ้นนี้ได้
                    </span>
                  </div>
                )}
              </div>
            )}

          {/* Stat Bonuses (always shows ATK, DEF, HP, MP) */}
          <div className="p-2.5 sm:p-3 bg-[#0D1021] border border-[#27305F] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-pixel text-[#F5B82E] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                ค่าสถานะ (ATK / DEF / HP / MP)
              </span>
              {isEquipment && (
                <span className="font-pixel text-[10px] text-[#9AA6D6]">
                  {item.equipSlot === 'accessory'
                    ? 'ช่อง: ACC 1 / ACC 2'
                    : `ช่อง: ${item.equipSlot?.toUpperCase()}`}
                </span>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {statList.map((stat) => (
                <div
                  key={stat.label}
                  className="p-1.5 sm:p-2 bg-[#161B36] border border-[#2C3668] text-center"
                >
                  <div className="font-pixel text-[9px] text-[#9AA6D6]">
                    {stat.label}
                  </div>
                  <div
                    className="font-pixel text-xs sm:text-sm font-bold tabular-nums mt-0.5"
                    style={{color: stat.value > 0 ? stat.color : '#6471A8'}}
                  >
                    {stat.value > 0 ? `+${stat.value}` : '0'}
                  </div>
                  {stat.bonus > 0 && (
                    <div className="font-pixel text-[8px] text-[#F97316] tabular-nums mt-0.5">
                      (+{stat.bonus} ตีบวก)
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {(item.category === 'quest' ||
            item.category === 'material' ||
            item.category === 'other') && (
            <div className="p-2.5 bg-[#0D1021] border border-[#27305F] flex items-center gap-2 text-xs text-[#DDD6FE]">
              <CheckCircle2 className="w-4 h-4 text-[#A78BFA] shrink-0" />
              <span>
                {item.category === 'quest'
                  ? 'ไอเทมที่ระลึกและหลักฐานความสำเร็จจากภารกิจ (ไม่สามารถสวมใส่ได้)'
                  : 'ไอเทมทั่วไป/วัตถุดิบในกระเป๋า (ไม่สามารถสวมใส่ได้)'}
              </span>
            </div>
          )}
        </div>

        {/* Slot Inspection, Pre-Equip Confirmation, Unequip, or Consumable */}
        <div
          className={
            isModalOverlay
              ? '[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 space-y-3'
              : 'space-y-2.5'
          }
        >
            {/* Consumable Effect */}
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

            {/* Equipment Slot Selector + Confirmation Flow */}
            {isEquipment && (
              <div className="p-3.5 bg-[#0D1021] border border-[#27305F] space-y-3">
                {/* Currently Equipped Banner + Unequip Button */}
                {currentlyEquippedSlotMeta && currentlyEquippedSlot && (
                  <div className="p-2.5 bg-[#0F2B23] border border-[#2EE59D] space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#A7F3D0]">
                      <span>
                        กำลังสวมใส่อยู่ในช่อง:{' '}
                        <strong className="text-white">
                          {currentlyEquippedSlotMeta.labelThai}
                        </strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUnequip(currentlyEquippedSlot)}
                      className="pixel-btn-secondary w-full px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold text-[#FCA5A5] cursor-pointer"
                    >
                      ถอดอุปกรณ์ออกจากช่อง {currentlyEquippedSlotMeta.shortLabel} (Unequip)
                    </button>
                  </div>
                )}

                {/* Step 1: Select Target Slot Based on Item Type */}
                {!pendingConfirmSlot && (
                  <div className="space-y-2">
                    <div className="font-pixel text-[11px] text-[#F5B82E]">
                      {item.equipSlot === 'accessory'
                        ? 'เลือกตำแหน่งเครื่องประดับที่ต้องการสวมใส่:'
                        : 'ตำแหน่งอุปกรณ์สำหรับไอเทมชิ้นนี้:'}
                    </div>

                    <div className="space-y-2">
                      {allowedTargetSlots.map((slotId) => {
                        const slotMeta = getEquipmentSlotMeta(slotId);
                        const existingId = equipped[slotId];
                        const existingDef = existingId
                          ? getItemDefinition(existingId)
                          : undefined;
                        const isAlreadyInThisSlot = existingId === item.id;

                        return (
                          <button
                            key={slotId}
                            type="button"
                            disabled={!classCompatible || isAlreadyInThisSlot}
                            onClick={() => setPendingConfirmSlot(slotId)}
                            className={`w-full p-2.5 min-h-[48px] border-2 text-left flex items-center justify-between gap-2 ${
                              !classCompatible || isAlreadyInThisSlot
                                ? 'bg-[#13172D] border-[#27305F] text-[#6471A8] cursor-not-allowed'
                                : 'bg-[#192147] hover:bg-[#222D61] border-[#38BDF8] hover:border-[#F5B82E] text-white cursor-pointer'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold">
                                {isAlreadyInThisSlot
                                  ? `กำลังใส่ใน ${slotMeta.labelThai}`
                                  : currentlyEquippedSlot &&
                                      currentlyEquippedSlot !== slotId
                                    ? `ย้ายไปช่อง ${slotMeta.labelThai}`
                                    : `สวมใส่ช่อง ${slotMeta.labelThai}`}
                              </div>
                              <div className="text-[11px] text-[#9AA6D6] truncate">
                                {isAlreadyInThisSlot
                                  ? 'กำลังสวมใส่ไอเทมชิ้นนี้อยู่ในช่องนี้แล้ว'
                                  : existingDef
                                    ? `ปัจจุบันใส่: ${formatEnhancedItemName(
                                        existingDef.nameThai,
                                        getItemEnhancementLevel(inventoryItems, existingDef.id),
                                      )} (จะถอดคืนกระเป๋าอัตโนมัติ)`
                                    : 'สถานะช่อง: ว่างอยู่ พร้อมสวมใส่'}
                              </div>
                            </div>

                            {!isAlreadyInThisSlot && classCompatible && (
                              <ArrowRight className="w-4 h-4 text-[#F5B82E] shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 2: Verification & Confirmation Box Before Equipping */}
                {pendingConfirmSlot && pendingSlotMeta && (
                  <div className="p-3 bg-[#171E3E] border-2 border-[#F5B82E] space-y-2.5">
                    <div className="font-pixel text-xs text-[#F5B82E]">
                      ตรวจสอบก่อนยืนยันสวมใส่ (CONFIRM EQUIP)
                    </div>

                    <div className="space-y-1.5 text-xs text-[#E2E8F0]">
                      <div>
                        ตำแหน่งที่เลือก:{' '}
                        <strong className="text-[#38BDF8]">
                          {pendingSlotMeta.labelThai}
                        </strong>
                      </div>

                      {pendingExistingItem ? (
                        <div className="p-2 bg-[#2A2112] border border-[#F5B82E] text-[#FDE68A]">
                          ช่องนี้มี{' '}
                          <strong>
                            {formatEnhancedItemName(
                              pendingExistingItem.nameThai,
                              pendingExistingEnhLevel,
                            )}
                          </strong>{' '}
                          อยู่แล้ว — เมื่อยืนยัน ระบบจะถอดกลับเข้ากระเป๋าโดยอัตโนมัติ และสวมใส่{' '}
                          <strong>{displayItemName}</strong> แทน
                        </div>
                      ) : (
                        <div className="p-2 bg-[#0F2B23] border border-[#2EE59D] text-[#A7F3D0]">
                          ช่อง {pendingSlotMeta.shortLabel} ว่างอยู่ — พร้อมสวมใส่{' '}
                          <strong>{displayItemName}</strong> ทันที
                        </div>
                      )}

                      {currentlyEquippedSlot &&
                        currentlyEquippedSlot !== pendingConfirmSlot && (
                          <div className="text-[11px] text-[#BAE6FD]">
                            * ไอเทมนี้จะย้ายจาก{' '}
                            {getEquipmentSlotMeta(currentlyEquippedSlot).shortLabel} ไปยัง{' '}
                            {pendingSlotMeta.shortLabel} โดยไม่เกิดการซ้ำซ้อน
                          </div>
                        )}

                      {statDeltaEntries.length > 0 && (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 font-pixel text-[10px] tabular-nums">
                          <span className="text-[#9AA6D6]">ผลเปลี่ยนแปลงค่าพลัง:</span>
                          {statDeltaEntries.map((s) => (
                            <span
                              key={s.label}
                              className={
                                s.delta > 0 ? 'text-[#2EE59D]' : 'text-[#FB7185]'
                              }
                            >
                              {s.label} {s.delta > 0 ? `+${s.delta}` : s.delta}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPendingConfirmSlot(null)}
                        className="pixel-btn-secondary flex-1 px-3 py-2.5 min-h-[44px] text-xs font-bold cursor-pointer"
                      >
                        ยกเลิก / เปลี่ยนช่อง
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onEquip(item.id, pendingConfirmSlot);
                          setPendingConfirmSlot(null);
                        }}
                        className="pixel-btn-primary flex-1 px-4 py-2.5 min-h-[44px] text-xs font-bold cursor-pointer"
                      >
                        ยืนยันการสวมใส่
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer Close / Consumable Action */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="pixel-btn-secondary px-4 py-2.5 min-h-[44px] text-xs font-semibold cursor-pointer"
              >
                {isModalOverlay ? 'ปิดหน้าต่าง' : '← กลับดูช่องอุปกรณ์'}
              </button>

              {isEquipment && onOpenBlacksmith && (
                <button
                  type="button"
                  onClick={onOpenBlacksmith}
                  className="pixel-btn-secondary border-[#F97316] text-[#FDBA74] px-4 py-2.5 min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer"
                >
                  <Hammer className="w-4 h-4 shrink-0" />
                  <span>ตีบวกอุปกรณ์</span>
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
                      : 'pixel-btn-disabled cursor-not-allowed'
                  } px-5 py-2.5 min-h-[44px] text-xs font-bold`}
                >
                  ใช้งานไอเทม (Use)
                </button>
              )}
            </div>
        </div>
      </div>
    </div>
  );

  if (isModalOverlay) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="item-detail-title"
        className="fixed inset-0 z-50 bg-[#060812]/82 backdrop-blur-[1px] flex items-center justify-center p-2 sm:p-4 safe-inset-hud"
      >
        {cardContent}
      </div>
    );
  }

  return cardContent;
}
