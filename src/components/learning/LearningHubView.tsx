import {Award, CheckCircle2, Sparkles} from 'lucide-react';
import {useEffect, useState} from 'react';
import {CHARACTER_CLASSES} from '../../data/landingData';
import {
  getLessonById,
  getSubjectById,
  getSubjectProgressSummary,
  getTotalAcademyLessons,
  isLessonUnlocked,
  LEARNING_SUBJECTS,
} from '../../data/learningData';
import {getQuizBySubjectId, SUBJECT_QUIZZES} from '../../data/quizData';
import {computeSkillTreePassiveBonuses} from '../../data/skillTreeData';
import {canOccupyPosition, INITIAL_WORLD_POSITION} from '../../data/worldMapData';
import type {
  LearningProgressData,
  LessonBlueprint,
  QuizAttemptMode,
  QuizSaveData,
  SavedCharacterRecord,
  SubjectDefinition,
  SubjectId,
} from '../../types/rpg';
import {
  computeCharacterProgression,
  computeEffectiveCharacterStats,
} from '../../utils/characterProgression';
import {
  buildLearningAnalyticsReport,
  getAdaptiveReviewQuestionsForQuiz,
  type LearningRecommendation,
} from '../../utils/learningAnalytics';
import {
  completeLessonAndSave,
  computeCombinedCharacterXp,
  loadCombatSaveState,
  loadInventorySaveState,
  loadLearningProgress,
  loadQuestSaveState,
  loadQuizSaveState,
  loadSkillTreeSaveState,
  loadWorldSaveState,
  recordQuizAttemptAndSave,
  saveLearningProgress,
  saveWorldSaveState,
} from '../../utils/storage';
import {
  LevelUpToastBanner,
  type LevelUpEventData,
} from '../quest/RewardCelebrationModal';
import {LearningHubHeader} from './LearningHubHeader';
import {LearningInsightsPanel} from './LearningInsightsPanel';
import {LessonContentView} from './LessonContentView';
import {LessonListView} from './LessonListView';
import {QuizSessionView} from './QuizSessionView';
import {SubjectCard} from './SubjectCard';

type LearningSubView = 'hub' | 'lesson-list' | 'lesson-content' | 'quiz';

interface LearningHubViewProps {
  character: SavedCharacterRecord;
  onBackToWorld: () => void;
  onOpenQuestBoard?: () => void;
  onPlayClick: () => void;
  onPlaySuccess?: () => void;
  onPlayError?: () => void;
}

export function LearningHubView({
  character,
  onBackToWorld,
  onOpenQuestBoard,
  onPlayClick,
  onPlaySuccess,
  onPlayError,
}: LearningHubViewProps) {
  const [learningProgress, setLearningProgress] = useState<LearningProgressData>(() =>
    loadLearningProgress(character),
  );
  const [quizSave, setQuizSave] = useState<QuizSaveData>(() =>
    loadQuizSaveState(character),
  );
  const [questSave, setQuestSave] = useState(() => loadQuestSaveState(character));
  const [combatSave, setCombatSave] = useState(() => loadCombatSaveState(character));
  const [worldSave, setWorldSave] = useState(() =>
    loadWorldSaveState(character, INITIAL_WORLD_POSITION, canOccupyPosition),
  );
  const [subView, setSubView] = useState<LearningSubView>('hub');
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [quizMode, setQuizMode] = useState<QuizAttemptMode>('standard');
  const [activeReviewQuestionIds, setActiveReviewQuestionIds] = useState<string[]>([]);
  const [lastCompletedLessonNotice, setLastCompletedLessonNotice] = useState<{
    lessonId: string;
    xpEarned: number;
    alreadyCompleted: boolean;
    leveledUp: boolean;
    prevLevel: number;
    nextLevel: number;
    nextRankTitle: string;
  } | null>(null);
  const [levelUpBannerData, setLevelUpBannerData] = useState<LevelUpEventData | null>(
    null,
  );

  useEffect(() => {
    setLearningProgress(loadLearningProgress(character));
    setQuizSave(loadQuizSaveState(character));
    setQuestSave(loadQuestSaveState(character));
    setCombatSave(loadCombatSaveState(character));
    setWorldSave(
      loadWorldSaveState(character, INITIAL_WORLD_POSITION, canOccupyPosition),
    );
    setSubView('hub');
    setActiveSubjectId(null);
    setActiveLessonId(null);
    setQuizMode('standard');
    setActiveReviewQuestionIds([]);
    setLastCompletedLessonNotice(null);
    setLevelUpBannerData(null);
  }, [character]);

  const academyEarnedXp =
    learningProgress.earnedLearningXp + quizSave.totalQuizXpEarned;
  const totalCombinedXp = computeCombinedCharacterXp({
    worldXp: worldSave.xp,
    learningXp: learningProgress.earnedLearningXp,
    quizXp: quizSave.totalQuizXpEarned,
    questXp: questSave.totalQuestXpEarned,
    combatXp: combatSave.totalCombatXpEarned,
  });
  const progression = computeCharacterProgression(character.classId, totalCombinedXp);

  const classInfo =
    CHARACTER_CLASSES.find((item) => item.id === character.classId) ??
    CHARACTER_CLASSES[0];

  const totalLessons = getTotalAcademyLessons();
  const completedLessons = learningProgress.completedLessonIds.length;
  const overallPercent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const lastSelectedSubject = learningProgress.lastSelectedSubjectId
    ? getSubjectById(learningProgress.lastSelectedSubjectId)
    : undefined;

  const activeSubject = activeSubjectId ? getSubjectById(activeSubjectId) : undefined;
  const activeLesson =
    activeSubject && activeLessonId
      ? getLessonById(activeSubject.id, activeLessonId)
      : undefined;
  const activeSubjectQuiz = activeSubject
    ? getQuizBySubjectId(activeSubject.id)
    : undefined;

  const clearedQuizCount = SUBJECT_QUIZZES.filter(
    (q) => quizSave.resultsByQuizId[q.id] !== undefined,
  ).length;

  const analyticsReport = buildLearningAnalyticsReport({
    learningProgress,
    quizSave,
    questSave,
    worldSave,
    combatSave,
  });

  const activeSubjectReviewQuestions = activeSubjectQuiz
    ? getAdaptiveReviewQuestionsForQuiz(
        activeSubjectQuiz,
        quizSave.questionStatsById,
      )
    : [];

  const scrollTopSmooth = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleEnterSubject = (subject: SubjectDefinition) => {
    onPlayClick();
    const updated = saveLearningProgress({
      ...learningProgress,
      lastSelectedSubjectId: subject.id,
    });
    setLearningProgress(updated);
    setActiveSubjectId(subject.id);
    setActiveLessonId(null);
    setSubView('lesson-list');
    scrollTopSmooth();
  };

  const handleSelectLesson = (lesson: LessonBlueprint) => {
    const subject = getSubjectById(lesson.subjectId);
    if (!subject) return;
    if (!isLessonUnlocked(subject, lesson, learningProgress.completedLessonIds)) {
      return;
    }

    onPlayClick();

    const alreadyCompleted = learningProgress.completedLessonIds.includes(lesson.id);
    const alreadyInProgress = learningProgress.inProgressLessonIds.includes(lesson.id);

    if (!alreadyCompleted && !alreadyInProgress) {
      const updated = saveLearningProgress({
        ...learningProgress,
        lastSelectedSubjectId: subject.id,
        inProgressLessonIds: [...learningProgress.inProgressLessonIds, lesson.id],
      });
      setLearningProgress(updated);
    }

    setActiveSubjectId(subject.id);
    setActiveLessonId(lesson.id);
    setLastCompletedLessonNotice(null);
    setSubView('lesson-content');
    scrollTopSmooth();
  };

  const applyAcademyLevelUp = (
    prevLevel: number,
    updatedTotalXp: number,
  ) => {
    const nextProg = computeCharacterProgression(character.classId, updatedTotalXp);
    if (nextProg.level <= prevLevel) {
      return {leveledUp: false, nextProg};
    }

    const invSave = loadInventorySaveState(character, updatedTotalXp);
    const skillTreeSave = loadSkillTreeSaveState(character);
    const skillTreePassiveBonuses = computeSkillTreePassiveBonuses(
      character.classId,
      skillTreeSave.ranksBySkillId,
    );
    const nextEff = computeEffectiveCharacterStats(
      character.classId,
      updatedTotalXp,
      invSave.equipped,
      invSave.items,
      skillTreePassiveBonuses,
    );
    const savedWorld = saveWorldSaveState({
      ...worldSave,
      level: nextEff.base.level,
      maxHp: nextEff.totals.maxHp,
      maxMp: nextEff.totals.maxMp,
      hp: nextEff.totals.maxHp,
      mp: nextEff.totals.maxMp,
      saveMode: 'auto',
    });
    setWorldSave(savedWorld);
    onPlaySuccess?.();
    setLevelUpBannerData({
      classId: character.classId,
      previousLevel: prevLevel,
      newLevel: nextProg.level,
      rankTitle: nextProg.rankTitle,
      isMaxLevel: nextProg.isMaxTier,
      xpIntoLevel: nextProg.xpIntoLevel,
      xpNeededForLevel: nextProg.xpNeededForLevel,
      xpRemainingToNext: nextProg.xpRemainingToNext,
      totalXp: nextProg.totalXp,
      source: 'academy',
    });
    return {leveledUp: true, nextProg};
  };

  const handleCompleteLesson = (lesson: LessonBlueprint) => {
    const prevLevel = progression.level;
    const result = completeLessonAndSave(character, learningProgress, lesson.id);
    setLearningProgress(result.nextProgress);

    const updatedTotalXp = computeCombinedCharacterXp({
      worldXp: worldSave.xp,
      learningXp: result.nextProgress.earnedLearningXp,
      quizXp: quizSave.totalQuizXpEarned,
      questXp: questSave.totalQuestXpEarned,
      combatXp: combatSave.totalCombatXpEarned,
    });

    if (result.completedNow) {
      const {leveledUp, nextProg} = applyAcademyLevelUp(prevLevel, updatedTotalXp);
      if (!leveledUp) {
        onPlaySuccess?.();
      }
      setLastCompletedLessonNotice({
        lessonId: lesson.id,
        xpEarned: result.xpEarned,
        alreadyCompleted: false,
        leveledUp,
        prevLevel,
        nextLevel: nextProg.level,
        nextRankTitle: nextProg.rankTitle,
      });
    } else {
      onPlayClick();
      const nextProg = computeCharacterProgression(character.classId, updatedTotalXp);
      setLastCompletedLessonNotice({
        lessonId: lesson.id,
        xpEarned: 0,
        alreadyCompleted: result.alreadyCompleted,
        leveledUp: false,
        prevLevel,
        nextLevel: nextProg.level,
        nextRankTitle: nextProg.rankTitle,
      });
    }
  };

  const handleStartQuiz = () => {
    if (!activeSubject || !activeSubjectQuiz) return;
    onPlayClick();
    setQuizMode('standard');
    setActiveReviewQuestionIds([]);
    setSubView('quiz');
    scrollTopSmooth();
  };

  const handleStartAdaptiveReview = (subjectOverride?: SubjectDefinition) => {
    const targetSubject = subjectOverride ?? activeSubject;
    if (!targetSubject) return;
    const quiz = getQuizBySubjectId(targetSubject.id);
    if (!quiz) return;
    const reviewQs = getAdaptiveReviewQuestionsForQuiz(
      quiz,
      quizSave.questionStatsById,
    );
    if (reviewQs.length === 0) return;

    onPlayClick();
    setActiveSubjectId(targetSubject.id);
    setActiveLessonId(null);
    setQuizMode('adaptive_review');
    setActiveReviewQuestionIds(reviewQs.map((q) => q.id));
    setSubView('quiz');
    scrollTopSmooth();
  };

  const handleReviewLessonFromQuiz = (lessonId: string) => {
    if (!activeSubject) return;
    const lesson = getLessonById(activeSubject.id, lessonId);
    if (!lesson) return;
    onPlayClick();
    setQuizMode('standard');
    setActiveReviewQuestionIds([]);
    setActiveLessonId(lesson.id);
    setLastCompletedLessonNotice(null);
    setSubView('lesson-content');
    scrollTopSmooth();
  };

  const handleSelectRecommendation = (rec: LearningRecommendation) => {
    const subject = getSubjectById(rec.subjectId);
    if (!subject) return;
    const updated = saveLearningProgress({
      ...learningProgress,
      lastSelectedSubjectId: subject.id,
    });
    setLearningProgress(updated);
    setActiveSubjectId(subject.id);

    if (rec.actionType === 'open_review') {
      handleStartAdaptiveReview(subject);
      return;
    }

    if (rec.actionType === 'open_quiz') {
      const quiz = getQuizBySubjectId(subject.id);
      if (!quiz) return;
      onPlayClick();
      setActiveLessonId(null);
      setQuizMode('standard');
      setActiveReviewQuestionIds([]);
      setSubView('quiz');
      scrollTopSmooth();
      return;
    }

    if (rec.lessonId) {
      const lesson = getLessonById(subject.id, rec.lessonId);
      if (lesson) {
        if (isLessonUnlocked(subject, lesson, updated.completedLessonIds)) {
          handleSelectLesson(lesson);
        } else {
          onPlayClick();
          setActiveLessonId(null);
          setSubView('lesson-list');
          scrollTopSmooth();
        }
        return;
      }
    }

    handleEnterSubject(subject);
  };

  const handleFinishQuiz = (
    correctCount: number,
    details: {
      submittedAnswers: Record<string, number>;
      mode: QuizAttemptMode;
      targetQuestionIds: string[];
    },
  ) => {
    if (!activeSubjectQuiz) {
      return {
        xpEarnedThisAttempt: 0,
        alreadyClaimedBefore: false,
        newTotalXp: totalCombinedXp,
      };
    }

    const prevLevel = progression.level;
    const result = recordQuizAttemptAndSave(
      character,
      quizSave,
      activeSubjectQuiz,
      correctCount,
      {
        submittedAnswers: details.submittedAnswers,
        mode: details.mode,
        targetQuestionIds: details.targetQuestionIds,
      },
    );
    setQuizSave(result.nextSave);

    const updatedTotalXp = computeCombinedCharacterXp({
      worldXp: worldSave.xp,
      learningXp: learningProgress.earnedLearningXp,
      quizXp: result.nextSave.totalQuizXpEarned,
      questXp: questSave.totalQuestXpEarned,
      combatXp: combatSave.totalCombatXpEarned,
    });

    if (details.mode !== 'adaptive_review' && result.xpEarnedThisAttempt > 0) {
      applyAcademyLevelUp(prevLevel, updatedTotalXp);
    }

    return {
      xpEarnedThisAttempt: result.xpEarnedThisAttempt,
      alreadyClaimedBefore: result.alreadyClaimedBefore,
      newTotalXp: updatedTotalXp,
    };
  };

  const handleBackToHub = () => {
    onPlayClick();
    setSubView('hub');
    setActiveLessonId(null);
    setQuizMode('standard');
    setActiveReviewQuestionIds([]);
    scrollTopSmooth();
  };

  const handleBackToList = () => {
    onPlayClick();
    setSubView('lesson-list');
    setActiveLessonId(null);
    setQuizMode('standard');
    setActiveReviewQuestionIds([]);
    scrollTopSmooth();
  };

  return (
    <section
      aria-label="ศูนย์รวมการเรียนรู้ Learning Academy"
      className="py-4 sm:py-6 lg:py-8 [@media(orientation:landscape)_and_(max-height:560px)]:py-3 safe-pb"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 safe-px space-y-4 sm:space-y-5 [@media(orientation:landscape)_and_(max-height:560px)]:space-y-3">
        {subView === 'hub' && (
          <>
            {/* Learning Hub Summary Header */}
            <LearningHubHeader
              character={character}
              classInfo={classInfo}
              level={progression.level}
              rankTitle={progression.rankTitle}
              progressPercent={progression.progressPercent}
              xpIntoLevel={progression.xpIntoLevel}
              xpNeededForLevel={progression.xpNeededForLevel}
              isMaxTier={progression.isMaxTier}
              subjectCount={LEARNING_SUBJECTS.length}
              completedLessons={completedLessons}
              totalLessons={totalLessons}
              overallPercent={overallPercent}
              earnedLearningXp={academyEarnedXp}
              onBackToWorld={onBackToWorld}
              onOpenQuestBoard={onOpenQuestBoard}
            />

            {/* Phase 8: Compact AI Learning Insights & Recommendations */}
            <LearningInsightsPanel
              report={analyticsReport}
              onSelectRecommendation={handleSelectRecommendation}
            />

            {/* Subject Section Intro & Saved Selection + Quiz Summary Strip */}
            <div className="pixel-frame px-4 py-3 bg-[#141935] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-[#D6DDF8]">
                <Sparkles className="w-4 h-4 text-[#F5B82E] shrink-0" aria-hidden="true" />
                <span>
                  เลือกวิชาเพื่ออ่านบทเรียนและทำแบบทดสอบเก็บ EXP (สอบแล้ว{' '}
                  <strong className="text-white tabular-nums">
                    {clearedQuizCount}/{SUBJECT_QUIZZES.length}
                  </strong>{' '}
                  วิชา)
                </span>
              </div>

              {lastSelectedSubject && (
                <div className="inline-flex items-center gap-1.5 text-xs text-[#A7F3D0] shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2EE59D]" aria-hidden="true" />
                  <span>
                    วิชาล่าสุด:{' '}
                    <strong className="text-white">
                      {lastSelectedSubject.englishName} ({lastSelectedSubject.thaiName})
                    </strong>
                  </span>
                </div>
              )}
            </div>

            {/* 4 Starter Subject Cards (Responsive Portrait & Landscape Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 [@media(orientation:landscape)_and_(max-height:560px)]:grid-cols-2 gap-4 sm:gap-5">
              {LEARNING_SUBJECTS.map((subject) => {
                const summary = getSubjectProgressSummary(
                  subject,
                  learningProgress.completedLessonIds,
                  learningProgress.inProgressLessonIds,
                );
                const subjectQuiz = getQuizBySubjectId(subject.id);
                const quizResult = subjectQuiz
                  ? quizSave.resultsByQuizId[subjectQuiz.id]
                  : undefined;

                return (
                  <SubjectCard
                    key={subject.id}
                    subject={subject}
                    completedCount={summary.completedCount}
                    inProgressCount={summary.inProgressCount}
                    totalLessons={summary.totalLessons}
                    progressPercent={summary.percent}
                    isLastSelected={learningProgress.lastSelectedSubjectId === subject.id}
                    quizResult={quizResult}
                    onEnterSubject={handleEnterSubject}
                  />
                );
              })}
            </div>

            {/* Recent Quiz Attempt History */}
            {quizSave.attemptHistory.length > 0 && (
              <div className="pixel-frame p-4 sm:p-5 bg-[#12162F] space-y-3">
                <h2 className="font-pixel text-xs sm:text-sm text-[#F5B82E] inline-flex items-center gap-2">
                  <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>ประวัติการทำแบบทดสอบล่าสุด</span>
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {quizSave.attemptHistory.slice(0, 6).map((item) => {
                    const subj = getSubjectById(item.subjectId);
                    return (
                      <li
                        key={item.attemptId}
                        className="p-3 bg-[#161B36] border border-[#2C3668] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-bold truncate"
                            style={{color: subj?.accentHex ?? '#F5B82E'}}
                          >
                            {subj?.thaiName ?? item.subjectId}
                          </span>
                          <span className="font-pixel text-white tabular-nums shrink-0">
                            {item.score}/{item.maxScore} ({item.percent}%)
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[#9AA6D6]">
                          <span>
                            {item.mode === 'adaptive_review'
                              ? 'ทบทวนข้อผิด (ไม่รับ EXP ซ้ำ)'
                              : item.xpEarnedThisAttempt > 0
                                ? `ได้รับ +${item.xpEarnedThisAttempt} EXP`
                                : 'ฝึกทบทวน (ไม่รับ EXP ซ้ำ)'}
                          </span>
                          <span className="tabular-nums">
                            {new Date(item.completedAt).toLocaleTimeString('th-TH', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </>
        )}

        {subView === 'lesson-list' && activeSubject && (
          <LessonListView
            subject={activeSubject}
            completedLessonIds={learningProgress.completedLessonIds}
            inProgressLessonIds={learningProgress.inProgressLessonIds}
            subjectQuiz={activeSubjectQuiz}
            quizResult={
              activeSubjectQuiz
                ? quizSave.resultsByQuizId[activeSubjectQuiz.id]
                : undefined
            }
            reviewQuestionCount={activeSubjectReviewQuestions.length}
            onStartQuiz={handleStartQuiz}
            onStartAdaptiveReview={() => handleStartAdaptiveReview(activeSubject)}
            onSelectLesson={handleSelectLesson}
            onBackToHub={handleBackToHub}
          />
        )}

        {subView === 'lesson-content' && activeSubject && activeLesson && (
          <LessonContentView
            subject={activeSubject}
            lesson={activeLesson}
            completedLessonIds={learningProgress.completedLessonIds}
            lastCompletionOutcome={
              lastCompletedLessonNotice?.lessonId === activeLesson.id
                ? lastCompletedLessonNotice
                : null
            }
            onCompleteLesson={handleCompleteLesson}
            onSelectLesson={handleSelectLesson}
            onBackToList={handleBackToList}
          />
        )}

        {subView === 'quiz' && activeSubject && activeSubjectQuiz && (
          <QuizSessionView
            key={`${activeSubjectQuiz.id}-${quizMode}-${activeReviewQuestionIds.join(',')}`}
            subject={activeSubject}
            quiz={activeSubjectQuiz}
            existingRecord={quizSave.resultsByQuizId[activeSubjectQuiz.id]}
            heroClassId={character.classId}
            totalXpBeforeQuiz={totalCombinedXp}
            mode={quizMode}
            reviewQuestions={
              quizMode === 'adaptive_review'
                ? activeSubjectQuiz.questions.filter((q) =>
                    activeReviewQuestionIds.includes(q.id),
                  )
                : undefined
            }
            onReviewLesson={handleReviewLessonFromQuiz}
            onFinishQuiz={handleFinishQuiz}
            onBackToSubject={handleBackToList}
            onPlaySelect={onPlayClick}
            onPlaySuccess={onPlaySuccess ?? onPlayClick}
            onPlayError={onPlayError ?? onPlayClick}
          />
        )}
      </div>
      {levelUpBannerData && (
        <LevelUpToastBanner
          data={levelUpBannerData}
          onDismiss={() => setLevelUpBannerData(null)}
        />
      )}
    </section>
  );
}
