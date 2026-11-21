import {PixelLogoCrest, PixelSpeakerIcon} from './PixelArtIcons';

interface FooterProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavigateHomeSection: (sectionId: string) => void;
}

export function Footer({soundEnabled, onToggleSound, onNavigateHomeSection}: FooterProps) {
  return (
    <footer className="border-t-[3px] border-[#2C3566] bg-[#090B17] py-10 safe-pb">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 safe-px">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Brand & Scope */}
          <div className="max-w-md">
            <div className="flex items-center gap-2.5">
              <PixelLogoCrest className="w-7 h-7 shrink-0" />
              <span className="font-pixel text-base font-bold text-[#F5B82E]">
                EduSpace RPG
              </span>
            </div>
            <p className="mt-2.5 text-xs sm:text-sm text-[#9AA6D6] leading-relaxed">
              เว็บไซต์การศึกษาแนว 2D Pixel Art RPG ที่ผสานการเรียนบทเรียน ภารกิจ ระบบเลเวล และการผจญภัยแฟนตาซี รองรับมือถือ Android, Tablet และ Desktop
            </p>
          </div>

          {/* Navigation Mirror & Sound Action */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-[#C8D0F0]">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHomeSection('hero');
              }}
              className="hover:text-[#F5B82E] py-2 min-h-[44px] inline-flex items-center whitespace-nowrap"
            >
              หน้าแรก
            </a>
            <a
              href="#systems"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHomeSection('systems');
              }}
              className="hover:text-[#F5B82E] py-2 min-h-[44px] inline-flex items-center whitespace-nowrap"
            >
              ระบบเกม
            </a>
            <a
              href="#classes"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHomeSection('classes');
              }}
              className="hover:text-[#F5B82E] py-2 min-h-[44px] inline-flex items-center whitespace-nowrap"
            >
              อาชีพ
            </a>
            <a
              href="#roadmap"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHomeSection('roadmap');
              }}
              className="hover:text-[#F5B82E] py-2 min-h-[44px] inline-flex items-center whitespace-nowrap"
            >
              แผนพัฒนา
            </a>
            <button
              type="button"
              onClick={onToggleSound}
              className="pixel-btn-secondary inline-flex items-center gap-2 px-3 py-2 min-h-[44px] text-xs cursor-pointer"
            >
              <PixelSpeakerIcon muted={!soundEnabled} className="w-4 h-4" />
              <span className="font-pixel text-[11px]">
                {soundEnabled ? 'SFX ON' : 'SFX OFF'}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#1A2042] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#7E89BA]">
          <span>© 2026 EduSpace RPG · Phase 1 &amp; Phase 2</span>
          <span>พัฒนาด้วย React, TypeScript และ Tailwind CSS</span>
        </div>
      </div>
    </footer>
  );
}
