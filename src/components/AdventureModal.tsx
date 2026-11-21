import {X} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import {CHARACTER_CLASSES} from '../data/landingData';
import type {AdventurerProfile, CharacterClassId} from '../types/rpg';
import {PixelImage} from './PixelArtIcons';

interface AdventureModalProps {
  isOpen: boolean;
  profile: AdventurerProfile;
  onClose: () => void;
  onSaveProfile: (callsign: string, classId: CharacterClassId) => void;
  onResetProfile: () => void;
}

export function AdventureModal({
  isOpen,
  profile,
  onClose,
  onSaveProfile,
  onResetProfile,
}: AdventureModalProps) {
  const [callsign, setCallsign] = useState(profile.callsign);
  const [selectedClass, setSelectedClass] = useState<CharacterClassId>(profile.selectedClass);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCallsign(profile.callsign);
      setSelectedClass(profile.selectedClass);
      setSavedNotice(false);
    }
  }, [isOpen, profile.callsign, profile.selectedClass]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeClass =
    CHARACTER_CLASSES.find((c) => c.id === selectedClass) ?? CHARACTER_CLASSES[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = callsign.trim() || 'Adventurer';
    onSaveProfile(cleaned, selectedClass);
    setCallsign(cleaned);
    setSavedNotice(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#060812]/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adventure-modal-title"
    >
      <div className="w-full sm:max-w-xl pixel-frame-gold bg-[#151A36] max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b-[3px] border-[#2C3566] bg-[#10142A]">
          <div>
            <span className="font-pixel text-[11px] text-[#2EE59D]">
              PHASE 1 ADVENTURER PASS
            </span>
            <h2 id="adventure-modal-title" className="text-lg font-bold text-white">
              ลงทะเบียนนักผจญภัยเบื้องต้น (LocalStorage)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center border-2 border-[#3C4678] bg-[#1A2044] text-white hover:border-[#F5B82E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {/* Selected Class Card Preview */}
          <div className="p-4 bg-[#0D1021] border-2 border-[#2C3566] flex items-center gap-4">
            <div className="w-20 h-20 border-2 border-[#3C4678] bg-[#141833] shrink-0 overflow-hidden">
              <PixelImage
                src={activeClass.imageSrc}
                alt={`ภาพตัวละคร ${activeClass.englishName}`}
                fallbackLabel={activeClass.englishName}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div
                className="font-pixel text-sm font-bold"
                style={{color: activeClass.accentHex}}
              >
                {activeClass.englishName} · {activeClass.thaiTitle}
              </div>
              <p className="mt-1 text-xs text-[#C8D0F0] leading-relaxed">
                {activeClass.learningPerk}
              </p>
              <div className="mt-1.5 font-pixel text-xs text-[#2EE59D] tabular-nums">
                PREVIEW XP: {profile.previewXp}
              </div>
            </div>
          </div>

          {/* Callsign Input */}
          <div>
            <label
              htmlFor="adventurer-callsign"
              className="block text-sm font-semibold text-white mb-2"
            >
              ชื่อตัวละคร / นามแฝงนักผจญภัย
            </label>
            <input
              id="adventurer-callsign"
              type="text"
              maxLength={24}
              value={callsign}
              onChange={(e) => {
                setCallsign(e.target.value);
                setSavedNotice(false);
              }}
              placeholder="เช่น PixelScholar หรือ ชื่อเล่นของคุณ"
              className="w-full px-3.5 py-3 min-h-[48px] bg-[#0D1021] border-2 border-[#3C4678] text-white placeholder-[#6D78A8] text-sm focus:outline-none focus:border-[#F5B82E]"
            />
          </div>

          {/* Class Selector */}
          <div>
            <span className="block text-sm font-semibold text-white mb-2">
              เลือกสายอาชีพเริ่มต้น
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CHARACTER_CLASSES.map((item) => {
                const active = item.id === selectedClass;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedClass(item.id);
                      setSavedNotice(false);
                    }}
                    aria-pressed={active}
                    className={`pixel-card-interactive p-3 min-h-[56px] border-2 text-center cursor-pointer ${
                      active
                        ? 'bg-[#222A54] border-[#F5B82E] text-white shadow-[0_0_0_1px_#F5B82E]'
                        : 'bg-[#0D1021] border-[#2C3566] text-[#C8D0F0]'
                    }`}
                  >
                    <div
                      className="font-pixel text-xs font-bold"
                      style={{color: item.accentHex}}
                    >
                      {item.englishName}
                    </div>
                    <div className="text-[11px] leading-snug mt-1">{item.thaiTitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {savedNotice && (
            <div className="p-3.5 bg-[#0E3A2B] border-2 border-[#2EE59D] text-xs sm:text-sm text-[#D1FAE5]">
              บันทึกข้อมูลนักผจญภัย <strong>{callsign}</strong> (อาชีพ {activeClass.englishName}) ลงในเบราว์เซอร์เรียบร้อยแล้ว! ข้อมูลนี้จะพร้อมใช้งานต่อเมื่อเปิดระบบโลก 2D ในเฟสถัดไป
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onResetProfile();
                setSavedNotice(false);
              }}
              className="pixel-btn-secondary text-xs font-medium px-4 py-3 min-h-[48px] cursor-pointer"
            >
              ล้างข้อมูลเบื้องต้น
            </button>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="pixel-btn-secondary text-sm font-medium px-4 py-3 min-h-[48px] cursor-pointer flex-1 sm:flex-none"
              >
                ปิด
              </button>
              <button
                type="submit"
                className="pixel-btn-primary font-pixel text-xs sm:text-sm font-bold px-5 py-3 min-h-[48px] cursor-pointer flex-1 sm:flex-none whitespace-nowrap"
              >
                SAVE PASS
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
