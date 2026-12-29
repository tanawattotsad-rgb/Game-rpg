import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Lock,
  PlayCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  getSubjectProgressSummary,
  isLessonUnlocked,
} from '../../data/learningData';
import type {
  LessonBlueprint,
  QuizResultRecord,
  SubjectDefinition,
  SubjectQuizDefinition,
} from '../../types/rpg';
import {SubjectPixelArt} from './SubjectPixelArt';

interface LessonListViewProps {
  subject: SubjectDefinition;
  completedLessonIds: string[];
  inProgressLessonIds: string[];
  subjectQuiz?: SubjectQuizDefinition;
  quizResult?: QuizResultRecord;
  reviewQuestionCount?: number;
  onStartQuiz?: () => void;
  onStartAdaptiveReview?: () => void;
  onSelectLesson: (lesson: LessonBlueprint) => void;
  onBackToHub: () => void;
}

export function LessonListView({
  subject,
  completedLessonIds,
  inProgressLessonIds,
  subjectQuiz,
  quizResult,
  reviewQuestionCount = 0,
  onStartQuiz,
  onStartAdaptiveReview,
  onSelectLesson,
  onBackToHub,
}: LessonListViewProps) {
  const summary = getSubjectProgressSummary(
    subject,
    completedLessonIds,
    inProgressLessonIds,
  );

  return (
    <div className="space-y-5">
      {/* Subject Header & Progress Card */}
      <div className="pixel-frame-gold p-4 sm:p-5 bg-[#12162F] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#252D57]">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 border-2 bg-[#0D1021] p-1 shrink-0"
              style={{borderColor: subject.accentHex}}
            >
              <SubjectPixelArt
                subjectId={subject.id}
                className="w-full h-full pixel-art"
              />
            </div>

            <div className="min-w-0">
              <p
                className="font-pixel text-[10px] sm:text-xs tracking-wider uppercase"
                style={{color: subject.accentHex}}
              >
                {subject.academyTag} · LESSON LIST
              </p>
              <h1 className="font-pixel text-lg sm:text-2xl text-white leading-tight mt-0.5">
                {subject.englishName}
              </h1>
              <p
                className="text-sm sm:text-base font-bold"
                style={{color: subject.accentHex}}
              >
                {subject.thaiName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToHub}
            className="pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#F5B82E] shrink-0" aria-hidden="true" />
            <span>กลับสู่ Learning Academy</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-[#D6DDF8] leading-relaxed">
          {subject.descriptionThai} · {subject.recommendedClassNote}
        </p>

        {/* Subject Progress Track */}
        <div className="pixel-frame p-3.5 bg-[#161B36] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="text-[#C8D0F0]">
              ความคืบหน้าวิชา <strong className="text-white">{subject.thaiName}</strong>
              {summary.inProgressCount > 0 && (
                <span className="text-[#FDE68A] ml-2">
                  · กำลังเรียน {summary.inProgressCount} บท
                </span>
              )}
            </div>
            <span className="font-pixel text-xs text-[#F5B82E] tabular-nums">
              {summary.completedCount}/{summary.totalLessons} บทเรียน ({summary.percent}%)
            </span>
          </div>
          <div
            className="pixel-bar-track h-4 w-full p-0.5"
            role="progressbar"
            aria-label={`ความคืบหน้าวิชา ${subject.thaiName}`}
            aria-valuenow={summary.percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${summary.percent}%`,
                backgroundColor: subject.accentHex,
              }}
            />
          </div>
        </div>
      </div>

      {/* Phase 4.3 Subject Quiz Banner */}
      {subjectQuiz && onStartQuiz && (
        <section
          aria-label={`แบบทดสอบประจำวิชา ${subject.thaiName}`}
          className={`${
            quizResult ? 'pixel-frame-emerald' : 'pixel-frame-gold'
          } p-4 sm:p-5 bg-[#141A36] flex flex-col md:flex-row md:items-center justify-between gap-4`}
        >
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5 font-pixel text-[#F5B82E]">
                <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>SUBJECT QUIZ</span>
              </span>
              <span aria-hidden="true" className="text-[#45518F]">
                ·
              </span>
              <span className="text-[#C8D0F0] tabular-nums">
                {subjectQuiz.questions.length} ข้อ (4 ตัวเลือก)
              </span>
              <span aria-hidden="true" className="text-[#45518F]">
                ·
              </span>
              {quizResult?.claimedExp ? (
                <span className="inline-flex items-center gap-1 text-[#2EE59D] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    รับ EXP แล้ว (+{quizResult.xpAwarded} EXP)
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[#F5B82E] font-bold">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>รางวัลสูงสุด +{subjectQuiz.maxXpReward} EXP (ครั้งแรก)</span>
                </span>
              )}
            </div>

            <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
              {subjectQuiz.titleThai}
            </h2>
            <p className="text-xs sm:text-sm text-[#D6DDF8] leading-relaxed">
              {subjectQuiz.descriptionThai}
            </p>

            {quizResult && (
              <p className="text-xs text-[#A7F3D0] tabular-nums pt-0.5">
                ผลสอบล่าสุด: {quizResult.latestScore}/{quizResult.maxScore} (
                {quizResult.latestPercent}%) · คะแนนสูงสุด: {quizResult.bestScore}/
                {quizResult.maxScore} ({quizResult.bestPercent}%) · สอบแล้ว{' '}
                {quizResult.attempts} ครั้ง
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 w-full md:w-auto">
            {reviewQuestionCount > 0 && onStartAdaptiveReview && (
              <button
                type="button"
                onClick={onStartAdaptiveReview}
                className="pixel-btn-secondary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] text-xs sm:text-sm font-bold shrink-0 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 text-[#F87171] shrink-0" aria-hidden="true" />
                <span>ทบทวนข้อผิด ({reviewQuestionCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onStartQuiz}
              className="pixel-btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] text-xs sm:text-sm font-bold shrink-0 cursor-pointer whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{quizResult ? 'ทำข้อสอบอีกครั้ง' : 'เริ่มทำแบบทดสอบ'}</span>
            </button>
          </div>
        </section>
      )}

      {/* Sequential Lesson List */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="font-pixel text-xs sm:text-sm text-[#F5B82E] inline-flex items-center gap-2">
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>รายการบทเรียน ({subject.lessons.length} บทเรียน · เรียนตามลำดับ)</span>
          </h2>
          <span className="text-xs text-[#9AA6D6]">
            เรียนจบแต่ละบทเพื่อปลดล็อกบทเรียนถัดไป
          </span>
        </div>

        <ul className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-3">
          {subject.lessons.map((lesson) => {
            const isCompleted = completedLessonIds.includes(lesson.id);
            const isInProgress =
              !isCompleted && inProgressLessonIds.includes(lesson.id);
            const unlocked = isLessonUnlocked(subject, lesson, completedLessonIds);

            const statusLabel = isCompleted
              ? 'เรียนจบแล้ว'
              : isInProgress
                ? 'กำลังเรียนอยู่'
                : unlocked
                  ? 'ยังไม่เรียน · พร้อมเรียน'
                  : `ล็อกอยู่ · ต้องเรียนบทที่ ${String(lesson.order - 1).padStart(2, '0')} ให้จบก่อน`;

            const exampleCount = lesson.examples?.length ?? 0;

            return (
              <li
                key={lesson.id}
                className={`${
                  isCompleted
                    ? 'pixel-frame-emerald'
                    : isInProgress
                      ? 'pixel-frame-selected'
                      : 'pixel-frame'
                } p-4 sm:p-5 flex flex-col justify-between gap-3.5 ${
                  !unlocked ? 'opacity-80' : ''
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span
                      className="font-pixel text-xs font-bold tabular-nums"
                      style={{color: unlocked ? subject.accentHex : '#9AA6D6'}}
                    >
                      บทที่ {String(lesson.order).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="text-[#45518F]">
                      ·
                    </span>
                    {/* Explicit Icon + Text Status Indicator (Never Hue-Only) */}
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        isCompleted
                          ? 'text-[#2EE59D]'
                          : isInProgress
                            ? 'text-[#F5B82E]'
                            : unlocked
                              ? 'text-[#38BDF8]'
                              : 'text-[#9AA6D6]'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : isInProgress ? (
                        <PlayCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : unlocked ? (
                        <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{statusLabel}</span>
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {lesson.titleThai}
                  </h3>
                  <p className="font-pixel text-[11px] text-[#9AA6D6]">
                    {lesson.titleEnglish}
                  </p>
                  <p className="text-xs sm:text-sm text-[#D6DDF8] leading-relaxed">
                    {lesson.summaryThai}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-[#9AA6D6]">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
                      เวลาอ่าน ~{lesson.durationMinutes} นาที
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {lesson.sections?.length ?? 0} หัวข้อย่อย / {exampleCount} ตัวอย่าง
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`inline-flex items-center gap-1 font-pixel text-[11px] tabular-nums ${
                        isCompleted ? 'text-[#2EE59D]' : 'text-[#F5B82E]'
                      }`}
                    >
                      <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>
                        {isCompleted
                          ? `รับแล้ว +${lesson.xpReward} EXP`
                          : `+${lesson.xpReward} EXP`}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                <div className="shrink-0">
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectLesson(lesson)}
                      className={`${
                        isCompleted ? 'pixel-btn-secondary' : 'pixel-btn-primary'
                      } w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap`}
                    >
                      <span>
                        {isCompleted
                          ? 'ทบทวนบทเรียน'
                          : isInProgress
                            ? 'เรียนต่อ'
                            : 'เริ่มเรียน'}
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="pixel-btn-secondary opacity-60 w-full md:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold cursor-not-allowed whitespace-nowrap"
                    >
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        รอก็จบบทที่ {String(lesson.order - 1).padStart(2, '0')}
                      </span>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
