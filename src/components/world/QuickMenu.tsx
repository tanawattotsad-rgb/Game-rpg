import {X} from 'lucide-react';
import {useEffect, useRef} from 'react';
import {
  PixelAcademyIcon,
  PixelBagIcon,
  PixelBattleIcon,
  PixelQuestIcon,
  PixelQuickMenuIcon,
} from './PixelWorldSprites';

interface QuickMenuProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  readyToClaimCount: number;
  disabled?: boolean;
  onOpenBattle: () => void;
  onOpenAcademy: () => void;
  onOpenQuest: () => void;
  onOpenBag: () => void;
}

/**
 * Collapsible Pixel Art Quick Menu for Android Landscape & Desktop.
 * Collapsed = single compact menu trigger button.
 * Expanded  = spaced Battle, Academy, Quest, and Bag actions (>=44px touch targets).
 */
export function QuickMenu({
  isOpen,
  onToggle,
  onClose,
  readyToClaimCount,
  disabled = false,
  onOpenBattle,
  onOpenAcademy,
  onOpenQuest,
  onOpenBag,
}: QuickMenuProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const items = [
    {
      id: 'battle',
      label: 'Battle',
      subLabel: 'ต่อสู้',
      accentClass: 'border-[#FB7185] hover:border-[#FECDD3] text-[#FECACA]',
      icon: <PixelBattleIcon className="w-5 h-5 shrink-0" />,
      onClick: () => {
        onClose();
        onOpenBattle();
      },
      badge: 0,
    },
    {
      id: 'academy',
      label: 'Academy',
      subLabel: 'บทเรียน',
      accentClass: 'border-[#F5B82E] hover:border-[#FEF08A] text-[#FDE68A]',
      icon: <PixelAcademyIcon className="w-5 h-5 shrink-0" />,
      onClick: () => {
        onClose();
        onOpenAcademy();
      },
      badge: 0,
    },
    {
      id: 'quest',
      label: 'Quest',
      subLabel: 'ภารกิจ',
      accentClass: 'border-[#A78BFA] hover:border-[#DDD6FE] text-[#E9D5FF]',
      icon: <PixelQuestIcon className="w-5 h-5 shrink-0" />,
      onClick: () => {
        onClose();
        onOpenQuest();
      },
      badge: readyToClaimCount,
    },
    {
      id: 'bag',
      label: 'Bag',
      subLabel: 'กระเป๋า',
      accentClass: 'border-[#38BDF8] hover:border-[#BAE6FD] text-[#E0F2FE]',
      icon: <PixelBagIcon className="w-5 h-5 shrink-0" />,
      onClick: () => {
        onClose();
        onOpenBag();
      },
      badge: 0,
    },
  ] as const;

  return (
    <div ref={containerRef} className="relative flex flex-col items-end gap-2">
      {/* Expanded Menu Drawer (pops smoothly upward without covering center play area) */}
      {isOpen && !disabled && (
        <nav
          aria-label="เมนูลัดหลัก"
          className="menu-pop-in flex flex-col gap-2 p-2 bg-[#0D1021]/94 border-2 border-[#4B5896] shadow-2xl min-w-[144px]"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`flex items-center justify-between gap-2.5 px-3 py-2 min-h-[44px] bg-[#161B36] hover:bg-[#1F274D] border-2 ${item.accentClass} text-left cursor-pointer transition-colors whitespace-nowrap`}
            >
              <span className="inline-flex items-center gap-2.5">
                {item.icon}
                <span className="leading-tight">
                  <span className="font-pixel text-[10px] block">{item.label}</span>
                  <span className="text-[10px] text-[#9AA6D6] block">{item.subLabel}</span>
                </span>
              </span>

              {item.badge > 0 && (
                <span className="font-pixel text-[9px] px-1.5 py-0.5 bg-[#0F2B23] border border-[#2EE59D] text-[#2EE59D] tabular-nums shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      )}

      {/* Single Primary Toggle Button (Collapsed State) */}
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'ปิดเมนูลัด' : 'เปิดเมนูลัด'}
        className={`relative inline-flex items-center justify-center gap-2 px-3.5 min-w-[56px] min-h-[48px] border-2 shadow-xl transition-transform active:translate-y-[2px] whitespace-nowrap ${
          disabled
            ? 'bg-[#1A2040] border-[#2B3463] text-[#6471A8] opacity-55 cursor-not-allowed'
            : isOpen
              ? 'bg-[#F5B82E] border-[#FFF3C4] text-[#0D1021] cursor-pointer'
              : 'bg-[#12162F]/92 hover:bg-[#1C2347] border-[#F5B82E] text-[#FDE68A] cursor-pointer'
        }`}
      >
        {isOpen ? (
          <X className="w-5 h-5 shrink-0" />
        ) : (
          <PixelQuickMenuIcon className="w-5 h-5 shrink-0" />
        )}
        <span className="font-pixel text-[10px] font-bold">
          {isOpen ? 'CLOSE' : 'MENU'}
        </span>

        {!isOpen && readyToClaimCount > 0 && (
          <span
            aria-label={`มีภารกิจพร้อมรับรางวัล ${readyToClaimCount} รายการ`}
            className="absolute -top-2 -right-2 min-w-[20px] h-5 px-1 flex items-center justify-center bg-[#0F2B23] border-2 border-[#2EE59D] text-[#2EE59D] font-pixel text-[9px] tabular-nums"
          >
            {readyToClaimCount}
          </span>
        )}
      </button>
    </div>
  );
}
