import {forwardRef} from 'react';
import {TILE_PIXEL_SIZE} from '../../data/worldMapData';
import type {CharacterClassId, Direction} from '../../types/rpg';
import {type CharacterAnimState, TopDownPlayerSprite} from './PixelWorldSprites';
import {getDepthZIndex, PixelGroundShadow} from './WorldDepthLayers';

interface PlayerProps {
  x: number;
  y: number;
  direction: Direction;
  walkFrame: 0 | 1;
  isMoving: boolean;
  classId: CharacterClassId;
  callsign: string;
  animState?: CharacterAnimState;
}

export const Player = forwardRef<HTMLDivElement, PlayerProps>(function Player(
  {
    x,
    y,
    direction,
    walkFrame,
    isMoving,
    classId,
    callsign,
    animState,
  },
  ref,
) {
  const effectiveAnim: CharacterAnimState =
    animState ?? (isMoving ? 'walk' : 'idle');

  return (
    <div
      ref={ref}
      className="absolute top-0 left-0 pointer-events-none will-change-transform"
      style={{
        width: `${TILE_PIXEL_SIZE}px`,
        height: `${TILE_PIXEL_SIZE}px`,
        transform: `translate3d(${x * TILE_PIXEL_SIZE}px, ${y * TILE_PIXEL_SIZE}px, 0)`,
        zIndex: getDepthZIndex(y + 0.08),
      }}
    >
      {/* Crisp Grounded 2.5D Pixel Contact Shadow (stays planted while sprite bobs) */}
      <PixelGroundShadow
        widthPx={32}
        heightPx={10}
        opacity={0.5}
        className="absolute bottom-[1px] left-1/2 -translate-x-1/2"
      />

      {/* Crisp Compact Hero Callsign Nameplate */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-1.5 py-[1px] bg-[#0D1021]/85 border border-[#F5B82E]/90 whitespace-nowrap">
        <span className="font-pixel text-[8px] text-[#FDE68A] leading-none block">
          {callsign}
        </span>
      </div>

      {/* High-detail 24x24 Top-Down Pixel Sprite */}
      <div
        className={`relative w-full h-full ${
          effectiveAnim === 'walk'
            ? walkFrame === 1
              ? '-translate-y-[2px]'
              : 'translate-y-0'
            : effectiveAnim === 'idle'
              ? 'pixel-sprite-idle'
              : ''
        } transition-transform duration-75 will-change-transform`}
      >
        <TopDownPlayerSprite
          classId={classId}
          direction={direction}
          walkFrame={effectiveAnim === 'walk' ? walkFrame : 0}
          animState={effectiveAnim}
          showShadow={false}
        />
      </div>
    </div>
  );
});
