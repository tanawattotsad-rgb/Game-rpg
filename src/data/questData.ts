import type {
  CombatSaveData,
  LearningProgressData,
  NpcId,
  QuestChecklistStep,
  QuestDefinition,
  QuestEvaluationResult,
  QuestSaveData,
  QuestStatus,
  QuizSaveData,
  WorldSaveData,
} from '../types/rpg';
import {MONSTERS} from './combatData';
import {LEARNING_SUBJECTS} from './learningData';
import {SUBJECT_QUIZZES} from './quizData';

const NPC_NAME_LOOKUP: Record<NpcId, string> = {
  elder: 'ผู้อาวุโสอารัน (Elder)',
  merchant: 'พ่อค้าบารอน (Merchant)',
  scholar: 'นักปราชญ์ลิเลีย (Scholar)',
  questmaster: 'หัวหน้ากิลด์ไครอน (Quest Master)',
  blacksmith: 'ช่างตีเหล็กโบริน (Blacksmith)',
  ranger: 'พรานป่าซิลแวน (Ranger)',
  druid: 'ดรูอิดเอลารา (Druid)',
};

const LESSON_LOOKUP = new Map(
  LEARNING_SUBJECTS.flatMap((subject) =>
    subject.lessons.map((lesson) => [
      lesson.id,
      {subjectName: subject.thaiName, titleThai: lesson.titleThai},
    ]),
  ),
);

const QUIZ_LOOKUP = new Map(
  SUBJECT_QUIZZES.map((quiz) => [quiz.id, quiz]),
);

const MONSTER_LOOKUP = new Map(
  MONSTERS.map((monster) => [monster.id, monster]),
);

/**
 * Phase 4.4 Starter Quests (7 Quests across Learning, Quiz, and Exploration categories).
 * Every condition checks live records from Phase 4.2 Lessons, Phase 4.3 Quizzes, and Phase 3 World Saves.
 */
export const STARTER_QUESTS: QuestDefinition[] = [
  {
    id: 'quest-learn-01',
    titleThai: 'ปฐมนิเทศหอคอยอักขระ',
    titleEnglish: 'First Tower Study',
    descriptionThai:
      'เริ่มต้นเส้นทางนักปราชญ์ด้วยการอ่านบทเรียนแรกของวิชาคณิตศาสตร์ใน Learning Academy ให้จบสมบูรณ์',
    difficulty: 'Easy',
    type: 'learning',
    conditionSummaryThai: 'เรียนจบบทเรียน คณิตศาสตร์ บทที่ 1 (math-01)',
    giverNpcId: 'questmaster',
    conditions: {
      requiredLessonIds: ['math-01'],
    },
    rewards: {
      xp: 40,
      gold: 50,
      item: {
        id: 'item-novice-crest',
        nameThai: 'ตราศิษย์ใหม่',
        nameEnglish: 'Novice Crest',
        descriptionThai: 'เข็มกลัดประจำหอคอยอักขระ มอบให้ผู้เริ่มต้นการเรียนรู้อย่างจริงจัง',
        rarity: 'Common',
        iconType: 'crest',
      },
    },
  },
  {
    id: 'quest-learn-02',
    titleThai: 'เส้นทางนักแปรธาตุตามลำดับ',
    titleEnglish: 'Sequential Alchemy Path',
    descriptionThai:
      'ศึกษาหลักวิทยาศาสตร์พื้นฐาน 2 บทแรกตามลำดับขั้นเพื่อปลดล็อกความรู้สู่ห้องทดลองขั้นสูง',
    difficulty: 'Normal',
    type: 'learning',
    conditionSummaryThai: 'เรียนจบ วิทยาศาสตร์ บทที่ 1 (sci-01) และบทที่ 2 (sci-02)',
    giverNpcId: 'questmaster',
    conditions: {
      requiredLessonIds: ['sci-01', 'sci-02'],
    },
    rewards: {
      xp: 70,
      gold: 80,
      item: {
        id: 'item-alchemy-flask',
        nameThai: 'ขวดแปรธาตุคริสตัล',
        nameEnglish: 'Alchemy Flask',
        descriptionThai: 'ภาชนะแก้วใสบรรจุพลังธรรมชาติสำหรับบันทึกผลการทดลอง',
        rarity: 'Rare',
        iconType: 'flask',
      },
    },
  },
  {
    id: 'quest-learn-03',
    titleThai: 'บัณฑิตสองศาสตร์',
    titleEnglish: 'Dual Discipline Scholar',
    descriptionThai:
      'ผสานทักษะการสื่อสารภาษาอังกฤษเข้ากับตรรกะวิทยาการคอมพิวเตอร์เพื่อสร้างกลไกแห่งอาณาจักร',
    difficulty: 'Hard',
    type: 'learning',
    conditionSummaryThai: 'เรียนจบ ภาษาอังกฤษ 2 บท (eng-01, eng-02) และ วิทยาการคอมฯ บทที่ 1 (cs-01)',
    giverNpcId: 'questmaster',
    conditions: {
      requiredLessonIds: ['eng-01', 'eng-02', 'cs-01'],
    },
    rewards: {
      xp: 100,
      gold: 120,
      item: {
        id: 'item-tome-wisdom',
        nameThai: 'คัมภีร์ปัญญา',
        nameEnglish: 'Tome of Wisdom',
        descriptionThai: 'ตำราโบราณที่รวบรวมศาสตร์ภาษาและอัลกอริทึมไว้ในเล่มเดียว',
        rarity: 'Epic',
        iconType: 'tome',
      },
    },
  },
  {
    id: 'quest-quiz-01',
    titleThai: 'พิสูจน์ความรู้คณิตศาสตร์',
    titleEnglish: 'Mathematics Trial',
    descriptionThai:
      'เข้าสู่บททดสอบจริงในวิชาคณิตศาสตร์และทำคะแนนให้ผ่านเกณฑ์มาตรฐานของหอวิชาการ',
    difficulty: 'Easy',
    type: 'quiz',
    conditionSummaryThai: 'ทำแบบทดสอบ คณิตศาสตร์ (quiz-math-01) ได้คะแนนอย่างน้อย 60%',
    giverNpcId: 'questmaster',
    conditions: {
      requiredQuizRequirements: [{quizId: 'quiz-math-01', minPercent: 60}],
    },
    rewards: {
      xp: 60,
      gold: 70,
      item: {
        id: 'item-golden-rune',
        nameThai: 'รูนคำนวณทองคำ',
        nameEnglish: 'Golden Abacus Rune',
        descriptionThai: 'แผ่นรูนสลักสมการโบราณสำหรับผู้ผ่านบททดสอบคณิตศาสตร์',
        rarity: 'Common',
        iconType: 'rune',
      },
    },
  },
  {
    id: 'quest-quiz-02',
    titleThai: 'จอมปราชญ์วิทยาศาสตร์และตรรกะ',
    titleEnglish: 'Master Trial of Science & Logic',
    descriptionThai:
      'ท้าทายขีดจำกัดด้วยการพิชิตแบบทดสอบทั้งวิทยาศาสตร์และวิทยาการคอมพิวเตอร์ในระดับสูง',
    difficulty: 'Hard',
    type: 'quiz',
    conditionSummaryThai:
      'ทำแบบทดสอบ วิทยาศาสตร์ และ วิทยาการคอมพิวเตอร์ ให้ได้คะแนนตั้งแต่ 80% ขึ้นไปทั้ง 2 วิชา',
    giverNpcId: 'questmaster',
    conditions: {
      requiredQuizRequirements: [
        {quizId: 'quiz-science-01', minPercent: 80},
        {quizId: 'quiz-cs-01', minPercent: 80},
      ],
    },
    rewards: {
      xp: 120,
      gold: 150,
      item: {
        id: 'item-arcane-core',
        nameThai: 'แกนพลังงานอาร์เคน',
        nameEnglish: 'Arcane Core',
        descriptionThai: 'ผลึกพลังงานบริสุทธิ์อันทรงคุณค่าแห่งกิลด์ EduSpace',
        rarity: 'Epic',
        iconType: 'core',
      },
    },
  },
  {
    id: 'quest-explore-01',
    titleThai: 'ทักทายชาวหมู่บ้านเริ่มต้น',
    titleEnglish: 'Village Greetings',
    descriptionThai:
      'เดินสำรวจหมู่บ้านและพูดคุยทำความรู้จักกับผู้อาวุโส พ่อค้า และนักปราชญ์ให้ครบทั้ง 3 ท่าน',
    difficulty: 'Easy',
    type: 'exploration',
    conditionSummaryThai: 'พูดคุยกับ NPC ผู้อาวุโสอารัน, พ่อค้าบารอน และนักปราชญ์ลิเลีย ใน Pixel World',
    giverNpcId: 'questmaster',
    conditions: {
      requiredNpcIds: ['elder', 'merchant', 'scholar'],
    },
    rewards: {
      xp: 50,
      gold: 60,
      item: {
        id: 'item-explorer-map',
        nameThai: 'แผนที่นักสำรวจ',
        nameEnglish: 'Explorer Map',
        descriptionThai: 'แผนที่หมู่บ้านเริ่มต้นฉบับละเอียดที่วาดขึ้นโดยชาวเมือง',
        rarity: 'Common',
        iconType: 'map',
      },
    },
  },
  {
    id: 'quest-explore-02',
    titleThai: 'ก้าวข้ามสะพานสู่ย่านกิลด์',
    titleEnglish: 'Bridge to Guild District',
    descriptionThai:
      'เดินทางสำรวจพื้นที่สำคัญทั้ง 3 โซนของหมู่บ้านเริ่มต้น ตั้งแต่ลานกลาง หอวิชาการ ไปจนถึงฝั่งตะวันออกข้ามสะพานไม้',
    difficulty: 'Normal',
    type: 'exploration',
    conditionSummaryThai:
      'สำรวจพื้นที่ครบ 3 โซน: ลานกลางหมู่บ้านเริ่มต้น, หอวิชาการ EduSpace Academy, และฝั่งตะวันออก',
    giverNpcId: 'questmaster',
    conditions: {
      requiredZoneLabels: [
        'ลานกลางหมู่บ้านเริ่มต้น',
        'หอวิชาการ EduSpace Academy',
        'ฝั่งตะวันออก · ย่านกิลด์และที่พัก',
      ],
    },
    rewards: {
      xp: 80,
      gold: 100,
      item: {
        id: 'item-vanguard-compass',
        nameThai: 'เข็มทิศผู้กล้า',
        nameEnglish: 'Vanguard Compass',
        descriptionThai: 'เข็มทิศทองเหลืองชี้ทิศทางไม่ให้หลงทางในการเดินทางไกล',
        rarity: 'Rare',
        iconType: 'compass',
      },
    },
  },
  {
    id: 'quest-combat-01',
    titleThai: 'ลาดตระเวนชายป่าหมู่บ้าน',
    titleEnglish: 'Frontier Patrol Battle',
    descriptionThai:
      'ช่วยหัวหน้ากิลด์ไครอนลดจำนวนมอนสเตอร์ที่ป้วนเปี้ยนรอบหมู่บ้านด้วยการเอาชนะ Slime และ Goblin อย่างน้อยชนิดละ 1 ตัว',
    difficulty: 'Easy',
    type: 'combat',
    conditionSummaryThai: 'เอาชนะ Slime 1 ตัว และ Goblin 1 ตัว ในระบบ Combat',
    giverNpcId: 'questmaster',
    conditions: {
      requiredMonsterDefeats: [
        {monsterId: 'slime', count: 1},
        {monsterId: 'goblin', count: 1},
      ],
    },
    rewards: {
      xp: 65,
      gold: 80,
      item: {
        id: 'item-hunter-badge',
        nameThai: 'ตรานักล่าชายป่า',
        nameEnglish: 'Frontier Hunter Badge',
        descriptionThai: 'เข็มกลัดประจำหน่วยลาดตระเวนกิลด์ สำหรับผู้ปราบ Slime และ Goblin รอบหมู่บ้าน',
        rarity: 'Rare',
        iconType: 'hunter_badge',
      },
    },
  },
  {
    id: 'quest-combat-02',
    titleThai: 'พิชิตผู้พิทักษ์แห่งพงไพร',
    titleEnglish: 'Conquer Forest Guardian',
    descriptionThai:
      'ทดสอบฝีมือการต่อสู้และการจัดชุดอุปกรณ์ขั้นสูงด้วยการเอาชนะ Wolf และมินิบอส Forest Guardian',
    difficulty: 'Hard',
    type: 'combat',
    conditionSummaryThai: 'เอาชนะ Wolf 1 ตัว และ Forest Guardian (Boss) 1 ตัว',
    giverNpcId: 'questmaster',
    conditions: {
      requiredMonsterDefeats: [
        {monsterId: 'wolf', count: 1},
        {monsterId: 'forest_guardian', count: 1},
      ],
    },
    rewards: {
      xp: 130,
      gold: 160,
      item: {
        id: 'item-forest-heart',
        nameThai: 'หัวใจศิลาพฤกษา',
        nameEnglish: 'Emerald Forest Heart',
        descriptionThai: 'อัญมณีศักดิ์สิทธิ์ระดับ Epic จากการพิชิต Forest Guardian',
        rarity: 'Epic',
        iconType: 'guardian_crest',
      },
    },
  },
  {
    id: 'quest-forest-01',
    titleThai: 'ก้าวแรกสู่ป่ามรกตโบราณ',
    titleEnglish: 'Into the Emerald Forest',
    descriptionThai:
      'เดินทางผ่านประตูวาร์ปเข้าสู่ป่ามรกตโบราณ พูดคุยกับพรานป่าซิลแวนและดรูอิดเอลารา พร้อมสำรวจประตูทางเข้าและลานกลางป่า',
    difficulty: 'Normal',
    type: 'exploration',
    conditionSummaryThai:
      'คุยกับ พรานป่าซิลแวน & ดรูอิดเอลารา และสำรวจ ประตูทางเข้าป่ามรกต + ลานกลางป่ามรกตโบราณ',
    giverNpcId: 'ranger',
    conditions: {
      requiredNpcIds: ['ranger', 'druid'],
      requiredZoneLabels: ['ประตูทางเข้าป่ามรกต', 'ลานกลางป่ามรกตโบราณ'],
    },
    rewards: {
      xp: 90,
      gold: 110,
      item: {
        id: 'item-forest-scout-map',
        nameThai: 'แผนที่พรานป่ามรกต',
        nameEnglish: 'Emerald Scout Map',
        descriptionThai: 'แผนที่ลับแสดงเส้นทางหิ่งห้อยและจุดรวมพลังในป่ามรกตโบราณ',
        rarity: 'Rare',
        iconType: 'map',
      },
    },
  },
  {
    id: 'quest-forest-02',
    titleThai: 'ชำระล้างภูตมอสแห่งทุ่งหิ่งห้อย',
    titleEnglish: 'Cleanse the Moss Sprites',
    descriptionThai:
      'ดรูอิดเอลาราขอให้ช่วยปราบภูตมอสมรกตที่ปั่นป่วนสมดุลเวทมนตร์บริเวณทุ่งหิ่งห้อยตอนใต้ของป่ามรกต',
    difficulty: 'Normal',
    type: 'combat',
    conditionSummaryThai: 'สำรวจ ทุ่งหิ่งห้อยตอนใต้ และเอาชนะ Moss Sprite (ภูตมอสมรกต) 2 ตัว',
    giverNpcId: 'druid',
    prerequisiteQuestIds: ['quest-forest-01'],
    conditions: {
      requiredMonsterDefeats: [{monsterId: 'moss_sprite', count: 2}],
      requiredZoneLabels: ['ทุ่งหิ่งห้อยตอนใต้'],
    },
    rewards: {
      xp: 120,
      gold: 140,
      item: {
        id: 'item-moss-charm',
        nameThai: 'เครื่องรางภูตมอส',
        nameEnglish: 'Moss Sprite Charm',
        descriptionThai: 'เครื่องรางมรกตที่ช่วยเสริมพลังชีวิตและมานาในป่าลึก',
        rarity: 'Rare',
        iconType: 'rune',
      },
    },
  },
  {
    id: 'quest-forest-03',
    titleThai: 'ปราบจอมพฤกษาโบราณ',
    titleEnglish: 'Slay the Ancient Treant',
    descriptionThai:
      'มุ่งสู่ลานลึกฝั่งตะวันออกของป่ามรกตโบราณ เพื่อเผชิญหน้าและปราบบอสพฤกษาโบราณที่กำลังคลุ้มคลั่ง',
    difficulty: 'Hard',
    type: 'combat',
    conditionSummaryThai: 'สำรวจ ลานลึกฝั่งตะวันออก · ป่ามรกตโบราณ และเอาชนะ Ancient Treant (Boss) 1 ตัว',
    giverNpcId: 'druid',
    prerequisiteQuestIds: ['quest-forest-02'],
    conditions: {
      requiredMonsterDefeats: [{monsterId: 'ancient_treant', count: 1}],
      requiredZoneLabels: ['ลานลึกฝั่งตะวันออก · ป่ามรกตโบราณ'],
    },
    rewards: {
      xp: 200,
      gold: 240,
      item: {
        id: 'item-ancient-seed',
        nameThai: 'เมล็ดพันธุ์พฤกษาโบราณ',
        nameEnglish: 'Seed of the Ancient Treant',
        descriptionThai: 'เมล็ดศักดิ์สิทธิ์ระดับ Epic จากใจกลางของจอมพฤกษาโบราณแห่งป่ามรกต',
        rarity: 'Epic',
        iconType: 'guardian_crest',
      },
    },
  },
  {
    id: 'quest-sanctum-01',
    titleThai: 'พิชิตวิหารรากมรกต',
    titleEnglish: 'Conquer Emerald Sanctum',
    descriptionThai:
      'ลงสู่ดันเจียนวิหารรากมรกตผ่านประตูวาร์ปทางตะวันออกเฉียงเหนือของป่ามรกต ปราบองครักษ์วิหารและบอสจอมผู้พิทักษ์รากมรกต',
    difficulty: 'Hard',
    type: 'combat',
    conditionSummaryThai:
      'สำรวจ โถงบัลลังก์รากมรกต, ปราบ Sanctum Sentinel 1 ตัว และ Emerald Archon (Boss) 1 ตัว',
    giverNpcId: 'druid',
    prerequisiteQuestIds: ['quest-forest-03'],
    conditions: {
      requiredMonsterDefeats: [
        {monsterId: 'sanctum_sentinel', count: 1},
        {monsterId: 'emerald_archon', count: 1},
      ],
      requiredZoneLabels: ['โถงบัลลังก์รากมรกต'],
    },
    rewards: {
      xp: 320,
      gold: 350,
      item: {
        id: 'item-sanctum-relic',
        nameThai: 'ศิลารากมรกตศักดิ์สิทธิ์',
        nameEnglish: 'Emerald Sanctum Relic',
        descriptionThai: 'โบราณวัตถุระดับ Epic ที่มอบให้แก่ผู้พิชิตดันเจียนวิหารรากมรกต',
        rarity: 'Epic',
        iconType: 'guardian_crest',
      },
    },
  },
];

export function getQuestById(questId: string): QuestDefinition | undefined {
  return STARTER_QUESTS.find((q) => q.id === questId);
}

/**
 * Pure quest evaluator that strictly checks real Learning, Quiz, World, and Combat progression.
 */
export function evaluateQuestProgress(
  quest: QuestDefinition,
  questSave: QuestSaveData,
  learningProgress: LearningProgressData,
  quizSave: QuizSaveData,
  worldSave: WorldSaveData,
  combatSave?: CombatSaveData,
): QuestEvaluationResult {
  const checklist: QuestChecklistStep[] = [];

  if (quest.conditions.requiredLessonIds) {
    for (const lessonId of quest.conditions.requiredLessonIds) {
      const info = LESSON_LOOKUP.get(lessonId);
      const done = learningProgress.completedLessonIds.includes(lessonId);
      checklist.push({
        id: `lesson-${lessonId}`,
        labelThai: info
          ? `เรียนจบ ${info.subjectName}: ${info.titleThai}`
          : `เรียนจบบทเรียน ${lessonId}`,
        done,
      });
    }
  }

  if (quest.conditions.requiredQuizRequirements) {
    for (const req of quest.conditions.requiredQuizRequirements) {
      const quiz = QUIZ_LOOKUP.get(req.quizId);
      const record = quizSave.resultsByQuizId[req.quizId];
      const bestPct = record?.bestPercent ?? 0;
      const done = bestPct >= req.minPercent;
      checklist.push({
        id: `quiz-${req.quizId}`,
        labelThai: quiz
          ? `${quiz.titleThai} (>= ${req.minPercent}% · สถิติสูงสุด ${bestPct}%)`
          : `แบบทดสอบ ${req.quizId} (>= ${req.minPercent}%)`,
        done,
      });
    }
  }

  if (quest.conditions.requiredNpcIds) {
    for (const npcId of quest.conditions.requiredNpcIds) {
      const done = worldSave.talkedNpcIds.includes(npcId);
      checklist.push({
        id: `npc-${npcId}`,
        labelThai: `พูดคุยกับ ${NPC_NAME_LOOKUP[npcId] ?? npcId}`,
        done,
      });
    }
  }

  if (quest.conditions.requiredZoneLabels) {
    for (const zone of quest.conditions.requiredZoneLabels) {
      const done =
        questSave.visitedZones.includes(zone) ||
        (questSave.visitedZoneIds?.includes(zone) ?? false);
      checklist.push({
        id: `zone-${zone}`,
        labelThai: `สำรวจโซน: ${zone}`,
        done,
      });
    }
  }

  if (quest.conditions.requiredMonsterDefeats) {
    for (const req of quest.conditions.requiredMonsterDefeats) {
      const defeatedCount = combatSave?.defeatedCountsByMonsterId?.[req.monsterId] ?? 0;
      const monster = MONSTER_LOOKUP.get(req.monsterId);
      const done = defeatedCount >= req.count;
      checklist.push({
        id: `monster-${req.monsterId}`,
        labelThai: monster
          ? `ปราบ ${monster.nameEnglish} (${monster.nameThai}) ${Math.min(defeatedCount, req.count)}/${req.count}`
          : `ปราบมอนสเตอร์ ${req.monsterId} (${defeatedCount}/${req.count})`,
        done,
      });
    }
  }

  const targetCount = Math.max(1, checklist.length);
  const currentCount = checklist.filter((step) => step.done).length;
  const isConditionMet = checklist.length > 0 && currentCount === checklist.length;
  const progressPercent = Math.round((currentCount / targetCount) * 100);

  let status: QuestStatus = 'available';
  if (questSave.claimedQuestIds.includes(quest.id)) {
    status = 'claimed';
  } else if (questSave.activeQuestIds.includes(quest.id)) {
    status = isConditionMet ? 'completed' : 'active';
  }

  const missingPrerequisiteQuestIds = (quest.prerequisiteQuestIds ?? []).filter(
    (prereqId) => !questSave.claimedQuestIds.includes(prereqId),
  );
  const isLocked = status === 'available' && missingPrerequisiteQuestIds.length > 0;

  return {
    quest,
    status,
    isConditionMet,
    currentCount,
    targetCount,
    progressPercent,
    checklist,
    isLocked,
    missingPrerequisiteQuestIds,
  };
}

export function evaluateAllQuests(
  questSave: QuestSaveData,
  learningProgress: LearningProgressData,
  quizSave: QuizSaveData,
  worldSave: WorldSaveData,
  combatSave?: CombatSaveData,
): QuestEvaluationResult[] {
  return STARTER_QUESTS.map((quest) =>
    evaluateQuestProgress(
      quest,
      questSave,
      learningProgress,
      quizSave,
      worldSave,
      combatSave,
    ),
  );
}
