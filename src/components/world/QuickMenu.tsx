import {Map as MapIcon, Shield, ShoppingBag, X} from 'lucide-react';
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
  onOpenEquipment: () => void;
  onOpenShop: () => void;
  onToggleMap: () => void;
  miniMapOpen?: boolean;
}

/**
 * Thai-primary collapsible Pixel Art Quick Menu for Android Landscape & Desktop.
 * Provides direct 1-tap access to Inventory, Equipment, Quest, Map, Shop, Academy, and Battle
 * without cluttering the center play area.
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
  onOpenEquipment,
  onOpenShop,
  onToggleMap,
  miniMapOpen = true,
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
      id: 'bag',
      label: 'กระเป๋า',
      accentClass: 'border-[#38BDF8] hover:border-[#BAE6FD] text-[#E0F2FE]',
      icon: <PixelBagIcon className="w-5 h-5 shrink-0" />,
      onClick: () => {
        onClose();
        onOpenBag();
      },
      badge: 0,
    },
    {
      id: 'equipment',
      label: 'อุปกรณ์',
      accentClass: 'border-[#60A5FA] hover:border-[#BFDBFE] text-[#DBEAFE]',
      icon: <Shield className="w-4 h-4 text-[#60A5FA] shrink-0" />,
      onClick: () => {
        onClose();
        onOpenEquipment();
      },
      badge: 0,
    },
    {
      id: 'quest',
      label: 'ภารกิจ',
      accentClass: 'border-[#A78BFA] hover:border-[#DDD6FE] text-[#E9D5FF]',
      icon: <PixelQuestIcon className="w-5 h-5 shrink-0" />,
      onClick: () => {
        onClose();
        onOpenQuest();
      },
      badge: readyToClaimCount,
    },
    {
      id: 'map',
      label: miniMapOpen ? 'ซ่อนแผนที่' : 'แผนที่',
      accentClass: 'border-[#2EE59D] hover:border-[#A7F3D0] text-[#D1FAE5]',
      icon: <MapIcon className="w-4 h-4 text-[#2EE59D] shrink-0" />,
      onClick: () => {
        onClose();
        onToggleMap();
      },
      badge: 0,
    },
    {
      id: 'shop',
      label: 'ร้านค้า',
      accentClass: 'border-[#FB923C] hover:border-[#FED7AA] text-[#FFEDD5]',
      icon: <ShoppingBag className="w-4 h-4 text-[#FB923C] shrink-0" />,
      onClick: () => {
        onClose();
        onOpenShop();
      },
      badge: 0,
    },
    {
      id: 'academy',
      label: 'บทเรียน',
      accentClass: 'border-[#F5B82E] hover:border-[#FEF08A] text-[#FDE68A]',
      icon: <PixelAcademyIcon className="w-5 h-5 shrink-0" />,
      onClick: () => {
        onClose();
        onOpenAcademy();
      },
      badge: 0,
    },
    {
      id: 'battle',
      label: 'สนามสู้',
      accentClass: 'border-[#FB7185] hover:border-[#FECDD3] text-[#FECACA]',
      icon: <PixelBattleIcon className="w-5 h-5 shrink-0" />,
      onClick: () => {
        onClose();
        onOpenBattle();
      },
      badge: 0,
    },
  ] as const;

  return (
    <div ref={containerRef} className="relative flex flex-col items-end gap-1.5">
      {/* Expanded Menu Drawer (2-column compact Royal Navy & Gold grid for Android Landscape height) */}
      {isOpen && !disabled && (
        <nav
          aria-label="เมนูลัดหลัก"
          className="menu-pop-in absolute bottom-[calc(100%+8px)] right-0 z-50 grid grid-cols-2 gap-1.5 p-2 bg-[#0D1021]/96 border-2 border-[#F5B82E] shadow-2xl w-[264px] max-w-[calc(100vw-24px)]"
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`flex items-center justify-between gap-2 px-2.5 py-2 min-h-[44px] bg-[#161B36] hover:bg-[#1F274D] active:scale-[0.98] border-2 ${item.accentClass} text-left cursor-pointer transition-colors whitespace-nowrap`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                {item.icon}
                <span className="font-thai font-bold text-xs leading-snug truncate">
                  {item.label}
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
        aria-label={isOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
        className={`relative inline-flex items-center justify-center gap-1.5 px-3 min-w-[54px] min-h-[44px] border-2 shadow-xl transition-transform active:scale-95 whitespace-nowrap ${
          disabled
            ? 'bg-[#1A2040] border-[#2B3463] text-[#6471A8] opacity-55 cursor-not-allowed'
            : isOpen
              ? 'bg-[#F5B82E] border-[#FFF3C4] text-[#0D1021] cursor-pointer'
              : 'bg-[#12162F]/94 hover:bg-[#1C2347] border-[#F5B82E] text-[#FDE68A] cursor-pointer'
        }`}
      >
        {isOpen ? (
          <X className="w-4 h-4 shrink-0" />
        ) : (
          <PixelQuickMenuIcon className="w-4 h-4 shrink-0" />
        )}
        <span className="font-thai font-bold text-xs leading-none">
          {isOpen ? 'ปิด' : 'เมนู'}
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
