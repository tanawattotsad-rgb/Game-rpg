import {ArrowRight, Award, CheckCircle2, Coins, Sparkles, X, Zap} from 'lucide-react';
import {useEffect} from 'react';
import type {CharacterClassId} from '../../types/rpg';
import {CLASS_STAT_GROWTH_PER_LEVEL} from '../../utils/characterProgression';
import {ItemPixelSprite} from '../inventory/ItemPixelSprite';

export interface ClaimedRewardSummaryItem {
  id: string;
  nameThai: string;
  quantity?: number;
  isRare?: boolean;
  iconType?: string;
}

export interface RewardCelebrationData {
  title: string;
  subtitle?: string;
  xpEarned: number;
  goldEarned: number;
  items: ClaimedRewardSummaryItem[];
  claimedCount: number;
}

interface RewardCelebrationModalProps {
  data: RewardCelebrationData;
  onClose: () => void;
}

/**
 * Compact Fantasy Pixel Art Reward Modal tailored for Android Landscape.
 * Displays EXP, Gold, and claimed items in a clean grid with rare-item shimmer
 * and clear >=44px close button — no scrolling required.
 */
export function RewardCelebrationModal({data, onClose}: RewardCelebrationModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="สรุปรางวัลที่ได้รับ"
      className="fixed inset-0 z-[55] bg-[#060812]/84 flex items-center justify-center p-2 sm:p-5 safe-inset-hud"
    >
      <div className="reward-pop-in pixel-frame-gold w-full max-w-md [@media(orientation:landscape)_and_(max-height:560px)]:max-w-lg max-h-[calc(100dvh-16px)] sm:max-h-[90dvh] bg-[#12162F] flex flex-col overflow-hidden shadow-2xl">
        {/* Pinned Header */}
        <header className="flex items-center justify-between gap-2 px-3 py-2 sm:px-5 sm:py-3 [@media(orientation:landscape)_and_(max-height:560px)]:px-3.5 [@media(orientation:landscape)_and_(max-height:560px)]:py-2 border-b-2 border-[#2A335C] bg-[#161B36] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#2A2112] border-2 border-[#F5B82E] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#FDE68A]" />
            </div>
            <div className="min-w-0">
              <p className="font-pixel text-[9px] text-[#2EE59D] tracking-wider leading-tight">
                ได้รับรางวัลเรียบร้อย · บันทึกทันที
              </p>
              <h2 className="font-pixel text-xs sm:text-base text-[#F5B82E] truncate mt-0.5">
                {data.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างรางวัล"
            className="pixel-btn-secondary w-11 h-11 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Middle Summary + Items */}
        <div className="min-h-0 flex-1 overflow-y-auto modal-scroll-safe p-3 sm:p-4 [@media(orientation:landscape)_and_(max-height:560px)]:p-2.5 flex flex-col gap-2.5">

        {/* Summary Grid: EXP + Gold */}
        <div className="grid grid-cols-2 gap-2 shrink-0">
          <div className="p-2 bg-[#0D1021] border-2 border-[#38BDF8] flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#38BDF8]">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              EXP
            </span>
            <span className="font-pixel text-sm sm:text-base text-white tabular-nums">
              +{data.xpEarned}
            </span>
          </div>

          <div className="p-2 bg-[#0D1021] border-2 border-[#F5B82E] flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#F5B82E]">
              <Coins className="w-3.5 h-3.5 shrink-0" />
              GOLD
            </span>
            <span className="font-pixel text-sm sm:text-base text-[#FDE68A] tabular-nums">
              +{data.goldEarned}G
            </span>
          </div>
        </div>

        {/* Claimed Items Grid */}
        {data.items.length > 0 && (
          <div>
            <p className="font-pixel text-[9px] text-[#9AA6D6] mb-1.5">
              ITEMS SENT TO INVENTORY ({data.items.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-1.5">
              {data.items.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className={`p-2 bg-[#161B36] border-2 flex items-center gap-2 min-w-0 ${
                    item.isRare
                      ? 'border-[#F5B82E] rare-item-shimmer'
                      : 'border-[#344075]'
                  }`}
                >
                  <ItemPixelSprite
                    iconType={(item.iconType ?? 'sword') as never}
                    className="w-6 h-6 shrink-0"
                  />
                  <div className="min-w-0 leading-tight">
                    <div className="text-[11px] font-bold text-white truncate">
                      {item.nameThai}
                    </div>
                    <div className="flex items-center gap-1 text-[9px] font-pixel tabular-nums">
                      {item.isRare && <span className="text-[#FDE68A]">RARE</span>}
                      <span className="text-[#2EE59D]">x{item.quantity ?? 1}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>

        {/* Pinned Saved Confirmation & Primary Close Button */}
        <footer className="flex items-center justify-between gap-2 px-3 py-2 sm:px-5 sm:py-3 [@media(orientation:landscape)_and_(max-height:560px)]:px-3.5 [@media(orientation:landscape)_and_(max-height:560px)]:py-2 border-t-2 border-[#2A335C] bg-[#161B36] shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#A7F3D0] min-w-0">
            <CheckCircle2 className="w-4 h-4 text-[#2EE59D] shrink-0" />
            <span className="truncate">
              ได้รับรางวัลเรียบร้อย ({data.claimedCount} รายการ)
            </span>
          </span>

          <button
            type="button"
            onClick={onClose}
            className="pixel-btn-primary px-5 min-h-[44px] text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer shrink-0"
          >
            ตกลง / ปิด
          </button>
        </footer>
      </div>
    </div>
  );
}

export type LevelUpNotificationSource = 'quest' | 'boss' | 'monster' | 'academy';

export interface LevelUpEventData {
  classId: CharacterClassId;
  previousLevel: number;
  newLevel: number;
  rankTitle: string;
  isMaxLevel: boolean;
  xpIntoLevel?: number;
  xpNeededForLevel?: number;
  xpRemainingToNext?: number;
  totalXp?: number;
  source?: LevelUpNotificationSource;
}

interface LevelUpRewardModalProps {
  data: LevelUpEventData;
  onClose: () => void;
}

function getLevelUpExpDisplay(data: LevelUpEventData) {
  const safeInto =
    typeof data.xpIntoLevel === 'number' && Number.isFinite(data.xpIntoLevel)
      ? Math.max(0, Math.floor(data.xpIntoLevel))
      : 0;
  const safeNeeded =
    typeof data.xpNeededForLevel === 'number' && Number.isFinite(data.xpNeededForLevel)
      ? Math.max(0, Math.floor(data.xpNeededForLevel))
      : 0;
  const safeRemaining =
    typeof data.xpRemainingToNext === 'number' && Number.isFinite(data.xpRemainingToNext)
      ? Math.max(0, Math.floor(data.xpRemainingToNext))
      : Math.max(0, safeNeeded - safeInto);
  const safeTotal =
    typeof data.totalXp === 'number' && Number.isFinite(data.totalXp)
      ? Math.max(0, Math.floor(data.totalXp))
      : 0;
  const pct = data.isMaxLevel
    ? 100
    : safeNeeded > 0
      ? Math.max(0, Math.min(100, Math.round((safeInto / safeNeeded) * 100)))
      : 0;
  const hasExpDetails =
    data.isMaxLevel ||
    typeof data.xpNeededForLevel === 'number' ||
    typeof data.xpIntoLevel === 'number';
  return {safeInto, safeNeeded, safeRemaining, safeTotal, pct, hasExpDetails};
}

/**
 * Celebratory Level Up Modal (Quest & Boss victories) displaying Old -> New Level (up to LV.50 MAX),
 * exact class-specific stat increases, remaining EXP, and instant save confirmation.
 */
export function LevelUpRewardModal({data, onClose}: LevelUpRewardModalProps) {
  const levelsGained = Math.max(1, data.newLevel - data.previousLevel);
  const growth =
    CLASS_STAT_GROWTH_PER_LEVEL[data.classId] ?? CLASS_STAT_GROWTH_PER_LEVEL.warrior;
  const exp = getLevelUpExpDisplay(data);

  const statDeltas = [
    {label: 'MAX HP', value: `+${growth.hp * levelsGained}`, color: 'text-[#FB7185]'},
    {label: 'MAX MP', value: `+${growth.mp * levelsGained}`, color: 'text-[#60A5FA]'},
    {label: 'ATK', value: `+${growth.atk * levelsGained}`, color: 'text-[#F5B82E]'},
    {label: 'DEF', value: `+${growth.def * levelsGained}`, color: 'text-[#2EE59D]'},
  ];

  const sourceLabel =
    data.source === 'boss' ? 'BOSS VICTORY · LEVEL UP!' : data.isMaxLevel ? 'MAX LEVEL REACHED!' : 'LEVEL UP!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="เลื่อนระดับ Level Up"
      className="fixed inset-0 z-[60] bg-[#060812]/86 flex items-center justify-center p-2 sm:p-5 safe-inset-hud"
    >
      <div className="level-up-burst pixel-frame-gold w-full max-w-sm [@media(orientation:landscape)_and_(max-height:560px)]:max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto modal-scroll-safe bg-[#141833] p-3.5 sm:p-5 [@media(orientation:landscape)_and_(max-height:560px)]:p-3 flex flex-col gap-2.5 sm:gap-3 text-center">
        <div className="flex flex-col items-center gap-1.5">
          <div className="w-12 h-12 bg-[#2B200B] border-2 border-[#F5B82E] rare-item-shimmer flex items-center justify-center">
            <Award className="w-7 h-7 text-[#FDE68A]" />
          </div>
          <p className="font-pixel text-[10px] text-[#2EE59D] tracking-widest">
            {sourceLabel}
          </p>
          <div className="flex items-center justify-center gap-2 font-pixel text-xl sm:text-2xl tabular-nums">
            <span className="text-[#9AA6D6]">LV.{data.previousLevel}</span>
            <ArrowRight className="w-5 h-5 text-[#F5B82E]" />
            <span className="text-[#F5B82E] inline-flex items-center gap-1.5">
              <span>LV.{data.newLevel}</span>
              {data.isMaxLevel && (
                <span className="px-1.5 py-0.5 text-[10px] bg-[#2B200B] border border-[#F5B82E] text-[#FDE68A] leading-none">
                  MAX
                </span>
              )}
            </span>
          </div>
          <p className="text-xs font-bold text-[#FDE68A]">{data.rankTitle}</p>
        </div>

        {/* Exact Class Stat Gains Grid */}
        <div className="grid grid-cols-2 gap-2">
          {statDeltas.map((st) => (
            <div
              key={st.label}
              className="p-2 bg-[#0D1021] border border-[#344075] flex items-center justify-between gap-2"
            >
              <span className="font-pixel text-[9px] text-[#9AA6D6]">{st.label}</span>
              <span className={`font-pixel text-xs tabular-nums ${st.color}`}>
                {st.value}
              </span>
            </div>
          ))}
        </div>

        {/* Remaining EXP Panel */}
        {exp.hasExpDetails && (
          <div className="p-2.5 bg-[#0D1021] border border-[#344075] text-left space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[10px] font-pixel">
              <span className="text-[#F5B82E]">EXP คงเหลือ</span>
              <span className="text-[#FDE68A] tabular-nums">
                {data.isMaxLevel
                  ? exp.safeTotal > 0
                    ? `MAX · ${exp.safeTotal.toLocaleString()} XP`
                    : 'MAX'
                  : `${exp.pct}% (${exp.safeInto}/${exp.safeNeeded})`}
              </span>
            </div>
            <div className="pixel-bar-track h-2.5 p-[1px]">
              <div
                className="h-full bg-[#F5B82E] transition-all duration-300 ease-out"
                style={{width: `${exp.pct}%`}}
              />
            </div>
            <p className="text-[11px] text-[#9AA6D6]">
              {data.isMaxLevel
                ? 'บรรลุระดับสูงสุด LV.50 MAX แล้ว'
                : `ต้องการอีก ${exp.safeRemaining.toLocaleString()} EXP เพื่อขึ้น LV.${data.newLevel + 1}`}
            </p>
          </div>
        )}

        <p className="text-[11px] text-[#A7F3D0]">
          HP และ MP ฟื้นฟูเต็ม 100% และบันทึกข้อมูลถาวรแล้ว
        </p>

        <button
          type="button"
          onClick={onClose}
          className="pixel-btn-primary w-full min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
        >
          ลุยต่อ!
        </button>
      </div>
    </div>
  );
}

interface LevelUpToastBannerProps {
  data: LevelUpEventData;
  onDismiss: () => void;
  autoHideMs?: number;
}

/**
 * Lightweight non-blocking Level Up banner (normal monsters & Learning Academy).
 * Styled in Royal Navy & Gold bevels, fits Android Landscape cleanly without obscuring controls.
 */
export function LevelUpToastBanner({
  data,
  onDismiss,
  autoHideMs = 4800,
}: LevelUpToastBannerProps) {
  const exp = getLevelUpExpDisplay(data);

  useEffect(() => {
    const tid = window.setTimeout(onDismiss, autoHideMs);
    return () => window.clearTimeout(tid);
  }, [autoHideMs, data.newLevel, data.previousLevel, data.totalXp, onDismiss]);

  const sourceTag =
    data.source === 'academy' ? 'ACADEMY' : data.isMaxLevel ? 'MAX LEVEL' : 'LEVEL UP';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`เลื่อนระดับเป็น LV.${data.newLevel}${data.isMaxLevel ? ' MAX' : ''}`}
      className="level-up-toast-enter fixed top-2 sm:top-3 left-1/2 z-[65] w-[min(92vw,420px)] pointer-events-auto safe-inset-hud"
    >
      <div className="pixel-frame-gold bg-[#141833]/95 backdrop-blur-[2px] px-3 py-2 flex items-center gap-2.5 shadow-2xl">
        <div className="w-9 h-9 bg-[#2B200B] border-2 border-[#F5B82E] flex items-center justify-center shrink-0">
          <Award className="w-5 h-5 text-[#FDE68A]" />
        </div>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0 font-pixel text-[11px] sm:text-xs tabular-nums">
              <span className="text-[#2EE59D] shrink-0">{sourceTag}!</span>
              <span className="text-[#9AA6D6]">LV.{data.previousLevel}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#F5B82E] shrink-0" />
              <span className="text-[#F5B82E] font-bold">
                LV.{data.newLevel}
                {data.isMaxLevel ? ' MAX' : ''}
              </span>
            </div>
            <span className="hidden sm:inline text-[10px] text-[#FDE68A] truncate">
              {data.rankTitle}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="pixel-bar-track h-2 flex-1 p-[1px]">
              <div
                className="h-full bg-[#F5B82E] transition-all duration-300 ease-out"
                style={{width: `${exp.pct}%`}}
              />
            </div>
            <span className="font-pixel text-[9px] text-[#FDE68A] tabular-nums whitespace-nowrap shrink-0">
              {data.isMaxLevel
                ? 'MAX'
                : `${exp.pct}% (${exp.safeInto}/${exp.safeNeeded})`}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="ปิดการแจ้งเตือนเลื่อนระดับ"
          className="inline-flex items-center justify-center w-9 h-9 bg-[#1D244B] hover:bg-[#2A3366] border border-[#3C4678] text-[#C8D0F0] cursor-pointer shrink-0 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
