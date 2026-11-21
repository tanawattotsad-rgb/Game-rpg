import {TILE_PIXEL_SIZE} from '../../data/worldMapData';
import type {CharacterClassId, Direction} from '../../types/rpg';
import {TopDownPlayerSprite} from './PixelWorldSprites';

interface PlayerProps {
  x: number;
  y: number;
  direction: Direction;
  walkFrame: 0 | 1;
  isMoving: boolean;
  classId: CharacterClassId;
  callsign: string;
}

export function Player({
  x,
  y,
  direction,
  walkFrame,
  isMoving,
  classId,
  callsign,
}: PlayerProps) {
  return (
    <div
      className="absolute top-0 left-0 pointer-events-none will-change-transform"
      style={{
        width: `${TILE_PIXEL_SIZE}px`,
        height: `${TILE_PIXEL_SIZE}px`,
        transform: `translate3d(${x * TILE_PIXEL_SIZE}px, ${y * TILE_PIXEL_SIZE}px, 0)`,
        zIndex: Math.round(y * 10) + 10,
      }}
    >
      {/* Hero Callsign Nameplate */}
      <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 bg-[#0D1021]/90 border border-[#F5B82E] whitespace-nowrap">
        <span className="font-pixel text-[9px] text-[#F5B82E] leading-none block">
          {callsign}
        </span>
      </div>

      {/* Top-Down Pixel Sprite: Idle Animation when stopped, Walk Stride when moving */}
      <div
        className={`w-full h-full p-0.5 ${
          isMoving
            ? walkFrame === 1
              ? '-translate-y-[3px]'
              : 'translate-y-0'
            : 'pixel-sprite-idle'
        }`}
      >
        <TopDownPlayerSprite
          classId={classId}
          direction={direction}
          walkFrame={isMoving ? walkFrame : 0}
        />
      </div>
    </div>
  );
}
