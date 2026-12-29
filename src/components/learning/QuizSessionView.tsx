import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {useRef, useState} from 'react';
import {getLessonById} from '../../data/learningData';
import type {
  CharacterClassId,
  QuizAttemptMode,
  QuizQuestion,
  QuizResultRecord,
  SubjectDefinition,
  SubjectQuizDefinition,
} from '../../types/rpg';
import {computeCharacterProgression} from '../../utils/characterProgression';

interface QuizFinishOutcome {
  xpEarnedThisAttempt: number;
  alreadyClaimedBefore: boolean;
  newTotalXp: number;
}

interface QuizSessionViewProps {
  subject: SubjectDefinition;
  quiz: SubjectQuizDefinition;
  existingRecord?: QuizResultRecord;
  heroClassId: CharacterClassId;
  totalXpBeforeQuiz: number;
  mode?: QuizAttemptMode;
  reviewQuestions?: QuizQuestion[];
  onReviewLesson?: (lessonId: string) => void;
  onFinishQuiz: (
    correctCount: number,
    details: {
      submittedAnswers: Record<string, number>;
      mode: QuizAttemptMode;
      targetQuestionIds: string[];
    },
  ) => QuizFinishOutcome;
  onBackToSubject: () => void;
  onPlaySelect: () => void;
  onPlaySuccess: () => void;
  onPlayError: () => void;
}

interface ComputedResultSummary {
  score: number;
  maxScore: number;
  percent: number;
  correctCount: number;
  wrongCount: number;
  xpEarnedThisAttempt: number;
  alreadyClaimedBefore: boolean;
  prevLevel: number;
  nextLevel: number;
  nextRankTitle: string;
  isMaxLevel: boolean;
  progressPercent: number;
  xpIntoLevel: number;
  xpNeededForLevel: number;
  xpRemainingToNext: number;
  totalXp: number;
}

const CHOICE_LABELS = ['A', 'B', 'C', 'D'] as const;

export function QuizSessionView({
  subject,
  quiz,
  existingRecord,
  heroClassId,
  totalXpBeforeQuiz,
  mode = 'standard',
  reviewQuestions,
  onReviewLesson,
  onFinishQuiz,
  onBackToSubject,
  onPlaySelect,
  onPlaySuccess,
  onPlayError,
}: QuizSessionViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState<number | null>(null);
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<string, number>>({});
  const [phase, setPhase] = useState<'in-progress' | 'result'>('in-progress');
  const [resultSummary, setResultSummary] = useState<ComputedResultSummary | null>(null);
  const attemptCompletedRef = useRef(false);

  const isAdaptiveReview =
    mode === 'adaptive_review' && Boolean(reviewQuestions && reviewQuestions.length > 0);
  const questions = isAdaptiveReview ? reviewQuestions! : quiz.questions;
  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(submittedAnswers).length;
  const progressPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const submittedChoiceForCurrent =
    currentQuestion !== undefined ? submittedAnswers[currentQuestion.id] : undefined;
  const isCurrentSubmitted = submittedChoiceForCurrent !== undefined;
  const isCurrentCorrect =
    isCurrentSubmitted &&
    currentQuestion !== undefined &&
    submittedChoiceForCurrent === currentQuestion.correctIndex;

  const runningCorrectCount = questions.reduce((count, q) => {
    const ans = submittedAnswers[q.id];
    return ans !== undefined && ans === q.correctIndex ? count + 1 : count;
  }, 0);

  const handleSelectChoice = (idx: number) => {
    // Prevent changing choice once question is submitted
    if (isCurrentSubmitted) return;
    onPlaySelect();
    setSelectedChoiceIndex(idx);
  };

  const handleConfirmAnswer = () => {
    if (!currentQuestion || selectedChoiceIndex === null || isCurrentSubmitted) {
      return;
    }

    const nextSubmitted = {
      ...submittedAnswers,
      [currentQuestion.id]: selectedChoiceIndex,
    };
    setSubmittedAnswers(nextSubmitted);

    if (selectedChoiceIndex === currentQuestion.correctIndex) {
      onPlaySuccess();
    } else {
      onPlayError();
    }
  };

  const handleNextOrFinish = () => {
    if (!isCurrentSubmitted) return;

    if (currentIndex + 1 < totalQuestions) {
      onPlaySelect();
      setCurrentIndex((prev) => prev + 1);
      setSelectedChoiceIndex(null);
      return;
    }

    if (attemptCompletedRef.current) return;
    attemptCompletedRef.current = true;

    const finalCorrect = questions.reduce((count, q) => {
      const ans = submittedAnswers[q.id];
      return ans !== undefined && ans === q.correctIndex ? count + 1 : count;
    }, 0);
    const maxScore = totalQuestions;
    const wrongCount = Math.max(0, maxScore - finalCorrect);
    const percent = maxScore > 0 ? Math.round((finalCorrect / maxScore) * 100) : 0;

    const prevProg = computeCharacterProgression(heroClassId, totalXpBeforeQuiz);
    const outcome = onFinishQuiz(finalCorrect, {
      submittedAnswers,
      mode: isAdaptiveReview ? 'adaptive_review' : 'standard',
      targetQuestionIds: questions.map((q) => q.id),
    });
    const nextProg = computeCharacterProgression(heroClassId, outcome.newTotalXp);

    if (percent >= quiz.passingPercent) {
      onPlaySuccess();
    } else {
      onPlaySelect();
    }

    setResultSummary({
      score: finalCorrect,
      maxScore,
      percent,
      correctCount: finalCorrect,
      wrongCount,
      xpEarnedThisAttempt: outcome.xpEarnedThisAttempt,
      alreadyClaimedBefore: outcome.alreadyClaimedBefore,
      prevLevel: prevProg.level,
      nextLevel: nextProg.level,
      nextRankTitle: nextProg.rankTitle,
      isMaxLevel: nextProg.isMaxTier,
      progressPercent: nextProg.progressPercent,
      xpIntoLevel: nextProg.xpIntoLevel,
      xpNeededForLevel: nextProg.xpNeededForLevel,
      xpRemainingToNext: nextProg.xpRemainingToNext,
      totalXp: nextProg.totalXp,
    });
    setPhase('result');
  };

  const handleRetryQuiz = () => {
    onPlaySelect();
    attemptCompletedRef.current = false;
    setCurrentIndex(0);
    setSelectedChoiceIndex(null);
    setSubmittedAnswers({});
    setResultSummary(null);
    setPhase('in-progress');
  };

  if (phase === 'result' && resultSummary) {
    const passed = resultSummary.percent >= quiz.passingPercent;
    const tierTitle =
      resultSummary.percent >= 80
        ? 'ยอดเยี่ยม! ระดับผู้เชี่ยวชาญ (Mastery)'
        : passed
          ? 'ผ่านเกณฑ์แบบทดสอบประจำวิชาแล้ว!'
          : 'ยังไม่ผ่านเกณฑ์ — แนะนำทบทวนบทเรียนแล้วลองอีกครั้ง';

    const leveledUp = resultSummary.nextLevel > resultSummary.prevLevel;

    return (
      <section
        aria-label={`สรุปผลคะแนน ${quiz.titleThai}`}
        className="max-w-3xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-6xl mx-auto space-y-4 sm:space-y-5"
      >
        <div
          className={`pixel-panel-enter ${
            passed ? 'pixel-frame-emerald' : 'pixel-frame-gold'
          } p-4 sm:p-6 bg-[#12162F] space-y-4 sm:space-y-5`}
        >
          {/* Result Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#252D57]">
            <div className="flex items-start gap-3">
              <div
                className="w-12 h-12 border-2 bg-[#0D1021] flex items-center justify-center shrink-0"
                style={{borderColor: passed ? '#2EE59D' : '#F5B82E'}}
              >
                <Award
                  className="w-6 h-6"
                  style={{color: passed ? '#2EE59D' : '#F5B82E'}}
                  aria-hidden="true"
                />
              </div>
              <div>
                <p
                  className="font-pixel text-[10px] sm:text-xs uppercase"
                  style={{color: subject.accentHex}}
                >
                  {subject.englishName} ·{' '}
                  {isAdaptiveReview ? 'ADAPTIVE REVIEW RESULT' : 'QUIZ RESULT'}
                </p>
                <h1 className="text-lg sm:text-2xl font-bold text-white leading-snug">
                  {isAdaptiveReview ? `ทบทวนข้อที่เคยผิด · ${subject.thaiName}` : quiz.titleThai}
                </h1>
                <p
                  className={`text-sm font-bold mt-1 ${
                    passed ? 'text-[#2EE59D]' : 'text-[#F5B82E]'
                  }`}
                >
                  {isAdaptiveReview
                    ? resultSummary.wrongCount === 0
                      ? 'ทบทวนครบและตอบถูกทุกข้อแล้ว!'
                      : 'แนะนำอ่านบทเรียนที่เกี่ยวข้องด้านล่างแล้วลองทบทวนอีกครั้ง'
                    : tierTitle}
                </p>
              </div>
            </div>
          </div>

          {/* Score Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="pixel-frame p-3.5 bg-[#161B36]">
              <p className="text-xs text-[#9AA6D6]">คะแนนที่ได้ / เต็ม</p>
              <p className="mt-1 font-pixel text-xl text-white tabular-nums">
                {resultSummary.score} / {resultSummary.maxScore}
              </p>
            </div>

            <div className="pixel-frame p-3.5 bg-[#161B36]">
              <p className="text-xs text-[#9AA6D6]">เปอร์เซ็นต์</p>
              <p className="mt-1 font-pixel text-xl text-[#F5B82E] tabular-nums">
                {resultSummary.percent}%
              </p>
            </div>

            <div className="pixel-frame p-3.5 bg-[#161B36]">
              <p className="text-xs text-[#9AA6D6]">ตอบถูก</p>
              <p className="mt-1 font-pixel text-xl text-[#2EE59D] tabular-nums">
                {resultSummary.correctCount} ข้อ
              </p>
            </div>

            <div className="pixel-frame p-3.5 bg-[#161B36]">
              <p className="text-xs text-[#9AA6D6]">ตอบผิด</p>
              <p className="mt-1 font-pixel text-xl text-[#FCA5A5] tabular-nums">
                {resultSummary.wrongCount} ข้อ
              </p>
            </div>
          </div>

          {/* Result Progress Bar */}
          <div className="pixel-frame p-3.5 bg-[#10142B] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#C8D0F0]">อัตราความแม่นยำในการทำข้อสอบ</span>
              <span className="font-pixel text-[#FDE68A] tabular-nums">
                {resultSummary.percent}% (เกณฑ์ผ่าน {quiz.passingPercent}%)
              </span>
            </div>
            <div className="pixel-bar-track h-4 w-full p-0.5">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${resultSummary.percent}%`,
                  backgroundColor: passed ? '#2EE59D' : '#F5B82E',
                }}
              />
            </div>
          </div>

          {/* EXP Reward & Anti-Duplicate Protection Box */}
          <div className="pixel-frame p-4 bg-[#151A38] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-pixel text-xs text-[#F5B82E]">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>รางวัล EXP และสถานะตัวละคร</span>
              </span>
              <span className="font-pixel text-sm text-[#2EE59D] tabular-nums">
                +{resultSummary.xpEarnedThisAttempt} EXP
              </span>
            </div>

            {isAdaptiveReview ? (
              <p className="text-xs sm:text-sm text-[#C8D0F0] leading-relaxed inline-flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  โหมดทบทวนข้อที่เคยผิด (Adaptive Review) บันทึกความแม่นยำจริงรายข้อแล้ว และ
                  <strong className="text-white"> ไม่แจก EXP, Gold หรือรางวัลเควสซ้ำ</strong>
                </span>
              </p>
            ) : resultSummary.xpEarnedThisAttempt > 0 ? (
              <p className="text-xs sm:text-sm text-[#D6DDF8] leading-relaxed">
                ยินดีด้วย! ระบบบันทึก <strong className="text-[#F5B82E]">+{resultSummary.xpEarnedThisAttempt} EXP</strong>{' '}
                เข้าสู่ระบบ Level ของตัวละครแล้ว (ปัจจุบันอยู่ระดับ{' '}
                <strong className="text-white">
                  LV.{resultSummary.nextLevel} · {resultSummary.nextRankTitle}
                </strong>
                )
              </p>
            ) : resultSummary.alreadyClaimedBefore ? (
              <p className="text-xs sm:text-sm text-[#C8D0F0] leading-relaxed inline-flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  คุณได้รับ EXP จากชุดข้อสอบนี้ไปแล้วก่อนหน้านี้ ระบบบันทึกเฉพาะสถิติคะแนนรอบใหม่โดย
                  <strong className="text-white"> ไม่แจก EXP ซ้ำ</strong>
                </span>
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-[#FDE68A] leading-relaxed">
                รอบนี้ตอบถูก 0 ข้อ จึงยังไม่ได้รับ EXP (สามารถกดทำข้อสอบอีกครั้งเพื่อรับ EXP ได้)
              </p>
            )}

            <div className="p-2.5 bg-[#0D1021] border border-[#2C3668] space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-pixel">
                <span className="text-[#F5B82E] inline-flex items-center gap-1.5">
                  <span>LV.{resultSummary.nextLevel}</span>
                  {resultSummary.isMaxLevel && (
                    <span className="px-1 py-[1px] text-[9px] bg-[#2B200B] border border-[#F5B82E] text-[#FDE68A] leading-none">
                      MAX
                    </span>
                  )}
                </span>
                <span className="text-[#FDE68A] tabular-nums">
                  {resultSummary.isMaxLevel
                    ? `MAX · ${resultSummary.totalXp.toLocaleString()} XP`
                    : `${resultSummary.progressPercent}% (${resultSummary.xpIntoLevel}/${resultSummary.xpNeededForLevel})`}
                </span>
              </div>
              <div className="pixel-bar-track h-2.5 p-[1px]">
                <div
                  className="h-full bg-[#F5B82E] transition-[width] duration-300 ease-out"
                  style={{width: `${resultSummary.progressPercent}%`}}
                />
              </div>
              <p className="text-[11px] text-[#9AA6D6]">
                {resultSummary.isMaxLevel
                  ? 'บรรลุระดับสูงสุด LV.50 MAX แล้ว'
                  : `ต้องการอีก ${resultSummary.xpRemainingToNext.toLocaleString()} EXP เพื่อขึ้น LV.${resultSummary.nextLevel + 1}`}
              </p>
            </div>

            {leveledUp && (
              <div className="mt-2 px-3 py-2 bg-[#0F2B23] border border-[#2EE59D] text-xs sm:text-sm font-bold text-[#A7F3D0]">
                LEVEL UP! เลื่อนระดับจาก LV.{resultSummary.prevLevel} เป็น LV.{resultSummary.nextLevel}
                {resultSummary.isMaxLevel ? ' MAX' : ''} ({resultSummary.nextRankTitle}) · ฟื้นฟู HP/MP เต็ม 100% แล้ว
              </div>
            )}
          </div>

          {/* Missed Questions Linked to Related Lessons */}
          {(() => {
            const missed = questions.filter((q) => {
              const ans = submittedAnswers[q.id];
              return ans !== undefined && ans !== q.correctIndex;
            });
            if (missed.length === 0) return null;
            return (
              <div className="pixel-frame p-3.5 sm:p-4 bg-[#18142C] border-[#F87171]/60 space-y-2.5">
                <h2 className="font-pixel text-xs text-[#FCA5A5] inline-flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>ข้อที่ตอบผิดในรอบนี้ ({missed.length} ข้อ) · กดกลับไปทบทวนบทเรียนได้ทันที</span>
                </h2>
                <ul className="space-y-2">
                  {missed.map((q) => {
                    const lessonDef = q.lessonRefId
                      ? getLessonById(subject.id, q.lessonRefId)
                      : undefined;
                    return (
                      <li
                        key={q.id}
                        className="p-2.5 bg-[#0D1021] border border-[#2C3668] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs sm:text-sm font-semibold text-white">
                            {q.promptThai}
                          </p>
                          <p className="text-[11px] text-[#9AA6D6]">
                            เฉลย: {CHOICE_LABELS[q.correctIndex]}. {q.choices[q.correctIndex]}
                            {lessonDef ? ` · บทที่ ${lessonDef.order}: ${lessonDef.titleThai}` : ''}
                          </p>
                        </div>
                        {lessonDef && onReviewLesson && (
                          <button
                            type="button"
                            onClick={() => onReviewLesson(lessonDef.id)}
                            className="pixel-btn-secondary w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-bold shrink-0 cursor-pointer whitespace-nowrap"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[#F5B82E] shrink-0" aria-hidden="true" />
                            <span>ทบทวนบทเรียนนี้</span>
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })()}

          {/* Result Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onBackToSubject}
              className="pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] text-sm font-bold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>กลับไปหน้ารายวิชา</span>
            </button>

            <button
              type="button"
              onClick={handleRetryQuiz}
              className="pixel-btn-primary inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>ทำข้อสอบอีกครั้ง</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!currentQuestion) return null;

  return (
    <section
      aria-label={`แบบทดสอบ ${quiz.titleThai}`}
      className="pixel-panel-enter max-w-3xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-6xl mx-auto space-y-3.5 sm:space-y-4"
    >
      {/* Quiz Top Bar & Progress */}
      <div className="pixel-frame-gold p-3.5 sm:p-5 bg-[#12162F] space-y-2.5 sm:space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#252D57]">
          <button
            type="button"
            onClick={onBackToSubject}
            className="pixel-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#F5B82E] shrink-0" aria-hidden="true" />
            <span>กลับไปหน้ารายวิชา</span>
          </button>

          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#F5B82E] tabular-nums">
            <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              ข้อที่ {currentIndex + 1} / {totalQuestions}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-2.5 sm:gap-3 items-center">
          <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-pixel" style={{color: subject.accentHex}}>
                {subject.thaiName} ·{' '}
                {isAdaptiveReview ? 'ADAPTIVE REVIEW' : quiz.titleEnglish}
              </span>
              <span className="text-[#9AA6D6] tabular-nums">
                ตอบถูกแล้ว {runningCorrectCount} ข้อ
              </span>
            </div>
            <h1 className="text-base sm:text-xl font-bold text-white leading-snug">
              {isAdaptiveReview
                ? `ทบทวนข้อที่เคยผิด (${totalQuestions} ข้อ) · ${subject.thaiName}`
                : quiz.titleThai}
            </h1>

            {isAdaptiveReview ? (
              <p className="text-xs text-[#7DD3FC]">
                โหมดทบทวนข้อที่เคยผิด · บันทึกความแม่นยำจริงโดยไม่แจก EXP หรือรางวัลเควสซ้ำ
              </p>
            ) : (
              existingRecord?.claimedExp && (
                <p className="text-xs text-[#7DD3FC]">
                  ชุดข้อสอบนี้รับ EXP ไปแล้ว (+{existingRecord.xpAwarded} EXP) · รอบนี้ฝึกซ้อมและบันทึกสถิติคะแนนใหม่
                </p>
              )
            )}
          </div>

          {/* Quiz Progress Bar */}
          <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#C8D0F0]">
              <span>ความคืบหน้า</span>
              <span className="font-pixel text-[#2EE59D] tabular-nums">
                {answeredCount}/{totalQuestions} ข้อ ({progressPercent}%)
              </span>
            </div>
            <div
              className="pixel-bar-track h-4 w-full p-0.5"
              role="progressbar"
              aria-label="ความคืบหน้าในการทำข้อสอบ"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-[#2EE59D] transition-all duration-300"
                style={{width: `${progressPercent}%`}}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Question + Choices Card (2-Column in Android Landscape) */}
      <div className="pixel-frame p-4 sm:p-6 bg-[#161B36] grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-4 items-start">
        {/* Left Column in Landscape: Prompt + Immediate Explanation */}
        <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 space-y-3">
          <div className="space-y-2 p-3.5 bg-[#0D1021] border border-[#27305F]">
            <p className="font-pixel text-xs text-[#F5B82E] tabular-nums">
              QUESTION {String(currentIndex + 1).padStart(2, '0')}
            </p>
            <h2 className="text-base sm:text-lg font-bold text-white leading-relaxed">
              {currentQuestion.promptThai}
            </h2>
          </div>

          {/* Immediate Feedback + Explanation after Confirmation */}
          {isCurrentSubmitted && (
            <div
              role="status"
              className={`p-3.5 sm:p-4 border-2 space-y-1.5 ${
                isCurrentCorrect
                  ? 'bg-[#0F2B23] border-[#2EE59D] text-[#D1FAE5]'
                  : 'bg-[#2C141E] border-[#EF4444] text-[#FECACA]'
              }`}
            >
              <div className="flex items-center gap-2 text-sm sm:text-base font-bold">
                {isCurrentCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-[#2EE59D] shrink-0" aria-hidden="true" />
                    <span className="text-[#2EE59D]">ถูกต้อง! เยี่ยมมาก</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-[#EF4444] shrink-0" aria-hidden="true" />
                    <span className="text-[#FCA5A5]">
                      ยังไม่ถูกต้อง — เฉลยคือข้อ {CHOICE_LABELS[currentQuestion.correctIndex]}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-white/95">
                <strong>คำอธิบาย:</strong> {currentQuestion.explanationThai}
              </p>
              {!isCurrentCorrect &&
                currentQuestion.lessonRefId &&
                onReviewLesson && (() => {
                  const lessonDef = getLessonById(
                    subject.id,
                    currentQuestion.lessonRefId,
                  );
                  if (!lessonDef) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => onReviewLesson(lessonDef.id)}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] bg-[#0D1021] border border-[#F5B82E] text-[#FDE68A] text-xs font-bold cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>เปิดทบทวน: บทที่ {lessonDef.order} {lessonDef.titleThai}</span>
                    </button>
                  );
                })()}
            </div>
          )}
        </div>

        {/* Right Column in Landscape: 4 Touch Choices + Confirm/Next CTA */}
        <div className="[@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 space-y-3.5">
          {/* 4 Choices (Touch-Friendly Android Buttons) */}
          <div className="space-y-2.5" role="radiogroup" aria-label="ตัวเลือกคำตอบ">
            {currentQuestion.choices.map((choiceText, idx) => {
              const isSelected = selectedChoiceIndex === idx;
              const isCorrectChoice = idx === currentQuestion.correctIndex;
              const isChosenWrong =
                isCurrentSubmitted && submittedChoiceForCurrent === idx && !isCorrectChoice;

              let cardStyle =
                'bg-[#10142B] border-2 border-[#364178] text-[#E4E9FF] hover:border-[#F5B82E]';

              if (isCurrentSubmitted) {
                if (isCorrectChoice) {
                  cardStyle = 'bg-[#0F2B23] border-2 border-[#2EE59D] text-[#A7F3D0]';
                } else if (isChosenWrong) {
                  cardStyle = 'bg-[#31131C] border-2 border-[#EF4444] text-[#FECACA]';
                } else {
                  cardStyle = 'bg-[#0D1021] border-2 border-[#232A52] text-[#7D89B8] opacity-75';
                }
              } else if (isSelected) {
                cardStyle = 'bg-[#252B57] border-2 border-[#F5B82E] text-white';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isCurrentSubmitted}
                  onClick={() => handleSelectChoice(idx)}
                  aria-pressed={isSelected}
                  className={`w-full text-left px-3.5 sm:px-4 py-3 min-h-[48px] flex items-center justify-between gap-3 transition-[border-color,background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-[#F5B82E] focus-visible:outline-offset-2 ${cardStyle} ${
                    isCurrentSubmitted ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="font-pixel text-xs px-2 py-0.5 bg-[#0D1021] border border-current shrink-0 mt-0.5">
                      {CHOICE_LABELS[idx]}
                    </span>
                    <span className="text-sm sm:text-base font-medium leading-snug">
                      {choiceText}
                    </span>
                  </div>

                  {isCurrentSubmitted && isCorrectChoice && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2EE59D] shrink-0">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>เฉลยถูก</span>
                    </span>
                  )}
                  {isChosenWrong && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FCA5A5] shrink-0">
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>คำตอบที่เลือก</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Confirm Answer or Next Question Action */}
          <div className="pt-2 border-t border-[#262E59] flex flex-col sm:flex-row sm:items-center justify-end gap-3">
            {!isCurrentSubmitted ? (
              <button
                type="button"
                disabled={selectedChoiceIndex === null}
                onClick={handleConfirmAnswer}
                className={`${
                  selectedChoiceIndex !== null
                    ? 'pixel-btn-primary cursor-pointer'
                    : 'pixel-btn-disabled'
                } w-full sm:w-auto px-6 py-3 min-h-[48px] text-sm font-bold`}
              >
                ยืนยันคำตอบ
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextOrFinish}
                className="pixel-btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm font-bold cursor-pointer"
              >
                <span>
                  {currentIndex + 1 < totalQuestions ? 'ข้อถัดไป' : 'ดูสรุปผลคะแนน'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
