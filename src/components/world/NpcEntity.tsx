import {TILE_PIXEL_SIZE} from '../../data/worldMapData';
import type {NpcDefinition} from '../../types/rpg';
import {TopDownNpcSprite} from './PixelWorldSprites';

interface NpcEntityProps {
  npc: NpcDefinition;
  isNearby: boolean;
  isTalking: boolean;
  onTalkClick: (npc: NpcDefinition) => void;
}

export function NpcEntity({npc, isNearby, isTalking, onTalkClick}: NpcEntityProps) {
  return (
    <div
      className="absolute top-0 left-0"
      style={{
        width: `${TILE_PIXEL_SIZE}px`,
        height: `${TILE_PIXEL_SIZE}px`,
        transform: `translate3d(${npc.x * TILE_PIXEL_SIZE}px, ${npc.y * TILE_PIXEL_SIZE}px, 0)`,
        zIndex: Math.round(npc.y * 10) + 10,
      }}
    >
      {/* 8-bit Pixel Speech Indicator when Player is within range */}
      {isNearby && !isTalking && (
        <button
          type="button"
          onClick={() => onTalkClick(npc)}
          aria-label={`พูดคุยกับ ${npc.name}`}
          className="absolute -top-11 left-1/2 -translate-x-1/2 px-2 py-1 bg-[#F5B82E] border-2 border-[#0D1021] text-[#0D1021] shadow-md cursor-pointer animate-bounce whitespace-nowrap z-30"
        >
          <span className="font-pixel text-[9px] font-bold leading-none block">
            TALK
          </span>
        </button>
      )}

      {/* NPC Nameplate */}
      <div
        className="absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-[#0D1021]/90 border whitespace-nowrap pointer-events-none"
        style={{borderColor: isNearby ? '#F5B82E' : npc.accentHex}}
      >
        <span
          className="font-pixel text-[8px] leading-none block"
          style={{color: isNearby ? '#F5B82E' : npc.accentHex}}
        >
          {npc.englishLabel}
        </span>
      </div>

      {/* Crisp Pixel Sprite with subtle Idle animation */}
      <button
        type="button"
        onClick={() => {
          if (isNearby) {
            onTalkClick(npc);
          }
        }}
        aria-label={`${npc.name} (${npc.role})`}
        className={`w-full h-full p-0.5 block bg-transparent border-0 pixel-sprite-idle ${
          isNearby ? 'cursor-pointer ring-2 ring-[#F5B82E]/80 rounded-none' : 'cursor-default'
        }`}
      >
        <TopDownNpcSprite npcId={npc.id} facing={npc.facing} />
      </button>
    </div>
  );
}
