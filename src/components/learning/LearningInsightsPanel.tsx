import {
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  RotateCcw,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {useState} from 'react';
import {
  getMasteryAccentHex,
  type LearningAnalyticsReport,
  type LearningRecommendation,
} from '../../utils/learningAnalytics';

interface LearningInsightsPanelProps {
  report: LearningAnalyticsReport;
  onSelectRecommendation: (rec: LearningRecommendation) => void;
}

export function LearningInsightsPanel({
  report,
  onSelectRecommendation,
}: LearningInsightsPanelProps) {
  const [showWeakLessons, setShowWeakLessons] = useState(false);

  const topRecommendations = report.recommendations.slice(0, 3);
  const weakLessonsTop = report.weakLessons.slice(0, 4);

  return (
    <section
      aria-label="สรุปผลวิเคราะห์การเรียนรู้และคำแนะนำ"
      className="pixel-frame-gold p-3.5 sm:p-4 bg-[#12162F] space-y-3"
    >
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#252D57]">
        <div className="flex items-center gap-2 min-w-0">
          <BarChart3 className="w-4 h-4 text-[#F5B82E] shrink-0" aria-hidden="true" />
          <h2 className="font-pixel text-xs sm:text-sm text-[#F5B82E] truncate">
            AI LEARNING INSIGHTS
          </h2>
          <span className="text-[11px] text-[#9AA6D6] hidden sm:inline">
            (วิเคราะห์จากข้อมูลจริงในเครื่อง)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {report.hasQuestionLevelData ? (
            <>
              <span
                className="font-bold tabular-nums"
                style={{color: getMasteryAccentHex(report.overallStatus)}}
              >
                ความแม่นยำ {report.overallAccuracyPercent}% · {report.overallStatusLabelThai}
              </span>
              <span className="text-[#9AA6D6] tabular-nums">
                ({report.totalCorrectAnswers}/{report.totalQuestionAttempts} ข้อ)
              </span>
            </>
          ) : (
            <span className="text-[#9AA6D6] font-semibold">
              ยังไม่มีข้อมูลรายข้อ
            </span>
          )}

          {report.trend.direction === 'up' && report.trend.deltaPercent !== null && (
            <span className="inline-flex items-center gap-1 text-[#2EE59D] font-pixel text-[11px] tabular-nums">
              <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              +{report.trend.deltaPercent}%
            </span>
          )}
          {report.trend.direction === 'down' && report.trend.deltaPercent !== null && (
            <span className="inline-flex items-center gap-1 text-[#F87171] font-pixel text-[11px] tabular-nums">
              <TrendingDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {report.trend.deltaPercent}%
            </span>
          )}
        </div>
      </div>

      {/* 2-Column Compact Grid (Android Landscape friendly) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-12 gap-3">
        {/* Left: Subject Performance & Weakness */}
        <div className="lg:col-span-5 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-5 p-3 bg-[#0D1021] border border-[#27305F] space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-white">ความแม่นยำรายวิชา</span>
            {report.reviewQuestionCount > 0 && (
              <span className="text-[11px] text-[#FCA5A5] tabular-nums">
                ข้อควรทบทวน {report.reviewQuestionCount} ข้อ
              </span>
            )}
          </div>

          {!report.hasQuestionLevelData ? (
            <p className="text-xs text-[#C8D0F0] leading-relaxed">
              ยังไม่มีข้อมูลรายข้อ — ทำแบบทดสอบประจำวิชาอย่างน้อย 1 รอบเพื่อให้ระบบวิเคราะห์จุดอ่อนและแนะนำบทเรียนได้จริง (ไม่สร้างข้อมูลจำลองย้อนหลัง)
            </p>
          ) : (
            <div className="space-y-2">
              {report.subjectSummaries.map((subj) => {
                const accent = getMasteryAccentHex(subj.status);
                const barWidth =
                  subj.accuracyPercent !== null ? subj.accuracyPercent : 0;
                return (
                  <div key={subj.subjectId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#E4E9FF] truncate">
                        {subj.thaiName}
                      </span>
                      <span
                        className="tabular-nums shrink-0 font-bold"
                        style={{color: accent}}
                      >
                        {subj.accuracyPercent !== null
                          ? `${subj.accuracyPercent}% · ${subj.statusLabelThai}`
                          : 'ยังไม่มีข้อมูลรายข้อ'}
                      </span>
                    </div>
                    <div className="pixel-bar-track h-2.5 w-full p-[1px]">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${barWidth}%`,
                          backgroundColor: accent,
                        }}
                      />
                    </div>
                  </div>
                );
              })}

              {weakLessonsTop.length > 0 && (
                <div className="pt-1 border-t border-[#232A52]">
                  <button
                    type="button"
                    onClick={() => setShowWeakLessons((prev) => !prev)}
                    className="w-full flex items-center justify-between text-[11px] text-[#FDE68A] py-1 min-h-[36px] cursor-pointer"
                  >
                    <span>
                      บทเรียนที่ควรเน้น ({report.weakLessons.length} บท)
                    </span>
                    {showWeakLessons ? (
                      <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  {showWeakLessons && (
                    <ul className="space-y-1.5 pt-1">
                      {weakLessonsTop.map((ls) => (
                        <li
                          key={ls.lessonId}
                          className="text-[11px] flex items-center justify-between gap-2 text-[#D6DDF8] bg-[#141935] px-2.5 py-1.5 border border-[#2C3668]"
                        >
                          <span className="truncate">
                            {ls.subjectThaiName} · บท {ls.lessonOrder}: {ls.lessonTitleThai}
                          </span>
                          <span
                            className="font-bold tabular-nums shrink-0"
                            style={{color: getMasteryAccentHex(ls.status)}}
                          >
                            {ls.accuracyPercent ?? 0}% ({ls.correctCount}/{ls.attempts})
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Prioritized Personalized Recommendations */}
        <div className="lg:col-span-7 [@media(orientation:landscape)_and_(max-height:560px)]:col-span-7 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs px-0.5">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#FDE68A]">
              <Target className="w-3.5 h-3.5 text-[#F5B82E] shrink-0" aria-hidden="true" />
              <span>แนะนำสำหรับคุณ (เรียงตามความสำคัญ)</span>
            </span>
          </div>

          {topRecommendations.length === 0 ? (
            <div className="p-3 bg-[#0D1021] border border-[#27305F] text-xs text-[#A7F3D0]">
              เยี่ยมมาก! คุณเรียนครบทุกบทและผ่านเกณฑ์แม่นยำแล้ว สามารถกดฝึกทบทวนเพิ่มเติมได้ตามต้องการ
            </div>
          ) : (
            <ul className="space-y-2">
              {topRecommendations.map((rec) => {
                const actionLabel =
                  rec.actionType === 'open_review'
                    ? 'ทบทวนข้อที่ผิด'
                    : rec.actionType === 'open_quiz'
                      ? 'ทำแบบทดสอบ'
                      : 'เปิดบทเรียน';
                const Icon =
                  rec.actionType === 'open_review'
                    ? RotateCcw
                    : rec.actionType === 'open_quiz'
                      ? ClipboardCheck
                      : BookOpen;
                return (
                  <li
                    key={rec.id}
                    className="p-2.5 sm:p-3 bg-[#161B36] border border-[#2C3668] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span
                          className="font-bold px-1.5 py-0.5 bg-[#0D1021] border"
                          style={{
                            borderColor: rec.accentHex,
                            color: rec.accentHex,
                          }}
                        >
                          {rec.badgeThai}
                        </span>
                        <span className="font-bold text-white text-xs sm:text-sm truncate">
                          {rec.titleThai}
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#C8D0F0] leading-snug">
                        {rec.reasonThai}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectRecommendation(rec)}
                      className="pixel-btn-secondary w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-bold shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#F5B82E] shrink-0" aria-hidden="true" />
                      <span>{actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
