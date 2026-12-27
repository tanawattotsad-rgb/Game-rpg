import {ChevronRight, MessageSquare, X} from 'lucide-react';
import type {ReactNode} from 'react';
import {useEffect, useRef} from 'react';
import type {NpcDefinition} from '../../types/rpg';
import {TopDownNpcSprite} from './PixelWorldSprites';

const DIALOGUE_OPEN_GUARD_MS = 240;

interface NpcDialogueBoxProps {
  npc: NpcDefinition;
  lineIndex: number;
  onNextLine: () => void;
  onClose: () => void;
  questPanel?: ReactNode;
  shopPanel?: ReactNode;
  blacksmithPanel?: ReactNode;
}

export function NpcDialogueBox({
  npc,
  lineIndex,
  onNextLine,
  onClose,
  questPanel,
  shopPanel,
  blacksmithPanel,
}: NpcDialogueBoxProps) {
  const totalLines = npc.dialogueLines.length;
  const currentText = npc.dialogueLines[lineIndex] ?? '';
  const hasNextLine = lineIndex < totalLines - 1;

  const dialogCardRef = useRef<HTMLDivElement | null>(null);
  const mountedAtRef = useRef<number>(0);
  const closingRef = useRef(false);

  useEffect(() => {
    mountedAtRef.current = performance.now();
    closingRef.current = false;

    const rafId = window.requestAnimationFrame(() => {
      dialogCardRef.current?.focus({preventScroll: true});
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [npc.id]);

  const isWithinOpenGuard = () =>
    performance.now() - mountedAtRef.current < DIALOGUE_OPEN_GUARD_MS;

  const handleSafeClose = () => {
    if (closingRef.current || isWithinOpenGuard()) return;
    closingRef.current = true;
    onClose();
  };

  const handleSafeNext = () => {
    if (closingRef.current || isWithinOpenGuard() || !hasNextLine) return;
    onNextLine();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (isWithinOpenGuard()) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (!closingRef.current) {
          closingRef.current = true;
          onClose();
        }
      } else if (
        (e.key === 'Enter' || e.key === ' ') &&
        !questPanel &&
        !shopPanel &&
        !blacksmithPanel
      ) {
        e.preventDefault();
        e.stopPropagation();
        if (hasNextLine) {
          if (!closingRef.current) onNextLine();
        } else if (!closingRef.current) {
          closingRef.current = true;
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasNextLine, onNextLine, onClose, questPanel, shopPanel, blacksmithPanel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="npc-dialogue-name"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 bg-[#070914]/82 flex items-end sm:items-center justify-center p-2 sm:p-4 safe-inset-hud"
    >
      <div
        ref={dialogCardRef}
        tabIndex={-1}
        className="pixel-modal-enter w-full max-w-2xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-4xl max-h-[calc(100dvh-16px)] flex flex-col overflow-hidden pixel-frame-gold bg-[#12162F] shadow-2xl focus:outline-none"
      >
        {/* Pinned Header: NPC Pixel Avatar + Name + Role + Page Counter */}
        <header className="shrink-0 flex items-start justify-between gap-3 px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b-2 border-[#27305F] bg-[#161B36]">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-12 h-12 sm:w-14 sm:h-14 bg-[#0D1021] border-2 shrink-0 p-1"
              style={{borderColor: npc.accentHex}}
            >
              <TopDownNpcSprite npcId={npc.id} facing="down" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-pixel text-[10px] px-1.5 py-0.5 bg-[#0D1021] border"
                  style={{color: npc.accentHex, borderColor: npc.accentHex}}
                >
                  {npc.englishLabel}
                </span>
                <span className="text-xs text-[#A5B1DE]">{npc.role}</span>
              </div>
              <h2
                id="npc-dialogue-name"
                className="mt-0.5 text-base sm:text-xl font-bold text-white truncate"
              >
                {npc.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-pixel text-[10px] text-[#F5B82E] bg-[#0D1021] border border-[#2C3566] px-2 py-1 tabular-nums">
              {lineIndex + 1}/{totalLines}
            </span>
          </div>
        </header>

        {/* Scrollable Body: Dialogue Text + Embedded NPC Panels */}
        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll-safe px-3.5 py-3 sm:px-5 sm:py-4 space-y-3">
          <div className="p-3 sm:p-4 bg-[#0D1021] border-2 border-[#27305F] min-h-[64px] sm:min-h-[84px] flex items-center">
            <p className="text-sm sm:text-base text-[#F4F6FF] leading-relaxed">
              {currentText}
            </p>
          </div>

          {/* Optional Interactive Quest Panel for Quest Master NPC */}
          {questPanel}

          {/* Optional Interactive Shop Panel for Merchant NPC */}
          {shopPanel}

          {/* Optional Interactive Blacksmith Panel for Blacksmith NPC */}
          {blacksmithPanel}
        </div>

        {/* Pinned Footer Controls: Next Message & Close Dialogue */}
        <footer className="shrink-0 px-3.5 py-2.5 sm:px-5 sm:py-3 border-t-2 border-[#27305F] bg-[#0F1329] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-[#94A3D8]">
            <MessageSquare className="w-3.5 h-3.5 text-[#F5B82E]" />
            <span>ระหว่างสนทนา ระบบจะล็อกการเดินตัวละครชั่วคราว</span>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5 sm:ml-auto">
            <button
              type="button"
              onClick={handleSafeClose}
              className={`${
                hasNextLine ? 'pixel-btn-secondary' : 'pixel-btn-primary'
              } inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold cursor-pointer touch-manipulation`}
            >
              <X className="w-4 h-4 shrink-0" />
              <span>ปิดบทสนทนา</span>
            </button>

            <button
              type="button"
              onClick={handleSafeNext}
              disabled={!hasNextLine}
              className={`${
                hasNextLine
                  ? 'pixel-btn-primary cursor-pointer'
                  : 'pixel-btn-disabled'
              } inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold touch-manipulation`}
            >
              <span>ข้อความถัดไป</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
