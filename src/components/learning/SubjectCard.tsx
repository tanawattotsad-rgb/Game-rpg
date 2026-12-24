import {ArrowRight, BookOpen, CheckCircle2, ClipboardCheck} from 'lucide-react';
import type {QuizResultRecord, SubjectDefinition} from '../../types/rpg';
import {SubjectPixelArt} from './SubjectPixelArt';

interface SubjectCardProps {
  subject: SubjectDefinition;
  completedCount: number;
  inProgressCount?: number;
  totalLessons: number;
  progressPercent: number;
  isLastSelected: boolean;
  quizResult?: QuizResultRecord;
  onEnterSubject: (subject: SubjectDefinition) => void;
}

export function SubjectCard({
  subject,
  completedCount,
  inProgressCount = 0,
  totalLessons,
  progressPercent,
  isLastSelected,
  quizResult,
  onEnterSubject,
}: SubjectCardProps) {
  return (
    <article
      className={`${
        isLastSelected ? 'pixel-frame-selected' : 'pixel-frame'
      } pixel-panel-enter pixel-card-interactive p-4 sm:p-5 [@media(orientation:landscape)_and_(max-height:560px)]:p-3.5 flex flex-col justify-between gap-4 [@media(orientation:landscape)_and_(max-height:560px)]:gap-3`}
    >
      <div className="space-y-3.5">
        {/* Top Section: Pixel Art Illustration + Subject Titles */}
        <div className="flex items-start gap-3.5 sm:gap-4">
          <div
            className="w-18 h-18 sm:w-20 sm:h-20 border-2 bg-[#0D1021] p-1 shrink-0 flex items-center justify-center"
            style={{borderColor: subject.accentHex}}
          >
            <SubjectPixelArt
              subjectId={subject.id}
              className="w-full h-full pixel-art"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="font-pixel text-[10px] tracking-wider uppercase"
                style={{color: subject.accentHex}}
              >
                {subject.academyTag}
              </span>
              {isLastSelected && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#2A220A] border border-[#F5B82E] font-pixel text-[9px] text-[#FDE68A]">
                  <CheckCircle2 className="w-3 h-3 text-[#F5B82E]" aria-hidden="true" />
                  <span>วิชานี้ที่เลือกไว้</span>
                </span>
              )}
            </div>

            <h2 className="font-pixel text-base sm:text-lg text-white leading-snug">
              {subject.englishName}
            </h2>
            <p
              className="text-sm sm:text-base font-bold leading-snug"
              style={{color: subject.accentHex}}
            >
              {subject.thaiName}
            </p>
          </div>
        </div>

        {/* Short Thai Subject Description */}
        <p className="text-xs sm:text-sm text-[#D6DDF8] leading-relaxed">
          {subject.descriptionThai}
        </p>
      </div>

      {/* Lesson Count, Progress Bar & Enter Subject Button */}
      <div className="space-y-3 pt-3 border-t border-[#262E59]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#C8D0F0]">
            <BookOpen
              className="w-3.5 h-3.5 shrink-0"
              style={{color: subject.accentHex}}
              aria-hidden="true"
            />
            <span>จำนวนบทเรียน</span>
            <strong className="text-white tabular-nums">{totalLessons} บทเรียน</strong>
          </span>

          <div className="flex items-center gap-2">
            {inProgressCount > 0 && (
              <span className="text-[#FDE68A] tabular-nums">
                กำลังเรียน {inProgressCount}
              </span>
            )}
            <span className="font-pixel text-[11px] text-[#FDE68A] tabular-nums">
              {completedCount}/{totalLessons} ({progressPercent}%)
            </span>
          </div>
        </div>

        <div
          className="pixel-bar-track h-3.5 w-full p-0.5"
          role="progressbar"
          aria-label={`ความคืบหน้าวิชา ${subject.thaiName}`}
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: subject.accentHex,
            }}
          />
        </div>

        {quizResult && (
          <div className="flex items-center justify-between gap-2 text-xs text-[#A7F3D0]">
            <span className="inline-flex items-center gap-1.5">
              <ClipboardCheck className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" aria-hidden="true" />
              <span>ผลสอบสูงสุด</span>
            </span>
            <span className="font-pixel text-[11px] tabular-nums">
              {quizResult.bestScore}/{quizResult.maxScore} ({quizResult.bestPercent}%)
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => onEnterSubject(subject)}
          className="pixel-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer active:scale-[0.98] transition-transform duration-150"
        >
          <span>เข้าเรียน · {subject.thaiName}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
