import {ChevronRight} from 'lucide-react';
import {useState} from 'react';
import {
  BOSS_PREVIEW,
  CHARACTER_CLASSES,
  LEVEL_PROGRESSION_TIERS,
  SAMPLE_MINI_QUESTIONS,
} from '../data/landingData';
import type {AdventurerProfile, CharacterClassId} from '../types/rpg';
import {PixelBookSprite, PixelCrystalSprite, PixelImage} from './PixelArtIcons';

interface GameSystemsSectionProps {
  profile: AdventurerProfile;
  onSelectClass: (classId: CharacterClassId) => void;
  onSolveSampleQuestion: (questionId: string, xpReward: number, isCorrect: boolean) => void;
  onPlayClick: () => void;
}

export function GameSystemsSection({
  profile,
  onSelectClass,
  onSolveSampleQuestion,
  onPlayClick,
}: GameSystemsSectionProps) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [simLevelIdx, setSimLevelIdx] = useState(1);
  const [questTab, setQuestTab] = useState<'boss' | 'daily'>('boss');

  const activeClass =
    CHARACTER_CLASSES.find((c) => c.id === profile.selectedClass) ?? CHARACTER_CLASSES[0];
  const currentQuestion = SAMPLE_MINI_QUESTIONS[questionIdx];
  const isAlreadySolved = profile.solvedQuestionIds.includes(currentQuestion.id);

  const MILESTONE_LEVELS = [1, 5, 10, 20, 30, 40, 50];
  const milestoneTiers = LEVEL_PROGRESSION_TIERS.filter((t) =>
    MILESTONE_LEVELS.includes(t.level),
  );
  const safeTierIdx = Math.min(simLevelIdx, Math.max(0, milestoneTiers.length - 1));
  const activeTier = milestoneTiers[safeTierIdx] ?? LEVEL_PROGRESSION_TIERS[0];
  const maxTierXp = milestoneTiers[milestoneTiers.length - 1]?.requiredXp ?? 24500;
  const barPercent =
    activeTier.level >= 50
      ? 100
      : Math.max(8, Math.min(100, Math.round((activeTier.requiredXp / maxTierXp) * 100)));

  const handleCycleClass = () => {
    const idx = CHARACTER_CLASSES.findIndex((c) => c.id === profile.selectedClass);
    const nextClass = CHARACTER_CLASSES[(idx + 1) % CHARACTER_CLASSES.length];
    onSelectClass(nextClass.id);
  };

  const handleAnswerChoice = (choiceIdx: number) => {
    setSelectedChoice(choiceIdx);
    const isCorrect = choiceIdx === currentQuestion.correctIndex;
    onSolveSampleQuestion(currentQuestion.id, currentQuestion.xpReward, isCorrect);
  };

  const handleNextQuestion = () => {
    onPlayClick();
    setSelectedChoice(null);
    setQuestionIdx((prev) => (prev + 1) % SAMPLE_MINI_QUESTIONS.length);
  };

  return (
    <section id="systems" className="py-12 sm:py-16 border-t-[3px] border-[#1F264A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Learning-RPG Loop Explanation */}
        <div className="max-w-3xl">
          <p className="font-pixel text-xs sm:text-sm text-[#F5B82E] mb-2">
            CORE GAMEPLAY SYSTEMS
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white [text-wrap:balance]">
            ระบบเกมผสานการเรียนรู้ในโลกแฟนตาซี
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#C8D0F0] leading-relaxed">
            ทุกกิจกรรมใน EduSpace RPG เชื่อมโยงการเรียนเข้ากับความก้าวหน้าของตัวละคร ตั้งแต่การเลือกสายอาชีพ การจบบทเรียนเพื่อรับ XP ไปจนถึงการอัปเลเวลเพื่อท้าทายบอสประจำด่าน
          </p>
        </div>

        {/* Clean Horizontal RPG Loop Sequence */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
          <div className="pixel-frame p-3.5 bg-[#131832]">
            <span className="font-pixel text-[#38BDF8] block mb-1">01. LEARN</span>
            <span className="text-[#E2E8FF]">เรียนบทเรียนสั้นและตอบควิซ</span>
          </div>
          <div className="pixel-frame p-3.5 bg-[#131832]">
            <span className="font-pixel text-[#2EE59D] block mb-1">02. EARN XP</span>
            <span className="text-[#E2E8FF]">รับค่าประสบการณ์และไอเทม</span>
          </div>
          <div className="pixel-frame p-3.5 bg-[#131832]">
            <span className="font-pixel text-[#F5B82E] block mb-1">03. LEVEL UP</span>
            <span className="text-[#E2E8FF]">ปลดล็อกสกิลและอัปค่าพลัง</span>
          </div>
          <div className="pixel-frame p-3.5 bg-[#131832]">
            <span className="font-pixel text-[#F472B6] block mb-1">04. BOSS RAID</span>
            <span className="text-[#E2E8FF]">พิชิตภารกิจและบอสประจำด่าน</span>
          </div>
        </div>

        {/* 4 Required Feature Showcase Cards: Character, Learning, Level System, Quest & Boss */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Character System */}
          <article className="pixel-frame p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-pixel text-xs text-[#38BDF8]">01 · CHARACTER</span>
                  <h3 className="mt-1 text-xl sm:text-2xl font-bold text-white">
                    ระบบตัวละครและสายอาชีพ
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleCycleClass}
                  className="pixel-btn-secondary font-pixel text-[11px] px-3 py-2 min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  สลับอาชีพ
                </button>
              </div>

              <p className="mt-2.5 text-sm text-[#C8D0F0] leading-relaxed">
                เลือกเล่นได้ 4 สายอาชีพหลัก ได้แก่ Mage, Warrior, Archer และ Healer แต่ละอาชีพมีค่าพลังพื้นฐานและโบนัสการเรียนรู้ที่แตกต่างกัน
              </p>

              {/* Character Preview Stage */}
              <div className="mt-5 p-4 bg-[#0E1226] border-2 border-[#2C3566] flex flex-col sm:flex-row items-center gap-4">
                <div className="w-28 h-28 sm:w-32 sm:h-32 border-2 border-[#3C4678] bg-[#141833] shrink-0 overflow-hidden">
                  <PixelImage
                    src={activeClass.imageSrc}
                    alt={`ตัวละคร ${activeClass.englishName}`}
                    fallbackLabel={activeClass.englishName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="w-full min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-pixel text-base font-bold"
                      style={{color: activeClass.accentHex}}
                    >
                      {activeClass.englishName}
                    </span>
                    <span className="font-pixel text-xs text-[#9AA6D6] tabular-nums">
                      HP {activeClass.stats.hp} · MP {activeClass.stats.mp}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    {activeClass.thaiTitle}
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#C8D0F0] leading-relaxed">
                    {activeClass.learningPerk}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#262E59] flex items-center justify-between gap-3">
              <span className="text-xs text-[#9AA6D6]">
                4 อาชีพเริ่มต้น · Mage / Warrior / Archer / Healer
              </span>
              <a
                href="#classes"
                onClick={onPlayClick}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#F5B82E] hover:underline whitespace-nowrap shrink-0 py-2 min-h-[44px]"
              >
                <span>ดูรายละเอียดอาชีพ</span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </article>

          {/* Card 2: Learning System (Interactive Sample Quiz) */}
          <article className="pixel-frame p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 bg-[#0E1226] border-2 border-[#2C3566] flex items-center justify-center shrink-0">
                    <PixelBookSprite className="w-10 h-10" />
                  </div>
                  <div>
                    <span className="font-pixel text-xs text-[#2EE59D]">02 · LEARNING</span>
                    <h3 className="mt-1 text-xl sm:text-2xl font-bold text-white">
                      บทเรียนและแบบทดสอบโต้ตอบ
                    </h3>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-sm text-[#C8D0F0] leading-relaxed">
                เนื้อหาการเรียนรู้ถูกแบ่งเป็นด่านย่อยที่เข้าใจง่าย ทดลองตอบคำถามตัวอย่างด้านล่างเพื่อรับ Preview XP สะสมไว้ล่วงหน้าได้ทันที
              </p>

              {/* Interactive Mini-Quiz Box */}
              <div className="mt-4 p-4 bg-[#0E1226] border-2 border-[#2C3566]">
                <div className="flex items-center justify-between gap-2 text-xs text-[#9AA6D6]">
                  <span>หมวด: {currentQuestion.subject}</span>
                  <span className="font-pixel text-[#2EE59D] tabular-nums">
                    +{currentQuestion.xpReward} XP
                  </span>
                </div>
                <p className="mt-2 text-sm font-medium text-white leading-relaxed">
                  {currentQuestion.questionThai}
                </p>

                <div className="mt-3 space-y-2">
                  {currentQuestion.choices.map((choice, idx) => {
                    const isPicked = selectedChoice === idx;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    let btnStyle =
                      'bg-[#171D3B] border-[#354073] text-[#E2E8FF] hover:border-[#F5B82E]';
                    if (selectedChoice !== null) {
                      if (isCorrect) {
                        btnStyle = 'bg-[#0E3A2B] border-[#2EE59D] text-[#A7F3D0]';
                      } else if (isPicked) {
                        btnStyle = 'bg-[#3D151B] border-[#EF4444] text-[#FECACA]';
                      }
                    }

                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => handleAnswerChoice(idx)}
                        className={`w-full text-left px-3.5 py-2.5 min-h-[44px] border-2 text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                      >
                        <span>
                          <span className="font-pixel text-xs mr-2 opacity-80">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {choice}
                        </span>
                        {selectedChoice !== null && isCorrect && (
                          <span className="font-pixel text-[11px] text-[#2EE59D] shrink-0">
                            CORRECT
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedChoice !== null && (
                  <div className="mt-3 pt-3 border-t border-[#262E59] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p className="text-xs text-[#D6DDF8] leading-relaxed">
                      {currentQuestion.explanationThai}
                      {isAlreadySolved && ' (บันทึก XP แล้ว)'}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="pixel-btn-secondary font-pixel text-[11px] px-3 py-2 min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      ข้อถัดไป
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[#262E59] flex items-center justify-between text-xs text-[#9AA6D6]">
              <span>ทดสอบจริง · บันทึกผลใน LocalStorage</span>
              <span className="font-pixel text-[#F5B82E] tabular-nums">
                XP สะสม: {profile.previewXp}
              </span>
            </div>
          </article>

          {/* Card 3: Level System (Interactive XP & Level Curve Explorer) */}
          <article className="pixel-frame p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 bg-[#0E1226] border-2 border-[#2C3566] flex items-center justify-center shrink-0">
                    <PixelCrystalSprite className="w-10 h-10" />
                  </div>
                  <div>
                    <span className="font-pixel text-xs text-[#F5B82E]">03 · LEVEL SYSTEM</span>
                    <h3 className="mt-1 text-xl sm:text-2xl font-bold text-white">
                      ระบบสะสม XP และอัปเลเวล
                    </h3>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-sm text-[#C8D0F0] leading-relaxed">
                ทุกคำตอบที่ถูกต้องและภารกิจที่สำเร็จจะเพิ่มค่าประสบการณ์ (XP) เพื่อเลื่อนระดับ Rank ปลดล็อกสกิลเฉพาะสายอาชีพ และเพิ่มขีดจำกัดพลังของตัวละคร
              </p>

              {/* Interactive Level Tier Stepper */}
              <div className="mt-5 p-4 bg-[#0E1226] border-2 border-[#2C3566]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs text-[#9AA6D6]">ทดลองดูระดับเลเวล</span>
                  <span className="font-pixel text-sm text-[#F5B82E] tabular-nums">
                    LV.{activeTier.level} · {activeTier.rankTitle}
                  </span>
                </div>

                {/* Segmented Milestone Level Selector (LV.1 - LV.50) */}
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 mb-4">
                  {milestoneTiers.map((tier, idx) => {
                    const isCurrent = idx === safeTierIdx;
                    return (
                      <button
                        key={tier.level}
                        type="button"
                        onClick={() => {
                          onPlayClick();
                          setSimLevelIdx(idx);
                        }}
                        className={`py-2.5 min-h-[44px] font-pixel text-xs border-2 transition-colors cursor-pointer tabular-nums ${
                          isCurrent
                            ? 'bg-[#F5B82E] text-[#0D1021] border-[#FFE48F] font-bold'
                            : 'bg-[#171D3B] text-[#C8D0F0] border-[#354073] hover:border-[#F5B82E]'
                        }`}
                      >
                        LV.{tier.level}
                      </button>
                    );
                  })}
                </div>

                {/* Pixel XP Gauge */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#C8D0F0]">XP ขั้นต่ำที่ต้องการ</span>
                    <span className="font-pixel text-[#2EE59D] tabular-nums">
                      {activeTier.requiredXp} XP
                    </span>
                  </div>
                  <div className="pixel-bar-track h-5 p-0.5">
                    <div
                      className="h-full bg-[#2EE59D] transition-all duration-200"
                      style={{width: `${barPercent}%`}}
                    />
                  </div>
                  <p className="pt-1.5 text-xs sm:text-sm text-[#E2E8FF]">
                    {activeTier.unlockNote}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#262E59] flex items-center justify-between text-xs text-[#9AA6D6]">
              <span>LV.1 → LV.50 · สูตร Current LV × 20 EXP</span>
              <span className="font-pixel text-[#2EE59D] tabular-nums">
                {profile.previewXp} XP (Preview)
              </span>
            </div>
          </article>

          {/* Card 4: Quest & Boss System */}
          <article className="pixel-frame p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-pixel text-xs text-[#F472B6]">04 · QUEST &amp; BOSS</span>
                  <h3 className="mt-1 text-xl sm:text-2xl font-bold text-white">
                    ภารกิจประจำวันและบอสประจำด่าน
                  </h3>
                </div>

                {/* Interactive Mode Toggle */}
                <div className="flex items-center border-2 border-[#354073] bg-[#0E1226] p-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      setQuestTab('boss');
                    }}
                    className={`px-3 py-1.5 min-h-[40px] font-pixel text-[11px] cursor-pointer transition-colors ${
                      questTab === 'boss'
                        ? 'bg-[#F5B82E] text-[#0D1021] font-bold'
                        : 'text-[#C8D0F0] hover:text-white'
                    }`}
                  >
                    BOSS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      setQuestTab('daily');
                    }}
                    className={`px-3 py-1.5 min-h-[40px] font-pixel text-[11px] cursor-pointer transition-colors ${
                      questTab === 'daily'
                        ? 'bg-[#2EE59D] text-[#0D1021] font-bold'
                        : 'text-[#C8D0F0] hover:text-white'
                    }`}
                  >
                    QUEST
                  </button>
                </div>
              </div>

              {questTab === 'boss' ? (
                <div className="mt-4">
                  <div className="relative aspect-[16/10] w-full border-2 border-[#3C4678] bg-[#0E1226] overflow-hidden">
                    <PixelImage
                      src={BOSS_PREVIEW.imageSrc}
                      alt={`บอส ${BOSS_PREVIEW.thaiName}`}
                      fallbackLabel={BOSS_PREVIEW.englishName}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#0D1021]/95 via-[#0D1021]/25 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-pixel text-xs text-[#F5B82E]">
                          {BOSS_PREVIEW.englishName}
                        </span>
                        <span className="font-pixel text-xs text-[#EF4444] tabular-nums">
                          HP {BOSS_PREVIEW.bossHp}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {BOSS_PREVIEW.thaiName} · {BOSS_PREVIEW.stageName}
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-[#C8D0F0] leading-relaxed">
                    {BOSS_PREVIEW.mechanicSummary}
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  <div className="p-3.5 bg-[#0E1226] border-2 border-[#2C3566]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-pixel text-[#2EE59D]">DAILY QUEST</span>
                      <span className="font-pixel text-[#F5B82E] tabular-nums">+120 XP</span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      พิชิตบทเรียนประจำวันครบ 2 บท
                    </div>
                    <p className="mt-1 text-xs text-[#C8D0F0]">
                      รับโบนัสเหรียญทองและน้ำยาฟื้นฟูพลังสำหรับเตรียมตัวเข้าดันเจี้ยนบอส
                    </p>
                  </div>

                  <div className="p-3.5 bg-[#0E1226] border-2 border-[#2C3566]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-pixel text-[#38BDF8]">MAIN STORY QUEST</span>
                      <span className="font-pixel text-[#F5B82E] tabular-nums">+350 XP</span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      ปลดผนึกวิหารลอยฟ้าบทที่ 1
                    </div>
                    <p className="mt-1 text-xs text-[#C8D0F0]">
                      ผ่านแบบทดสอบประจำบทเพื่อเปิดประตูสู่ห้องบอส {BOSS_PREVIEW.thaiName}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-[#262E59] flex items-center justify-between text-xs text-[#9AA6D6]">
              <span>รางวัลบอส: {BOSS_PREVIEW.rewardItem}</span>
              <span className="font-pixel text-[#F5B82E] tabular-nums">
                +{BOSS_PREVIEW.rewardXp} XP
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
