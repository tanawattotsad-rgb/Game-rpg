import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import type {CharacterClassInfo, SavedCharacterRecord} from '../../types/rpg';
import {PixelImage} from '../PixelArtIcons';

interface LearningHubHeaderProps {
  character: SavedCharacterRecord;
  classInfo: CharacterClassInfo;
  level: number;
  rankTitle: string;
  progressPercent: number;
  xpIntoLevel: number;
  xpNeededForLevel: number;
  isMaxTier: boolean;
  subjectCount: number;
  completedLessons: number;
  totalLessons: number;
  overallPercent: number;
  earnedLearningXp: number;
  onBackToWorld: () => void;
  onOpenQuestBoard?: () => void;
}

export function LearningHubHeader({
  character,
  classInfo,
  level,
  rankTitle,
  progressPercent,
  xpIntoLevel,
  xpNeededForLevel,
  isMaxTier,
  subjectCount,
  completedLessons,
  totalLessons,
  overallPercent,
  earnedLearningXp,
  onBackToWorld,
  onOpenQuestBoard,
}: LearningHubHeaderProps) {
  return (
    <header className="pixel-panel-enter pixel-frame-gold p-3.5 sm:p-5 lg:p-6 [@media(orientation:landscape)_and_(max-height:560px)]:p-3 bg-[#12162F] space-y-3 sm:space-y-4 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-2.5">
      {/* Top Row: Academy Title & Back to Pixel World / Quest Board */}
      <div className="flex flex-col sm:flex-row [@media(orientation:landscape)_and_(max-height:560px)]:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-[#252D57]">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-11 h-11 sm:w-12 sm:h-12 bg-[#1D244B] border-2 border-[#F5B82E] flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6 text-[#F5B82E]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-pixel text-[10px] sm:text-xs text-[#2EE59D] tracking-wider uppercase">
              EDUSPACE ACADEMY HUB
            </p>
            <h1 className="font-pixel text-xl sm:text-2xl lg:text-3xl [@media(orientation:landscape)_and_(max-height:560px)]:text-lg text-[#F5B82E] leading-tight">
              Learning Academy
            </h1>
            <p className="text-xs sm:text-sm [@media(orientation:landscape)_and_(max-height:560px)]:hidden text-[#C8D0F0] mt-0.5">
              ศูนย์รวมการเรียนรู้แห่งอาณาจักร อ่านบทเรียนและทำแบบทดสอบเพื่อสะสม EXP
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenQuestBoard && (
            <button
              type="button"
              onClick={onOpenQuestBoard}
              className="pixel-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <ScrollText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Quest Board</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackToWorld}
            className="pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#2EE59D] shrink-0" aria-hidden="true" />
            <span>กลับสู่ Pixel World</span>
          </button>
        </div>
      </div>

      {/* Player Identity + 4 Academy Summary Metrics */}
      <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
        {/* Player Card */}
        <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 lg:col-span-5 pixel-frame p-3 bg-[#161B36] flex items-center gap-3">
          <div className="w-14 h-14 sm:w-16 sm:h-16 border-2 border-[#F5B82E] bg-[#0D1021] shrink-0 overflow-hidden">
            <PixelImage
              src={classInfo.imageSrc}
              alt={`ตัวละคร ${character.callsign}`}
              fallbackLabel={character.englishName}
              className="w-full h-full object-contain"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-pixel text-[10px] text-[#9AA6D6]">PLAYER</span>
              <span className="font-pixel text-xs text-[#F5B82E] inline-flex items-center gap-1 tabular-nums">
                <span>LV.{level}</span>
                {level >= 50 && (
                  <span className="px-1 py-[1px] text-[9px] bg-[#2B200B] border border-[#F5B82E] text-[#FDE68A] leading-none">
                    MAX
                  </span>
                )}
              </span>
              <span className="text-xs text-[#9AA6D6]">({rankTitle})</span>
            </div>

            <div className="text-sm sm:text-base lg:text-lg font-bold text-white truncate">
              {character.callsign}
            </div>

            <div
              className="font-pixel text-[11px] font-bold"
              style={{color: classInfo.accentHex}}
            >
              {character.englishName} · {character.thaiTitle}
            </div>

            <div className="flex items-center gap-1.5 text-[10px] pt-0.5">
              <span className="font-pixel text-[#F5B82E] shrink-0">EXP</span>
              <div
                className="pixel-bar-track h-2.5 flex-1 p-[1px]"
                role="progressbar"
                aria-label={
                  isMaxTier
                    ? 'EXP เต็มระดับสูงสุด MAX'
                    : `EXP ${xpIntoLevel} จาก ${xpNeededForLevel}`
                }
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-[#F5B82E] transition-[width] duration-300 ease-out"
                  style={{width: `${progressPercent}%`}}
                />
              </div>
              <span className="font-pixel text-[#FDE68A] tabular-nums whitespace-nowrap shrink-0">
                {isMaxTier
                  ? 'MAX'
                  : `${progressPercent}% (${xpIntoLevel}/${xpNeededForLevel})`}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {/* Subject Count */}
          <div className="pixel-frame p-3 bg-[#161B36] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 text-[#9AA6D6] text-[11px] sm:text-xs">
              <span>วิชาทั้งหมด</span>
              <BookOpen className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
            </div>
            <div className="mt-1.5 font-pixel text-base sm:text-lg text-white tabular-nums">
              {subjectCount} วิชา
            </div>
          </div>

          {/* Completed Lessons */}
          <div className="pixel-frame p-3 bg-[#161B36] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 text-[#9AA6D6] text-[11px] sm:text-xs">
              <span>บทเรียนที่จบ</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" aria-hidden="true" />
            </div>
            <div className="mt-1.5 font-pixel text-base sm:text-lg text-[#2EE59D] tabular-nums">
              {completedLessons}/{totalLessons}
            </div>
          </div>

          {/* Earned Learning EXP */}
          <div className="pixel-frame p-3 bg-[#161B36] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 text-[#9AA6D6] text-[11px] sm:text-xs">
              <span>EXP การเรียน</span>
              <Sparkles className="w-3.5 h-3.5 text-[#F5B82E] shrink-0" aria-hidden="true" />
            </div>
            <div className="mt-1.5 font-pixel text-base sm:text-lg text-[#F5B82E] tabular-nums">
              +{earnedLearningXp}
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div className="pixel-frame p-3 bg-[#161B36] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-1 text-[#9AA6D6] text-[11px] sm:text-xs">
              <span>ความคืบหน้า</span>
              <span className="font-pixel text-[11px] text-[#FDE68A] tabular-nums">
                {overallPercent}%
              </span>
            </div>
            <div
              className="mt-2 pixel-bar-track h-4 w-full p-0.5"
              role="progressbar"
              aria-label="ความคืบหน้าการเรียนรวม"
              aria-valuenow={overallPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#2EE59D] transition-all duration-300"
                style={{width: `${overallPercent}%`}}
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
