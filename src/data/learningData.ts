import type {LessonBlueprint, SubjectDefinition, SubjectId} from '../types/rpg';
import {CS_LESSONS, ENGLISH_LESSONS} from './lessons/englishCsLessons';
import {MATH_LESSONS, SCIENCE_LESSONS} from './lessons/mathScienceLessons';

/**
 * Academy Curriculum — 4 Core Subjects × 4 Rich Lessons = 16 Lessons total.
 * Lesson content arrays are separated by subject modules so new lessons can
 * be appended easily in future phases.
 */
export const LEARNING_SUBJECTS: SubjectDefinition[] = [
  {
    id: 'mathematics',
    englishName: 'Mathematics',
    thaiName: 'คณิตศาสตร์',
    academyTag: 'RUNE CALCULATION',
    descriptionThai:
      'ฝึกตรรกะ ตัวเลข สมการ และเรขาคณิต ผ่านบทเรียนคำนวณแห่งหอคอยอักขระ',
    accentHex: '#F5B82E',
    recommendedClassNote: 'โบนัสพิเศษ: สาย Mage และ Archer คำนวณคอมโบได้แม่นยำยิ่งขึ้น',
    lessons: MATH_LESSONS,
  },
  {
    id: 'science',
    englishName: 'Science',
    thaiName: 'วิทยาศาสตร์',
    academyTag: 'ALCHEMY & NATURE',
    descriptionThai:
      'สำรวจสสาร แรง พลังงาน และระบบนิเวศ ผ่านการทดลองแห่งห้องปฏิบัติการนักแปรธาตุ',
    accentHex: '#2EE59D',
    recommendedClassNote: 'โบนัสพิเศษ: สาย Mage และ Healer เข้าใจสมดุลธาตุและธรรมชาติ',
    lessons: SCIENCE_LESSONS,
  },
  {
    id: 'english',
    englishName: 'English',
    thaiName: 'ภาษาอังกฤษ',
    academyTag: 'KINGDOM DIALOGUE',
    descriptionThai:
      'พัฒนาคลังคำศัพท์ บทสนทนา และไวยากรณ์พื้นฐาน เพื่อสื่อสารกับชาวอาณาจักรทั่วโลก',
    accentHex: '#38BDF8',
    recommendedClassNote: 'เหมาะสำหรับทุกสายอาชีพเพื่ออ่านคัมภีร์และสนทนากับ NPC ทั่วอาณาจักร',
    lessons: ENGLISH_LESSONS,
  },
  {
    id: 'computer-science',
    englishName: 'Computer Science',
    thaiName: 'วิทยาการคอมพิวเตอร์',
    academyTag: 'LOGIC & CODE',
    descriptionThai:
      'เรียนรู้แนวคิดเชิงคำนวณ อัลกอริทึม และตรรกะการเขียนโปรแกรมสร้างโลกดิจิทัล',
    accentHex: '#A78BFA',
    recommendedClassNote: 'รากฐานสำคัญของนักพัฒนาเกม RPG และระบบดิจิทัลสมัยใหม่',
    lessons: CS_LESSONS,
  },
];

export function getTotalAcademyLessons(): number {
  return LEARNING_SUBJECTS.reduce((sum, subject) => sum + subject.lessons.length, 0);
}

export function getSubjectById(subjectId: SubjectId): SubjectDefinition | undefined {
  return LEARNING_SUBJECTS.find((subject) => subject.id === subjectId);
}

export function getLessonById(
  subjectId: SubjectId,
  lessonId: string,
): LessonBlueprint | undefined {
  const subject = getSubjectById(subjectId);
  return subject?.lessons.find((lesson) => lesson.id === lessonId);
}

/**
 * Enforces sequential lesson progression:
 * Lesson 1 is always unlocked; Lesson N requires Lesson N-1 to be completed.
 */
export function isLessonUnlocked(
  subject: SubjectDefinition,
  lesson: LessonBlueprint,
  completedLessonIds: string[],
): boolean {
  if (lesson.order <= 1) return true;
  const previousLesson = subject.lessons.find(
    (item) => item.order === lesson.order - 1,
  );
  if (!previousLesson) return true;
  return completedLessonIds.includes(previousLesson.id);
}

export function getSubjectProgressSummary(
  subject: SubjectDefinition,
  completedLessonIds: string[],
  inProgressLessonIds: string[] = [],
) {
  const totalLessons = subject.lessons.length;
  const completedCount = subject.lessons.filter((lesson) =>
    completedLessonIds.includes(lesson.id),
  ).length;
  const inProgressCount = subject.lessons.filter(
    (lesson) =>
      inProgressLessonIds.includes(lesson.id) &&
      !completedLessonIds.includes(lesson.id),
  ).length;
  const percent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return {
    totalLessons,
    completedCount,
    inProgressCount,
    percent,
  };
}
