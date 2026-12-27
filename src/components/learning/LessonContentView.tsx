import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Lightbulb,
  List,
  Lock,
  PlayCircle,
  Sparkles,
  Target,
} from 'lucide-react';
import {isLessonUnlocked} from '../../data/learningData';
import type {LessonBlueprint, SubjectDefinition} from '../../types/rpg';
import {LessonDiagram} from './LessonDiagram';

interface LessonCompletionOutcome {
  xpEarned: number;
  alreadyCompleted: boolean;
  leveledUp: boolean;
  prevLevel: number;
  nextLevel: number;
  nextRankTitle: string;
}

interface LessonContentViewProps {
  subject: SubjectDefinition;
  lesson: LessonBlueprint;
  completedLessonIds: string[];
  lastCompletionOutcome?: LessonCompletionOutcome | null;
  onCompleteLesson: (lesson: LessonBlueprint) => void;
  onSelectLesson: (lesson: LessonBlueprint) => void;
  onBackToList: () => void;
}

export function LessonContentView({
  subject,
  lesson,
  completedLessonIds,
  lastCompletionOutcome = null,
  onCompleteLesson,
  onSelectLesson,
  onBackToList,
}: LessonContentViewProps) {
  const isCompleted = completedLessonIds.includes(lesson.id);

  const sortedLessons = [...subject.lessons].sort((a, b) => a.order - b.order);
  const currentIdx = sortedLessons.findIndex((item) => item.id === lesson.id);
  const previousLesson = currentIdx > 0 ? sortedLessons[currentIdx - 1] : undefined;
  const nextLesson =
    currentIdx >= 0 && currentIdx + 1 < sortedLessons.length
      ? sortedLessons[currentIdx + 1]
      : undefined;

  const isNextUnlocked = nextLesson
    ? isLessonUnlocked(subject, nextLesson, completedLessonIds)
    : false;

  const sections = lesson.sections ?? [];
  const examples = lesson.examples ?? [];
  const objectives = lesson.learningObjectivesThai ?? [];

  return (
    <article
      aria-label={`เนื้อหาบทเรียน ${lesson.titleThai}`}
      className="pixel-panel-enter max-w-4xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-6xl mx-auto space-y-4 sm:space-y-5"
    >
      {/* Top Bar: Back to Lesson List & Reading Status */}
      <div className="pixel-frame-gold p-4 sm:p-5 bg-[#12162F] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#252D57]">
          <button
            type="button"
            onClick={onBackToList}
            className="pixel-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <List className="w-4 h-4 text-[#F5B82E] shrink-0" aria-hidden="true" />
            <span>กลับสู่รายการบทเรียน</span>
          </button>

          <div
            className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold ${
              isCompleted ? 'text-[#2EE59D]' : 'text-[#F5B82E]'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isCompleted ? 'สถานะ: เรียนจบแล้ว' : 'สถานะ: กำลังเรียน'}</span>
          </div>
        </div>

        {/* Lesson Metadata & Title */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span
              className="font-pixel font-bold"
              style={{color: subject.accentHex}}
            >
              {subject.thaiName}
            </span>
            <span aria-hidden="true" className="text-[#45518F]">
              ·
            </span>
            <span className="font-pixel text-[#F5B82E] tabular-nums">
              บทที่ {String(lesson.order).padStart(2, '0')} /{' '}
              {String(sortedLessons.length).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-[#45518F]">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-[#9AA6D6] tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
              ~{lesson.durationMinutes} นาที
            </span>
            <span aria-hidden="true" className="text-[#45518F]">
              ·
            </span>
            <span
              className={`inline-flex items-center gap-1 font-pixel text-[11px] tabular-nums ${
                isCompleted ? 'text-[#2EE59D]' : 'text-[#F5B82E]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isCompleted
                  ? `รับแล้ว +${lesson.xpReward} EXP`
                  : `รางวัล +${lesson.xpReward} EXP`}
              </span>
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">
            {lesson.titleThai}
          </h1>
          <p className="font-pixel text-xs text-[#9AA6D6]">{lesson.titleEnglish}</p>
          <p className="text-sm text-[#D6DDF8] leading-relaxed pt-1">
            {lesson.summaryThai}
          </p>
        </div>
      </div>

      {/* Learning Objectives & Educational Diagram (Side-by-Side in Mobile Landscape) */}
      {(objectives.length > 0 || lesson.diagramId) && (
        <div
          className={`grid grid-cols-1 ${
            objectives.length > 0 && lesson.diagramId
              ? '[@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12'
              : ''
          } gap-4 items-start`}
        >
          {objectives.length > 0 && (
            <section
              aria-label="จุดประสงค์การเรียนรู้"
              className={`${
                lesson.diagramId
                  ? '[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6'
                  : ''
              } pixel-frame p-4 sm:p-5 bg-[#151A36] space-y-2.5`}
            >
              <h2 className="font-pixel text-xs sm:text-sm text-[#2EE59D] inline-flex items-center gap-2">
                <Target className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>จุดประสงค์การเรียนรู้ (Learning Objectives)</span>
              </h2>
              <ul className="space-y-1.5 text-sm text-[#E4E9FF] leading-relaxed">
                {objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-pixel text-xs text-[#2EE59D] mt-1 shrink-0 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {lesson.diagramId && (
            <div
              className={
                objectives.length > 0
                  ? '[@media(orientation:landscape)_and_(max-height:560px)]:col-span-6'
                  : ''
              }
            >
              <LessonDiagram
                diagramId={lesson.diagramId}
                accentHex={subject.accentHex}
                caption={lesson.diagramCaptionThai}
              />
            </div>
          )}
        </div>
      )}

      {/* Short Mobile-Friendly Structured Content Sections */}
      <section aria-label="เนื้อหาบทเรียน" className="space-y-4">
        <h2 className="font-pixel text-xs sm:text-sm text-[#F5B82E] inline-flex items-center gap-2 px-1">
          <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>เนื้อหาบทเรียน (Lesson Content)</span>
        </h2>

        {sections.map((section) => (
          <div
            key={section.id}
            className="pixel-frame p-4 sm:p-5 bg-[#161B36] space-y-3"
          >
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                {section.headingThai}
              </h3>
              {section.headingEnglish && (
                <p
                  className="font-pixel text-[11px] mt-0.5"
                  style={{color: subject.accentHex}}
                >
                  {section.headingEnglish}
                </p>
              )}
            </div>

            <p className="text-sm sm:text-base text-[#E4E9FF] leading-relaxed">
              {section.bodyThai}
            </p>

            {section.keyTerms && section.keyTerms.length > 0 && (
              <div className="pt-2 border-t border-[#262E59] space-y-1.5">
                <p className="font-pixel text-[11px] text-[#38BDF8]">
                  คำศัพท์สำคัญ (Key Vocabulary)
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                  {section.keyTerms.map((kt) => (
                    <div
                      key={kt.term}
                      className="bg-[#0E1328] border border-[#283260] px-3 py-2"
                    >
                      <dt className="font-pixel text-xs text-[#F5B82E]">{kt.term}</dt>
                      <dd className="text-[#D6DDF8] mt-0.5">{kt.meaningThai}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {section.calloutThai && (
              <div className="bg-[#121C36] border border-[#38BDF8]/50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs sm:text-sm text-[#BAE6FD] leading-relaxed">
                <Lightbulb
                  className="w-4 h-4 text-[#F5B82E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{section.calloutThai}</span>
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Worked Examples (Minimum 2 per lesson) */}
      {examples.length > 0 && (
        <section aria-label="ตัวอย่างประกอบบทเรียน" className="space-y-4">
          <h2 className="font-pixel text-xs sm:text-sm text-[#38BDF8] inline-flex items-center gap-2 px-1">
            <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>ตัวอย่างประกอบ ({examples.length} ตัวอย่าง)</span>
          </h2>

          <div className="grid grid-cols-1 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-3.5">
            {examples.map((ex) => (
              <div
                key={ex.id}
                className="pixel-frame p-4 sm:p-5 bg-[#121833] space-y-3"
              >
                <h3 className="text-base font-bold text-[#F5B82E] leading-snug">
                  {ex.titleThai}
                </h3>

                <p className="text-sm text-white bg-[#0D1021] border border-[#283260] p-3 leading-relaxed">
                  {ex.scenarioThai}
                </p>

                <ol className="space-y-1.5 text-xs sm:text-sm text-[#D6DDF8] leading-relaxed">
                  {ex.stepsThai.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-pixel text-[11px] text-[#38BDF8] mt-0.5 shrink-0 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>

                <div className="bg-[#0F2B23] border border-[#2EE59D] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#A7F3D0]">
                  {ex.resultThai}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Completion Control */}
      <section
        aria-label="บันทึกความคืบหน้าบทเรียน"
        className={`${
          isCompleted ? 'pixel-frame-emerald' : 'pixel-frame-gold'
        } p-4 sm:p-5 bg-[#12162F] space-y-3`}
      >
        {isCompleted ? (
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-5 h-5 text-[#2EE59D] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm sm:text-base font-bold text-[#A7F3D0]">
                    เรียนจบบทเรียนนี้แล้ว · รับรางวัล +{lesson.xpReward} EXP และบันทึกถาวรแล้ว
                  </p>
                  <p className="text-xs text-[#9AA6D6] mt-0.5">
                    {nextLesson
                      ? 'ปลดล็อกบทเรียนถัดไปเรียบร้อย สามารถทบทวนซ้ำได้ตลอดโดยไม่รับ EXP ซ้ำ'
                      : 'ยอดเยี่ยม! คุณเรียนครบทุกบทในวิชานี้แล้ว สามารถทำแบบทดสอบประจำวิชาเพื่อรับ EXP เพิ่มเติมได้เลย'}
                  </p>
                </div>
              </div>
              <span className="font-pixel text-xs text-[#2EE59D] bg-[#0F2B23] border border-[#2EE59D] px-2.5 py-1.5 shrink-0 self-start sm:self-center tabular-nums">
                +{lesson.xpReward} EXP (รับแล้ว)
              </span>
            </div>

            {lastCompletionOutcome?.leveledUp && (
              <div className="px-3 py-2 bg-[#0F2B23] border border-[#2EE59D] text-xs sm:text-sm font-bold text-[#A7F3D0]">
                LEVEL UP! เลื่อนระดับจาก LV.{lastCompletionOutcome.prevLevel} เป็น LV.
                {lastCompletionOutcome.nextLevel} ({lastCompletionOutcome.nextRankTitle})
                · ฟื้นฟู HP/MP เต็ม 100% แล้ว!
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm sm:text-base font-bold text-white">
                อ่านเนื้อหาและตัวอย่างครบแล้วใช่ไหม?
              </p>
              <p className="text-xs text-[#C8D0F0] mt-0.5">
                กดบันทึกเพื่อรับรางวัล{' '}
                <strong className="text-[#F5B82E]">+{lesson.xpReward} EXP</strong>{' '}
                (ครั้งแรกเท่านั้น) และปลดล็อกบทเรียนถัดไป
              </p>
            </div>

            <button
              type="button"
              onClick={() => onCompleteLesson(lesson)}
              className="pixel-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] text-sm font-bold shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>บันทึกเรียนจบ (+{lesson.xpReward} EXP)</span>
            </button>
          </div>
        )}
      </section>

      {/* Bottom Lesson Navigation (Prev / List / Next with Sequential Guard) */}
      <nav
        aria-label="นำทางระหว่างบทเรียน"
        className="pixel-frame p-4 bg-[#141935] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-3 gap-2.5">
          {/* Previous Lesson */}
          <button
            type="button"
            disabled={!previousLesson}
            onClick={() => previousLesson && onSelectLesson(previousLesson)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold ${
              previousLesson
                ? 'pixel-btn-secondary cursor-pointer'
                : 'pixel-btn-disabled'
            }`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>บทเรียนก่อนหน้า</span>
          </button>

          {/* Back to Lesson List */}
          <button
            type="button"
            onClick={onBackToList}
            className="pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <List className="w-4 h-4 text-[#F5B82E] shrink-0" aria-hidden="true" />
            <span>รายการบทเรียน</span>
          </button>

          {/* Next Lesson (Guarded against skipping locked lessons) */}
          {nextLesson ? (
            isNextUnlocked ? (
              <button
                type="button"
                onClick={() => onSelectLesson(nextLesson)}
                className="pixel-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <span>บทเรียนถัดไป</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="pixel-btn-disabled inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold"
              >
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>บทเรียนถัดไป (ล็อก)</span>
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={onBackToList}
              className="pixel-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>จบบทสุดท้ายแล้ว</span>
            </button>
          )}
        </div>

        {nextLesson && !isNextUnlocked && (
          <p className="text-center text-xs text-[#FDE68A]">
            * ป้องกันการข้ามบทเรียน: กด "บันทึกเรียนจบบทเรียนนี้" ด้านบนก่อน เพื่อปลดล็อกบทที่{' '}
            {String(nextLesson.order).padStart(2, '0')}
          </p>
        )}
      </nav>
    </article>
  );
}
