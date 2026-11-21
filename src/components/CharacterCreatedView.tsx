import {ArrowLeft, CheckCircle2, Compass, RefreshCw} from 'lucide-react';
import {motion} from 'motion/react';
import {CHARACTER_CLASSES} from '../data/landingData';
import type {SavedCharacterRecord} from '../types/rpg';
import {PixelImage} from './PixelArtIcons';

interface CharacterCreatedViewProps {
  characterRecord: SavedCharacterRecord;
  onEnterWorld: () => void;
  onChangeCharacter: () => void;
  onBackHome: () => void;
}

export function CharacterCreatedView({
  characterRecord,
  onEnterWorld,
  onChangeCharacter,
  onBackHome,
}: CharacterCreatedViewProps) {
  const classInfo =
    CHARACTER_CLASSES.find((c) => c.id === characterRecord.classId) ?? CHARACTER_CLASSES[0];

  return (
    <section
      aria-labelledby="character-created-heading"
      className="py-8 sm:py-12 lg:py-16 min-h-[calc(100vh-4rem)]"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{opacity: 0, y: 12, scale: 0.98}}
          animate={{opacity: 1, y: 0, scale: 1}}
          transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
          className="pixel-frame-gold p-6 sm:p-8 lg:p-10 space-y-6"
        >
          {/* Success Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-[3px] border-[#2C3566]">
            <div>
              <div className="inline-flex items-center gap-2 font-pixel text-xs text-[#2EE59D]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>CHARACTER CREATED SUCCESSFULLY</span>
              </div>
              <h1
                id="character-created-heading"
                className="mt-2 text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]"
              >
                สร้างตัวละครสำเร็จ พร้อมเข้าสู่โลกแฟนตาซี!
              </h1>
            </div>
            <div className="font-pixel text-xs text-[#F5B82E] bg-[#0D1021] border-2 border-[#3C4678] px-3 py-2 self-start sm:self-auto tabular-nums">
              LV.{characterRecord.level} · XP {characterRecord.xp}
            </div>
          </div>

          {/* Hero Showcase Card */}
          <div className="p-5 sm:p-6 bg-[#0D1021] border-2 border-[#3C4678] flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="w-40 h-40 sm:w-48 sm:h-48 border-[3px] border-[#F5B82E] bg-[#141833] shrink-0 overflow-hidden p-2 flex items-center justify-center shadow-[0_0_28px_rgba(245,184,46,0.2)]">
              <PixelImage
                src={classInfo.imageSrc}
                alt={`ตัวละคร ${characterRecord.callsign} อาชีพ ${characterRecord.englishName}`}
                fallbackLabel={characterRecord.englishName}
                className="w-full h-full object-contain pixel-sprite-idle"
              />
            </div>

            <div className="flex-1 w-full text-center md:text-left space-y-4">
              <div>
                <div className="font-pixel text-xs text-[#9AA6D6]">ADVENTURER</div>
                <div className="text-2xl font-bold text-white break-words mt-0.5">
                  {characterRecord.callsign}
                </div>
                <div
                  className="mt-1 font-pixel text-base font-bold"
                  style={{color: classInfo.accentHex}}
                >
                  {characterRecord.englishName} · {characterRecord.thaiTitle}
                </div>
              </div>

              {/* Saved Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="p-3 bg-[#151B38] border-2 border-[#2C3566]">
                  <div className="font-pixel text-[11px] text-[#EF4444]">HP</div>
                  <div className="font-pixel text-base font-bold text-white tabular-nums mt-0.5">
                    {characterRecord.stats.hp}
                  </div>
                </div>
                <div className="p-3 bg-[#151B38] border-2 border-[#2C3566]">
                  <div className="font-pixel text-[11px] text-[#38BDF8]">MP</div>
                  <div className="font-pixel text-base font-bold text-white tabular-nums mt-0.5">
                    {characterRecord.stats.mp}
                  </div>
                </div>
                <div className="p-3 bg-[#151B38] border-2 border-[#2C3566]">
                  <div className="font-pixel text-[11px] text-[#F5B82E]">ATK</div>
                  <div className="font-pixel text-base font-bold text-white tabular-nums mt-0.5">
                    {characterRecord.stats.atk}
                  </div>
                </div>
                <div className="p-3 bg-[#151B38] border-2 border-[#2C3566]">
                  <div className="font-pixel text-[11px] text-[#2EE59D]">DEF</div>
                  <div className="font-pixel text-base font-bold text-white tabular-nums mt-0.5">
                    {characterRecord.stats.def}
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-[#151B38] border-2 border-[#2C3566] text-left">
                <div className="font-pixel text-[11px] text-[#38BDF8]">
                  EQUIPPED CLASS SKILL · {characterRecord.classSkillName.toUpperCase()}
                </div>
                <p className="mt-1 text-xs sm:text-sm text-[#D8E0FF] leading-relaxed">
                  {classInfo.classSkillDescription}
                </p>
              </div>
            </div>
          </div>

          {/* Phase 3 Pixel World Readiness Box */}
          <div className="p-4 sm:p-5 bg-[#0E2421] border-2 border-[#2EE59D]/70 space-y-1.5">
            <div className="font-pixel text-xs text-[#2EE59D]">
              LOCALSTORAGE SAVED · PIXEL WORLD READY
            </div>
            <p className="text-xs sm:text-sm text-[#D1FAE5] leading-relaxed">
              ข้อมูลตัวละครของคุณถูกบันทึกลงใน LocalStorage เรียบร้อยแล้ว สามารถเข้าสู่หมู่บ้านเริ่มต้น 2D Pixel World เพื่อบังคับตัวละครเดินสำรวจได้ทันที
            </p>
          </div>

          {/* Working Navigation Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onBackHome}
                className="pixel-btn-secondary inline-flex items-center justify-center gap-2 text-sm font-semibold px-4 py-3.5 min-h-[48px] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>กลับหน้าแรก</span>
              </button>
              <button
                type="button"
                onClick={onChangeCharacter}
                className="pixel-btn-secondary inline-flex items-center justify-center gap-2 text-sm font-semibold px-4 py-3.5 min-h-[48px] cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>เปลี่ยนอาชีพ</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onEnterWorld}
              className="pixel-btn-primary inline-flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm font-bold px-6 py-3.5 min-h-[48px] cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>ENTER PIXEL WORLD</span>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
