import {memo, useCallback, useEffect, useRef, useState} from 'react';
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

const WorldTileCell = memo(function WorldTileCell({
  type,
  waterFrame,
}: {
  type: TileType;
  waterFrame: 0 | 1;
}) {
  return (
    <div style={{width: `${TILE_PIXEL_SIZE}px`, height: `${TILE_PIXEL_SIZE}px`}}>
      <WorldTileSprite type={type} waterFrame={waterFrame} />
    </div>
  );
});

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
}

const CAMERA_DAMPING = 10;

function computeClampedCameraTarget(
  px: number,
  py: number,
  vw: number,
  vh: number,
  mapW: number,
  mapH: number,
) {
  const playerCenterX = (px + 0.5) * TILE_PIXEL_SIZE;
  const playerCenterY = (py + 0.5) * TILE_PIXEL_SIZE;

  const maxCamX = Math.max(0, mapW - vw);
  const maxCamY = Math.max(0, mapH - vh);

  return {
    x: Math.max(0, Math.min(maxCamX, playerCenterX - vw / 2)),
    y: Math.max(0, Math.min(maxCamY, playerCenterY - vh / 2)),
  };
}

export function WorldMap({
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
}: WorldMapProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cameraLayerRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState({width: 360, height: 320});
  const [waterFrame, setWaterFrame] = useState<0 | 1>(0);

  const mapPixelWidth = WORLD_COLS * TILE_PIXEL_SIZE;
  const mapPixelHeight = WORLD_ROWS * TILE_PIXEL_SIZE;

  // Refs for smooth 60fps camera damping without causing full-grid React re-renders
  const targetRef = useRef({x: 0, y: 0});
  const currentCamRef = useRef({x: 0, y: 0});
  const hasSnappedRef = useRef(false);
  const latestPlayerPosRef = useRef(playerPos);
  latestPlayerPosRef.current = playerPos;
  const cameraRafRef = useRef<number | null>(null);
  const lastCamTimeRef = useRef<number>(0);

  const stepCameraRef = useRef<(now: number) => void>(() => {});
  stepCameraRef.current = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - lastCamTimeRef.current) / 1000));
    lastCamTimeRef.current = now;

    const cur = currentCamRef.current;
    const tgt = targetRef.current;
    const alpha = 1 - Math.exp(-CAMERA_DAMPING * dt);

    const dx = tgt.x - cur.x;
    const dy = tgt.y - cur.y;
    const settled = Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25;

    const nextX = settled ? tgt.x : cur.x + dx * alpha;
    const nextY = settled ? tgt.y : cur.y + dy * alpha;

    if (nextX !== cur.x || nextY !== cur.y) {
      currentCamRef.current = {x: nextX, y: nextY};
      if (cameraLayerRef.current) {
        cameraLayerRef.current.style.transform = `translate3d(${-Math.round(nextX * 10) / 10}px, ${-Math.round(nextY * 10) / 10}px, 0)`;
      }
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

  // Measure viewport cleanly on resize and Android orientation changes
  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const updateSize = () => {
      const nextW = node.clientWidth;
      const nextH = node.clientHeight;
      setViewportSize({width: nextW, height: nextH});
      const currentPos = latestPlayerPosRef.current;
      const snapped = computeClampedCameraTarget(
        currentPos.x,
        currentPos.y,
        nextW,
        nextH,
        mapPixelWidth,
        mapPixelHeight,
      );
      targetRef.current = snapped;
      currentCamRef.current = snapped;
      if (cameraLayerRef.current) {
        cameraLayerRef.current.style.transform = `translate3d(${-snapped.x}px, ${-snapped.y}px, 0)`;
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, [mapPixelWidth, mapPixelHeight]);

  // Update target camera coordinate whenever player moves and wake camera loop on demand
  useEffect(() => {
    const target = computeClampedCameraTarget(
      playerPos.x,
      playerPos.y,
      viewportSize.width,
      viewportSize.height,
      mapPixelWidth,
      mapPixelHeight,
    );
    targetRef.current = target;

    if (!hasSnappedRef.current) {
      hasSnappedRef.current = true;
      currentCamRef.current = target;
      if (cameraLayerRef.current) {
        cameraLayerRef.current.style.transform = `translate3d(${-target.x}px, ${-target.y}px, 0)`;
      }
      return;
    }

    ensureCameraRunning();
  }, [
    playerPos.x,
    playerPos.y,
    viewportSize.width,
    viewportSize.height,
    mapPixelWidth,
    mapPixelHeight,
    ensureCameraRunning,
  ]);

  // Cleanup camera animation frame on unmount
  useEffect(() => {
    return () => {
      if (cameraRafRef.current !== null) {
        window.cancelAnimationFrame(cameraRafRef.current);
        cameraRafRef.current = null;
      }
    };
  }, []);

  // Gentle 2-frame river shimmer
  useEffect(() => {
    const timer = window.setInterval(() => {
      setWaterFrame((prev) => (prev === 0 ? 1 : 0));
    }, 650);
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
        {/* 24x18 Pixel Tile Grid */}
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${WORLD_COLS}, ${TILE_PIXEL_SIZE}px)`,
            gridTemplateRows: `repeat(${WORLD_ROWS}, ${TILE_PIXEL_SIZE}px)`,
          }}
        >
          {STARTER_VILLAGE_GRID.map((row, rowIdx) =>
            row.map((tileType, colIdx) => (
              <WorldTileCell
                key={`${colIdx}-${rowIdx}`}
                type={tileType}
                waterFrame={tileType === 'water' ? waterFrame : 0}
              />
            )),
          )}
        </div>

        {/* Landmark Labels on Map Buildings */}
        <div
          className="absolute pointer-events-none px-1.5 py-0.5 bg-[#0D1021]/85 border border-[#F5B82E]"
          style={{left: `${4.3 * TILE_PIXEL_SIZE}px`, top: `${1.3 * TILE_PIXEL_SIZE}px`}}
        >
          <span className="font-pixel text-[9px] text-[#F5B82E] whitespace-nowrap">
            ACADEMY HALL
          </span>
        </div>

        <div
          className="absolute pointer-events-none px-1.5 py-0.5 bg-[#0D1021]/85 border border-[#38BDF8]"
          style={{left: `${17.7 * TILE_PIXEL_SIZE}px`, top: `${1.3 * TILE_PIXEL_SIZE}px`}}
        >
          <span className="font-pixel text-[9px] text-[#38BDF8] whitespace-nowrap">
            GUILD HOUSE
          </span>
        </div>

        {/* Village NPCs */}
        {VILLAGE_NPCS.map((npc) => (
          <NpcEntity
            key={npc.id}
            npc={npc}
            isNearby={nearbyNpcId === npc.id}
            isTalking={talkingNpcId === npc.id}
            onTalkClick={onTalkNpc}
          />
        ))}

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
                className={`-mt-4 px-1 py-[1px] bg-[#0D1021]/90 border text-[8px] font-pixel whitespace-nowrap pointer-events-none ${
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

        {/* Player Character Sprite */}
        <Player
          x={playerPos.x}
          y={playerPos.y}
          direction={playerPos.direction}
          walkFrame={walkFrame}
          isMoving={isMoving}
          classId={classId}
          callsign={callsign}
        />
      </div>
    </div>
  );
}
