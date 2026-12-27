import {CheckCircle2, ExternalLink, Lock, ScrollText, Sparkles} from 'lucide-react';
import {useState} from 'react';
import type {QuestEvaluationResult} from '../../types/rpg';
import {PixelCoinIcon} from './QuestIconSprite';

interface NpcQuestPanelProps {
  evaluations: QuestEvaluationResult[];
  goldCoins: number;
  feedbackMessage: string;
  onAcceptQuest: (questId: string) => void;
  onClaimReward: (questId: string) => void;
  onClaimAll?: () => void;
  onOpenQuestBoard: () => void;
  panelTitle?: string;
}

const TYPE_LABEL = {
  learning: 'Learning',
  quiz: 'Quiz',
  exploration: 'Explore',
  combat: 'Combat',
} as const;

export function NpcQuestPanel({
  evaluations,
  goldCoins,
  feedbackMessage,
  onAcceptQuest,
  onClaimReward,
  onClaimAll,
  onOpenQuestBoard,
  panelTitle = 'ภารกิจจากหัวหน้ากิลด์ไครอน',
}: NpcQuestPanelProps) {
  const [selectedFilter, setSelectedFilter] = useState<'pending' | 'all'>('pending');

  const readyToClaimCount = evaluations.filter((e) => e.status === 'completed').length;
  const activeCount = evaluations.filter((e) => e.status === 'active').length;
  const availableCount = evaluations.filter((e) => e.status === 'available').length;

  const visibleQuests =
    selectedFilter === 'pending'
      ? evaluations.filter((e) => e.status !== 'claimed')
      : evaluations;

  return (
    <div className="mt-3 p-3 sm:p-3.5 bg-[#0D1021] border-2 border-[#7C3AED] space-y-3">
      {/* Header Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#27305F]">
        <div className="flex items-center gap-2">
          <ScrollText className="w-4 h-4 text-[#A78BFA] shrink-0" />
          <span className="font-pixel text-xs text-[#DDD6FE]">
            {panelTitle}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#161B36] border border-[#2C3668] text-[#FDE68A] font-pixel tabular-nums">
            <PixelCoinIcon className="w-3.5 h-3.5" />
            {goldCoins} Gold
          </span>
          <button
            type="button"
            onClick={onOpenQuestBoard}
            className="pixel-btn-secondary inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-[11px] font-bold cursor-pointer"
          >
            <span>เปิด Quest Board เต็มจอ</span>
            <ExternalLink className="w-3 h-3 text-[#A78BFA]" />
          </button>
        </div>
      </div>

      {/* Status Counters + View Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2 text-[#C8D0F0] tabular-nums">
          <span>พร้อมรับ: <strong className="text-[#60A5FA]">{availableCount}</strong></span>
          <span>·</span>
          <span>กำลังทำ: <strong className="text-[#F5B82E]">{activeCount}</strong></span>
          <span>·</span>
          <span>ส่งรับรางวัลได้: <strong className="text-[#2EE59D]">{readyToClaimCount}</strong></span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedFilter('pending')}
            className={`px-2 py-1 text-[11px] border cursor-pointer ${
              selectedFilter === 'pending'
                ? 'bg-[#1F274D] border-[#A78BFA] text-white font-bold'
                : 'bg-[#12162F] border-[#27305F] text-[#9AA6D6]'
            }`}
          >
            ที่ยังไม่จบ ({evaluations.filter((e) => e.status !== 'claimed').length})
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter('all')}
            className={`px-2 py-1 text-[11px] border cursor-pointer ${
              selectedFilter === 'all'
                ? 'bg-[#1F274D] border-[#A78BFA] text-white font-bold'
                : 'bg-[#12162F] border-[#27305F] text-[#9AA6D6]'
            }`}
          >
            ทั้งหมด ({evaluations.length})
          </button>
        </div>
      </div>

      {/* Ready-to-Claim Bulk Action */}
      {readyToClaimCount > 0 && onClaimAll && (
        <button
          type="button"
          onClick={onClaimAll}
          className="pixel-btn-primary w-full min-h-[44px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold cursor-pointer"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>CLAIM ALL ({readyToClaimCount} รางวัลพร้อมรับ)</span>
        </button>
      )}

      {/* Live Action Feedback */}
      {feedbackMessage && (
        <div
          role="status"
          className="px-3 py-2 bg-[#0F2B23] border border-[#2EE59D] text-xs text-[#A7F3D0] flex items-center gap-1.5"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Scrollable Quest Cards */}
      <div className="max-h-56 overflow-y-auto pr-1 space-y-2">
        {visibleQuests.length === 0 ? (
          <div className="p-3 bg-[#141935] border border-[#27305F] text-xs text-[#A7F3D0] text-center">
            ยินดีด้วย! ท่านรับและสำเร็จภารกิจกิลด์เริ่มต้นครบทุกภารกิจแล้ว
          </div>
        ) : (
          visibleQuests.map((ev) => {
            const {quest, status, currentCount, targetCount, progressPercent} = ev;
            return (
              <div
                key={quest.id}
                className="p-2.5 sm:p-3 bg-[#141935] border border-[#2C3668] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                    <span className="font-pixel text-[#A78BFA]">
                      [{TYPE_LABEL[quest.type]}]
                    </span>
                    <span className="font-pixel text-[#9AA6D6]">
                      {quest.difficulty}
                    </span>
                    <span className="text-[#F5B82E] font-pixel inline-flex items-center gap-0.5 tabular-nums">
                      <Sparkles className="w-3 h-3" />+{quest.rewards.xp} EXP
                    </span>
                    <span className="text-[#FDE68A] font-pixel tabular-nums">
                      · +{quest.rewards.gold}G
                    </span>
                  </div>

                  <div className="text-xs sm:text-sm font-bold text-white truncate">
                    {quest.titleThai}
                  </div>
                  <div className="text-[11px] text-[#B8C2EA]">
                    {quest.conditionSummaryThai}
                  </div>

                  {/* Mini Progress Bar */}
                  <div className="flex items-center gap-2 pt-0.5">
                    <div className="pixel-bar-track h-2 flex-1">
                      <div
                        className="h-full transition-all duration-200"
                        style={{
                          width: `${progressPercent}%`,
                          backgroundColor: ev.isConditionMet ? '#2EE59D' : '#F5B82E',
                        }}
                      />
                    </div>
                    <span className="font-pixel text-[10px] text-[#C8D0F0] tabular-nums shrink-0">
                      {currentCount}/{targetCount}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center">
                  {status === 'available' && ev.isLocked && (
                    <span className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] w-full sm:w-auto bg-[#161B36] border border-[#3B4472] font-pixel text-[10px] text-[#9AA6D6] text-center whitespace-nowrap">
                      <Lock className="w-3.5 h-3.5 text-[#9AA6D6] shrink-0" />
                      <span>ต้องทำภารกิจก่อนหน้าให้เสร็จ</span>
                    </span>
                  )}

                  {status === 'available' && !ev.isLocked && (
                    <button
                      type="button"
                      onClick={() => onAcceptQuest(quest.id)}
                      className="pixel-btn-primary px-3.5 py-2 min-h-[44px] w-full sm:w-auto text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      รับภารกิจ
                    </button>
                  )}

                  {status === 'active' && (
                    <span className="px-3 py-1.5 bg-[#2A2112] border border-[#F5B82E] font-pixel text-[10px] text-[#FDE68A] text-center w-full sm:w-auto">
                      กำลังทำ ({currentCount}/{targetCount})
                    </span>
                  )}

                  {status === 'completed' && (
                    <button
                      type="button"
                      onClick={() => onClaimReward(quest.id)}
                      className="pixel-btn-primary inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] w-full sm:w-auto text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>CLAIM REWARD</span>
                    </button>
                  )}

                  {status === 'claimed' && (
                    <span className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] bg-[#1D1838] border border-[#7C3AED] font-pixel text-[10px] text-[#DDD6FE] text-center w-full sm:w-auto whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
                      <span>ได้รับรางวัลเรียบร้อย</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
