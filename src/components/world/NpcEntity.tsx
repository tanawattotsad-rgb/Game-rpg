import {TILE_PIXEL_SIZE} from '../../data/worldMapData';
import type {Direction, NpcDefinition} from '../../types/rpg';
import {TopDownNpcSprite} from './PixelWorldSprites';

interface NpcEntityProps {
  npc: NpcDefinition;
  isNearby: boolean;
  isTalking: boolean;
  overrideFacing?: Direction;
  onTalkClick: (npc: NpcDefinition) => void;
}

export function NpcEntity({
  npc,
  isNearby,
  isTalking,
  overrideFacing,
  onTalkClick,
}: NpcEntityProps) {
  const effectiveFacing = overrideFacing ?? npc.facing;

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
      {/* Crisp Pixel Talk Prompt when player is within interact radius */}
      {isNearby && !isTalking && (
        <button
          type="button"
          onClick={() => onTalkClick(npc)}
          aria-label={`พูดคุยกับ ${npc.name}`}
          className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#F5B82E] border-2 border-[#0D1021] text-[#0D1021] shadow-md cursor-pointer animate-bounce whitespace-nowrap z-30 min-h-[24px]"
        >
          <span className="font-pixel text-[8px] font-bold leading-none block">
            TALK
          </span>
        </button>
      )}

      {/* Quiet Compact NPC Nameplate */}
      <div
        className="absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-[1px] bg-[#0D1021]/85 border whitespace-nowrap pointer-events-none"
        style={{borderColor: isNearby ? '#F5B82E' : npc.accentHex}}
      >
        <span
          className="font-pixel text-[7.5px] leading-none block"
          style={{color: isNearby ? '#FDE68A' : npc.accentHex}}
        >
          {npc.englishLabel}
        </span>
      </div>

      {/* High-detail 24x24 Stationary NPC Sprite with natural idle breathing */}
      <button
        type="button"
        onClick={() => {
          if (isNearby) {
            onTalkClick(npc);
          }
        }}
        aria-label={`${npc.name} (${npc.role})`}
        className={`w-full h-full block bg-transparent border-0 pixel-sprite-idle ${
          isNearby ? 'cursor-pointer ring-2 ring-[#F5B82E]/85' : 'cursor-default'
        }`}
      >
        <TopDownNpcSprite npcId={npc.id} facing={effectiveFacing} />
      </button>
    </div>
  );
}
