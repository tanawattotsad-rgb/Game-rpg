import {
  getLessonById,
  getSubjectById,
  isLessonUnlocked,
  LEARNING_SUBJECTS,
} from '../data/learningData';
import {evaluateAllQuests} from '../data/questData';
import {
  getQuizBySubjectId,
  SUBJECT_QUIZZES,
} from '../data/quizData';
import type {
  CombatSaveData,
  LearningProgressData,
  QuestionPerformanceRecord,
  QuestSaveData,
  QuizQuestion,
  QuizSaveData,
  SubjectId,
  SubjectQuizDefinition,
  WorldSaveData,
} from '../types/rpg';

export type MasteryStatus =
  | 'no_data'
  | 'needs_review'
  | 'improving'
  | 'mastered';

export function classifyMasteryAccuracy(
  accuracyPercent: number | null,
  attempts: number,
): MasteryStatus {
  if (attempts <= 0 || accuracyPercent === null || !Number.isFinite(accuracyPercent)) {
    return 'no_data';
  }
  if (accuracyPercent < 60) return 'needs_review';
  if (accuracyPercent < 80) return 'improving';
  return 'mastered';
}

export function getMasteryLabelThai(status: MasteryStatus): string {
  switch (status) {
    case 'needs_review':
      return 'ควรทบทวน';
    case 'improving':
      return 'กำลังพัฒนา';
    case 'mastered':
      return 'แม่นยำ';
    case 'no_data':
    default:
      return 'ยังไม่มีข้อมูลรายข้อ';
  }
}

export function getMasteryAccentHex(status: MasteryStatus): string {
  switch (status) {
    case 'needs_review':
      return '#F87171';
    case 'improving':
      return '#F5B82E';
    case 'mastered':
      return '#2EE59D';
    case 'no_data':
    default:
      return '#9AA6D6';
  }
}

export interface QuestionAnalyticsSummary {
  questionId: string;
  quizId: string;
  subjectId: SubjectId;
  lessonRefId?: string;
  promptThai: string;
  attempts: number;
  correctCount: number;
  wrongCount: number;
  accuracyPercent: number | null;
  lastIsCorrect: boolean;
  lastAttemptAt: string;
  status: MasteryStatus;
  statusLabelThai: string;
}

export interface LessonAnalyticsSummary {
  lessonId: string;
  subjectId: SubjectId;
  subjectThaiName: string;
  lessonOrder: number;
  lessonTitleThai: string;
  attempts: number;
  correctCount: number;
  wrongCount: number;
  accuracyPercent: number | null;
  status: MasteryStatus;
  statusLabelThai: string;
  missedQuestionIds: string[];
}

export interface SubjectAnalyticsSummary {
  subjectId: SubjectId;
  thaiName: string;
  englishName: string;
  accentHex: string;
  attempts: number;
  correctCount: number;
  wrongCount: number;
  accuracyPercent: number | null;
  status: MasteryStatus;
  statusLabelThai: string;
  reviewQuestionCount: number;
  completedLessons: number;
  totalLessons: number;
}

export type RecommendationPriorityKind =
  | 'quest_learning'
  | 'weak_lesson'
  | 'next_lesson'
  | 'available_quiz';

export interface LearningRecommendation {
  id: string;
  priority: 1 | 2 | 3 | 4;
  kind: RecommendationPriorityKind;
  subjectId: SubjectId;
  lessonId?: string;
  quizId?: string;
  actionType: 'open_lesson' | 'open_quiz' | 'open_review';
  titleThai: string;
  badgeThai: string;
  reasonThai: string;
  accentHex: string;
}

export interface LearningTrendSummary {
  standardAttemptCount: number;
  latestPercent: number | null;
  previousPercent: number | null;
  deltaPercent: number | null;
  direction: 'up' | 'down' | 'flat' | 'insufficient_data';
}

export interface LearningAnalyticsReport {
  hasQuestionLevelData: boolean;
  totalQuestionAttempts: number;
  totalCorrectAnswers: number;
  totalWrongAnswers: number;
  overallAccuracyPercent: number | null;
  overallStatus: MasteryStatus;
  overallStatusLabelThai: string;
  subjectSummaries: SubjectAnalyticsSummary[];
  lessonSummaries: LessonAnalyticsSummary[];
  weakLessons: LessonAnalyticsSummary[];
  questionSummaries: QuestionAnalyticsSummary[];
  reviewQuestionCount: number;
  recommendations: LearningRecommendation[];
  trend: LearningTrendSummary;
}

/**
 * Computes which questions in a quiz should appear in Adaptive Review mode.
 * Includes only real questions with recorded wrong answers or last attempt incorrect.
 */
export function getAdaptiveReviewQuestionsForQuiz(
  quiz: SubjectQuizDefinition,
  questionStatsById?: Record<string, QuestionPerformanceRecord> | null,
): QuizQuestion[] {
  if (!questionStatsById || typeof questionStatsById !== 'object') {
    return [];
  }

  const candidates: Array<{
    question: QuizQuestion;
    accuracy: number;
    lastIsCorrect: boolean;
    lastAttemptMs: number;
  }> = [];

  for (const question of quiz.questions) {
    const stat = questionStatsById[question.id];
    if (!stat || stat.attempts <= 0) continue;
    if (stat.wrongCount <= 0 && stat.lastIsCorrect) continue;

    const accuracy = (stat.correctCount / stat.attempts) * 100;
    const lastAttemptMs = Date.parse(stat.lastAttemptAt);
    candidates.push({
      question,
      accuracy,
      lastIsCorrect: stat.lastIsCorrect,
      lastAttemptMs: Number.isNaN(lastAttemptMs) ? 0 : lastAttemptMs,
    });
  }

  // Prioritize questions currently wrong, then lowest accuracy, then most recent attempt
  candidates.sort((a, b) => {
    if (a.lastIsCorrect !== b.lastIsCorrect) {
      return a.lastIsCorrect ? 1 : -1;
    }
    if (a.accuracy !== b.accuracy) {
      return a.accuracy - b.accuracy;
    }
    return b.lastAttemptMs - a.lastAttemptMs;
  });

  return candidates.map((item) => item.question);
}

/**
 * Deterministic, local-only Weakness Analysis and Personalized Recommendations.
 * Never fabricates historical results: if questionStatsById is empty, reports no_data honestly.
 */
export function buildLearningAnalyticsReport(params: {
  learningProgress: LearningProgressData;
  quizSave: QuizSaveData;
  questSave?: QuestSaveData;
  worldSave?: WorldSaveData;
  combatSave?: CombatSaveData;
}): LearningAnalyticsReport {
  const {learningProgress, quizSave, questSave, worldSave, combatSave} = params;
  const statsMap = quizSave.questionStatsById ?? {};

  const questionLookup = new Map<
    string,
    {quiz: SubjectQuizDefinition; question: QuizQuestion}
  >();
  for (const quiz of SUBJECT_QUIZZES) {
    for (const q of quiz.questions) {
      questionLookup.set(q.id, {quiz, question: q});
    }
  }

  let totalQuestionAttempts = 0;
  let totalCorrectAnswers = 0;
  let totalWrongAnswers = 0;

  const questionSummaries: QuestionAnalyticsSummary[] = [];
  const lessonBuckets = new Map<
    string,
    {
      attempts: number;
      correct: number;
      wrong: number;
      missedQuestionIds: Set<string>;
    }
  >();
  const subjectBuckets = new Map<
    SubjectId,
    {
      attempts: number;
      correct: number;
      wrong: number;
      reviewCount: number;
    }
  >();

  for (const subject of LEARNING_SUBJECTS) {
    subjectBuckets.set(subject.id, {
      attempts: 0,
      correct: 0,
      wrong: 0,
      reviewCount: 0,
    });
    for (const lesson of subject.lessons) {
      lessonBuckets.set(lesson.id, {
        attempts: 0,
        correct: 0,
        wrong: 0,
        missedQuestionIds: new Set<string>(),
      });
    }
  }

  for (const [qId, stat] of Object.entries(statsMap)) {
    const meta = questionLookup.get(qId);
    if (!meta || !stat || stat.attempts <= 0) continue;

    const attempts = Math.max(0, Math.floor(stat.attempts));
    const correctCount = Math.min(attempts, Math.max(0, Math.floor(stat.correctCount)));
    const wrongCount = Math.max(0, attempts - correctCount);
    const accuracyPercent =
      attempts > 0 ? Math.round((correctCount / attempts) * 100) : null;
    const status = classifyMasteryAccuracy(accuracyPercent, attempts);

    totalQuestionAttempts += attempts;
    totalCorrectAnswers += correctCount;
    totalWrongAnswers += wrongCount;

    questionSummaries.push({
      questionId: qId,
      quizId: meta.quiz.id,
      subjectId: meta.quiz.subjectId,
      lessonRefId: meta.question.lessonRefId,
      promptThai: meta.question.promptThai,
      attempts,
      correctCount,
      wrongCount,
      accuracyPercent,
      lastIsCorrect: Boolean(stat.lastIsCorrect),
      lastAttemptAt: stat.lastAttemptAt,
      status,
      statusLabelThai: getMasteryLabelThai(status),
    });

    const sBucket = subjectBuckets.get(meta.quiz.subjectId);
    if (sBucket) {
      sBucket.attempts += attempts;
      sBucket.correct += correctCount;
      sBucket.wrong += wrongCount;
      if (wrongCount > 0 || !stat.lastIsCorrect) {
        sBucket.reviewCount += 1;
      }
    }

    if (meta.question.lessonRefId) {
      const lBucket = lessonBuckets.get(meta.question.lessonRefId);
      if (lBucket) {
        lBucket.attempts += attempts;
        lBucket.correct += correctCount;
        lBucket.wrong += wrongCount;
        if (wrongCount > 0 || !stat.lastIsCorrect) {
          lBucket.missedQuestionIds.add(qId);
        }
      }
    }
  }

  questionSummaries.sort((a, b) => {
    const aAcc = a.accuracyPercent ?? 101;
    const bAcc = b.accuracyPercent ?? 101;
    if (aAcc !== bAcc) return aAcc - bAcc;
    return b.wrongCount - a.wrongCount;
  });

  const subjectSummaries: SubjectAnalyticsSummary[] = LEARNING_SUBJECTS.map(
    (subject) => {
      const bucket = subjectBuckets.get(subject.id)!;
      const accuracyPercent =
        bucket.attempts > 0
          ? Math.round((bucket.correct / bucket.attempts) * 100)
          : null;
      const status = classifyMasteryAccuracy(accuracyPercent, bucket.attempts);
      const completedLessons = subject.lessons.filter((lesson) =>
        learningProgress.completedLessonIds.includes(lesson.id),
      ).length;

      return {
        subjectId: subject.id,
        thaiName: subject.thaiName,
        englishName: subject.englishName,
        accentHex: subject.accentHex,
        attempts: bucket.attempts,
        correctCount: bucket.correct,
        wrongCount: bucket.wrong,
        accuracyPercent,
        status,
        statusLabelThai: getMasteryLabelThai(status),
        reviewQuestionCount: bucket.reviewCount,
        completedLessons,
        totalLessons: subject.lessons.length,
      };
    },
  );

  const lessonSummaries: LessonAnalyticsSummary[] = [];
  for (const subject of LEARNING_SUBJECTS) {
    for (const lesson of subject.lessons) {
      const bucket = lessonBuckets.get(lesson.id)!;
      const accuracyPercent =
        bucket.attempts > 0
          ? Math.round((bucket.correct / bucket.attempts) * 100)
          : null;
      const status = classifyMasteryAccuracy(accuracyPercent, bucket.attempts);
      lessonSummaries.push({
        lessonId: lesson.id,
        subjectId: subject.id,
        subjectThaiName: subject.thaiName,
        lessonOrder: lesson.order,
        lessonTitleThai: lesson.titleThai,
        attempts: bucket.attempts,
        correctCount: bucket.correct,
        wrongCount: bucket.wrong,
        accuracyPercent,
        status,
        statusLabelThai: getMasteryLabelThai(status),
        missedQuestionIds: Array.from(bucket.missedQuestionIds),
      });
    }
  }

  const weakLessons = lessonSummaries
    .filter(
      (ls) =>
        ls.attempts > 0 &&
        (ls.status === 'needs_review' || ls.status === 'improving' || ls.wrongCount > 0),
    )
    .sort((a, b) => {
      const aAcc = a.accuracyPercent ?? 101;
      const bAcc = b.accuracyPercent ?? 101;
      if (aAcc !== bAcc) return aAcc - bAcc;
      return b.wrongCount - a.wrongCount;
    });

  const overallAccuracyPercent =
    totalQuestionAttempts > 0
      ? Math.round((totalCorrectAnswers / totalQuestionAttempts) * 100)
      : null;
  const overallStatus = classifyMasteryAccuracy(
    overallAccuracyPercent,
    totalQuestionAttempts,
  );
  const reviewQuestionCount = questionSummaries.filter(
    (q) => q.wrongCount > 0 || !q.lastIsCorrect,
  ).length;

  // Trend based strictly on real standard quiz attempts
  const standardAttempts = quizSave.attemptHistory.filter(
    (item) => item.mode !== 'adaptive_review',
  );
  const latestStd = standardAttempts[0];
  const prevStd = standardAttempts[1];
  let trend: LearningTrendSummary = {
    standardAttemptCount: standardAttempts.length,
    latestPercent: latestStd ? latestStd.percent : null,
    previousPercent: prevStd ? prevStd.percent : null,
    deltaPercent: null,
    direction: 'insufficient_data',
  };
  if (latestStd && prevStd) {
    const delta = latestStd.percent - prevStd.percent;
    trend = {
      standardAttemptCount: standardAttempts.length,
      latestPercent: latestStd.percent,
      previousPercent: prevStd.percent,
      deltaPercent: delta,
      direction: delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat',
    };
  }

  // Personalized recommendations in STRICT priority order:
  // 1) Incomplete learning/quiz quests
  // 2) Lessons associated with previously incorrect answers
  // 3) Next unlocked uncompleted lessons
  // 4) Available subject quizzes
  const recommendations: LearningRecommendation[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (rec: LearningRecommendation) => {
    const key = `${rec.kind}:${rec.subjectId}:${rec.lessonId ?? ''}:${rec.quizId ?? ''}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    recommendations.push(rec);
  };

  // Priority 1: Incomplete learning/quiz quests
  if (questSave && worldSave) {
    const evaluated = evaluateAllQuests(
      questSave,
      learningProgress,
      quizSave,
      worldSave,
      combatSave,
    );
    const activeFirst = [...evaluated].sort((a, b) => {
      const aActive = a.status === 'active' ? 0 : 1;
      const bActive = b.status === 'active' ? 0 : 1;
      return aActive - bActive;
    });

    for (const item of activeFirst) {
      if (item.status === 'claimed' || item.status === 'completed') continue;
      const questDef = item.quest;
      if (questDef.type !== 'learning' && questDef.type !== 'quiz') continue;

      if (questDef.conditions.requiredLessonIds?.length) {
        const missingLessonId = questDef.conditions.requiredLessonIds.find(
          (id) => !learningProgress.completedLessonIds.includes(id),
        );
        if (missingLessonId) {
          const foundSubject = LEARNING_SUBJECTS.find((s) =>
            s.lessons.some((l) => l.id === missingLessonId),
          );
          if (foundSubject) {
            const targetLesson = getLessonById(foundSubject.id, missingLessonId);
            const unlockedLesson =
              targetLesson &&
              isLessonUnlocked(
                foundSubject,
                targetLesson,
                learningProgress.completedLessonIds,
              )
                ? targetLesson
                : foundSubject.lessons.find(
                    (l) =>
                      !learningProgress.completedLessonIds.includes(l.id) &&
                      isLessonUnlocked(
                        foundSubject,
                        l,
                        learningProgress.completedLessonIds,
                      ),
                  );
            if (unlockedLesson) {
              pushUnique({
                id: `rec-quest-lesson-${questDef.id}-${unlockedLesson.id}`,
                priority: 1,
                kind: 'quest_learning',
                subjectId: foundSubject.id,
                lessonId: unlockedLesson.id,
                actionType: 'open_lesson',
                titleThai: `${foundSubject.thaiName}: ${unlockedLesson.titleThai}`,
                badgeThai: item.status === 'active' ? 'เควสที่กำลังทำ' : 'เควสการเรียนรู้',
                reasonThai: `ช่วยให้ผ่านเควส "${questDef.titleThai}" (${questDef.conditionSummaryThai})`,
                accentHex: '#F5B82E',
              });
            }
          }
        }
      }

      if (questDef.conditions.requiredQuizRequirements?.length) {
        for (const req of questDef.conditions.requiredQuizRequirements) {
          const bestPct = quizSave.resultsByQuizId[req.quizId]?.bestPercent ?? 0;
          if (bestPct >= req.minPercent) continue;
          const quizDef = SUBJECT_QUIZZES.find((q) => q.id === req.quizId);
          if (!quizDef) continue;
          const subj = getSubjectById(quizDef.subjectId);
          pushUnique({
            id: `rec-quest-quiz-${questDef.id}-${quizDef.id}`,
            priority: 1,
            kind: 'quest_learning',
            subjectId: quizDef.subjectId,
            quizId: quizDef.id,
            actionType: 'open_quiz',
            titleThai: quizDef.titleThai,
            badgeThai: item.status === 'active' ? 'เควสที่กำลังทำ' : 'เควสแบบทดสอบ',
            reasonThai: `ต้องได้คะแนนอย่างน้อย ${req.minPercent}% (สถิติสูงสุดปัจจุบัน ${bestPct}%) เพื่อทำเควส "${questDef.titleThai}"`,
            accentHex: subj?.accentHex ?? '#F5B82E',
          });
        }
      }
    }
  }

  // Priority 2: Lessons linked to previously incorrect answers
  for (const ls of weakLessons) {
    if (ls.status === 'mastered') continue;
    const subj = getSubjectById(ls.subjectId);
    const lesson = getLessonById(ls.subjectId, ls.lessonId);
    if (!subj || !lesson) continue;
    pushUnique({
      id: `rec-weak-${ls.lessonId}`,
      priority: 2,
      kind: 'weak_lesson',
      subjectId: ls.subjectId,
      lessonId: ls.lessonId,
      actionType: 'open_lesson',
      titleThai: `${subj.thaiName}: ${lesson.titleThai}`,
      badgeThai: ls.statusLabelThai,
      reasonThai: `ตอบถูก ${ls.correctCount}/${ls.attempts} ครั้ง (${ls.accuracyPercent ?? 0}%) · ผิดสะสม ${ls.wrongCount} ครั้ง ควรทบทวนเนื้อหาบทนี้`,
      accentHex: getMasteryAccentHex(ls.status),
    });
  }

  // Priority 3: Next unlocked uncompleted lessons
  const orderedSubjects = [...LEARNING_SUBJECTS].sort((a, b) => {
    const aLast = learningProgress.lastSelectedSubjectId === a.id ? -1 : 0;
    const bLast = learningProgress.lastSelectedSubjectId === b.id ? -1 : 0;
    if (aLast !== bLast) return aLast - bLast;
    const aDone = a.lessons.filter((l) =>
      learningProgress.completedLessonIds.includes(l.id),
    ).length;
    const bDone = b.lessons.filter((l) =>
      learningProgress.completedLessonIds.includes(l.id),
    ).length;
    return aDone - bDone;
  });

  for (const subj of orderedSubjects) {
    const nextLesson = subj.lessons.find(
      (lesson) =>
        !learningProgress.completedLessonIds.includes(lesson.id) &&
        isLessonUnlocked(subj, lesson, learningProgress.completedLessonIds),
    );
    if (!nextLesson) continue;
    pushUnique({
      id: `rec-next-${nextLesson.id}`,
      priority: 3,
      kind: 'next_lesson',
      subjectId: subj.id,
      lessonId: nextLesson.id,
      actionType: 'open_lesson',
      titleThai: `${subj.thaiName}: ${nextLesson.titleThai}`,
      badgeThai: 'บทถัดไป',
      reasonThai:
        learningProgress.lastSelectedSubjectId === subj.id
          ? `เรียนต่อจากวิชาล่าสุดที่เลือก (บทที่ ${nextLesson.order}/${subj.lessons.length} · +${nextLesson.xpReward} EXP)`
          : `ปลดล็อกพร้อมเรียนแล้ว (บทที่ ${nextLesson.order}/${subj.lessons.length} · +${nextLesson.xpReward} EXP)`,
      accentHex: '#38BDF8',
    });
  }

  // Priority 4: Available quizzes
  for (const subj of LEARNING_SUBJECTS) {
    const quiz = getQuizBySubjectId(subj.id);
    if (!quiz) continue;
    const result = quizSave.resultsByQuizId[quiz.id];
    const doneCount = subj.lessons.filter((l) =>
      learningProgress.completedLessonIds.includes(l.id),
    ).length;
    if (!result) {
      pushUnique({
        id: `rec-quiz-${quiz.id}`,
        priority: 4,
        kind: 'available_quiz',
        subjectId: subj.id,
        quizId: quiz.id,
        actionType: 'open_quiz',
        titleThai: `แบบทดสอบ ${subj.thaiName}`,
        badgeThai: 'พร้อมทำข้อสอบ',
        reasonThai: `ยังไม่เคยทำแบบทดสอบวิชานี้ (เรียนแล้ว ${doneCount}/${subj.lessons.length} บท · รับได้สูงสุด +${quiz.maxXpReward} EXP)`,
        accentHex: subj.accentHex,
      });
    } else if (result.bestPercent < 80) {
      const reviewQs = getAdaptiveReviewQuestionsForQuiz(quiz, statsMap);
      pushUnique({
        id: `rec-quiz-improve-${quiz.id}`,
        priority: 4,
        kind: 'available_quiz',
        subjectId: subj.id,
        quizId: quiz.id,
        actionType: reviewQs.length > 0 ? 'open_review' : 'open_quiz',
        titleThai: `ฝึกทบทวน ${subj.thaiName}`,
        badgeThai: reviewQs.length > 0 ? `ทบทวน ${reviewQs.length} ข้อ` : 'พัฒนาคะแนน',
        reasonThai: `สถิติสูงสุด ${result.bestPercent}% (ต่ำกว่า 80%) · ฝึกเพิ่มเพื่อความแม่นยำ (ไม่แจก EXP ซ้ำ)`,
        accentHex: subj.accentHex,
      });
    }
  }

  return {
    hasQuestionLevelData: totalQuestionAttempts > 0,
    totalQuestionAttempts,
    totalCorrectAnswers,
    totalWrongAnswers,
    overallAccuracyPercent,
    overallStatus,
    overallStatusLabelThai: getMasteryLabelThai(overallStatus),
    subjectSummaries,
    lessonSummaries,
    weakLessons,
    questionSummaries,
    reviewQuestionCount,
    recommendations,
    trend,
  };
}
