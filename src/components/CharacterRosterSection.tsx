import {CHARACTER_CLASSES} from '../data/landingData';
import type {CharacterClassId, CharacterClassInfo} from '../types/rpg';
import {PixelImage} from './PixelArtIcons';

interface CharacterRosterSectionProps {
  selectedClassId: CharacterClassId;
  onSelectClass: (classId: CharacterClassId) => void;
  onOpenAdventureModal: () => void;
}

interface StatRowProps {
  label: string;
  value: number;
  maxValue: number;
  barColor: string;
}

function StatBarRow({label, value, maxValue, barColor}: StatRowProps) {
  const widthPct = Math.min(100, Math.round((value / maxValue) * 100));
  return (
    <div className="grid grid-cols-[44px_1fr_38px] items-center gap-2.5 text-xs">
      <span className="font-pixel text-[#9AA6D6]">{label}</span>
      <div className="pixel-bar-track h-3.5 p-0.5">
        <div
          className="h-full transition-all duration-200"
          style={{width: `${widthPct}%`, backgroundColor: barColor}}
        />
      </div>
      <span className="font-pixel text-right text-white tabular-nums">{value}</span>
    </div>
  );
}

export function CharacterRosterSection({
  selectedClassId,
  onSelectClass,
  onOpenAdventureModal,
}: CharacterRosterSectionProps) {
  const activeClass: CharacterClassInfo =
    CHARACTER_CLASSES.find((c) => c.id === selectedClassId) ?? CHARACTER_CLASSES[0];

  return (
    <section id="classes" className="py-12 sm:py-16 border-t-[3px] border-[#1F264A] bg-[#0B0E1D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-pixel text-xs sm:text-sm text-[#38BDF8] mb-2">
              CHARACTER CLASSES
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white [text-wrap:balance]">
              เลือกสายอาชีพนักผจญภัยของคุณ
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#C8D0F0] leading-relaxed">
              ตัวละครทุกอาชีพสร้างจากภาพ Pixel Art เฉพาะตัว พร้อมสกิลสนับสนุนการเรียนรู้และรูปแบบการต่อสู้กับบอสที่ไม่ซ้ำกัน
            </p>
          </div>
          <div className="font-pixel text-xs text-[#F5B82E] shrink-0">
            SELECTED: {activeClass.englishName}
          </div>
        </div>

        {/* 2-Column Asymmetric Class Inspector on Desktop, Stacked on Android Mobile */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: 4 Selectable Class Tiles */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {CHARACTER_CLASSES.map((charClass) => {
              const isSelected = charClass.id === selectedClassId;
              return (
                <button
                  key={charClass.id}
                  type="button"
                  onClick={() => onSelectClass(charClass.id)}
                  aria-pressed={isSelected}
                  className={`pixel-card-interactive p-4 flex sm:flex-col items-center text-left sm:text-center gap-4 sm:gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B82E] ${
                    isSelected ? 'pixel-frame-selected' : 'pixel-frame'
                  }`}
                >
                  <div
                    className={`w-20 h-20 sm:w-28 sm:h-28 border-2 bg-[#141833] shrink-0 overflow-hidden transition-colors ${
                      isSelected ? 'border-[#F5B82E]' : 'border-[#2C3566]'
                    }`}
                  >
                    <PixelImage
                      src={charClass.imageSrc}
                      alt={`ภาพ Pixel Art ของ ${charClass.englishName}`}
                      fallbackLabel={charClass.englishName}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1 sm:flex-initial">
                    <div className="flex items-center sm:justify-center gap-2">
                      <span
                        className="font-pixel text-sm sm:text-base font-bold"
                        style={{color: charClass.accentHex}}
                      >
                        {charClass.englishName}
                      </span>
                      {isSelected && (
                        <span className="font-pixel text-[10px] px-1.5 py-0.5 bg-[#F5B82E] text-[#0D1021] font-bold shrink-0">
                          เลือกอยู่
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#E2E8FF]">
                      {charClass.thaiTitle}
                    </div>
                    <p className="mt-1 text-xs text-[#C8D0F0] leading-relaxed sm:hidden">
                      {charClass.roleSummary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Detailed Selected Class Sheet */}
          <div className="lg:col-span-7 pixel-frame p-5 sm:p-7 flex flex-col justify-between gap-6">
            <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-center sm:items-start">
              <div className="w-36 h-36 sm:w-44 sm:h-44 border-[3px] border-[#F5B82E] bg-[#141833] shrink-0 overflow-hidden">
                <PixelImage
                  src={activeClass.imageSrc}
                  alt={`ตัวละคร ${activeClass.englishName} - ${activeClass.thaiTitle}`}
                  fallbackLabel={activeClass.englishName}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex-1 w-full">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-pixel text-xl sm:text-2xl font-bold"
                    style={{color: activeClass.accentHex}}
                  >
                    {activeClass.englishName}
                  </span>
                  <span className="font-pixel text-xs text-[#2EE59D]">
                    CLASS ARCHETYPE
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
                  {activeClass.thaiTitle}
                </h3>
                <p className="mt-2 text-sm text-[#C8D0F0] leading-relaxed">
                  {activeClass.roleSummary}
                </p>

                {/* Signature Skill & Learning Bonus */}
                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="p-3 bg-[#0E1226] border-2 border-[#262E59]">
                    <div className="font-pixel text-[11px] text-[#F5B82E] mb-1">
                      LEARNING BONUS
                    </div>
                    <p className="text-[#E2E8FF] text-xs sm:text-sm leading-relaxed">
                      {activeClass.learningPerk}
                    </p>
                  </div>
                  <div className="p-3 bg-[#0E1226] border-2 border-[#262E59]">
                    <div className="font-pixel text-[11px] text-[#38BDF8] mb-1">
                      SIGNATURE SKILL PREVIEW
                    </div>
                    <p className="text-[#E2E8FF] text-xs sm:text-sm leading-relaxed">
                      {activeClass.signatureSkill}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Base RPG Stats & Action Button */}
            <div className="pt-4 border-t border-[#262E59] flex flex-col sm:flex-row sm:items-end justify-between gap-5">
              <div className="flex-1 w-full space-y-2">
                <StatBarRow label="HP" value={activeClass.stats.hp} maxValue={160} barColor="#EF4444" />
                <StatBarRow label="MP" value={activeClass.stats.mp} maxValue={160} barColor="#38BDF8" />
                <StatBarRow label="ATK" value={activeClass.stats.atk} maxValue={110} barColor="#F5B82E" />
                <StatBarRow label="DEF" value={activeClass.stats.def} maxValue={110} barColor="#2EE59D" />
              </div>

              <button
                type="button"
                onClick={onOpenAdventureModal}
                className="w-full sm:w-auto pixel-btn-primary font-pixel text-xs sm:text-sm font-bold px-5 py-3.5 min-h-[48px] text-center whitespace-nowrap shrink-0 cursor-pointer"
              >
                สร้างตัวละคร {activeClass.englishName}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
