import {X} from 'lucide-react';
import {useEffect} from 'react';
import type {CharacterClassInfo} from '../types/rpg';
import {PixelImage} from './PixelArtIcons';

interface CharacterConfirmModalProps {
  isOpen: boolean;
  character: CharacterClassInfo;
  callsign: string;
  onCancel: () => void;
  onConfirmCreate: () => void;
}

export function CharacterConfirmModal({
  isOpen,
  character,
  callsign,
  onCancel,
  onConfirmCreate,
}: CharacterConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const finalCallsign = callsign.trim() || 'Adventurer';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#060812]/85 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-character-title"
    >
      <div className="w-full sm:max-w-lg pixel-frame-gold bg-[#151A36] max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b-[3px] border-[#2C3566] bg-[#10142A]">
          <div>
            <span className="font-pixel text-[11px] text-[#2EE59D]">
              CONFIRM CHARACTER CREATION
            </span>
            <h2 id="confirm-character-title" className="text-lg font-bold text-white mt-0.5">
              ยืนยันการสร้างตัวละคร
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="ปิดหน้าต่างยืนยัน"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center border-2 border-[#3C4678] bg-[#1A2044] text-white hover:border-[#F5B82E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Selected Hero Summary */}
          <div className="p-4 bg-[#0D1021] border-2 border-[#2C3566] flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="w-24 h-24 border-2 border-[#F5B82E] bg-[#141833] shrink-0 overflow-hidden">
              <PixelImage
                src={character.imageSrc}
                alt={`ตัวละคร ${character.englishName}`}
                fallbackLabel={character.englishName}
                className="w-full h-full object-contain pixel-sprite-idle"
              />
            </div>
            <div className="flex-1 text-center sm:text-left min-w-0">
              <div className="font-pixel text-xs text-[#9AA6D6]">ADVENTURER NAME</div>
              <div className="text-lg font-bold text-white break-words mt-0.5">
                {finalCallsign}
              </div>
              <div
                className="mt-1 font-pixel text-sm font-bold"
                style={{color: character.accentHex}}
              >
                {character.englishName} · {character.thaiTitle}
              </div>
              <p className="mt-1.5 text-xs text-[#C8D0F0] leading-relaxed">
                สกิลประจำอาชีพ: <strong className="text-white">{character.classSkillName}</strong>
              </p>
            </div>
          </div>

          {/* Core Stats Preview */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="p-2.5 bg-[#0D1021] border-2 border-[#262E59]">
              <div className="font-pixel text-[11px] text-[#EF4444]">HP</div>
              <div className="font-pixel text-sm font-bold text-white tabular-nums mt-0.5">
                {character.stats.hp}
              </div>
            </div>
            <div className="p-2.5 bg-[#0D1021] border-2 border-[#262E59]">
              <div className="font-pixel text-[11px] text-[#38BDF8]">MP</div>
              <div className="font-pixel text-sm font-bold text-white tabular-nums mt-0.5">
                {character.stats.mp}
              </div>
            </div>
            <div className="p-2.5 bg-[#0D1021] border-2 border-[#262E59]">
              <div className="font-pixel text-[11px] text-[#F5B82E]">ATK</div>
              <div className="font-pixel text-sm font-bold text-white tabular-nums mt-0.5">
                {character.stats.atk}
              </div>
            </div>
            <div className="p-2.5 bg-[#0D1021] border-2 border-[#262E59]">
              <div className="font-pixel text-[11px] text-[#2EE59D]">DEF</div>
              <div className="font-pixel text-sm font-bold text-white tabular-nums mt-0.5">
                {character.stats.def}
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#C8D0F0] leading-relaxed">
            เมื่อยืนยันแล้ว ระบบจะบันทึกข้อมูลตัวละครของคุณลงใน LocalStorage เพื่อป้องกันข้อมูลสูญหายและเตรียมพร้อมเชื่อมต่อสู่ Pixel World ใน Phase 3
          </p>

          <div className="pt-1 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="pixel-btn-secondary text-sm font-semibold px-5 py-3 min-h-[48px] cursor-pointer"
            >
              ย้อนกลับแก้ไข
            </button>
            <button
              type="button"
              onClick={onConfirmCreate}
              className="pixel-btn-primary font-pixel text-xs sm:text-sm font-bold px-6 py-3 min-h-[48px] whitespace-nowrap cursor-pointer"
            >
              ยืนยันสร้างตัวละคร
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
