import type {AdventurerProfile, CharacterClassId, CharacterClassInfo} from '../types/rpg';
import {CHARACTER_CLASSES, HERO_WORLD_IMAGE} from '../data/landingData';
import {PixelImage, PixelSpeakerIcon} from './PixelArtIcons';

interface HeroSectionProps {
  profile: AdventurerProfile;
  onStartAdventure: () => void;
  onSelectClassQuick: (classId: CharacterClassId) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function HeroSection({
  profile,
  onStartAdventure,
  onSelectClassQuick,
  soundEnabled,
  onToggleSound,
}: HeroSectionProps) {
  const activeClass: CharacterClassInfo =
    CHARACTER_CLASSES.find((c) => c.id === profile.selectedClass) ?? CHARACTER_CLASSES[0];

  return (
    <section id="hero" className="relative pt-4 pb-10 sm:pt-7 sm:pb-14 lg:pt-8 lg:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Dominant Fantasy Pixel Art World Frame */}
        <div className="pixel-frame-gold overflow-hidden">
          <div className="relative flex flex-col md:block md:min-h-[500px] lg:min-h-[560px] w-full bg-[#0D1021]">
            {/* Pixel Art Scene Backdrop */}
            <div className="relative aspect-[16/9] md:aspect-auto md:absolute md:inset-0 w-full bg-[#12162E]">
              <PixelImage
                src={HERO_WORLD_IMAGE}
                alt="ฉากโลกแฟนตาซี 2D Pixel Art ของอาณาจักรการเรียนรู้ EduSpace RPG"
                fallbackLabel="EDUSPACE FANTASY WORLD"
                className="w-full h-full object-cover object-center"
              />
              {/* Measured Contrast Scrim for Crisp Text Contrast */}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0D1021] via-[#0D1021]/55 to-[#0D1021]/20"
                aria-hidden="true"
              />

              {/* Sound FX Toggle */}
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10">
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="pixel-btn-secondary inline-flex items-center gap-2 px-3 py-2 min-h-[44px] text-xs font-medium cursor-pointer"
                  aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์ 8-bit' : 'เปิดเสียงเอฟเฟกต์ 8-bit'}
                >
                  <PixelSpeakerIcon muted={!soundEnabled} className="w-4 h-4" />
                  <span className="font-pixel text-[11px]">
                    {soundEnabled ? 'SFX ON' : 'SFX OFF'}
                  </span>
                </button>
              </div>
            </div>

            {/* Hero Headline & Primary Action Container with Translucent Scrim Panel */}
            <div className="relative z-10 md:min-h-[500px] lg:min-h-[560px] p-4 sm:p-6 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-end lg:justify-between gap-6">
              <div className="max-w-2xl bg-[#0D1021]/85 backdrop-blur-sm border-2 border-[#3C4678] p-5 sm:p-6 lg:p-7 shadow-[0_10px_28px_rgba(0,0,0,0.75)]">
                <p className="font-pixel text-xs sm:text-sm text-[#2EE59D] tracking-wide drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]">
                  2D PIXEL ART LEARNING ADVENTURE
                </p>

                <h1 className="mt-3 text-2xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#FFFFFF] leading-[1.28] [text-wrap:balance] drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]">
                  เปลี่ยนทุกบทเรียนให้เป็นภารกิจผจญภัยใน{' '}
                  <span className="font-pixel text-[#F5B82E] inline-block mt-1 sm:mt-0">
                    EduSpace RPG
                  </span>
                </h1>

                <p className="mt-4 text-sm sm:text-base text-[#E4EAFF] leading-relaxed max-w-xl">
                  เรียนรู้บทเรียนจริง ทำภารกิจประจำวัน สะสมค่าประสบการณ์ XP อัปเลเวลและพัฒนาสายอาชีพตัวละครในโลกแฟนตาซี 2D Pixel Art ที่ออกแบบให้เล่นสนุกบนมือถือ Android และทุกหน้าจอ
                </p>

                <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <button
                    type="button"
                    onClick={onStartAdventure}
                    className="pixel-btn-primary font-pixel text-sm sm:text-base font-bold px-6 py-3.5 min-h-[48px] text-center whitespace-nowrap cursor-pointer"
                  >
                    START ADVENTURE
                  </button>
                  <a
                    href="#systems"
                    className="pixel-btn-secondary inline-flex items-center justify-center text-sm font-semibold px-5 py-3.5 min-h-[48px] text-center whitespace-nowrap"
                  >
                    สำรวจระบบเกม
                  </a>
                </div>
              </div>

              {/* Compact Current Adventurer Preview Card (Desktop / Tablet) */}
              <div className="hidden md:flex items-center gap-4 pixel-frame p-4 bg-[#0D1021]/92 backdrop-blur-sm shrink-0 max-w-xs shadow-[0_10px_24px_rgba(0,0,0,0.75)]">
                <div className="w-16 h-16 border-2 border-[#F5B82E] bg-[#141833] shrink-0 overflow-hidden">
                  <PixelImage
                    src={activeClass.imageSrc}
                    alt={`ตัวละครอาชีพ ${activeClass.englishName}`}
                    fallbackLabel={activeClass.englishName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-pixel text-xs text-[#F5B82E] break-words">
                    {profile.callsign ? profile.callsign : 'ADVENTURER'}
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    {activeClass.englishName} · {activeClass.thaiTitle}
                  </div>
                  <div className="mt-1 font-pixel text-[11px] text-[#2EE59D] tabular-nums">
                    PREVIEW XP: {profile.previewXp}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Class Character Cards Directly Below Hero */}
        <div className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {CHARACTER_CLASSES.map((charClass) => {
            const isSelected = charClass.id === profile.selectedClass;
            return (
              <button
                key={charClass.id}
                type="button"
                onClick={() => onSelectClassQuick(charClass.id)}
                aria-pressed={isSelected}
                className={`pixel-card-interactive text-left p-4 min-h-[96px] flex items-start gap-3.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B82E] ${
                  isSelected ? 'pixel-frame-selected' : 'pixel-frame'
                }`}
              >
                <div
                  className={`w-16 h-16 border-2 bg-[#141833] shrink-0 overflow-hidden transition-colors ${
                    isSelected ? 'border-[#F5B82E]' : 'border-[#2C3566]'
                  }`}
                >
                  <PixelImage
                    src={charClass.imageSrc}
                    alt={`ภาพ Pixel Art อาชีพ ${charClass.englishName}`}
                    fallbackLabel={charClass.englishName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-pixel text-sm font-bold"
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
                  <div className="text-sm font-semibold text-white mt-0.5">
                    {charClass.thaiTitle}
                  </div>
                  <p className="text-xs text-[#C8D0F0] leading-relaxed mt-1">
                    {charClass.roleSummary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
