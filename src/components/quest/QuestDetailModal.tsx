import {CheckCircle2, Circle, Sparkles, X} from 'lucide-react';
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
  Easy: {label: 'Easy (เริ่มต้น)', color: '#2EE59D'},
  Normal: {label: 'Normal (ปานกลาง)', color: '#F5B82E'},
  Hard: {label: 'Hard (ท้าทาย)', color: '#FB7185'},
} as const;

const STATUS_META = {
  available: {label: 'Available · พร้อมรับ', bg: '#1B2347', border: '#60A5FA', text: '#BFDBFE'},
  active: {label: 'Active · กำลังทำ', bg: '#2A2112', border: '#F5B82E', text: '#FDE68A'},
  completed: {label: 'Completed · รอรับรางวัล', bg: '#0F2B23', border: '#2EE59D', text: '#A7F3D0'},
  claimed: {label: 'Claimed · รับรางวัลแล้ว', bg: '#1D1838', border: '#A78BFA', text: '#DDD6FE'},
} as const;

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
      className="fixed inset-0 z-50 bg-[#070914]/75 backdrop-blur-[1px] flex items-center justify-center safe-inset-hud"
    >
      <div className="w-full max-w-xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-4xl max-h-[90dvh] overflow-y-auto modal-scroll-safe pixel-frame-gold bg-[#12162F] p-4 sm:p-5 space-y-3.5 sm:space-y-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#27305F]">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span
                className="font-pixel px-2 py-0.5 bg-[#0D1021] border"
                style={{color: typeMeta.color, borderColor: typeMeta.color}}
              >
                {typeMeta.label}
              </span>
              <span
                className="font-pixel px-2 py-0.5 bg-[#0D1021] border"
                style={{color: diffMeta.color, borderColor: diffMeta.color}}
              >
                {diffMeta.label}
              </span>
              <span
                className="font-pixel px-2 py-0.5 border"
                style={{
                  backgroundColor: statusMeta.bg,
                  borderColor: statusMeta.border,
                  color: statusMeta.text,
                }}
              >
                {statusMeta.label}
              </span>
            </div>

            <h2
              id="quest-detail-title"
              className="text-base sm:text-xl font-bold text-white"
            >
              {quest.titleThai}
            </h2>
            <p className="font-pixel text-[11px] text-[#9AA6D6]">
              {quest.titleEnglish}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดรายละเอียดภารกิจ"
            className="pixel-btn-secondary w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Landscape 2-Column Details + Rewards */}
        <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-3.5 sm:gap-4 items-start">
          {/* Left Column: Description & Checklist */}
          <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 space-y-3">
            <p className="text-sm text-[#D6DDF8] leading-relaxed">
              {quest.descriptionThai}
            </p>

            {/* Conditions Checklist + Progress */}
            <div className="p-3.5 bg-[#0D1021] border-2 border-[#27305F] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-pixel text-xs text-[#F5B82E]">
                  เงื่อนไขภารกิจ
                </span>
                <span className="font-pixel text-xs text-[#2EE59D] tabular-nums">
                  {currentCount}/{targetCount} ({progressPercent}%)
                </span>
              </div>

              <div
                className="pixel-bar-track h-3.5 w-full p-0.5"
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

              <ul className="space-y-2 pt-1">
                {checklist.map((step) => (
                  <li
                    key={step.id}
                    className="flex items-start gap-2 text-xs sm:text-sm"
                  >
                    {step.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2EE59D] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#6471A8] shrink-0 mt-0.5" />
                    )}
                    <span className={step.done ? 'text-[#A7F3D0]' : 'text-[#C8D0F0]'}>
                      {step.labelThai}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Rewards + Footer Actions */}
          <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6 space-y-3">
            <div className="p-3.5 bg-[#161B36] border border-[#2C3668] space-y-2.5">
              <div className="font-pixel text-xs text-[#F5B82E]">
                รางวัลภารกิจ (REWARDS)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-1 gap-2">
                <div className="p-2.5 bg-[#0D1021] border border-[#27305F] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#F5B82E] shrink-0" />
                  <div>
                    <div className="text-[11px] text-[#9AA6D6]">ค่าประสบการณ์</div>
                    <div className="font-pixel text-xs text-[#F5B82E] tabular-nums">
                      +{quest.rewards.xp} EXP
                    </div>
                  </div>
                </div>

                <div className="p-2.5 bg-[#0D1021] border border-[#27305F] flex items-center gap-2">
                  <PixelCoinIcon className="w-4 h-4 shrink-0" />
                  <div>
                    <div className="text-[11px] text-[#9AA6D6]">เหรียญทอง</div>
                    <div className="font-pixel text-xs text-[#FDE68A] tabular-nums">
                      +{quest.rewards.gold} Gold
                    </div>
                  </div>
                </div>

                <div className="p-2.5 bg-[#0D1021] border border-[#27305F] flex items-center gap-2">
                  <QuestItemPixelSprite
                    iconType={quest.rewards.item.iconType}
                    className="w-6 h-6 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#9AA6D6] truncate">
                      ไอเทม ({quest.rewards.item.rarity})
                    </div>
                    <div className="text-xs font-bold text-[#A7F3D0] truncate">
                      {quest.rewards.item.nameThai}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#9AA6D6]">
                {quest.rewards.item.nameThai} ({quest.rewards.item.nameEnglish}):{' '}
                {quest.rewards.item.descriptionThai}
              </p>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="pixel-btn-secondary px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>

              {status === 'available' && (
                <button
                  type="button"
                  onClick={() => onAcceptQuest(quest.id)}
                  className="pixel-btn-primary px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
                >
                  รับภารกิจนี้
                </button>
              )}

              {status === 'active' && (
                <button
                  type="button"
                  disabled
                  className="bg-[#1A2040] text-[#9AA6D6] border-2 border-[#2B3463] px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold cursor-not-allowed"
                >
                  อยู่ระหว่างทำภารกิจ ({currentCount}/{targetCount})
                </button>
              )}

              {status === 'completed' && (
                <button
                  type="button"
                  onClick={() => onClaimReward(quest.id)}
                  className="pixel-btn-primary px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
                >
                  รับรางวัล (+{quest.rewards.xp} EXP)
                </button>
              )}

              {status === 'claimed' && (
                <button
                  type="button"
                  disabled
                  className="bg-[#1D1838] text-[#DDD6FE] border-2 border-[#7C3AED] px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-not-allowed"
                >
                  รับรางวัลครบถ้วนแล้ว
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
