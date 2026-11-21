import type {SubjectId, SubjectQuizDefinition} from '../types/rpg';

/**
 * Phase 4.3 Quiz Bank — 4 Subject Quizzes × 6 Questions each (24 Questions total).
 * Each question has strictly 4 choices and detailed Thai+English explanations.
 */
export const SUBJECT_QUIZZES: SubjectQuizDefinition[] = [
  {
    id: 'quiz-math-01',
    subjectId: 'mathematics',
    titleThai: 'แบบทดสอบวัดระดับคณิตศาสตร์: หอคอยอักขระ',
    titleEnglish: 'Mathematics Mastery Quiz',
    descriptionThai:
      'ทดสอบความเข้าใจเรื่องจำนวนเต็ม ลำดับการคำนวณ สมการ อัตราส่วน-เปอร์เซ็นต์ และพิกัด 2 มิติ',
    maxXpReward: 120,
    passingPercent: 60,
    questions: [
      {
        id: 'q-math-1',
        quizId: 'quiz-math-01',
        lessonRefId: 'math-01',
        promptThai: 'ผลลัพธ์ของ 18 + 6 × 4 เท่ากับเท่าใด?',
        choices: ['96', '42', '28', '72'],
        correctIndex: 1,
        explanationThai:
          'ตามลำดับการคำนวณ (Order of Operations) ต้องทำคูณ (×) ก่อนบวก (+) จึงได้ 6 × 4 = 24 แล้ว 18 + 24 = 42',
      },
      {
        id: 'q-math-2',
        quizId: 'quiz-math-01',
        lessonRefId: 'math-01',
        promptThai: 'ข้อใดเรียงลำดับจำนวนเต็มบนเส้นจำนวนจาก "น้อยไปมาก" ได้ถูกต้อง?',
        choices: [
          '-2, -7, 0, 4',
          '-7, -2, 4, 0',
          '-7, -2, 0, 4',
          '0, -2, -7, 4',
        ],
        correctIndex: 2,
        explanationThai:
          'บนเส้นจำนวน ค่าที่อยู่ทางซ้ายจะน้อยกว่าค่าที่อยู่ทางขวาเสมอ (-7 น้อยกว่า -2 และน้อยกว่า 0, 4)',
      },
      {
        id: 'q-math-3',
        quizId: 'quiz-math-01',
        lessonRefId: 'math-02',
        promptThai: 'จงแก้สมการ 3x - 4 = 17 ค่าของ x เท่ากับเท่าใด?',
        choices: ['5', '6', '7', '9'],
        correctIndex: 2,
        explanationThai:
          'บวก 4 ทั้งสองฝั่งได้ 3x = 21 จากนั้นหารด้วย 3 ทั้งสองฝั่ง จะได้ x = 7 (ตรวจคำตอบ: 3(7) - 4 = 17)',
      },
      {
        id: 'q-math-4',
        quizId: 'quiz-math-01',
        lessonRefId: 'math-03',
        promptThai: 'ฮีโร่มี Max HP = 200 หน่วย หากดื่มน้ำยาฟื้นฟู 35% ของ Max HP จะได้ HP เพิ่มขึ้นกี่หน่วย?',
        choices: ['35 หน่วย', '55 หน่วย', '70 หน่วย', '80 หน่วย'],
        correctIndex: 2,
        explanationThai:
          'คำนวณ (35 ÷ 100) × 200 = 35 × 2 = 70 หน่วย',
      },
      {
        id: 'q-math-5',
        quizId: 'quiz-math-01',
        lessonRefId: 'math-03',
        promptThai: 'สูตรยาใช้ ใบเขียว : น้ำแร่ ในอัตราส่วน 3 : 5 หากมีใบเขียว 15 ใบ ต้องใช้น้ำแร่กี่ขวด?',
        choices: ['15 ขวด', '20 ขวด', '25 ขวด', '30 ขวด'],
        correctIndex: 2,
        explanationThai:
          'ใบเขียวเพิ่มจาก 3 เป็น 15 คือขยาย 5 เท่า (15 ÷ 3 = 5) จึงต้องคูณน้ำแร่ด้วย 5 → 5 × 5 = 25 ขวด',
      },
      {
        id: 'q-math-6',
        quizId: 'quiz-math-01',
        lessonRefId: 'math-04',
        promptThai: 'แปลงสมุนไพรรูปสี่เหลี่ยมผืนผ้ากว้าง 5 เมตร ยาว 12 เมตร มีพื้นที่กี่ตารางเมตร?',
        choices: ['34 ตารางเมตร', '50 ตารางเมตร', '60 ตารางเมตร', '72 ตารางเมตร'],
        correctIndex: 2,
        explanationThai:
          'พื้นที่สี่เหลี่ยมผืนผ้า = กว้าง × ยาว = 5 × 12 = 60 ตารางเมตร (ส่วน 34 คือเส้นรอบรูป)',
      },
    ],
  },
  {
    id: 'quiz-science-01',
    subjectId: 'science',
    titleThai: 'แบบทดสอบวัดระดับวิทยาศาสตร์: ห้องปฏิบัติการนักแปรธาตุ',
    titleEnglish: 'Science & Alchemy Quiz',
    descriptionThai:
      'ทดสอบเรื่องสถานะของสสาร แรงและการเคลื่อนที่ การสังเคราะห์ด้วยแสง และห่วงโซ่อาหาร',
    maxXpReward: 120,
    passingPercent: 60,
    questions: [
      {
        id: 'q-sci-1',
        quizId: 'quiz-science-01',
        lessonRefId: 'sci-01',
        promptThai: 'สสารในสถานะใดที่มี "ปริมาตรคงที่" แต่ "รูปร่างเปลี่ยนตามภาชนะที่บรรจุ"?',
        choices: ['ของแข็ง (Solid)', 'ของเหลว (Liquid)', 'แก๊ส (Gas)', 'พลาสมา (Plasma)'],
        correctIndex: 1,
        explanationThai:
          'ของเหลวมีอนุภาคที่เคลื่อนไหลผ่านกันได้ ทำให้รูปร่างเปลี่ยนตามภาชนะ แต่ยังมีปริมาตรคงที่',
      },
      {
        id: 'q-sci-2',
        quizId: 'quiz-science-01',
        lessonRefId: 'sci-01',
        promptThai: 'หยดน้ำที่เกาะอยู่ด้านนอกแก้วน้ำแข็ง เกิดจากกระบวนการเปลี่ยนสถานะใด?',
        choices: [
          'การระเหย (Evaporation)',
          'การหลอมเหลว (Melting)',
          'การควบแน่น (Condensation)',
          'การแข็งตัว (Freezing)',
        ],
        correctIndex: 2,
        explanationThai:
          'ไอน้ำในอากาศรอบแก้วสัมผัสความเย็นแล้วสูญเสียความร้อน จึงควบแน่นจากแก๊สเป็นหยดน้ำเหลว',
      },
      {
        id: 'q-sci-3',
        quizId: 'quiz-science-01',
        lessonRefId: 'sci-02',
        promptThai: 'ผลักกล่องไปทางขวาด้วยแรง 95 N โดยมีแรงเสียดทานต้านไปทางซ้าย 30 N แรงลัพธ์เป็นเท่าใด?',
        choices: [
          '65 N ไปทางขวา',
          '65 N ไปทางซ้าย',
          '125 N ไปทางขวา',
          '0 N (สมดุล)',
        ],
        correctIndex: 0,
        explanationThai:
          'แรงกระทำในทิศตรงข้ามกันให้นำมาหักล้างกัน: 95 - 30 = 65 N และมีทิศตามแรงที่มากกว่าคือไปทางขวา',
      },
      {
        id: 'q-sci-4',
        quizId: 'quiz-science-01',
        lessonRefId: 'sci-03',
        promptThai: 'ผลผลิตหลัก 2 อย่างที่ได้จากกระบวนการสังเคราะห์ด้วยแสง (Photosynthesis) คือข้อใด?',
        choices: [
          'น้ำ และ คาร์บอนไดออกไซด์',
          'น้ำตาลกลูโคส และ แก๊สออกซิเจน',
          'แป้ง และ แก๊สไนโตรเจน',
          'คลอโรฟิลล์ และ น้ำ',
        ],
        correctIndex: 1,
        explanationThai:
          'พืชใช้น้ำ + CO2 + แสงและคลอโรฟิลล์ สร้างเป็นน้ำตาลกลูโคส (อาหาร) และปล่อยแก๊สออกซิเจน (O2)',
      },
      {
        id: 'q-sci-5',
        quizId: 'quiz-science-01',
        lessonRefId: 'sci-03',
        promptThai: 'ส่วนประกอบใดของใบพืชที่ทำหน้าที่เป็นช่องแลกเปลี่ยนแก๊ส CO2 และ O2?',
        choices: ['รากแก้ว (Taproot)', 'คลอโรพลาสต์ (Chloroplast)', 'ปากใบ (Stomata)', 'เปลือกไม้ (Bark)'],
        correctIndex: 2,
        explanationThai:
          'ปากใบ (Stomata) เป็นรูเปิดขนาดเล็กบนผิวใบสำหรับแลกเปลี่ยนแก๊สและคายน้ำ',
      },
      {
        id: 'q-sci-6',
        quizId: 'quiz-science-01',
        lessonRefId: 'sci-04',
        promptThai: 'จากห่วงโซ่อาหาร: ต้นข้าว → ตั๊กแตน → กบ → งู สิ่งมีชีวิตใดเป็น "ผู้บริโภคลำดับที่ 2"?',
        choices: ['ต้นข้าว', 'ตั๊กแตน', 'กบ', 'งู'],
        correctIndex: 2,
        explanationThai:
          'ต้นข้าว = ผู้ผลิต, ตั๊กแตน = ผู้บริโภคลำดับที่ 1 (กินพืช), และ กบ = ผู้บริโภคลำดับที่ 2 (กินตั๊กแตน)',
      },
    ],
  },
  {
    id: 'quiz-english-01',
    subjectId: 'english',
    titleThai: 'แบบทดสอบวัดระดับภาษาอังกฤษ: คัมภีร์แห่งอาณาจักร',
    titleEnglish: 'English Communication Quiz',
    descriptionThai:
      'ทดสอบคำศัพท์นักผจญภัย บทสนทนาสุภาพ ไวยากรณ์ Present / Past / Future และการอ่านจับใจความ',
    maxXpReward: 120,
    passingPercent: 60,
    questions: [
      {
        id: 'q-eng-1',
        quizId: 'quiz-english-01',
        lessonRefId: 'eng-01',
        promptThai: 'ข้อใดแปลความหมายคำว่า "explore" ได้ถูกต้องที่สุด?',
        choices: ['ฟื้นฟูรักษา', 'สำรวจค้นหา', 'ป้องกันภัย', 'สร้างสะพาน'],
        correctIndex: 1,
        explanationThai:
          'explore เป็นคำกริยา (Verb) แปลว่า สำรวจ เช่น explore the village (สำรวจหมู่บ้าน)',
      },
      {
        id: 'q-eng-2',
        quizId: 'quiz-english-01',
        lessonRefId: 'eng-01',
        promptThai: 'ถ้าต้องการเขียนวลีว่า "หนังสือโบราณ" (ancient + book) ข้อใดเรียงลำดับคำถูกต้อง?',
        choices: ['a book ancient', 'an ancient book', 'a anciently book', 'an book ancient'],
        correctIndex: 1,
        explanationThai:
          'คำคุณศัพท์ (Adjective: ancient) ต้องวางหน้าคำนาม (Noun: book) และใช้ "an" นำหน้าเสียงสระ',
      },
      {
        id: 'q-eng-3',
        quizId: 'quiz-english-01',
        lessonRefId: 'eng-02',
        promptThai: 'ประโยคใดเหมาะที่สุดในการถามทางชาวบ้านอย่างสุภาพ?',
        choices: [
          'Give me library now!',
          'Excuse me, where is the Learning Academy?',
          'How much is the academy?',
          'Thank you, goodbye library.',
        ],
        correctIndex: 1,
        explanationThai:
          'ใช้ "Excuse me" เพื่อขออนุญาตอย่างสุภาพ ตามด้วย "Where is...?" เพื่อถามสถานที่',
      },
      {
        id: 'q-eng-4',
        quizId: 'quiz-english-01',
        lessonRefId: 'eng-03',
        promptThai: 'เลือกคำกริยาที่ถูกต้อง: "The mage _____ (study) alchemy every morning."',
        choices: ['study', 'studies', 'studying', 'studied'],
        correctIndex: 1,
        explanationThai:
          'คำว่า "every morning" บอกกิจวัตร (Present Simple) และประธาน "The mage" เป็นเอกพจน์ กริยาลงท้าย y เปลี่ยนเป็น ies → studies',
      },
      {
        id: 'q-eng-5',
        quizId: 'quiz-english-01',
        lessonRefId: 'eng-03',
        promptThai: 'ข้อใดใช้โครงสร้าง Future Simple (อนาคต) ได้ถูกต้องตามหลักไวยากรณ์?',
        choices: [
          'He will learns English tomorrow.',
          'He will learned English tomorrow.',
          'He will learn English tomorrow.',
          'He will learning English tomorrow.',
        ],
        correctIndex: 2,
        explanationThai:
          'หลัง "will" ต้องใช้กริยาช่องที่ 1 รูปเดิมที่ไม่เติม s หรือ ed เสมอ → "will learn"',
      },
      {
        id: 'q-eng-6',
        quizId: 'quiz-english-01',
        lessonRefId: 'eng-04',
        promptThai: 'การอ่านแบบ "Scanning" มีวัตถุประสงค์หลักเพื่อสิ่งใด?',
        choices: [
          'แปลคำศัพท์ทุกคำทีละบรรทัด',
          'กวาดสายตาหาข้อมูลเฉพาะจุด เช่น ชื่อ เวลา หรือตัวเลข',
          'ท่องจำบทความทั้งหน้า',
          'แต่งเรื่องสั้นขึ้นมาใหม่',
        ],
        correctIndex: 1,
        explanationThai:
          'Scanning คือการกวาดตาหาคำสำคัญ (Keyword) เฉพาะจุดอย่างรวดเร็ว เช่น Who, When, Where',
      },
    ],
  },
  {
    id: 'quiz-cs-01',
    subjectId: 'computer-science',
    titleThai: 'แบบทดสอบวัดระดับวิทยาการคอมพิวเตอร์: ตรรกะและโค้ด',
    titleEnglish: 'Computer Science & Logic Quiz',
    descriptionThai:
      'ทดสอบแนวคิดเชิงคำนวณ ตัวแปรและชนิดข้อมูล เงื่อนไข If/Else, Loops, Arrays และ Objects',
    maxXpReward: 120,
    passingPercent: 60,
    questions: [
      {
        id: 'q-cs-1',
        quizId: 'quiz-cs-01',
        lessonRefId: 'cs-01',
        promptThai: 'ขั้นตอนการ "แตกปัญหาใหญ่ให้เป็นปัญหาย่อยที่จัดการง่าย" ตรงกับข้อใด?',
        choices: [
          'Decomposition',
          'Debugging',
          'Looping',
          'Compilation',
        ],
        correctIndex: 0,
        explanationThai:
          'Decomposition คือ 1 ใน 4 เสาหลักของแนวคิดเชิงคำนวณ หมายถึงการแยกปัญหาใหญ่เป็นส่วนย่อย',
      },
      {
        id: 'q-cs-2',
        quizId: 'quiz-cs-01',
        lessonRefId: 'cs-02',
        promptThai: 'หากต้องการเก็บค่า "isBridgeOpen = true" ควรกำหนดเป็นชนิดข้อมูล (Data Type) ใด?',
        choices: ['string', 'number', 'boolean', 'array'],
        correctIndex: 2,
        explanationThai:
          'ค่าที่เป็นจริง (true) หรือเท็จ (false) คือชนิดข้อมูลแบบ boolean',
      },
      {
        id: 'q-cs-3',
        quizId: 'quiz-cs-01',
        lessonRefId: 'cs-02',
        promptThai: 'ในโค้ด TypeScript/JavaScript ค่า "150" (มีเครื่องหมายคำพูด) เป็นชนิดข้อมูลใด?',
        choices: ['number', 'boolean', 'string', 'integer'],
        correctIndex: 2,
        explanationThai:
          'ข้อความใด ๆ ที่อยู่ในเครื่องหมายคำพูด "..." หรือ \'\' จะเป็นชนิดข้อมูล string ไม่ใช่ number',
      },
      {
        id: 'q-cs-4',
        quizId: 'quiz-cs-01',
        lessonRefId: 'cs-03',
        promptThai: 'หากเขียนคำสั่ง while loop โดยลืมเปลี่ยนค่าตัวแปรจนเงื่อนไขเป็นจริงตลอดกาล จะเกิดปัญหาใด?',
        choices: [
          'Syntax Fixed',
          'Infinite Loop (ลูปไม่รู้จบ)',
          'Auto Save',
          'Array Overflow',
        ],
        correctIndex: 1,
        explanationThai:
          'เมื่อเงื่อนไขของลูปไม่มีทางเป็นเท็จ ลูปจะวนทำงานไม่หยุดจนทำให้โปรแกรมค้าง (Infinite Loop)',
      },
      {
        id: 'q-cs-5',
        quizId: 'quiz-cs-01',
        lessonRefId: 'cs-04',
        promptThai: 'กำหนด const tools = ["Map", "Compass", "Potion", "Key"]; ค่าของ tools[2] คืออะไร?',
        choices: ['"Map"', '"Compass"', '"Potion"', '"Key"'],
        correctIndex: 2,
        explanationThai:
          'Array เริ่มนับตำแหน่งดัชนี (Index) จาก 0: [0]="Map", [1]="Compass", [2]="Potion", [3]="Key"',
      },
      {
        id: 'q-cs-6',
        quizId: 'quiz-cs-01',
        lessonRefId: 'cs-04',
        promptThai: 'กำหนด hero = { callsign: "Nova", hp: 90, mp: 140 }; หากต้องการอ่านค่า mp ต้องเขียนอย่างไร?',
        choices: ['hero[1]', 'hero.mp', 'mp.hero', 'hero(mp)'],
        correctIndex: 1,
        explanationThai:
          'การอ่านค่า Property ของ Object ใช้จุด (Dot Notation) ตามด้วยชื่อ Key เช่น hero.mp จะได้ค่า 140',
      },
    ],
  },
];

export function getQuizBySubjectId(
  subjectId: SubjectId,
): SubjectQuizDefinition | undefined {
  return SUBJECT_QUIZZES.find((quiz) => quiz.subjectId === subjectId);
}

export function getQuizById(quizId: string): SubjectQuizDefinition | undefined {
  return SUBJECT_QUIZZES.find((quiz) => quiz.id === quizId);
}

/**
 * Computes appropriate EXP reward proportional to the player's quiz score.
 * Grants 0 EXP if 0 questions were answered correctly so the player can retry.
 */
export function calculateQuizXpReward(
  quiz: SubjectQuizDefinition,
  correctCount: number,
): number {
  const total = quiz.questions.length;
  if (total <= 0 || correctCount <= 0) return 0;
  const clampedCorrect = Math.min(total, Math.max(0, Math.floor(correctCount)));
  return Math.round((clampedCorrect / total) * quiz.maxXpReward);
}
