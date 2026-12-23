import {ChevronRight, MessageSquare, X} from 'lucide-react';
import type {ReactNode} from 'react';
import {useEffect} from 'react';
import type {NpcDefinition} from '../../types/rpg';
import {TopDownNpcSprite} from './PixelWorldSprites';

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (
        (e.key === 'Enter' || e.key === ' ') &&
        !questPanel &&
        !shopPanel &&
        !blacksmithPanel
      ) {
        e.preventDefault();
        if (hasNextLine) {
          onNextLine();
        } else {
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
      className="fixed inset-0 z-50 bg-[#070914]/65 backdrop-blur-[1px] flex items-end sm:items-center justify-center safe-inset-hud"
    >
      <div className="w-full max-w-2xl [@media(orientation:landscape)_and_(max-height:560px)]:max-w-4xl max-h-[92dvh] overflow-y-auto modal-scroll-safe pixel-frame-gold bg-[#12162F] p-3.5 sm:p-5 shadow-2xl">
        {/* Header: NPC Pixel Avatar + Name + Role + Page Counter */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#27305F]">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-12 h-12 sm:w-16 sm:h-16 bg-[#0D1021] border-2 shrink-0 p-1.5"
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
                className="mt-1 text-base sm:text-xl font-bold text-white truncate"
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
        </div>

        {/* Dialogue Message Body */}
        <div className="mt-3 p-3 sm:p-4 bg-[#0D1021] border-2 border-[#27305F] min-h-[72px] sm:min-h-[92px] flex items-center">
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

        {/* Footer Controls: Next Message & Close Dialogue */}
        <div className="mt-3 sm:mt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-[#94A3D8]">
            <MessageSquare className="w-3.5 h-3.5 text-[#F5B82E]" />
            <span>ระหว่างสนทนา ระบบจะล็อกการเดินตัวละครชั่วคราว</span>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-row items-stretch sm:items-center gap-2.5 sm:ml-auto">
            <button
              type="button"
              onClick={onClose}
              className={`${
                hasNextLine ? 'pixel-btn-secondary' : 'pixel-btn-primary'
              } inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold cursor-pointer`}
            >
              <X className="w-4 h-4 shrink-0" />
              <span>ปิดบทสนทนา</span>
            </button>

            <button
              type="button"
              onClick={onNextLine}
              disabled={!hasNextLine}
              className={`${
                hasNextLine
                  ? 'pixel-btn-primary cursor-pointer'
                  : 'bg-[#1A2040] text-[#6471A8] border-2 border-[#2B3463] cursor-not-allowed'
              } inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold`}
            >
              <span>ข้อความถัดไป</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
