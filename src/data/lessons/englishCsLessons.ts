import type {LessonBlueprint} from '../../types/rpg';

export const ENGLISH_LESSONS: LessonBlueprint[] = [
  {
    id: 'eng-01',
    subjectId: 'english',
    order: 1,
    titleThai: 'คำศัพท์นักผจญภัย (Adventure Vocabulary)',
    titleEnglish: 'Core RPG & Daily Vocabulary',
    summaryThai: 'เรียนรู้คำศัพท์ภาษาอังกฤษหมวดการเดินทาง สถานที่ และคำศัพท์ประจำตัว',
    durationMinutes: 10,
    xpReward: 40,
    diagramId: 'vocab-equip',
    diagramCaptionThai: 'หมวดคำศัพท์หลัก: Noun (คำนามสิ่งของ/สถานที่), Verb (กริยาการกระทำ) และ Adjective (คำคุณศัพท์ขยายลักษณะ)',
    learningObjectivesThai: [
      'จำแนกหน้าที่คำศัพท์พื้นฐาน Noun, Verb และ Adjective ได้ถูกต้อง',
      'จดจำและใช้งานคำศัพท์เกี่ยวกับการสำรวจ สถานที่ และไอเทมพื้นฐานได้อย่างมั่นใจ',
    ],
    sections: [
      {
        id: 'eng-01-s1',
        headingThai: '1. หมวดคำศัพท์สถานที่และธรรมชาติ (Places & Nature)',
        headingEnglish: 'Map Vocabulary',
        bodyThai:
          'เมื่อสำรวจแผนที่โลกภาษาอังกฤษ เรามักพบคำนาม (Noun) บอกสถานที่สำคัญ ได้แก่ village (หมู่บ้าน), bridge (สะพาน), river (แม่น้ำ), forest (ป่าไม้) และ academy (สถาบันเรียนรู้) การผูกคำศัพท์กับสิ่งที่เห็นในแผนที่จะช่วยให้จำได้เร็วขึ้นหลายเท่า',
        keyTerms: [
          {term: 'Village / Bridge', meaningThai: 'หมู่บ้าน / สะพาน'},
          {term: 'Forest / River', meaningThai: 'ป่าไม้ / แม่น้ำ'},
        ],
      },
      {
        id: 'eng-01-s2',
        headingThai: '2. คำกริยา (Verbs) และคำคุณศัพท์ (Adjectives)',
        headingEnglish: 'Actions & Descriptions',
        bodyThai:
          'คำกริยา (Verb) บอกการกระทำ เช่น explore (สำรวจ), heal (ฟื้นฟูรักษา), defend (ป้องกัน), learn (เรียนรู้) ส่วนคำคุณศัพท์ (Adjective) ใช้วางหน้าคำนามเพื่อบอกลักษณะ เช่น brave (กล้าหาญ), ancient (โบราณ), wise (ฉลาดรอบรู้)',
        keyTerms: [
          {term: 'Explore (Verb)', meaningThai: 'สำรวจ — ใช้บอกการออกเดินทางค้นหา'},
          {term: 'Ancient (Adjective)', meaningThai: 'เก่าแก่ / โบราณ — เช่น ancient book'},
        ],
        calloutThai: 'โครงสร้างง่าย ๆ: Adjective + Noun เช่น "a wise scholar" (นักปราชญ์ผู้รอบรู้) หรือ "an old bridge" (สะพานเก่าแก่)',
      },
    ],
    examples: [
      {
        id: 'eng-01-ex1',
        titleThai: 'ตัวอย่างที่ 1: การจับคู่คำคุณศัพท์กับคำนาม (Adjective + Noun)',
        scenarioThai: 'ต้องการเขียนวลีว่า "ป่าไม้ที่ปลอดภัย" และ "ดาบที่แข็งแกร่ง" ควรเรียงคำอย่างไร?',
        stepsThai: [
          'หลักไวยากรณ์: ในภาษาอังกฤษ คำคุณศัพท์ (Adjective) ต้องวาง "หน้า" คำนามเสมอ (สลับกับภาษาไทย)',
          'ปลอดภัย (safe) + ป่าไม้ (forest) → safe forest',
          'แข็งแกร่ง (strong) + ดาบ (sword) → strong sword',
        ],
        resultThai: 'คำตอบ: a safe forest / a strong sword',
      },
      {
        id: 'eng-01-ex2',
        titleThai: 'ตัวอย่างที่ 2: การเลือกใช้กริยาให้ตรงสถานการณ์',
        scenarioThai: 'เติมคำกริยาระหว่าง explore, heal หรือ cross ลงในประโยค: "We need to _____ the wooden bridge to reach the academy."',
        stepsThai: [
          'สังเกตกรรมของประโยคคือ "the wooden bridge" (สะพานไม้)',
          'กริยาที่เหมาะสมที่สุดกับสะพานคือ cross (เดินข้าม)',
        ],
        resultThai: 'คำตอบ: We need to cross the wooden bridge to reach the academy.',
      },
    ],
  },
  {
    id: 'eng-02',
    subjectId: 'english',
    order: 2,
    titleThai: 'การทักทายและสนทนากับชาวเมือง',
    titleEnglish: 'Greetings & Village Conversation',
    summaryThai: 'โครงสร้างประโยคทักทาย ขอความช่วยเหลือ และถามทางอย่างสุภาพ',
    durationMinutes: 12,
    xpReward: 50,
    diagramId: 'dialogue-bubble',
    diagramCaptionThai: 'โครงสร้างบทสนทนา: ทักทายสุภาพ (Greeting) → ถามข้อมูล (Wh-Question / Polite Request) → ขอบคุณ (Thanking)',
    learningObjectivesThai: [
      'เลือกใช้คำทักทายตามช่วงเวลาและระดับความสุภาพได้เหมาะสม',
      'ใช้ประโยคถามทางและขอความช่วยเหลือด้วย Could you...? / Where is...? ได้ถูกต้อง',
    ],
    sections: [
      {
        id: 'eng-02-s1',
        headingThai: '1. การทักทายและแนะนำตัว (Greetings & Introduction)',
        headingEnglish: 'Saying Hello Politely',
        bodyThai:
          'สำหรับการสนทนาทั่วไปใช้ "Hello!" หรือ "Good morning/afternoon." หากต้องการแนะนำตัวให้ใช้ "My name is..." หรือ "I am an Archer." และถามอีกฝ่ายกลับด้วย "Nice to meet you!" (ยินดีที่ได้รู้จัก)',
        keyTerms: [
          {term: 'Excuse me', meaningThai: 'ขอโทษนะครับ/คะ — ใช้เกริ่นก่อนถามคนแปลกหน้า'},
          {term: 'Nice to meet you', meaningThai: 'ยินดีที่ได้รู้จัก'},
        ],
      },
      {
        id: 'eng-02-s2',
        headingThai: '2. ประโยคขอความช่วยเหลือและถามทาง',
        headingEnglish: 'Polite Requests & Directions',
        bodyThai:
          'หากต้องการถามสถานที่ ใช้ "Where is the + [สถานที่]?" หรือเพิ่มความสุภาพเป็น "Excuse me, could you tell me where the library is?" และตอบรับคำแนะนำด้วยคำว่า "Thank you very much!" หรือ "I appreciate your help."',
        keyTerms: [
          {term: 'Could you please...?', meaningThai: 'รบกวนช่วย...หน่อยได้ไหมครับ/คะ'},
          {term: 'Go straight / Turn left', meaningThai: 'เดินตรงไป / เลี้ยวซ้าย'},
        ],
        calloutThai: 'มารยาทสำคัญ: เติมคำว่า "please" ท้ายประโยคคำขอ และกล่าว "Thank you" หลังได้รับคำตอบทุกครั้ง',
      },
    ],
    examples: [
      {
        id: 'eng-02-ex1',
        titleThai: 'ตัวอย่างที่ 1: บทสนทนาขอคำแนะนำจาก Elder',
        scenarioThai: 'ผู้เล่นเดินเข้าไปคุยกับผู้อาวุโสเพื่อถามทางไปห้องสมุดของหมู่บ้าน',
        stepsThai: [
          'Player: "Good morning, Elder. Excuse me, where is the Learning Academy?" (สวัสดีตอนเช้าครับ ขอโทษนะครับ สถาบันเรียนรู้อยู่ที่ไหนครับ?)',
          'Elder: "Go straight along the road and cross the wooden bridge." (เดินตรงไปตามถนนแล้วข้ามสะพานไม้นะ)',
          'Player: "Thank you very much for your help!" (ขอบคุณมากสำหรับความช่วยเหลือครับ!)',
        ],
        resultThai: 'ผลลัพธ์: ใช้คำทักทาย Excuse me + Where is + Thank you อย่างสุภาพครบถ้วน',
      },
      {
        id: 'eng-02-ex2',
        titleThai: 'ตัวอย่างที่ 2: การสอบถามราคาจาก Merchant',
        scenarioThai: 'ผู้เล่นต้องการถามราคายาฟื้นฟูและขอซื้อ 1 ขวดอย่างสุภาพ',
        stepsThai: [
          'ถามราคา: "How much is this healing potion?" (ขวดยานี้ราคาเท่าไรครับ?)',
          'ขอซื้ออย่างสุภาพ: "I would like one potion, please." (ขอซื้อ 1 ขวดครับ)',
        ],
        resultThai: 'ผลลัพธ์: ใช้ "How much is..." ถามราคาสิ่งของ 1 ชิ้นได้อย่างถูกต้อง',
      },
    ],
  },
  {
    id: 'eng-03',
    subjectId: 'english',
    order: 3,
    titleThai: 'ไวยากรณ์พื้นฐาน (Parts of Speech & Tenses)',
    titleEnglish: 'Grammar Foundations',
    summaryThai: 'หลักการใช้ประธาน-กริยา (Subject-Verb Agreement) และ Present / Past / Future Tense',
    durationMinutes: 14,
    xpReward: 50,
    diagramId: 'grammar-timeline',
    diagramCaptionThai: 'เส้นเวลากาล (Tense Timeline): Past (อดีตที่จบแล้ว) → Present (ปัจจุบัน/กิจวัตร) → Future (อนาคต)',
    learningObjectivesThai: [
      'ผันกริยาให้สอดคล้องกับประธานเอกพจน์และพหูพจน์ใน Present Simple ได้',
      'เลือกใช้ Past Simple และ Future Simple (will) ให้ตรงกับคำบอกเวลาได้ถูกต้อง',
    ],
    sections: [
      {
        id: 'eng-03-s1',
        headingThai: '1. Present Simple Tense (ปัจจุบันและข้อเท็จจริง)',
        headingEnglish: 'Present Simple & Subject Agreement',
        bodyThai:
          'ใช้เล่าเรื่องที่เป็นจริงเสมอหรือทำเป็นประจำ (เช่น every day, always) กฎเหล็กคือ: ถ้าประธานเป็นเอกพจน์บุรุษที่ 3 (He, She, It, หรือคนเดียว เช่น The mage) กริยาแท้ต้องเติม -s หรือ -es เช่น "She studies science." แต่ถ้าประธานเป็น I, You, We, They ไม่ต้องเติม s',
        keyTerms: [
          {term: 'Singular Subject', meaningThai: 'ประธานเอกพจน์ (1 คน/สิ่ง) → กริยาเติม s/es'},
          {term: 'Plural Subject', meaningThai: 'ประธานพหูพจน์ (หลายคน/สิ่ง) → กริยาไม่เติม s'},
        ],
      },
      {
        id: 'eng-03-s2',
        headingThai: '2. Past Simple (อดีต) และ Future Simple (อนาคต)',
        headingEnglish: 'Yesterday vs Tomorrow',
        bodyThai:
          'Past Simple ใช้กับเหตุการณ์ที่จบไปแล้วในอดีต (มักมีคำว่า yesterday, last week) โดยเปลี่ยนกริยาเป็นช่องที่ 2 (Verb 2) เช่น walk → walked, go → went ส่วน Future Simple ใช้เล่าแผนในอนาคต (tomorrow, next week) ด้วยโครงสร้าง will + กริยาช่องที่ 1 (ไม่ผัน)',
        keyTerms: [
          {term: 'Verb 2 (Past)', meaningThai: 'กริยาช่อง 2 สำหรับเหตุการณ์ในอดีต'},
          {term: 'will + V.1', meaningThai: 'โครงสร้างอนาคต — หลัง will กริยาไม่ต้องเติม s'},
        ],
        calloutThai: 'จุดพลาดบ่อย: หลัง "will" หรือ "did" ให้ใช้กริยาช่อง 1 รูปเดิมเสมอ เช่น "He will learn" (ห้ามเติม s)',
      },
    ],
    examples: [
      {
        id: 'eng-03-ex1',
        titleThai: 'ตัวอย่างที่ 1: ประธานเอกพจน์ใน Present Simple',
        scenarioThai: 'เลือกกริยาที่ถูกต้องในประโยค: "The scholar _____ (read / reads) old scrolls every morning."',
        stepsThai: [
          'ขั้นที่ 1: มีคำบอกเวลา "every morning" แสดงกิจวัตร → ใช้ Present Simple',
          'ขั้นที่ 2: ประธานคือ "The scholar" (1 คน = เอกพจน์) → กริยาต้องเติม -s',
        ],
        resultThai: 'คำตอบ: reads ("The scholar reads old scrolls every morning.")',
      },
      {
        id: 'eng-03-ex2',
        titleThai: 'ตัวอย่างที่ 2: การเปลี่ยนประโยคเป็นอดีตและอนาคต',
        scenarioThai: 'แปลงประโยค "I visit the village." ให้เป็นเรื่องเมื่อวาน (Past) และพรุ่งนี้ (Future)',
        stepsThai: [
          'อดีต (Past Simple): เปลี่ยน visit เป็น Verb 2 → "I visited the village yesterday."',
          'อนาคต (Future Simple): เติม will หน้า visit → "I will visit the village tomorrow."',
        ],
        resultThai: 'คำตอบ: Past ใช้ visited / Future ใช้ will visit',
      },
    ],
  },
  {
    id: 'eng-04',
    subjectId: 'english',
    order: 4,
    titleThai: 'การอ่านจับใจความคัมภีร์โบราณ',
    titleEnglish: 'Reading Comprehension',
    summaryThai: 'เทคนิคหา Main Idea และ Keyword จากบทความสั้นภาษาอังกฤษ',
    durationMinutes: 15,
    xpReward: 60,
    diagramId: 'reading-clue',
    diagramCaptionThai: 'โครงสร้างย่อหน้า: Topic Sentence (ประโยคใจความหลัก) + Supporting Details (รายละเอียดขยายความ)',
    learningObjectivesThai: [
      'แยกแยะใจความสำคัญ (Main Idea) ออกจากรายละเอียดประกอบ (Details) ได้',
      'ใช้เทคนิค Skimming และ Scanning หาคำตอบจากเนื้อเรื่องสั้นได้รวดเร็ว',
    ],
    sections: [
      {
        id: 'eng-04-s1',
        headingThai: '1. Skimming เพื่อหาใจความสำคัญ (Main Idea)',
        headingEnglish: 'Finding the Main Idea',
        bodyThai:
          'Main Idea คือหัวใจหลักของย่อหน้าที่บอกว่าเรื่องนี้พูดถึงอะไร โดยมักซ่อนอยู่ในประโยคแรก (Topic Sentence) หรือประโยคสรุปท้ายย่อหน้า การอ่านแบบ Skimming คือการกวาดสายตาอย่างรวดเร็วเพื่อจับภาพรวมโดยไม่ต้องแปลทุกคำ',
        keyTerms: [
          {term: 'Main Idea', meaningThai: 'ใจความสำคัญหลักของเรื่อง'},
          {term: 'Skimming', meaningThai: 'การอ่านคร่าว ๆ เพื่อจับใจความรวม'},
        ],
      },
      {
        id: 'eng-04-s2',
        headingThai: '2. Scanning เพื่อหาข้อมูลเฉพาะ (Key Details)',
        headingEnglish: 'Looking for Keywords',
        bodyThai:
          'เมื่อคำถามถามหาข้อมูลเฉพาะเจาะจง เช่น ชื่อคน เวลา สถานที่ หรือเหตุผล (Who, Where, When, Why) ให้ใช้เทคนิค Scanning คือมองหาคำสำคัญ (Keyword) จากคำถามในเนื้อเรื่อง แล้วอ่านประโยคใกล้เคียงให้ละเอียด',
        keyTerms: [
          {term: 'Scanning', meaningThai: 'การกวาดตาหาคำเฉพาะหรือตัวเลข'},
          {term: 'Context Clue', meaningThai: 'คำใบ้จากบริบทรอบข้างเพื่อเดาคำศัพท์'},
        ],
        calloutThai: 'ไม่ต้องตกใจหากเจอคำศัพท์ยาก 1-2 คำ ให้ดูประโยคข้างเคียงเพื่อเดาความหมายโดยรวมก่อน',
      },
    ],
    examples: [
      {
        id: 'eng-04-ex1',
        titleThai: 'ตัวอย่างที่ 1: จับใจความจากบันทึกผู้พิทักษ์หมู่บ้าน',
        scenarioThai:
          'อ่านข้อความ: "Every morning, travelers cross the east bridge to reach the Academy. Inside, four guardians teach math, science, English, and logic. Students study together to prepare for future quests." ถาม: ย่อหน้านี้กล่าวถึงอะไรเป็นหลัก?',
        stepsThai: [
          'ประโยคแรกบอกการเดินทางไปยัง Academy',
          'ประโยคที่ 2-3 ขยายว่าข้างในสอน 4 วิชาเพื่อเตรียมพร้อมสำหรับภารกิจ',
          'สรุปภาพรวม: เป็นเรื่องเกี่ยวกับการเรียนรู้ 4 วิชาที่ Academy ของเหล่านักเดินทาง',
        ],
        resultThai: 'คำตอบ (Main Idea): The Academy teaches four core subjects to prepare students for quests.',
      },
      {
        id: 'eng-04-ex2',
        titleThai: 'ตัวอย่างที่ 2: Scanning หาคำตอบเฉพาะจุด',
        scenarioThai: 'จากข้อความเดิม ถามว่า "Where is the bridge located?" (สะพานตั้งอยู่ทางทิศใด?)',
        stepsThai: [
          'ใช้ Keyword คำว่า "bridge" กวาดตาหาในประโยคแรก',
          'พบวลี "cross the east bridge"',
        ],
        resultThai: 'คำตอบ: It is located in the east (the east bridge).',
      },
    ],
  },
];

export const CS_LESSONS: LessonBlueprint[] = [
  {
    id: 'cs-01',
    subjectId: 'computer-science',
    order: 1,
    titleThai: 'แนวคิดเชิงคำนวณและอัลกอริทึม',
    titleEnglish: 'Computational Thinking & Algorithms',
    summaryThai: 'การแบ่งปัญหาใหญ่เป็นขั้นตอนย่อย (Decomposition) และวางลำดับอัลกอริทึม',
    durationMinutes: 10,
    xpReward: 40,
    diagramId: 'algo-flowchart',
    diagramCaptionThai: 'ผังงานอัลกอริทึม (Flowchart): Start → Step-by-Step Process → Decision (Yes/No) → End',
    learningObjectivesThai: [
      'อธิบายองค์ประกอบ 4 ประการของแนวคิดเชิงคำนวณ (Computational Thinking) ได้',
      'เรียงลำดับขั้นตอนวิธีแก้ปัญหา (Algorithm) ที่ชัดเจนและไม่กำกวมได้',
    ],
    sections: [
      {
        id: 'cs-01-s1',
        headingThai: '1. แนวคิดเชิงคำนวณ 4 องค์ประกอบหลัก',
        headingEnglish: '4 Pillars of Computational Thinking',
        bodyThai:
          'ก่อนเขียนโค้ด นักพัฒนาจะใช้แนวคิด 4 ขั้นตอน: 1) Decomposition แตกปัญหาใหญ่เป็นปัญหาย่อย 2) Pattern Recognition หารูปแบบที่ซ้ำกัน 3) Abstraction คัดเฉพาะสาระสำคัญและตัดรายละเอียดที่ไม่จำเป็นออก 4) Algorithm ออกแบบลำดับขั้นตอนแก้ปัญหาทีละขั้น',
        keyTerms: [
          {term: 'Decomposition', meaningThai: 'การแตกปัญหาใหญ่ให้เป็นส่วนย่อยที่จัดการง่าย'},
          {term: 'Abstraction', meaningThai: 'การคัดเลือกเฉพาะข้อมูลสำคัญมาพิจารณา'},
        ],
      },
      {
        id: 'cs-01-s2',
        headingThai: '2. อัลกอริทึม (Algorithm) ที่ดีเป็นอย่างไร',
        headingEnglish: 'Clear Step-by-Step Rules',
        bodyThai:
          'Algorithm คือชุดคำสั่งที่เป็นลำดับขั้นตอนชัดเจน ตั้งแต่จุดเริ่มต้น (Start) จนถึงจุดสิ้นสุด (End) คอมพิวเตอร์ทำตามคำสั่งอย่างซื่อสัตย์ หากลำดับสลับกันเพียงขั้นเดียว ผลลัพธ์อาจผิดพลาดทันที เช่น ต้องเดินข้ามสะพานให้ถึงฝั่งก่อน จึงจะคุยกับ Scholar ได้',
        keyTerms: [
          {term: 'Algorithm', meaningThai: 'ลำดับขั้นตอนวิธีแก้ปัญหาที่ชัดเจนและทำซ้ำได้'},
          {term: 'Flowchart', meaningThai: 'แผนภาพสัญลักษณ์แสดงลำดับการทำงานของโปรแกรม'},
        ],
        calloutThai: 'หลักจำ: คำสั่งทุกข้อต้อง "ไม่กำกวม" และมีทางจบ (Finite steps) เสมอ',
      },
    ],
    examples: [
      {
        id: 'cs-01-ex1',
        titleThai: 'ตัวอย่างที่ 1: แตกปัญหาระบบเดินใน Pixel World (Decomposition)',
        scenarioThai: 'ต้องการสร้างระบบเดินของตัวละครในแผนที่ 2D เราจะแบ่งงานใหญ่นี้ออกเป็นส่วนย่อยอย่างไร?',
        stepsThai: [
          'ส่วนย่อย 1: รับคำสั่งจากคีย์บอร์ดหรือ D-pad (Input)',
          'ส่วนย่อย 2: คำนวณตำแหน่ง X, Y ถัดไป (Movement Calculation)',
          'ส่วนย่อย 3: ตรวจสอบการชนกับต้นไม้และแม่น้ำ (Collision Check)',
          'ส่วนย่อย 4: อัปเดตตำแหน่งภาพตัวละครและกล้อง (Render & Camera)',
        ],
        resultThai: 'ผลลัพธ์: งานใหญ่ถูกแบ่งเป็น 4 โมดูลย่อยที่พัฒนาและแก้ไขได้ง่าย',
      },
      {
        id: 'cs-01-ex2',
        titleThai: 'ตัวอย่างที่ 2: อัลกอริทึมเข้าประตูสถาบัน',
        scenarioThai: 'เขียนลำดับขั้นตอนให้ตัวละครเดินจากพิกัด (9, 9) ไปยังจุดหมาย (9, 6) ที่มีแอ่งน้ำขวางอยู่ทางขวา',
        stepsThai: [
          '1. Start: เริ่มที่ตำแหน่ง (9, 9)',
          '2. ตรวจสอบช่องด้านบน (9, 8) ว่าเดินผ่านได้หรือไม่ (ไม่ชนสิ่งกีดขวาง)',
          '3. เดินขึ้นด้านบนทีละ 1 ช่อง ทำซ้ำ 3 ครั้ง จน Y ลดจาก 9 → 8 → 7 → 6',
          '4. End: หยุดเดินเมื่อถึงพิกัด (9, 6)',
        ],
        resultThai: 'ผลลัพธ์: เดินถึงเป้าหมายได้โดยไม่ตกแม่น้ำ',
      },
    ],
  },
  {
    id: 'cs-02',
    subjectId: 'computer-science',
    order: 2,
    titleThai: 'ตัวแปร ชนิดข้อมูล และโอเปอเรเตอร์',
    titleEnglish: 'Variables & Data Types',
    summaryThai: 'เข้าใจการจัดเก็บค่า HP, ชื่อผู้เล่น และสถานะผ่านตัวแปรและชนิดข้อมูล',
    durationMinutes: 12,
    xpReward: 50,
    diagramId: 'memory-boxes',
    diagramCaptionThai: 'กล่องเก็บข้อมูลในหน่วยความจำ (Variables): แต่ละกล่องมีชื่อตัวแปร ชนิดข้อมูล (Type) และค่าที่เก็บ',
    learningObjectivesThai: [
      'ตั้งชื่อและเลือกชนิดข้อมูลพื้นฐาน String, Number และ Boolean ให้เหมาะกับงานได้',
      'แยกความแตกต่างระหว่างเครื่องหมายกำหนดค่า (=) กับเครื่องหมายเปรียบเทียบ (===) ได้',
    ],
    sections: [
      {
        id: 'cs-02-s1',
        headingThai: '1. ตัวแปร (Variable) และชนิดข้อมูลหลัก 3 แบบ',
        headingEnglish: 'String, Number, Boolean',
        bodyThai:
          'ตัวแปร (Variable) เปรียบเสมือนกล่องเก็บข้อมูลที่มีป้ายชื่อติดไว้ ใน TypeScript/JavaScript ชนิดข้อมูลหลักที่ใช้บ่อยมี 3 แบบ คือ 1) string (ข้อความ อยู่ในเครื่องหมายคำพูด เช่น "Mage") 2) number (ตัวเลขคำนวณได้ เช่น 120) และ 3) boolean (ค่าความจริง มีแค่ true หรือ false)',
        keyTerms: [
          {term: 'string', meaningThai: 'ชนิดข้อมูลข้อความ เช่น ชื่อผู้เล่น'},
          {term: 'number', meaningThai: 'ชนิดข้อมูลตัวเลข เช่น level, hp, xp'},
          {term: 'boolean', meaningThai: 'ค่าตรรกะ จริง (true) หรือ เท็จ (false)'},
        ],
      },
      {
        id: 'cs-02-s2',
        headingThai: '2. โอเปอเรเตอร์ (Operators) คำนวณและเปรียบเทียบ',
        headingEnglish: 'Assignment vs Comparison',
        bodyThai:
          'เครื่องหมาย = ใช้เก็บค่าลงกล่อง (เช่น let hp = 100) ส่วนเครื่องหมายเปรียบเทียบใช้ตรวจเงื่อนไข เช่น > (มากกว่า), <= (น้อยกว่าหรือเท่ากับ) และ === (เท่ากันทุกประการ) ซึ่งผลลัพธ์ของการเปรียบเทียบจะได้เป็น boolean (true/false) เสมอ',
        keyTerms: [
          {term: 'Operator', meaningThai: 'ตัวดำเนินการทางคณิตศาสตร์ (+ - * /) หรือเปรียบเทียบ (=== > <)'},
        ],
        calloutThai: 'ระวังสับสน: "100" (มีเครื่องหมายคำพูด) เป็น string ส่วน 100 (ไม่มีคำพูด) เป็น number ที่บวกลบได้',
      },
    ],
    examples: [
      {
        id: 'cs-02-ex1',
        titleThai: 'ตัวอย่างที่ 1: กำหนดชนิดข้อมูลสถานะตัวละคร RPG',
        scenarioThai: 'เลือกชนิดข้อมูลที่เหมาะสมสำหรับข้อมูล 3 รายการ: callsign = "Aegis", level = 2, isQuestDone = false',
        stepsThai: [
          'callsign เก็บตัวอักษร "Aegis" → ใช้ชนิดข้อมูล string',
          'level เก็บตัวเลขจำนวนเต็ม 2 → ใช้ชนิดข้อมูล number',
          'isQuestDone เก็บสถานะสำเร็จหรือยัง (false) → ใช้ชนิดข้อมูล boolean',
        ],
        resultThai: 'สรุป: string / number / boolean ตามลักษณะของข้อมูลแต่ละตัว',
      },
      {
        id: 'cs-02-ex2',
        titleThai: 'ตัวอย่างที่ 2: อัปเดตค่าตัวแปร EXP หลังจบภารกิจ',
        scenarioThai: 'กำหนดเดิม let xp = 80; ต่อมาผู้เล่นได้รับโบนัส +40 แล้วตรวจว่า xp >= 100 หรือไม่',
        stepsThai: [
          'ขั้นที่ 1: อัปเดตค่าตัวแปร → xp = xp + 40; (นำค่าเดิม 80 + 40 = 120 เก็บกลับใน xp)',
          'ขั้นที่ 2: เปรียบเทียบเงื่อนไข → 120 >= 100 ให้ค่าความจริงเป็น true',
        ],
        resultThai: 'ผลลัพธ์: ค่า xp ใหม่คือ 120 และเงื่อนไขเป็น true (พร้อมเลื่อนระดับ)',
      },
    ],
  },
  {
    id: 'cs-03',
    subjectId: 'computer-science',
    order: 3,
    titleThai: 'เงื่อนไข If/Else และการวนซ้ำ Loops',
    titleEnglish: 'Control Flow & Loops',
    summaryThai: 'ควบคุมทางแยกตัดสินใจของเกมด้วย if/else และทำงานซ้ำอย่างมีประสิทธิภาพด้วย Loops',
    durationMinutes: 14,
    xpReward: 50,
    diagramId: 'branch-loop',
    diagramCaptionThai: 'การควบคุมทิศทางโปรแกรม: เงื่อนไข If/Else (แยกสองทาง) และ Loop (วนทำซ้ำจนกว่าเงื่อนไขจะเท็จ)',
    learningObjectivesThai: [
      'เขียนตรรกะตัดสินใจแบบทางเลือก if / else if / else ได้ถูกต้อง',
      'เข้าใจการทำงานของการวนซ้ำ (Loop) และป้องกันปัญหาลูปไม่รู้จบ (Infinite Loop)',
    ],
    sections: [
      {
        id: 'cs-03-s1',
        headingThai: '1. เงื่อนไขทางเลือก (Conditional If / Else)',
        headingEnglish: 'Branching Logic',
        bodyThai:
          'คำสั่ง if/else ช่วยให้โปรแกรมตัดสินใจเลือกทำคนละอย่างตามสถานการณ์ เช่น ในเกม RPG: "ถ้า (if) ช่องข้างหน้าเป็นแม่น้ำ → ห้ามเดินข้าม มิฉะนั้น (else) → อนุญาตให้เดินได้" สามารถเชื่อมหลายเงื่อนไขได้ด้วย && (AND: ต้องจริงทั้งหมด) และ || (OR: จริงอย่างน้อยหนึ่งข้อ)',
        keyTerms: [
          {term: 'if / else', meaningThai: 'คำสั่งตรวจสอบเงื่อนไข ถ้าจริงทำอย่างหนึ่ง ถ้าเท็จทำอีกอย่าง'},
          {term: '&& / ||', meaningThai: 'ตัวเชื่อมตรรกะ AND (และ) / OR (หรือ)'},
        ],
      },
      {
        id: 'cs-03-s2',
        headingThai: '2. การวนซ้ำ (Loops: for / while)',
        headingEnglish: 'Repeating Tasks Efficiently',
        bodyThai:
          'แทนที่จะเขียนคำสั่งเดิมซ้ำ 20 บรรทัด เราใช้ Loop เพื่อสั่งให้ทำงานวนซ้ำ เช่น for loop สำหรับจำนวนรอบที่รู้แน่นอน (เช่น วาดแผนที่ 24 ช่อง × 18 แถว) หรือ while loop สำหรับทำซ้ำตราบใดที่เงื่อนไขยังเป็นจริง โดยต้องมีจุดเปลี่ยนแปลงให้เงื่อนไขเป็นเท็จได้ มิฉะนั้นจะเกิด Infinite Loop (โปรแกรมค้าง)',
        keyTerms: [
          {term: 'Iteration', meaningThai: 'การทำงานหนึ่งรอบภายในลูป'},
          {term: 'Infinite Loop', meaningThai: 'ลูปที่ไม่มีทางออก ทำให้โปรแกรมค้าง'},
        ],
        calloutThai: 'กฎเหล็กของลูป: เช็กเสมอว่าตัวแปรนับรอบมีการเพิ่มหรือลดค่าเพื่อมุ่งหน้าสู่จุดหยุดลูปแล้วหรือยัง',
      },
    ],
    examples: [
      {
        id: 'cs-03-ex1',
        titleThai: 'ตัวอย่างที่ 1: ตรวจสอบการข้ามแม่น้ำด้วย If / Else',
        scenarioThai: 'ตรวจสอบไทล์ (tile) ที่ตัวละครกำลังจะเดินเข้าไป: กรณีที่ 1 tile = "water", กรณีที่ 2 tile = "bridge"',
        stepsThai: [
          'เขียนเงื่อนไข: if (tile === "water") { return "เดินลงน้ำไม่ได้"; } else { return "เดินผ่านได้"; }',
          'กรณีที่ 1: "water" === "water" เป็นจริง → แสดงข้อความ "เดินลงน้ำไม่ได้"',
          'กรณีที่ 2: "bridge" === "water" เป็นเท็จ → เข้ากิ่ง else → "เดินผ่านได้"',
        ],
        resultThai: 'ผลลัพธ์: ตัวละครข้ามแม่น้ำได้เฉพาะบริเวณสะพานตามต้องการ',
      },
      {
        id: 'cs-03-ex2',
        titleThai: 'ตัวอย่างที่ 2: นับคะแนนรวมด้วย For Loop',
        scenarioThai: 'คำนวณผลรวมค่าประสบการณ์: let total = 0; for (let i = 1; i <= 3; i++) { total += i * 10; } จงหาค่า total สุดท้าย',
        stepsThai: [
          'รอบที่ 1 (i = 1): total = 0 + (1 × 10) = 10',
          'รอบที่ 2 (i = 2): total = 10 + (2 × 10) = 30',
          'รอบที่ 3 (i = 3): total = 30 + (3 × 10) = 60 จากนั้น i = 4 ทำให้ i <= 3 เป็นเท็จ จึงออกจากลูป',
        ],
        resultThai: 'คำตอบ: ค่า total สุดท้ายคือ 60',
      },
    ],
  },
  {
    id: 'cs-04',
    subjectId: 'computer-science',
    order: 4,
    titleThai: 'โครงสร้างข้อมูลเบื้องต้น (Arrays & Objects)',
    titleEnglish: 'Arrays & Objects in RPGs',
    summaryThai: 'การจัดเก็บข้อมูลชุดด้วย Array (ดัชนีเริ่มที่ 0) และข้อมูลมีคุณสมบัติด้วย Object',
    durationMinutes: 15,
    xpReward: 60,
    diagramId: 'array-grid',
    diagramCaptionThai: 'เปรียบเทียบ Array (เข้าถึงด้วยดัชนี Index 0, 1, 2...) กับ Object (เข้าถึงด้วยชื่อ Key: Value)',
    learningObjectivesThai: [
      'เข้าถึงข้อมูลใน Array ด้วยเลขดัชนี (Zero-based Index) ได้ถูกต้อง',
      'ออกแบบและอ่านค่าคุณสมบัติภายใน Object (Key-Value Pair) ได้',
    ],
    sections: [
      {
        id: 'cs-04-s1',
        headingThai: '1. Array — รายการข้อมูลเรียงตามลำดับดัชนี',
        headingEnglish: 'Zero-Based Indexing',
        bodyThai:
          'Array คือโครงสร้างที่เก็บข้อมูลหลายตัวเรียงต่อกันในตัวแปรเดียว เช่น const items = ["Potion", "Shield", "Scroll"] สิ่งสำคัญที่สุดคือคอมพิวเตอร์เริ่มนับตำแหน่งแรก (Index) ที่เลข 0 เสมอ ดังนั้น items[0] คือ "Potion" และ items.length คือจำนวนสมาชิกทั้งหมด (3)',
        keyTerms: [
          {term: 'Array', meaningThai: 'ชุดข้อมูลเรียงลำดับในเครื่องหมาย [ ... ]'},
          {term: 'Index', meaningThai: 'เลขตำแหน่งของสมาชิก เริ่มนับจาก 0 เสมอ'},
        ],
      },
      {
        id: 'cs-04-s2',
        headingThai: '2. Object — เก็บข้อมูลแบบคู่ชื่อและค่า (Key-Value)',
        headingEnglish: 'Structured Properties',
        bodyThai:
          'Object เหมาะสำหรับเก็บข้อมูลของสิ่งหนึ่งสิ่งที่มีรายละเอียดหลายด้าน เช่น ข้อมูลตัวละคร { name: "Kael", classId: "archer", hp: 110 } เราสามารถดึงค่ามาใช้ด้วยจุด (Dot Notation) เช่น hero.hp ซึ่งจะอ่านเข้าใจง่ายกว่าการจำเลข Index',
        keyTerms: [
          {term: 'Object', meaningThai: 'กลุ่มข้อมูลแบบคู่ Key: Value ในเครื่องหมาย { ... }'},
          {term: 'Property', meaningThai: 'คุณสมบัติย่อยแต่ละคู่ภายใน Object'},
        ],
        calloutThai: 'ในโปรเจกต์ EduSpace RPG แผนที่หมู่บ้าน 2D เก็บเป็น Array ซ้อน Array (2D Grid) ส่วนข้อมูลฮีโร่เก็บเป็น Object!',
      },
    ],
    examples: [
      {
        id: 'cs-04-ex1',
        titleThai: 'ตัวอย่างที่ 1: ดึงชื่อวิชาจาก Array ด้วย Index',
        scenarioThai: 'กำหนด const subjects = ["Math", "Science", "English", "CS"]; ค่าของ subjects[2] และ subjects.length คืออะไร?',
        stepsThai: [
          'ไล่ตำแหน่ง Index: [0]="Math", [1]="Science", [2]="English", [3]="CS"',
          'ดังนั้น subjects[2] คือสมาชิกตัวที่ 3 → "English"',
          'จำนวนสมาชิกทั้งหมด (subjects.length) มี 4 ตัว → 4',
        ],
        resultThai: 'คำตอบ: subjects[2] = "English" และ length = 4',
      },
      {
        id: 'cs-04-ex2',
        titleThai: 'ตัวอย่างที่ 2: อ่านและรวมค่าจาก Array ของ Object',
        scenarioThai: 'มีข้อมูลตัวละคร const hero = { callsign: "Nova", hp: 90, mp: 140 }; จงหาข้อความสรุปจาก hero.callsign และ hero.hp + hero.mp',
        stepsThai: [
          'ดึงชื่อด้วย Dot Notation: hero.callsign → "Nova"',
          'คำนวณผลรวมพลัง: hero.hp + hero.mp = 90 + 140 = 230',
        ],
        resultThai: 'คำตอบ: ตัวละครชื่อ "Nova" มีพลังรวม 230 หน่วย',
      },
    ],
  },
];
