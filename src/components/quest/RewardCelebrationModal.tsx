import {ArrowRight, Award, CheckCircle2, Coins, Sparkles, X, Zap} from 'lucide-react';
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
      className="fixed inset-0 z-50 bg-[#060812]/84 flex items-center justify-center p-2.5 sm:p-5 safe-inset-hud"
    >
      <div className="reward-pop-in pixel-frame-gold w-full max-w-md max-h-[90dvh] bg-[#12162F] p-3.5 sm:p-5 flex flex-col gap-3 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#2A335C] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 bg-[#2A2112] border-2 border-[#F5B82E] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#FDE68A]" />
            </div>
            <div className="min-w-0">
              <p className="font-pixel text-[9px] text-[#2EE59D] uppercase tracking-wider">
                REWARD CLAIMED · บันทึกทันที
              </p>
              <h2 className="font-pixel text-sm sm:text-base text-[#F5B82E] truncate">
                {data.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างรางวัล"
            className="w-10 h-10 inline-flex items-center justify-center bg-[#182042] hover:bg-[#253060] border-2 border-[#4B5896] text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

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
          <div className="min-h-0 flex-1 overflow-y-auto modal-scroll-safe">
            <p className="font-pixel text-[9px] text-[#9AA6D6] mb-1.5">
              ITEMS SENT TO INVENTORY ({data.items.length})
            </p>
            <div className="grid grid-cols-2 gap-1.5">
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

        {/* Saved Confirmation & Primary Close Button */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2A335C] shrink-0">
          <span className="inline-flex items-center gap-1 text-[10px] text-[#A7F3D0]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" />
            <span>บันทึกแล้ว ({data.claimedCount} รายการ)</span>
          </span>

          <button
            type="button"
            onClick={onClose}
            className="pixel-btn-primary px-5 min-h-[44px] text-xs font-bold cursor-pointer shrink-0"
          >
            ตกลง / ปิด
          </button>
        </div>
      </div>
    </div>
  );
}

export interface LevelUpEventData {
  classId: CharacterClassId;
  previousLevel: number;
  newLevel: number;
  rankTitle: string;
  isMaxLevel: boolean;
}

interface LevelUpRewardModalProps {
  data: LevelUpEventData;
  onClose: () => void;
}

/**
 * Celebratory Level Up Modal displaying Old -> New Level (up to LV.50 MAX),
 * exact class-specific stat increases, and instant save confirmation.
 */
export function LevelUpRewardModal({data, onClose}: LevelUpRewardModalProps) {
  const levelsGained = Math.max(1, data.newLevel - data.previousLevel);
  const growth =
    CLASS_STAT_GROWTH_PER_LEVEL[data.classId] ?? CLASS_STAT_GROWTH_PER_LEVEL.warrior;

  const statDeltas = [
    {label: 'MAX HP', value: `+${growth.hp * levelsGained}`, color: 'text-[#FB7185]'},
    {label: 'MAX MP', value: `+${growth.mp * levelsGained}`, color: 'text-[#60A5FA]'},
    {label: 'ATK', value: `+${growth.atk * levelsGained}`, color: 'text-[#F5B82E]'},
    {label: 'DEF', value: `+${growth.def * levelsGained}`, color: 'text-[#2EE59D]'},
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="เลื่อนระดับ Level Up"
      className="fixed inset-0 z-[60] bg-[#060812]/86 flex items-center justify-center p-2.5 sm:p-5 safe-inset-hud"
    >
      <div className="level-up-burst pixel-frame-gold w-full max-w-sm bg-[#141833] p-4 sm:p-5 flex flex-col gap-3 text-center">
        <div className="flex flex-col items-center gap-1.5">
          <div className="w-12 h-12 bg-[#2B200B] border-2 border-[#F5B82E] rare-item-shimmer flex items-center justify-center">
            <Award className="w-7 h-7 text-[#FDE68A]" />
          </div>
          <p className="font-pixel text-[10px] text-[#2EE59D] tracking-widest">
            {data.isMaxLevel ? 'MAX LEVEL REACHED!' : 'LEVEL UP!'}
          </p>
          <div className="flex items-center justify-center gap-2 font-pixel text-xl sm:text-2xl tabular-nums">
            <span className="text-[#9AA6D6]">LV.{data.previousLevel}</span>
            <ArrowRight className="w-5 h-5 text-[#F5B82E]" />
            <span className="text-[#F5B82E]">
              LV.{data.newLevel}
              {data.isMaxLevel ? ' MAX' : ''}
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
