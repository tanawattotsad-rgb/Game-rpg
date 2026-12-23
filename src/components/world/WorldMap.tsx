import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {MONSTERS} from '../../data/combatData';
import {VILLAGE_NPCS} from '../../data/npcData';
import {
  STARTER_VILLAGE_GRID,
  TILE_PIXEL_SIZE,
  WORLD_COLS,
  WORLD_ROWS,
} from '../../data/worldMapData';
import type {
  CharacterClassId,
  Direction,
  MonsterDefinition,
  MonsterId,
  NpcDefinition,
  NpcId,
  TileType,
  WorldPositionState,
} from '../../types/rpg';
import {MonsterPixelSprite} from '../combat/MonsterPixelSprite';
import {NpcEntity} from './NpcEntity';
import {WorldTileSprite} from './PixelWorldSprites';
import {Player} from './Player';

export interface WorldRewardPopup {
  id: string;
  text: string;
  tone: 'xp' | 'gold' | 'item' | 'level';
  x: number;
  y: number;
}

export interface WorldMapHandle {
  /** Updates player transform and wakes smooth camera damping directly on DOM without React re-render */
  syncPlayerPosition: (pos: WorldPositionState) => void;
}

const WorldTileCell = memo(function WorldTileCell({
  type,
  waterFrame,
  variant,
}: {
  type: TileType;
  waterFrame: 0 | 1 | 2;
  variant: 0 | 1 | 2 | 3;
}) {
  return (
    <div style={{width: `${TILE_PIXEL_SIZE}px`, height: `${TILE_PIXEL_SIZE}px`}}>
      <WorldTileSprite type={type} waterFrame={waterFrame} variant={variant} />
    </div>
  );
});

/** Precomputed static ambient daylight mote coordinates (zero per-frame allocations) */
const AMBIENT_MOTES = [
  {left: '14%', top: '28%', delay: '0s', size: 4},
  {left: '33%', top: '62%', delay: '1.8s', size: 3},
  {left: '52%', top: '34%', delay: '3.2s', size: 4},
  {left: '68%', top: '70%', delay: '0.9s', size: 3},
  {left: '82%', top: '42%', delay: '4.1s', size: 4},
  {left: '24%', top: '78%', delay: '2.5s', size: 3},
] as const;

interface WorldMapProps {
  playerPos: WorldPositionState;
  walkFrame: 0 | 1;
  isMoving: boolean;
  classId: CharacterClassId;
  callsign: string;
  nearbyNpcId: NpcId | null;
  talkingNpcId: NpcId | null;
  onTalkNpc: (npc: NpcDefinition) => void;
  nearbyMonsterId?: MonsterId | null;
  onEngageMonster?: (monster: MonsterDefinition) => void;
  rewardPopups?: WorldRewardPopup[];
  stepDust?: {x: number; y: number; key: number} | null;
}

const CAMERA_DAMPING = 11;

function computeClampedCameraOffset(
  px: number,
  py: number,
  vw: number,
  vh: number,
  mapW: number,
  mapH: number,
) {
  const playerCenterX = (px + 0.5) * TILE_PIXEL_SIZE;
  const playerCenterY = (py + 0.5) * TILE_PIXEL_SIZE;

  // Center map cleanly if viewport exceeds map size (e.g., 20:9 ultrawide or desktop)
  const targetX =
    vw >= mapW
      ? -(vw - mapW) / 2
      : Math.max(0, Math.min(mapW - vw, playerCenterX - vw / 2));

  const targetY =
    vh >= mapH
      ? -(vh - mapH) / 2
      : Math.max(0, Math.min(mapH - vh, playerCenterY - vh / 2));

  return {x: targetX, y: targetY};
}

function getNpcFacingTowardPlayer(
  npc: NpcDefinition,
  playerPos: WorldPositionState,
): Direction {
  const dx = playerPos.x - npc.x;
  const dy = playerPos.y - npc.y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'right' : 'left';
  }
  return dy >= 0 ? 'down' : 'up';
}

export const WorldMap = forwardRef<WorldMapHandle, WorldMapProps>(function WorldMap(
  {
    playerPos,
    walkFrame,
    isMoving,
    classId,
    callsign,
    nearbyNpcId,
    talkingNpcId,
    onTalkNpc,
    nearbyMonsterId = null,
    onEngageMonster,
    rewardPopups = [],
    stepDust = null,
  },
  ref,
) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cameraLayerRef = useRef<HTMLDivElement | null>(null);
  const playerElRef = useRef<HTMLDivElement | null>(null);
  const viewportSizeRef = useRef({width: 360, height: 320});
  const [waterFrame, setWaterFrame] = useState<0 | 1 | 2>(0);

  const mapPixelWidth = WORLD_COLS * TILE_PIXEL_SIZE;
  const mapPixelHeight = WORLD_ROWS * TILE_PIXEL_SIZE;

  // Refs for smooth 60fps camera damping without causing full-grid React re-renders
  const targetCamRef = useRef({x: 0, y: 0});
  const currentCamRef = useRef({x: 0, y: 0});
  const hasSnappedRef = useRef(false);
  const latestPlayerPosRef = useRef(playerPos);
  const cameraRafRef = useRef<number | null>(null);
  const lastCamTimeRef = useRef<number>(0);

  const applyCameraTransform = useCallback((camX: number, camY: number) => {
    const el = cameraLayerRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${-Math.round(camX * 2) / 2}px, ${-Math.round(camY * 2) / 2}px, 0)`;
  }, []);

  const stepCameraRef = useRef<(now: number) => void>(() => {});
  stepCameraRef.current = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - lastCamTimeRef.current) / 1000));
    lastCamTimeRef.current = now;

    const cur = currentCamRef.current;
    const tgt = targetCamRef.current;
    const alpha = 1 - Math.exp(-CAMERA_DAMPING * dt);

    const dx = tgt.x - cur.x;
    const dy = tgt.y - cur.y;
    const settled = Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25;

    const nextX = settled ? tgt.x : cur.x + dx * alpha;
    const nextY = settled ? tgt.y : cur.y + dy * alpha;

    if (nextX !== cur.x || nextY !== cur.y) {
      currentCamRef.current = {x: nextX, y: nextY};
      applyCameraTransform(nextX, nextY);
    }

    if (settled) {
      cameraRafRef.current = null;
    } else {
      cameraRafRef.current = window.requestAnimationFrame((t) => stepCameraRef.current(t));
    }
  };

  const ensureCameraRunning = useCallback(() => {
    if (cameraRafRef.current === null) {
      lastCamTimeRef.current = performance.now();
      cameraRafRef.current = window.requestAnimationFrame((t) => stepCameraRef.current(t));
    }
  }, []);

  const syncPlayerPosition = useCallback(
    (pos: WorldPositionState) => {
      latestPlayerPosRef.current = pos;

      // Update player node directly for zero-jitter 60fps movement
      const playerNode = playerElRef.current;
      if (playerNode) {
        playerNode.style.transform = `translate3d(${pos.x * TILE_PIXEL_SIZE}px, ${pos.y * TILE_PIXEL_SIZE}px, 0)`;
        playerNode.style.zIndex = String(Math.round(pos.y * 10) + 10);
      }

      const vw = viewportSizeRef.current.width;
      const vh = viewportSizeRef.current.height;
      const nextTarget = computeClampedCameraOffset(
        pos.x,
        pos.y,
        vw,
        vh,
        mapPixelWidth,
        mapPixelHeight,
      );
      targetCamRef.current = nextTarget;

      if (!hasSnappedRef.current) {
        hasSnappedRef.current = true;
        currentCamRef.current = nextTarget;
        applyCameraTransform(nextTarget.x, nextTarget.y);
      } else {
        ensureCameraRunning();
      }
    },
    [applyCameraTransform, ensureCameraRunning, mapPixelHeight, mapPixelWidth],
  );

  useImperativeHandle(
    ref,
    () => ({
      syncPlayerPosition,
    }),
    [syncPlayerPosition],
  );

  // Measure viewport cleanly on resize and Android orientation/aspect ratio changes
  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const updateSize = () => {
      const nextW = node.clientWidth;
      const nextH = node.clientHeight;
      viewportSizeRef.current = {width: nextW, height: nextH};
      const curPos = latestPlayerPosRef.current;
      const snapped = computeClampedCameraOffset(
        curPos.x,
        curPos.y,
        nextW,
        nextH,
        mapPixelWidth,
        mapPixelHeight,
      );
      targetCamRef.current = snapped;
      currentCamRef.current = snapped;
      hasSnappedRef.current = true;
      applyCameraTransform(snapped.x, snapped.y);
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, [applyCameraTransform, mapPixelHeight, mapPixelWidth]);

  // Keep camera synced when playerPos updates via React (initial load / reset spawn)
  useEffect(() => {
    syncPlayerPosition(playerPos);
  }, [playerPos, syncPlayerPosition]);

  // Cleanup camera rAF on unmount
  useEffect(() => {
    return () => {
      if (cameraRafRef.current !== null) {
        window.cancelAnimationFrame(cameraRafRef.current);
        cameraRafRef.current = null;
      }
    };
  }, []);

  // Gentle 3-frame flowing river animation
  useEffect(() => {
    const timer = window.setInterval(() => {
      setWaterFrame((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
    }, 480);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      ref={viewportRef}
      className="relative w-full h-full overflow-hidden bg-[#13291E] select-none"
      aria-label="แผนที่หมู่บ้านเริ่มต้น EduSpace RPG"
    >
      {/* Camera Layer: Smooth Exponential Follow & Strictly Clamped Inside Map */}
      <div
        ref={cameraLayerRef}
        className="relative will-change-transform"
        style={{
          width: `${mapPixelWidth}px`,
          height: `${mapPixelHeight}px`,
        }}
      >
        {/* 24x18 High-Detail Pixel Tile Grid with Deterministic Organic Variation */}
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${WORLD_COLS}, ${TILE_PIXEL_SIZE}px)`,
            gridTemplateRows: `repeat(${WORLD_ROWS}, ${TILE_PIXEL_SIZE}px)`,
          }}
        >
          {STARTER_VILLAGE_GRID.map((row, rowIdx) =>
            row.map((tileType, colIdx) => {
              const variant = ((colIdx * 7 + rowIdx * 13) % 4) as 0 | 1 | 2 | 3;
              return (
                <WorldTileCell
                  key={`${colIdx}-${rowIdx}`}
                  type={tileType}
                  waterFrame={tileType === 'water' ? waterFrame : 0}
                  variant={variant}
                />
              );
            }),
          )}
        </div>

        {/* Crisp Map Landmark Labels */}
        <div
          className="absolute pointer-events-none px-1.5 py-[2px] bg-[#0D1021]/82 border border-[#F5B82E]/90"
          style={{left: `${4.2 * TILE_PIXEL_SIZE}px`, top: `${1.25 * TILE_PIXEL_SIZE}px`}}
        >
          <span className="font-pixel text-[8px] text-[#FDE68A] whitespace-nowrap block leading-none">
            ACADEMY
          </span>
        </div>

        <div
          className="absolute pointer-events-none px-1.5 py-[2px] bg-[#0D1021]/82 border border-[#38BDF8]/90"
          style={{left: `${17.9 * TILE_PIXEL_SIZE}px`, top: `${1.25 * TILE_PIXEL_SIZE}px`}}
        >
          <span className="font-pixel text-[8px] text-[#BAE6FD] whitespace-nowrap block leading-none">
            GUILD &amp; SHOP
          </span>
        </div>

        <div
          className="absolute pointer-events-none px-1.5 py-[2px] bg-[#0D1021]/82 border border-[#F97316]/90"
          style={{left: `${18.3 * TILE_PIXEL_SIZE}px`, top: `${10.35 * TILE_PIXEL_SIZE}px`}}
        >
          <span className="font-pixel text-[8px] text-[#FDBA74] whitespace-nowrap block leading-none">
            FORGE
          </span>
        </div>

        {/* Walking Footstep Dust Puff */}
        {stepDust && (
          <div
            key={stepDust.key}
            aria-hidden="true"
            className="world-step-dust absolute pointer-events-none w-3 h-2 bg-[#E6D5B8]/70"
            style={{
              left: `${(stepDust.x + 0.5) * TILE_PIXEL_SIZE}px`,
              top: `${(stepDust.y + 0.85) * TILE_PIXEL_SIZE}px`,
              zIndex: Math.round(stepDust.y * 10) + 5,
            }}
          />
        )}

        {/* Stationary Village NPCs (Naturally Turn Toward Player When Within Range) */}
        {VILLAGE_NPCS.map((npc) => {
          const isNear = nearbyNpcId === npc.id;
          return (
            <NpcEntity
              key={npc.id}
              npc={npc}
              isNearby={isNear}
              isTalking={talkingNpcId === npc.id}
              overrideFacing={
                isNear || talkingNpcId === npc.id
                  ? getNpcFacingTowardPlayer(npc, playerPos)
                  : undefined
              }
              onTalkClick={onTalkNpc}
            />
          );
        })}

        {/* Designated Area Monster Spawns */}
        {MONSTERS.map((monster) => {
          const isNear = nearbyMonsterId === monster.id;
          return (
            <button
              key={monster.id}
              type="button"
              onClick={() => onEngageMonster?.(monster)}
              aria-label={`ต่อสู้กับ ${monster.nameThai} (${monster.nameEnglish})`}
              className="absolute z-10 flex flex-col items-center cursor-pointer group"
              style={{
                left: `${monster.spawnX * TILE_PIXEL_SIZE}px`,
                top: `${monster.spawnY * TILE_PIXEL_SIZE}px`,
                width: `${TILE_PIXEL_SIZE}px`,
                height: `${TILE_PIXEL_SIZE}px`,
              }}
            >
              <div
                className={`-mt-4 px-1 py-[1px] bg-[#0D1021]/85 border text-[7.5px] font-pixel whitespace-nowrap pointer-events-none ${
                  isNear ? 'border-[#F5B82E] text-[#FDE68A]' : 'border-[#FB7185] text-[#FECACA]'
                }`}
              >
                {monster.nameEnglish}
              </div>
              <div
                className={`w-10 h-10 pixel-sprite-idle transition-transform ${
                  isNear ? 'scale-110' : 'group-hover:scale-105'
                }`}
              >
                <MonsterPixelSprite monsterId={monster.id} className="w-full h-full" />
              </div>
            </button>
          );
        })}

        {/* Player Character Sprite (Direct DOM Ref Updates for 60fps Android Smoothness) */}
        <Player
          ref={playerElRef}
          x={playerPos.x}
          y={playerPos.y}
          direction={playerPos.direction}
          walkFrame={walkFrame}
          isMoving={isMoving}
          classId={classId}
          callsign={callsign}
        />

        {/* Floating World Reward Popups (+EXP, +Gold, Item, Level Up) */}
        {rewardPopups.map((popup) => (
          <div
            key={popup.id}
            role="status"
            className={`world-reward-float absolute pointer-events-none font-pixel text-[10px] sm:text-xs font-bold whitespace-nowrap px-1.5 py-0.5 bg-[#0D1021]/85 border z-40 shadow-md ${
              popup.tone === 'level'
                ? 'border-[#F5B82E] text-[#FEF08A]'
                : popup.tone === 'gold'
                  ? 'border-[#F5B82E] text-[#FDE68A]'
                  : popup.tone === 'item'
                    ? 'border-[#38BDF8] text-[#BAE6FD]'
                    : 'border-[#2EE59D] text-[#A7F3D0]'
            }`}
            style={{
              left: `${(popup.x + 0.5) * TILE_PIXEL_SIZE}px`,
              top: `${(popup.y - 0.35) * TILE_PIXEL_SIZE}px`,
            }}
          >
            {popup.text}
          </div>
        ))}
      </div>

      {/* Subtle Ambient Daylight Motes & Soft Edge Vignette (Pure CSS Compositor, Zero Re-renders) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {AMBIENT_MOTES.map((mote, i) => (
          <span
            key={i}
            className="world-ambient-mote absolute bg-[#FEF08A]/55"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
            }}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 42px rgba(8, 13, 24, 0.38)',
          }}
        />
      </div>
    </div>
  );
});
