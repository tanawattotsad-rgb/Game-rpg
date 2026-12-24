import {X} from 'lucide-react';
import type {ButtonHTMLAttributes, ReactNode} from 'react';
import {useEffect} from 'react';
import type {ItemRarity} from '../../types/rpg';

export type ExtendedRarity = ItemRarity | 'Legendary';

export function getRarityCardClass(rarity: ExtendedRarity, isSelected = false): string {
  const base = (() => {
    switch (rarity) {
      case 'Legendary':
        return 'rarity-card-legendary';
      case 'Epic':
        return 'rarity-card-epic';
      case 'Rare':
        return 'rarity-card-rare';
      case 'Uncommon':
        return 'rarity-card-uncommon';
      case 'Common':
      default:
        return 'rarity-card-common';
    }
  })();
  return isSelected ? `${base} rarity-card-selected` : base;
}

interface PixelPanelProps {
  variant?: 'default' | 'gold' | 'emerald';
  className?: string;
  children: ReactNode;
}

export function PixelPanel({
  variant = 'default',
  className = '',
  children,
}: PixelPanelProps) {
  const frameClass =
    variant === 'gold'
      ? 'pixel-frame-gold'
      : variant === 'emerald'
        ? 'pixel-frame-emerald'
        : 'pixel-frame';
  return (
    <div className={`${frameClass} pixel-panel-enter ${className}`.trim()}>
      {children}
    </div>
  );
}

interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'emerald' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function PixelButton({
  variant = 'secondary',
  size = 'md',
  className = '',
  disabled,
  type = 'button',
  ...props
}: PixelButtonProps) {
  const variantClass = disabled
    ? 'pixel-btn-disabled'
    : variant === 'primary'
      ? 'pixel-btn-primary'
      : variant === 'emerald'
        ? 'pixel-btn-emerald'
        : variant === 'danger'
          ? 'pixel-btn-danger'
          : 'pixel-btn-secondary';

  const sizeClass =
    size === 'lg'
      ? 'px-5 py-2.5 min-h-[48px] text-sm font-bold'
      : size === 'sm'
        ? 'px-3 py-1.5 min-h-[44px] text-xs font-semibold'
        : 'px-4 py-2 min-h-[44px] text-xs sm:text-sm font-bold';

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${variantClass} inline-flex items-center justify-center gap-1.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B82E] ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
      } ${sizeClass} ${className}`.trim()}
      {...props}
    />
  );
}

interface PixelTabButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active: boolean;
}

export function PixelTabButton({
  active,
  className = '',
  type = 'button',
  children,
  ...props
}: PixelTabButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={`pixel-tab min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B82E] ${
        active ? 'pixel-tab-active' : 'pixel-tab-idle'
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

interface PixelModalShellProps {
  title: string;
  subtitle?: string;
  kicker?: ReactNode;
  maxWidthClass?: string;
  zIndexClass?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  onClose: () => void;
  closeLabel?: string;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Shared 3-zone pinned Fantasy Pixel Art modal shell tailored for Android Landscape.
 * Header and footer remain pinned (shrink-0) so primary action buttons stay visible
 * immediately without scrolling on 360px-412px tall landscape screens.
 */
export function PixelModalShell({
  title,
  subtitle,
  kicker,
  maxWidthClass = 'max-w-xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-4xl',
  zIndexClass = 'z-50',
  ariaLabel,
  ariaLabelledBy,
  onClose,
  closeLabel = 'ปิดหน้าต่าง',
  footer,
  children,
}: PixelModalShellProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={`fixed inset-0 ${zIndexClass} bg-[#060812]/82 backdrop-blur-[1px] flex items-center justify-center p-2 sm:p-4 safe-inset-hud`}
    >
      <div
        className={`pixel-modal-enter w-full ${maxWidthClass} max-h-[calc(100dvh-16px)] sm:max-h-[90dvh] flex flex-col overflow-hidden pixel-frame-gold bg-[#12162F] shadow-2xl`}
      >
        <header className="shrink-0 flex items-center justify-between gap-2.5 px-3 py-2 sm:px-5 sm:py-3 [@media(orientation:landscape)_and_(max-height:560px)]:px-3.5 [@media(orientation:landscape)_and_(max-height:560px)]:py-2 border-b-2 border-[#27305F] bg-[#161B36]">
          <div className="min-w-0 flex-1">
            {kicker && <div className="leading-tight mb-0.5">{kicker}</div>}
            <div className="flex items-baseline gap-2 min-w-0">
              <h2
                id={ariaLabelledBy}
                className="text-sm sm:text-lg [@media(orientation:landscape)_and_(max-height:560px)]:text-base font-bold text-white truncate"
              >
                {title}
              </h2>
              {subtitle && (
                <span className="hidden sm:inline font-pixel text-[10px] text-[#9AA6D6] truncate shrink-0">
                  {subtitle}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="pixel-btn-secondary w-11 h-11 inline-flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B82E]"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll-safe p-3 sm:p-4 [@media(orientation:landscape)_and_(max-height:560px)]:p-2.5">
          {children}
        </div>

        {footer && (
          <footer className="shrink-0 px-3 py-2 sm:px-5 sm:py-3 [@media(orientation:landscape)_and_(max-height:560px)]:px-3.5 [@media(orientation:landscape)_and_(max-height:560px)]:py-2 border-t-2 border-[#27305F] bg-[#161B36]">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
