import {Menu, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {PixelLogoCrest, PixelSpeakerIcon} from './PixelArtIcons';

interface NavbarProps {
  onStartAdventure: () => void;
  onNavigateHomeSection: (sectionId: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavSound: () => void;
}

const NAV_LINKS = [
  {href: '#hero', sectionId: 'hero', label: 'หน้าแรก', code: 'HOME'},
  {href: '#systems', sectionId: 'systems', label: 'ระบบเกม', code: 'SYSTEM'},
  {href: '#classes', sectionId: 'classes', label: 'อาชีพ', code: 'CLASS'},
  {href: '#roadmap', sectionId: 'roadmap', label: 'แผนพัฒนา', code: 'PHASE'},
];

export function Navbar({
  onStartAdventure,
  onNavigateHomeSection,
  soundEnabled,
  onToggleSound,
  onNavSound,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (sectionId: string) => {
    onNavSound();
    setMobileMenuOpen(false);
    onNavigateHomeSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0D1021]/95 backdrop-blur-sm border-b-[3px] border-[#2C3566] safe-pt">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 safe-px h-14 [@media(orientation:landscape)_and_(max-height:560px)]:h-12 sm:h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F5B82E] min-h-[44px]"
        >
          <PixelLogoCrest className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
          <span className="font-pixel text-sm sm:text-base font-bold tracking-wide text-[#F5B82E]">
            EduSpace RPG
          </span>
        </a>

        {/* Zone 2: 4 Clean Single-Line Navigation Links (Desktop & Tablet) */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C8D0F0]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.sectionId);
              }}
              className="whitespace-nowrap shrink-0 py-2 hover:text-[#F5B82E] border-b-2 border-transparent hover:border-[#F5B82E] transition-colors focus-visible:outline-2 focus-visible:outline-[#F5B82E]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary CTA on Desktop + Mobile Touch Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onStartAdventure}
            className="hidden sm:inline-flex items-center justify-center pixel-btn-primary font-pixel text-xs font-bold px-4 py-2.5 min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            START ADVENTURE
          </button>

          <button
            type="button"
            onClick={() => {
              onNavSound();
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] border-2 border-[#3C4678] bg-[#161B36] text-[#F4F6FF] hover:border-[#F5B82E] active:translate-y-0.5 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Android Mobile Navigation Drawer (Bounded to Viewport Height & Width) */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden w-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto overflow-x-hidden border-t-[3px] border-[#2C3566] bg-[#12162F] px-4 py-4 space-y-3 shadow-[0_12px_28px_rgba(0,0,0,0.75)]"
        >
          <nav aria-label="เมนูมือถือ" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.sectionId);
                }}
                className="flex items-center justify-between gap-3 px-3.5 py-3 min-h-[48px] bg-[#171D3B] border-2 border-[#2A3363] text-sm font-semibold text-[#E2E8FF] hover:border-[#F5B82E] hover:text-[#F5B82E] active:translate-y-0.5 transition-colors"
              >
                <span>{item.label}</span>
                <span className="font-pixel text-[11px] text-[#7C8CD6] shrink-0">
                  {item.code}
                </span>
              </a>
            ))}
          </nav>

          <div className="pt-1 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onStartAdventure();
              }}
              className="w-full pixel-btn-primary font-pixel text-xs font-bold py-3.5 px-4 min-h-[48px] text-center cursor-pointer"
            >
              START ADVENTURE
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'ปิดเสียง 8-bit' : 'เปิดเสียง 8-bit'}
              className="w-full min-h-[48px] px-4 py-2.5 flex items-center justify-center gap-2.5 pixel-btn-secondary text-xs font-medium cursor-pointer"
            >
              <PixelSpeakerIcon muted={!soundEnabled} className="w-4 h-4 shrink-0" />
              <span>{soundEnabled ? 'เสียงเอฟเฟกต์ 8-bit: เปิดอยู่' : 'เสียงเอฟเฟกต์ 8-bit: ปิดอยู่'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
