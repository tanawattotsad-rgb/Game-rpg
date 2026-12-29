import {Backpack, Heart, Shield, Sparkles, Sword, X, Zap} from 'lucide-react';
import {useEffect} from 'react';
import {
  formatEnhancedItemName,
  getItemEnhancementLevel,
} from '../../data/enhancementData';
import {
  EQUIPMENT_SLOTS,
  getItemDefinition,
  RARITY_STYLES,
} from '../../data/itemData';
import type {
  CharacterClassInfo,
  ComputedEquipmentTotals,
  EquippedGearMap,
  InventoryStackEntry,
} from '../../types/rpg';
import type {CharacterProgressionSummary} from '../../utils/characterProgression';
import {ItemPixelSprite} from '../inventory/ItemPixelSprite';
import {PixelImage} from '../PixelArtIcons';

interface CharacterStatusModalProps {
  callsign: string;
  classInfo: CharacterClassInfo;
  progression: CharacterProgressionSummary;
  computedTotals?: ComputedEquipmentTotals;
  equippedGear?: EquippedGearMap;
  inventoryItems?: InventoryStackEntry[];
  currentHp: number;
  currentMp: number;
  statusFeedback: string;
  onPracticeSkill: () => void;
  onPracticeStamina: () => void;
  onRestRecover: () => void;
  onOpenInventory?: () => void;
  availableSkillPoints?: number;
  onOpenSkillTree?: () => void;
  onClose: () => void;
}

export function CharacterStatusModal({
  callsign,
  classInfo,
  progression,
  computedTotals,
  equippedGear,
  inventoryItems,
  currentHp,
  currentMp,
  statusFeedback,
  onPracticeSkill,
  onPracticeStamina,
  onRestRecover,
  onOpenInventory,
  availableSkillPoints = 0,
  onOpenSkillTree,
  onClose,
}: CharacterStatusModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const effectiveMaxHp = computedTotals?.maxHp ?? progression.maxHp;
  const effectiveMaxMp = computedTotals?.maxMp ?? progression.maxMp;
  const effectiveAtk = computedTotals?.atk ?? progression.atk;
  const effectiveDef = computedTotals?.def ?? progression.def;
  const bonusHp = computedTotals?.bonusHp ?? 0;
  const bonusMp = computedTotals?.bonusMp ?? 0;
  const bonusAtk = computedTotals?.bonusAtk ?? 0;
  const bonusDef = computedTotals?.bonusDef ?? 0;
  const skillBonusHp = computedTotals?.skillBonusHp ?? 0;
  const skillBonusMp = computedTotals?.skillBonusMp ?? 0;
  const skillBonusAtk = computedTotals?.skillBonusAtk ?? 0;
  const skillBonusDef = computedTotals?.skillBonusDef ?? 0;
  const setBonusHp = computedTotals?.setBonusHp ?? 0;
  const setBonusMp = computedTotals?.setBonusMp ?? 0;
  const setBonusAtk = computedTotals?.setBonusAtk ?? 0;
  const setBonusDef = computedTotals?.setBonusDef ?? 0;

  const hpPct =
    effectiveMaxHp > 0
      ? Math.max(0, Math.min(100, Math.round((currentHp / effectiveMaxHp) * 100)))
      : 0;
  const mpPct =
    effectiveMaxMp > 0
      ? Math.max(0, Math.min(100, Math.round((currentMp / effectiveMaxMp) * 100)))
      : 0;
  const needsRest = currentHp < effectiveMaxHp || currentMp < effectiveMaxMp;
  const canUseSkill = currentMp >= 15;
  const canTrainHp = currentHp > 15;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-status-title"
      className="fixed inset-0 z-50 bg-[#070914]/86 flex items-center justify-center p-2 sm:p-4 safe-inset-hud"
    >
      <div className="pixel-modal-enter w-full max-w-2xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-5xl max-h-[calc(100dvh-16px)] flex flex-col overflow-hidden pixel-frame-gold bg-[#12162F] shadow-2xl">
        {/* Pinned Header: Portrait + Name + Class + Level + Close */}
        <header className="shrink-0 flex items-start justify-between gap-3 px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b-2 border-[#27305F] bg-[#161B36]">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-14 h-14 sm:w-16 sm:h-16 bg-[#0D1021] border-2 shrink-0 overflow-hidden"
              style={{borderColor: classInfo.accentHex}}
            >
              <PixelImage
                src={classInfo.imageSrc}
                alt={`ภาพตัวละคร ${callsign}`}
                fallbackLabel={classInfo.englishName}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-pixel text-[10px] px-2 py-0.5 bg-[#0D1021] border"
                  style={{color: classInfo.accentHex, borderColor: classInfo.accentHex}}
                >
                  {classInfo.englishName} · {classInfo.thaiTitle}
                </span>
                <span className="font-pixel text-[11px] text-[#F5B82E] inline-flex items-center gap-1 tabular-nums">
                  <span>LV.{progression.level}</span>
                  {progression.isMaxTier && (
                    <span className="px-1 py-[1px] text-[9px] bg-[#2B200B] border border-[#F5B82E] text-[#FDE68A] leading-none">
                      MAX
                    </span>
                  )}
                </span>
              </div>

              <h2
                id="character-status-title"
                className="mt-1 text-base sm:text-xl font-bold text-white truncate"
              >
                {callsign}
              </h2>
              <p className="text-xs text-[#9AA6D6]">
                สมญา: <span className="text-[#E2E8F0] font-medium">{progression.rankTitle}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าสถานะตัวละคร"
            className="pixel-btn-secondary inline-flex items-center justify-center w-11 h-11 shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable Landscape 2-Column Content Split */}
        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll-safe px-3.5 py-3 sm:px-5 sm:py-4">
        <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-3 sm:gap-4 items-start">
          {/* Left Column: Vitals + Core Stats */}
          <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 space-y-3">
            {/* Live Vitals & EXP Progress */}
            <div className="p-3 bg-[#0D1021] border-2 border-[#27305F] space-y-2.5">
              {/* HP Bar */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-pixel text-[#EF4444]">HP (พลังชีวิต)</span>
                  <span className="font-pixel text-white tabular-nums">
                    {currentHp} / {effectiveMaxHp}
                  </span>
                </div>
                <div className="pixel-bar-track h-3.5 p-0.5">
                  <div
                    className="h-full bg-[#EF4444] transition-all duration-200"
                    style={{width: `${hpPct}%`}}
                  />
                </div>
              </div>

              {/* MP Bar */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-pixel text-[#38BDF8]">MP (พลังเวท)</span>
                  <span className="font-pixel text-white tabular-nums">
                    {currentMp} / {effectiveMaxMp}
                  </span>
                </div>
                <div className="pixel-bar-track h-3.5 p-0.5">
                  <div
                    className="h-full bg-[#38BDF8] transition-all duration-200"
                    style={{width: `${mpPct}%`}}
                  />
                </div>
              </div>

              {/* EXP Bar */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
                  <span className="font-pixel text-[#F5B82E]">EXP (ประสบการณ์)</span>
                  <span className="font-pixel text-[#FDE68A] tabular-nums">
                    {progression.isMaxTier
                      ? `${progression.totalXp} XP (MAX)`
                      : `${progression.xpIntoLevel} / ${progression.xpNeededForLevel} (รวม ${progression.totalXp} XP)`}
                  </span>
                </div>
                <div className="pixel-bar-track h-3.5 p-0.5">
                  <div
                    className="h-full bg-[#F5B82E] transition-all duration-200"
                    style={{width: `${progression.progressPercent}%`}}
                  />
                </div>
                <p className="mt-1 text-[11px] text-[#9AA6D6]">
                  {progression.isMaxTier
                    ? 'บรรลุระดับสูงสุด LV.50 MAX แล้ว'
                    : `ต้องการอีก ${progression.xpRemainingToNext} EXP เพื่อเลื่อนเป็น LV.${progression.level + 1}`}
                </p>
              </div>
            </div>

            {/* Core Stats: HP, MP, ATK, DEF (Base + Equipment Bonus) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-2">
              <div className="p-2.5 bg-[#0D1021] border-2 border-[#2C3566]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#FCA5A5]">
                  <Heart className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-pixel">MAX HP</span>
                </div>
                <div className="mt-1 font-pixel text-sm sm:text-base text-white tabular-nums">
                  {effectiveMaxHp}
                </div>
                <div className="text-[11px] text-[#9AA6D6] tabular-nums">
                  พื้นฐาน {progression.maxHp}
                  {bonusHp > 0 && <span className="text-[#2EE59D]"> (+{bonusHp})</span>}
                  {skillBonusHp > 0 && <span className="text-[#F5B82E]"> (+{skillBonusHp} สกิล)</span>}
                  {setBonusHp > 0 && <span className="text-[#38BDF8]"> (+{setBonusHp} เซต)</span>}
                </div>
              </div>

              <div className="p-2.5 bg-[#0D1021] border-2 border-[#2C3566]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#7DD3FC]">
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-pixel">MAX MP</span>
                </div>
                <div className="mt-1 font-pixel text-sm sm:text-base text-white tabular-nums">
                  {effectiveMaxMp}
                </div>
                <div className="text-[11px] text-[#9AA6D6] tabular-nums">
                  พื้นฐาน {progression.maxMp}
                  {bonusMp > 0 && <span className="text-[#2EE59D]"> (+{bonusMp})</span>}
                  {skillBonusMp > 0 && <span className="text-[#F5B82E]"> (+{skillBonusMp} สกิล)</span>}
                  {setBonusMp > 0 && <span className="text-[#38BDF8]"> (+{setBonusMp} เซต)</span>}
                </div>
              </div>

              <div className="p-2.5 bg-[#0D1021] border-2 border-[#2C3566]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#FCD34D]">
                  <Sword className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-pixel">ATK</span>
                </div>
                <div className="mt-1 font-pixel text-sm sm:text-base text-white tabular-nums">
                  {effectiveAtk}
                </div>
                <div className="text-[11px] text-[#9AA6D6] tabular-nums">
                  พื้นฐาน {progression.atk}
                  {bonusAtk > 0 && <span className="text-[#2EE59D]"> (+{bonusAtk})</span>}
                  {skillBonusAtk > 0 && <span className="text-[#F5B82E]"> (+{skillBonusAtk} สกิล)</span>}
                  {setBonusAtk > 0 && <span className="text-[#38BDF8]"> (+{setBonusAtk} เซต)</span>}
                </div>
              </div>

              <div className="p-2.5 bg-[#0D1021] border-2 border-[#2C3566]">
                <div className="flex items-center gap-1.5 text-[11px] text-[#6EE7B7]">
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-pixel">DEF</span>
                </div>
                <div className="mt-1 font-pixel text-sm sm:text-base text-white tabular-nums">
                  {effectiveDef}
                </div>
                <div className="text-[11px] text-[#9AA6D6] tabular-nums">
                  พื้นฐาน {progression.def}
                  {bonusDef > 0 && <span className="text-[#2EE59D]"> (+{bonusDef})</span>}
                  {skillBonusDef > 0 && <span className="text-[#F5B82E]"> (+{skillBonusDef} สกิล)</span>}
                  {setBonusDef > 0 && <span className="text-[#38BDF8]"> (+{setBonusDef} เซต)</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Equipped Gear + Class Skill + Practice */}
          <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 space-y-3">
            {/* Equipped Gear Summary */}
            {equippedGear && (
              <div className="p-3 bg-[#0D1021] border-2 border-[#27305F] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-pixel text-[10px] text-[#38BDF8]">
                    EQUIPPED GEAR · 6 SLOTS
                  </span>
                  {onOpenInventory && (
                    <button
                      type="button"
                      onClick={onOpenInventory}
                      className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold cursor-pointer"
                    >
                      <Backpack className="w-3.5 h-3.5 text-[#38BDF8]" />
                      <span>เปิด Inventory</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EQUIPMENT_SLOTS.map((slot) => {
                    const itemId = equippedGear[slot.id];
                    const item = itemId ? getItemDefinition(itemId) : undefined;
                    const rarityStyle = item ? RARITY_STYLES[item.rarity] : null;
                    const enhLvl = item
                      ? getItemEnhancementLevel(inventoryItems, item.id)
                      : 0;
                    return (
                      <div
                        key={slot.id}
                        className="p-2 bg-[#161B36] border flex items-center gap-2"
                        style={{borderColor: rarityStyle ? rarityStyle.borderHex : '#27305F'}}
                      >
                        <div className="w-9 h-9 bg-[#0D1021] border border-[#2C3566] flex items-center justify-center shrink-0">
                          {item ? (
                            <ItemPixelSprite iconType={item.iconType} className="w-7 h-7" />
                          ) : (
                            <span className="font-pixel text-[9px] text-[#475596]">EMPTY</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-pixel text-[9px] text-[#9AA6D6]">
                            {slot.labelEnglish} · {slot.labelThai}
                          </div>
                          <div className="text-xs font-semibold text-white truncate">
                            {item
                              ? formatEnhancedItemName(item.nameThai, enhLvl)
                              : 'ยังไม่ได้สวมใส่'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Class Skill & Perk */}
            <div className="p-3 bg-[#151B3B] border-2 border-[#344075] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#F5B82E] shrink-0" />
                  <span className="font-pixel text-[10px] text-[#F5B82E]">
                    CLASS SKILL: {classInfo.classSkillName}
                  </span>
                </div>
                {onOpenSkillTree && (
                  <button
                    type="button"
                    onClick={onOpenSkillTree}
                    className="pixel-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] text-xs font-bold cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Skill Tree</span>
                    {availableSkillPoints > 0 && (
                      <span className="px-1.5 py-0.5 bg-[#0D1021] text-[#F5B82E] font-pixel text-[9px] tabular-nums">
                        +{availableSkillPoints}
                      </span>
                    )}
                  </button>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#E2E8F0] leading-relaxed">
                {classInfo.classSkillDescription}
              </p>
              <p className="text-xs text-[#9AA6D6]">
                <strong className="text-[#2EE59D]">โบนัสสายอาชีพ:</strong> {classInfo.learningPerk}
              </p>
            </div>

            {/* Interactive Skill & Recovery Practice */}
            <div className="p-3 bg-[#0D1021] border-2 border-[#27305F] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">
                  ฝึกฝนทักษะและฟื้นฟูพลัง (อัปเดต HP / MP จริง)
                </span>
                {statusFeedback && (
                  <span className="text-xs font-semibold text-[#2EE59D]">
                    {statusFeedback}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={onPracticeSkill}
                  disabled={!canUseSkill}
                  className={`${
                    canUseSkill
                      ? 'pixel-btn-secondary cursor-pointer'
                      : 'pixel-btn-disabled'
                  } px-3 py-2.5 min-h-[44px] text-xs font-semibold`}
                >
                  {classInfo.id === 'healer'
                    ? 'ร่ายสกิล (-15 MP / +20 HP)'
                    : `ใช้ ${classInfo.classSkillName} (-15 MP)`}
                </button>

                <button
                  type="button"
                  onClick={onPracticeStamina}
                  disabled={!canTrainHp}
                  className={`${
                    canTrainHp
                      ? 'pixel-btn-secondary cursor-pointer'
                      : 'pixel-btn-disabled'
                  } px-3 py-2.5 min-h-[44px] text-xs font-semibold`}
                >
                  ฝึกทนทาน (-15 HP)
                </button>

                <button
                  type="button"
                  onClick={onRestRecover}
                  disabled={!needsRest}
                  className={`${
                    needsRest
                      ? 'pixel-btn-primary cursor-pointer'
                      : 'pixel-btn-disabled'
                  } px-3 py-2.5 min-h-[44px] text-xs font-bold`}
                >
                  พักฟื้นเต็มพลัง (100%)
                </button>
              </div>
            </div>
          </div>
        </div>
        </div>

        {/* Pinned Footer Return Button */}
        <footer className="shrink-0 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t-2 border-[#27305F] bg-[#0F1329]">
          <button
            type="button"
            onClick={onClose}
            className="w-full pixel-btn-primary py-2.5 min-h-[44px] text-sm font-bold cursor-pointer"
          >
            ปิดหน้าสถานะ · กลับเข้าสู่เกม
          </button>
        </footer>
      </div>
    </div>
  );
}

