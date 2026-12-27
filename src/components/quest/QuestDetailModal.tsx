import {CheckCircle2, Circle, Lock, Sparkles, X} from 'lucide-react';
import {useEffect} from 'react';
import type {QuestEvaluationResult, QuestType} from '../../types/rpg';
import {PixelCoinIcon, QuestItemPixelSprite} from './QuestIconSprite';

interface QuestDetailModalProps {
  evaluation: QuestEvaluationResult;
  onAcceptQuest: (questId: string) => void;
  onClaimReward: (questId: string) => void;
  onClose: () => void;
}

const TYPE_META: Record<QuestType, {label: string; color: string}> = {
  learning: {label: 'Learning Quest', color: '#2EE59D'},
  quiz: {label: 'Quiz Quest', color: '#38BDF8'},
  exploration: {label: 'Exploration Quest', color: '#A78BFA'},
  combat: {label: 'Combat Quest', color: '#FB7185'},
};

const DIFFICULTY_META = {
  Easy: {label: 'Easy', color: '#2EE59D'},
  Normal: {label: 'Normal', color: '#F5B82E'},
  Hard: {label: 'Hard', color: '#FB7185'},
} as const;

const STATUS_META = {
  available: {
    label: 'พร้อมรับภารกิจ',
    shortLabel: 'Available',
    color: '#93C5FD',
  },
  active: {
    label: 'กำลังทำภารกิจ',
    shortLabel: 'Active',
    color: '#FDE68A',
  },
  completed: {
    label: 'สำเร็จ · พร้อมรับรางวัล',
    shortLabel: 'Ready to Claim',
    color: '#2EE59D',
  },
  claimed: {
    label: 'ได้รับรางวัลเรียบร้อย',
    shortLabel: 'Claimed',
    color: '#C4B5FD',
  },
} as const;

/**
 * Fantasy Pixel Art Quest & Claim Reward Modal.
 * Pinned header + pinned action footer ensure the CLAIM REWARD button
 * is always visible immediately without scrolling on Android Landscape (360px-412px height).
 */
export function QuestDetailModal({
  evaluation,
  onAcceptQuest,
  onClaimReward,
  onClose,
}: QuestDetailModalProps) {
  const {quest, status, progressPercent, currentCount, targetCount, checklist} = evaluation;
  const typeMeta = TYPE_META[quest.type];
  const diffMeta = DIFFICULTY_META[quest.difficulty];
  const statusMeta = STATUS_META[status];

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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quest-detail-title"
      className="fixed inset-0 z-50 bg-[#060812]/88 flex items-center justify-center p-2 sm:p-4 safe-inset-hud"
    >
      <div className="reward-pop-in w-full max-w-xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-4xl max-h-[calc(100dvh-16px)] sm:max-h-[90dvh] flex flex-col overflow-hidden pixel-frame-gold bg-[#12162F] shadow-2xl">
        {/* Pinned Header: Quest Meta + Name + Close Button */}
        <header className="shrink-0 flex items-center justify-between gap-2.5 px-3 py-2 sm:px-5 sm:py-3 [@media(orientation:landscape)_and_(max-height:560px)]:px-3.5 [@media(orientation:landscape)_and_(max-height:560px)]:py-2 border-b-2 border-[#27305F] bg-[#161B36]">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] sm:text-[11px] font-pixel leading-tight">
              <span style={{color: typeMeta.color}}>{typeMeta.label}</span>
              <span className="text-[#4B5896]" aria-hidden="true">·</span>
              <span style={{color: diffMeta.color}}>{diffMeta.label}</span>
              <span className="text-[#4B5896]" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1" style={{color: statusMeta.color}}>
                {status === 'claimed' && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                <span>{statusMeta.label}</span>
              </span>
            </div>

            <div className="flex items-baseline gap-2 min-w-0 mt-0.5">
              <h2
                id="quest-detail-title"
                className="text-sm sm:text-lg [@media(orientation:landscape)_and_(max-height:560px)]:text-base font-bold text-white truncate"
              >
                {quest.titleThai}
              </h2>
              <span className="hidden sm:inline font-pixel text-[10px] text-[#9AA6D6] truncate shrink-0">
                {quest.titleEnglish}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างภารกิจ"
            className="pixel-btn-secondary w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Middle Body (rarely needs scrolling on Android Landscape) */}
        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll-safe p-3 sm:p-4 [@media(orientation:landscape)_and_(max-height:560px)]:p-2.5">
          <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-2.5 sm:gap-3.5 items-stretch">
            {/* Left Column: Description & Checklist */}
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 flex flex-col gap-2 sm:gap-2.5 min-w-0">
              <p className="text-xs sm:text-sm [@media(orientation:landscape)_and_(max-height:560px)]:text-xs text-[#D6DDF8] leading-snug sm:leading-relaxed">
                {quest.descriptionThai}
              </p>

              <div className="flex-1 p-2.5 sm:p-3 [@media(orientation:landscape)_and_(max-height:560px)]:p-2.5 bg-[#0D1021] border-2 border-[#27305F] flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-pixel text-[10px] sm:text-xs text-[#F5B82E]">
                    เงื่อนไขภารกิจ
                  </span>
                  <span className="font-pixel text-[10px] sm:text-xs text-[#2EE59D] tabular-nums">
                    {currentCount}/{targetCount} ({progressPercent}%)
                  </span>
                </div>

                <div
                  className="pixel-bar-track h-2.5 sm:h-3 w-full p-0.5"
                  role="progressbar"
                  aria-valuenow={progressPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${progressPercent}%`,
                      backgroundColor: evaluation.isConditionMet ? '#2EE59D' : '#F5B82E',
                    }}
                  />
                </div>

                <ul className="space-y-1.5">
                  {checklist.map((step) => (
                    <li
                      key={step.id}
                      className="flex items-start gap-2 text-xs leading-snug"
                    >
                      {step.done ? (
                        <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2EE59D] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6471A8] shrink-0 mt-0.5" />
                      )}
                      <span className={step.done ? 'text-[#A7F3D0]' : 'text-[#C8D0F0]'}>
                        {step.labelThai}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Column: Clear Compact Rewards Breakdown */}
            <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 p-2.5 sm:p-3 [@media(orientation:landscape)_and_(max-height:560px)]:p-2.5 bg-[#161B36] border-2 border-[#2C3668] flex flex-col gap-2 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-pixel text-[10px] sm:text-xs text-[#F5B82E]">
                  รางวัลภารกิจ (REWARDS)
                </span>
                <span className="text-[10px] font-pixel text-[#9AA6D6]">
                  ส่งเข้าตัวละครทันที
                </span>
              </div>

              {/* EXP + Gold Compact 2-Column Row */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 bg-[#0D1021] border-2 border-[#38BDF8]/80 flex items-center gap-2 min-w-0">
                  <Sparkles className="w-4 h-4 text-[#38BDF8] shrink-0" />
                  <div className="min-w-0 leading-tight">
                    <div className="text-[10px] text-[#9AA6D6]">EXP</div>
                    <div className="font-pixel text-xs sm:text-sm text-[#BAE6FD] tabular-nums truncate">
                      +{quest.rewards.xp}
                    </div>
                  </div>
                </div>

                <div className="p-2 bg-[#0D1021] border-2 border-[#F5B82E]/85 flex items-center gap-2 min-w-0">
                  <PixelCoinIcon className="w-4 h-4 shrink-0" />
                  <div className="min-w-0 leading-tight">
                    <div className="text-[10px] text-[#9AA6D6]">Gold</div>
                    <div className="font-pixel text-xs sm:text-sm text-[#FDE68A] tabular-nums truncate">
                      +{quest.rewards.gold}G
                    </div>
                  </div>
                </div>
              </div>

              {/* Item Reward Full-Width Card */}
              <div className="p-2 sm:p-2.5 bg-[#0D1021] border-2 border-[#2EE59D]/70 flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 bg-[#141935] border border-[#2C3668] flex items-center justify-center shrink-0">
                  <QuestItemPixelSprite
                    iconType={quest.rewards.item.iconType}
                    className="w-7 h-7"
                  />
                </div>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="text-[10px] font-pixel text-[#9AA6D6] truncate">
                    ไอเทม · {quest.rewards.item.rarity}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-[#A7F3D0] truncate">
                    {quest.rewards.item.nameThai}
                  </div>
                  <div className="text-[11px] text-[#B8C2EA] line-clamp-2 mt-0.5 leading-snug">
                    {quest.rewards.item.descriptionThai}
                  </div>
                </div>
              </div>

              {status === 'claimed' && (
                <div className="mt-auto px-2.5 py-1.5 bg-[#1D1838] border border-[#7C3AED] text-[11px] text-[#DDD6FE] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
                  <span>ได้รับ EXP, Gold และไอเทมเข้าสู่บัญชีเรียบร้อยแล้ว</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pinned Footer Action Bar: CLAIM REWARD always visible immediately */}
        <footer className="shrink-0 px-3 py-2 sm:px-5 sm:py-3 [@media(orientation:landscape)_and_(max-height:560px)]:px-3.5 [@media(orientation:landscape)_and_(max-height:560px)]:py-2 border-t-2 border-[#27305F] bg-[#161B36] flex items-center justify-between gap-2">
          <div className="min-w-0 hidden sm:flex items-center gap-1.5 text-xs">
            {status === 'completed' && (
              <>
                <Sparkles className="w-4 h-4 text-[#2EE59D] shrink-0" />
                <span className="text-[#A7F3D0] font-semibold truncate">
                  เงื่อนไขครบแล้ว กดรับรางวัลได้ทันที
                </span>
              </>
            )}
            {status === 'claimed' && (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <span className="text-[#DDD6FE] font-semibold truncate">
                  ได้รับรางวัลเรียบร้อย (ป้องกันรับซ้ำแล้ว)
                </span>
              </>
            )}
            {status === 'active' && (
              <span className="text-[#FDE68A] truncate tabular-nums">
                ความคืบหน้า {currentCount}/{targetCount} ({progressPercent}%)
              </span>
            )}
            {status === 'available' && evaluation.isLocked && (
              <span className="text-[#9AA6D6] truncate inline-flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>ต้องทำภารกิจก่อนหน้าให้เสร็จก่อนจึงจะรับได้</span>
              </span>
            )}
            {status === 'available' && !evaluation.isLocked && (
              <span className="text-[#BFDBFE] truncate">
                รับภารกิจเพื่อเริ่มบันทึกความคืบหน้า
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="pixel-btn-secondary px-3.5 sm:px-4 min-h-[44px] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              ปิด
            </button>

            {status === 'available' && evaluation.isLocked && (
              <button
                type="button"
                disabled
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#161B36] text-[#9AA6D6] border-2 border-[#3B4472] px-4 sm:px-5 min-h-[44px] text-xs sm:text-sm font-semibold whitespace-nowrap cursor-not-allowed"
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>ต้องทำภารกิจก่อนหน้าให้เสร็จ</span>
              </button>
            )}

            {status === 'available' && !evaluation.isLocked && (
              <button
                type="button"
                onClick={() => onAcceptQuest(quest.id)}
                className="pixel-btn-primary flex-1 sm:flex-none px-4 sm:px-5 min-h-[44px] text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                รับภารกิจนี้
              </button>
            )}

            {status === 'active' && (
              <button
                type="button"
                disabled
                className="flex-1 sm:flex-none bg-[#1A2040] text-[#9AA6D6] border-2 border-[#2B3463] px-4 sm:px-5 min-h-[44px] text-xs sm:text-sm font-semibold whitespace-nowrap cursor-not-allowed tabular-nums"
              >
                กำลังทำ ({currentCount}/{targetCount})
              </button>
            )}

            {status === 'completed' && (
              <button
                type="button"
                onClick={() => onClaimReward(quest.id)}
                className="pixel-btn-primary flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 sm:px-6 min-h-[44px] text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>CLAIM REWARD (+{quest.rewards.xp} EXP)</span>
              </button>
            )}

            {status === 'claimed' && (
              <button
                type="button"
                disabled
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#1D1838] text-[#DDD6FE] border-2 border-[#7C3AED] px-4 sm:px-5 min-h-[44px] text-xs sm:text-sm font-bold whitespace-nowrap cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <span>ได้รับรางวัลเรียบร้อย</span>
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
