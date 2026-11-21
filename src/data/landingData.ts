import type {
  BossEncounterPreview,
  CharacterClassInfo,
  LevelTier,
  SampleLessonQuestion,
} from '../types/rpg';

export const HERO_WORLD_IMAGE = '/src/assets/images/hero_eduspace_world_1794842879952.jpg';

export const CHARACTER_CLASSES: CharacterClassInfo[] = [
  {
    id: 'warrior',
    englishName: 'WARRIOR',
    thaiTitle: 'นักรบ',
    playStyleTag: 'Tank & Boss Breaker',
    roleSummary: 'แนวหน้าสายอึดผู้ถือดาบและโล่ ทลายเกราะศัตรูด้วยพลังโจมตีและป้องกันที่มั่นคง',
    learningPerk: 'ลดความเสียหายเมื่อตอบผิด และรับโบนัส Streak เมื่อผ่านด่านต่อเนื่อง',
    signatureSkill: 'Aegis Break — โจมตีเกราะบอส 2 เท่าเมื่อจบภารกิจประจำวัน',
    classSkillName: 'Aegis Break',
    classSkillDescription:
      'เสริมเกราะป้องกันลดความเสียหายจากการตอบคำถามพลาด 40% และปลดปล่อยคลื่นดาบโจมตีบอส 2 เท่าเมื่อตอบถูกต่อเนื่อง 3 ข้อ',
    strengths: [
      'ค่า HP และ DEF สูงที่สุดในกลุ่ม ยืนระยะสู้กับบอสได้นาน',
      'ทนทานต่อบทลงโทษเมื่อตอบผิด เหมาะกับผู้เริ่มต้นสำรวจด่านใหม่',
    ],
    limitations: [
      'ค่า MP สูงสุดน้อยกว่าสายเวท ใช้สกิลต่อเนื่องได้จำกัด',
      'ความเร็วในการสะสมคอมโบโบนัสช้ากว่าสาย Archer',
    ],
    accentHex: '#F5B82E',
    imageSrc: '/src/assets/images/pixel_char_warrior_1794842881428.jpg',
    stats: {hp: 150, mp: 60, atk: 95, def: 92, intl: 62, spd: 68},
  },
  {
    id: 'mage',
    englishName: 'MAGE',
    thaiTitle: 'นักเวท',
    playStyleTag: 'Arcane Burst & Scholar',
    roleSummary: 'จอมเวทแห่งปัญญาผู้ใช้คทาอักขระ ปลดปล่อยพลังเวทมนตร์ธาตุความรู้ที่รุนแรง',
    learningPerk: 'โบนัส +15% XP เมื่อตอบแบบทดสอบหมวดวิทยาศาสตร์และคณิตศาสตร์ต่อเนื่อง',
    signatureSkill: 'Arcane Insight — เผยคำใบ้ตรรกะก่อนตอบคำถามยาก',
    classSkillName: 'Arcane Insight',
    classSkillDescription:
      'ใช้พลังเวท MP เผยคำใบ้สำคัญในแบบทดสอบระดับยาก และเปลี่ยนคำตอบที่ถูกต้องเป็นพลังเวทโจมตีบอสอย่างรุนแรง',
    strengths: [
      'ค่า MP สูงที่สุด สามารถใช้สกิลคำใบ้และเวทโจมตีได้บ่อย',
      'รับโบนัส XP เพิ่มขึ้น +15% ในบทเรียนสายคณิตศาสตร์และวิทยาศาสตร์',
    ],
    limitations: [
      'ค่า HP และ DEF ต่ำที่สุด ต้องระวังการตอบผิดติดกันหลายข้อ',
      'พึ่งพาการบริหารค่า MP เพื่อใช้ความสามารถพิเศษอย่างต่อเนื่อง',
    ],
    accentHex: '#38BDF8',
    imageSrc: '/src/assets/images/pixel_char_mage_1794842879895.jpg',
    stats: {hp: 85, mp: 140, atk: 88, def: 48, intl: 98, spd: 72},
  },
  {
    id: 'archer',
    englishName: 'ARCHER',
    thaiTitle: 'นักธนู',
    playStyleTag: 'Precision & Speed Combo',
    roleSummary: 'พรานธนูความเร็วสูงผู้คล่องแคล่ว โจมตีแม่นยำและทำคอมโบคะแนนได้อย่างรวดเร็ว',
    learningPerk: 'เพิ่มอัตราคริติคอล XP เมื่อพิชิตควิซภายในเวลาที่กำหนด',
    signatureSkill: 'Starfall Volley — ยิงศรแสงทำลายคำตอบลวง 1 ตัวเลือก',
    classSkillName: 'Starfall Volley',
    classSkillDescription:
      'ยิงศรแสงคัดกรองตัวเลือกหลอกออกจากโจทย์ 1 ข้อทันที พร้อมเพิ่มโอกาสติด Critical XP เมื่อตอบคำถามไว',
    strengths: [
      'โจมตีต่อเนื่องรวดเร็วและสร้าง Critical XP จากการทำคอมโบได้ดี',
      'สกิลคัดตัวเลือกหลอกช่วยเพิ่มโอกาสความแม่นยำในด่านจับเวลา',
    ],
    limitations: [
      'พลังป้องกัน (DEF) อยู่ในระดับกลาง ไม่เหมาะกับการรับดาเมจหนักตรงๆ',
      'ประสิทธิภาพสูงสุดขึ้นอยู่กับการรักษาจังหวะการตอบที่แม่นยำ',
    ],
    accentHex: '#2EE59D',
    imageSrc: '/src/assets/images/pixel_char_archer_1794842881854.jpg',
    stats: {hp: 105, mp: 85, atk: 90, def: 62, intl: 76, spd: 96},
  },
  {
    id: 'healer',
    englishName: 'HEALER',
    thaiTitle: 'นักบวชผู้ฟื้นฟู',
    playStyleTag: 'Sustain & Sanctuary',
    roleSummary: 'ผู้พิทักษ์สมดุลพลังชีวิต ฟื้นฟูสภาพและสนับสนุนปาร์ตี้ในการพิชิตดันเจี้ยนบอส',
    learningPerk: 'ฟื้นฟูค่า HP อัตโนมัติหลังจบบทเรียนและเพิ่มโอกาสดรอปไอเทม',
    signatureSkill: 'Solar Benediction — ฟื้นฟูพลังชีวิตและป้องกันการเสียแต้มคอมโบ',
    classSkillName: 'Solar Benediction',
    classSkillDescription:
      'ฟื้นฟู HP 25% หลังผ่านบทเรียนแต่ละด่าน และสร้างม่านแสงป้องกันการหลุด Streak คอมโบเมื่อพลาดคำถามครั้งแรก',
    strengths: [
      'ฟื้นฟู HP ต่อเนื่องและมีเกราะป้องกันการเสียคอมโบช่วยให้เล่นได้ราบรื่น',
      'มีทั้งค่า MP และ DEF ที่สมดุล พร้อมโบนัสโอกาสดรอปไอเทมจากภารกิจ',
    ],
    limitations: [
      'ค่าพลังโจมตีเดี่ยว (ATK) ต่ำกว่าสาย Warrior และ Archer',
      'ใช้เวลาจัดการบอส HP สูงนานกว่าสายโจมตีโดยตรง',
    ],
    accentHex: '#F472B6',
    imageSrc: '/src/assets/images/pixel_char_healer_1794842881754.jpg',
    stats: {hp: 115, mp: 125, atk: 58, def: 78, intl: 90, spd: 80},
  },
];

export const SAMPLE_MINI_QUESTIONS: SampleLessonQuestion[] = [
  {
    id: 'q-math-01',
    subject: 'คณิตศาสตร์พื้นฐาน',
    questionThai: 'หากนักผจญภัยต้องการ XP ทั้งหมด 240 แต้ม และตอนนี้มีอยู่แล้ว 95 แต้ม ต้องเก็บเพิ่มอีกกี่แต้ม?',
    choices: ['135 XP', '145 XP', '155 XP'],
    correctIndex: 1,
    xpReward: 60,
    explanationThai: '240 ลบด้วย 95 เท่ากับ 145 XP ถูกต้องแม่นยำ!',
  },
  {
    id: 'q-sci-02',
    subject: 'วิทยาศาสตร์โลก',
    questionThai: 'กระบวนการใดที่พืชใช้เปลี่ยนพลังงานแสงอาทิตย์ให้กลายเป็นน้ำตาลและออกซิเจน?',
    choices: ['การสังเคราะห์ด้วยแสง', 'การคายน้ำผ่านปากใบ', 'การหายใจระดับเซลล์'],
    correctIndex: 0,
    xpReward: 70,
    explanationThai: 'คลอโรฟิลล์ในใบพืชดูดซับแสงเพื่อสร้างอาหารผ่านการสังเคราะห์ด้วยแสง',
  },
  {
    id: 'q-logic-03',
    subject: 'ตรรกะและการคำนวณ',
    questionThai: 'ลำดับรูนเวทมนตร์: 2, 6, 12, 20, ... รูนถัดไปควรมีค่าเท่าใด?',
    choices: ['28', '30', '32'],
    correctIndex: 1,
    xpReward: 80,
    explanationThai: 'ระยะห่างเพิ่มขึ้นทีละ 2 (+4, +6, +8, +10) ดังนั้น 20 + 10 = 30',
  },
];

export const LEVEL_PROGRESSION_TIERS: LevelTier[] = [
  {
    level: 1,
    rankTitle: 'Novice Explorer',
    requiredXp: 0,
    unlockNote: 'เริ่มต้นการเดินทางและเลือกอาชีพประจำตัว',
  },
  {
    level: 2,
    rankTitle: 'Rune Apprentice',
    requiredXp: 100,
    unlockNote: 'ปลดล็อกสกิลประจำอาชีพขั้นที่ 1 และกระเป๋าไอเทม',
  },
  {
    level: 3,
    rankTitle: 'Academy Ranger',
    requiredXp: 250,
    unlockNote: 'เข้าสู่ภารกิจประจำวันระดับกลางและโบนัส Streak',
  },
  {
    level: 4,
    rankTitle: 'Sanctum Vanguard',
    requiredXp: 450,
    unlockNote: 'พร้อมท้าทายบอสประจำด่านและสะสมเครื่องรางหายาก',
  },
  {
    level: 5,
    rankTitle: 'Grand Scholar',
    requiredXp: 700,
    unlockNote: 'ปลดล็อกสมญาผู้พิชิตวิหารแห่งปัญญา',
  },
];

export const BOSS_PREVIEW: BossEncounterPreview = {
  englishName: 'ANCIENT RUNE GOLEM',
  thaiName: 'โกเลมศิลาจารึกโบราณ',
  stageName: 'วิหารลอยฟ้าบทที่ 1',
  recommendedLevel: 4,
  bossHp: 1200,
  rewardXp: 350,
  rewardItem: 'ผลึกอักขระแห่งสติปัญญา',
  mechanicSummary:
    'ทุกคำตอบที่ถูกต้องจากบทเรียนจะเปลี่ยนเป็นพลังโจมตีเกราะศิลา หากตอบต่อเนื่องครบ 3 ข้อจะเปิดท่าไม้ตายประจำอาชีพ',
  imageSrc: '/src/assets/images/pixel_boss_golem_1794842881817.jpg',
};
