import {ArrowLeft, Check, ShieldAlert, Sparkles} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useState} from 'react';
import {CHARACTER_CLASSES} from '../data/landingData';
import type {CharacterClassId, CharacterClassInfo, SavedCharacterRecord} from '../types/rpg';
import {CharacterConfirmModal} from './CharacterConfirmModal';
import {PixelImage} from './PixelArtIcons';

interface CharacterSelectionViewProps {
  selectedClassId: CharacterClassId;
  initialCallsign: string;
  savedCharacter: SavedCharacterRecord | null;
  onSelectClass: (classId: CharacterClassId) => void;
  onConfirmCharacter: (callsign: string, character: CharacterClassInfo) => void;
  onBackHome: () => void;
  onViewSavedCharacter: () => void;
  onPlayClick: () => void;
}

interface StatBarProps {
  label: 'HP' | 'MP' | 'ATK' | 'DEF';
  value: number;
  maxValue: number;
  barColor: string;
}

function PixelStatBar({label, value, maxValue, barColor}: StatBarProps) {
  const pct = Math.min(100, Math.round((value / maxValue) * 100));
  return (
    <div className="grid grid-cols-[44px_1fr_42px] items-center gap-3 text-xs sm:text-sm">
      <span className="font-pixel font-bold text-[#D6DDF8]">{label}</span>
      <div className="pixel-bar-track h-4 p-0.5">
        <div
          className="h-full transition-all duration-200"
          style={{width: `${pct}%`, backgroundColor: barColor}}
        />
      </div>
      <span className="font-pixel text-right text-white font-bold tabular-nums">{value}</span>
    </div>
  );
}

export function CharacterSelectionView({
  selectedClassId,
  initialCallsign,
  savedCharacter,
  onSelectClass,
  onConfirmCharacter,
  onBackHome,
  onViewSavedCharacter,
  onPlayClick,
}: CharacterSelectionViewProps) {
  const [callsign, setCallsign] = useState(initialCallsign);
  const [nameError, setNameError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const activeClass: CharacterClassInfo =
    CHARACTER_CLASSES.find((item) => item.id === selectedClassId) ?? CHARACTER_CLASSES[0];

  const handleOpenConfirm = () => {
    const trimmed = callsign.trim();
    if (trimmed.length > 0 && trimmed.length < 2) {
      setNameError('กรุณาตั้งชื่อตัวละครอย่างน้อย 2 ตัวอักษร');
      return;
    }
    setNameError('');
    onPlayClick();
    setConfirmOpen(true);
  };

  return (
    <section
      aria-labelledby="phase2-character-title"
      className="py-6 sm:py-10 lg:py-12 min-h-[calc(100vh-4rem)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Action Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b-[3px] border-[#1F264A]">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C8D0F0] hover:text-[#F5B82E] py-2 min-h-[44px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>กลับหน้าแรก EduSpace RPG</span>
            </button>
            <p className="font-pixel text-xs text-[#2EE59D] mt-1">
              PHASE 2 · CHARACTER SELECTION
            </p>
            <h1
              id="phase2-character-title"
              className="mt-1 text-2xl sm:text-3xl lg:text-4xl font-bold text-white [text-wrap:balance]"
            >
              เลือกสายอาชีพและสร้างตัวละครของคุณ
            </h1>
          </div>

          {savedCharacter && (
            <button
              type="button"
              onClick={onViewSavedCharacter}
              className="pixel-btn-secondary text-xs sm:text-sm font-semibold px-4 py-3 min-h-[48px] whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              ดูตัวละครที่บันทึกไว้ ({savedCharacter.callsign})
            </button>
          )}
        </div>

        {/* Main 2-Column Character Selection Workspace */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: 4 Class Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white">
                4 สายอาชีพหลัก
              </h2>
              <span className="font-pixel text-xs text-[#F5B82E]">
                PICK 1 CLASS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              {CHARACTER_CLASSES.map((charClass) => {
                const isSelected = charClass.id === selectedClassId;
                return (
                  <button
                    key={charClass.id}
                    type="button"
                    onClick={() => onSelectClass(charClass.id)}
                    aria-pressed={isSelected}
                    className={`pixel-card-interactive w-full text-left p-4 min-h-[104px] flex items-center gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5B82E] ${
                      isSelected ? 'pixel-frame-selected' : 'pixel-frame'
                    }`}
                  >
                    <div
                      className={`w-20 h-20 border-2 bg-[#141833] shrink-0 overflow-hidden transition-colors ${
                        isSelected ? 'border-[#F5B82E]' : 'border-[#2C3566]'
                      }`}
                    >
                      <PixelImage
                        src={charClass.imageSrc}
                        alt={`ตัวละครอาชีพ ${charClass.englishName}`}
                        fallbackLabel={charClass.englishName}
                        className={`w-full h-full object-contain ${
                          isSelected ? 'pixel-sprite-idle' : ''
                        }`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-pixel text-base font-bold"
                          style={{color: charClass.accentHex}}
                        >
                          {charClass.englishName}
                        </span>
                        {isSelected && (
                          <span className="font-pixel text-[10px] px-2 py-0.5 bg-[#F5B82E] text-[#0D1021] font-bold shrink-0">
                            เลือกอยู่
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-white mt-0.5">
                        {charClass.thaiTitle} · {charClass.playStyleTag}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-pixel text-[11px] text-[#C8D0F0] tabular-nums">
                        <span>HP {charClass.stats.hp}</span>
                        <span>MP {charClass.stats.mp}</span>
                        <span>ATK {charClass.stats.atk}</span>
                        <span>DEF {charClass.stats.def}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Animated Character Detail Sheet & Confirmation Trigger */}
          <div className="lg:col-span-7 pixel-frame-gold p-5 sm:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeClass.id}
                initial={{opacity: 0, y: 8, scale: 0.99}}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -6, scale: 0.99}}
                transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
                className="space-y-6"
              >
                {/* Sprite Portrait + Class Title & Description */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
                  <div className="w-40 h-40 sm:w-44 sm:h-44 border-[3px] border-[#F5B82E] bg-[#10142A] shrink-0 overflow-hidden p-2 flex items-center justify-center shadow-[inset_0_0_24px_rgba(245,184,46,0.12)]">
                    <PixelImage
                      src={activeClass.imageSrc}
                      alt={`ภาพ Pixel Art ${activeClass.englishName}`}
                      fallbackLabel={activeClass.englishName}
                      className="w-full h-full object-contain pixel-sprite-idle"
                    />
                  </div>

                  <div className="flex-1 w-full text-center sm:text-left">
                    <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
                      <span
                        className="font-pixel text-2xl sm:text-3xl font-bold"
                        style={{color: activeClass.accentHex}}
                      >
                        {activeClass.englishName}
                      </span>
                      <span className="font-pixel text-xs text-[#2EE59D]">
                        {activeClass.playStyleTag}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-white mt-1">
                      {activeClass.thaiTitle}
                    </h2>
                    <p className="mt-2.5 text-sm sm:text-base text-[#D8E0FF] leading-relaxed">
                      {activeClass.roleSummary}
                    </p>
                  </div>
                </div>

                {/* Core RPG Stats: HP, MP, ATK, DEF */}
                <div className="p-4 sm:p-5 bg-[#0D1021] border-2 border-[#2C3566] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-xs text-[#F5B82E]">
                      BASE ATTRIBUTES (LV.1)
                    </span>
                    <span className="text-xs text-[#9AA6D6]">ค่าสถานะเริ่มต้น</span>
                  </div>
                  <PixelStatBar label="HP" value={activeClass.stats.hp} maxValue={160} barColor="#EF4444" />
                  <PixelStatBar label="MP" value={activeClass.stats.mp} maxValue={160} barColor="#38BDF8" />
                  <PixelStatBar label="ATK" value={activeClass.stats.atk} maxValue={110} barColor="#F5B82E" />
                  <PixelStatBar label="DEF" value={activeClass.stats.def} maxValue={110} barColor="#2EE59D" />
                </div>

                {/* Class Skill */}
                <div className="p-4 sm:p-5 bg-[#0E1328] border-2 border-[#38BDF8]/60">
                  <div className="flex items-center gap-2 font-pixel text-xs text-[#38BDF8]">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>CLASS SKILL · {activeClass.classSkillName.toUpperCase()}</span>
                  </div>
                  <p className="mt-2 text-sm text-[#E4EAFF] leading-relaxed">
                    {activeClass.classSkillDescription}
                  </p>
                </div>

                {/* Strengths & Limitations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-[#0E1F20] border-2 border-[#2EE59D]/55">
                    <div className="flex items-center gap-2 font-pixel text-xs text-[#2EE59D] mb-2.5">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>จุดเด่นของอาชีพ</span>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#D1FAE5] leading-relaxed">
                      {activeClass.strengths.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span className="font-pixel text-[#2EE59D] shrink-0">+</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 bg-[#241620] border-2 border-[#F472B6]/55">
                    <div className="flex items-center gap-2 font-pixel text-xs text-[#F472B6] mb-2.5">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>ข้อจำกัดที่ควรรู้</span>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#FCE7F3] leading-relaxed">
                      {activeClass.limitations.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span className="font-pixel text-[#F472B6] shrink-0">-</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Adventurer Name Input + Confirm Character CTA */}
                <div className="pt-4 border-t-[3px] border-[#262E59] space-y-4">
                  <div>
                    <label
                      htmlFor="phase2-callsign-input"
                      className="block text-sm font-semibold text-white mb-2"
                    >
                      ตั้งชื่อนักผจญภัยของคุณ
                    </label>
                    <input
                      id="phase2-callsign-input"
                      type="text"
                      maxLength={24}
                      value={callsign}
                      onChange={(e) => {
                        setCallsign(e.target.value);
                        if (nameError) setNameError('');
                      }}
                      placeholder="กรอกชื่อตัวละคร เช่น PixelHero (เว้นว่างได้ระบบจะใช้ Adventurer)"
                      className="w-full px-4 py-3 min-h-[48px] bg-[#0D1021] border-2 border-[#3C4678] text-white placeholder-[#7A86B8] text-sm focus:outline-none focus:border-[#F5B82E]"
                    />
                    {nameError && (
                      <p className="mt-1.5 text-xs text-[#FCA5A5]">{nameError}</p>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <p className="text-xs text-[#9AA6D6]">
                      สามารถกดสลับดูทั้ง 4 อาชีพได้ตลอดจนกว่าจะกดยืนยันสร้างตัวละคร
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenConfirm}
                      className="pixel-btn-primary font-pixel text-xs sm:text-sm font-bold px-6 py-3.5 min-h-[48px] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Confirm Character
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <CharacterConfirmModal
        isOpen={confirmOpen}
        character={activeClass}
        callsign={callsign}
        onCancel={() => {
          onPlayClick();
          setConfirmOpen(false);
        }}
        onConfirmCreate={() => {
          setConfirmOpen(false);
          onConfirmCharacter(callsign.trim() || 'Adventurer', activeClass);
        }}
      />
    </section>
  );
}
