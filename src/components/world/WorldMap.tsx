import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {getMonstersForMap} from '../../data/combatData';
import {getNpcsForMap} from '../../data/npcData';
import {
  DEFAULT_MAP_ID,
  getMapDefinition,
  TILE_PIXEL_SIZE,
} from '../../data/worldMapData';
import type {
  CharacterClassId,
  Direction,
  MapId,
  MapPortal,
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
import {
  getDepthZIndex,
  ParallaxFarBackdrop,
  ParallaxForegroundOverlay,
  PixelGroundShadow,
  WorldDecorPropsLayer,
  WorldElevatedTrees,
  WorldGroundShadows,
  WorldRoofAccents,
} from './WorldDepthLayers';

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

/** Precomputed glowing jade fireflies for Emerald Forest (10 particles, CSS transform+opacity only) */
const EMERALD_FIREFLIES = [
  {left: '10%', top: '24%', delay: '0s', size: 4},
  {left: '22%', top: '66%', delay: '1.4s', size: 3},
  {left: '35%', top: '30%', delay: '2.7s', size: 4},
  {left: '47%', top: '74%', delay: '0.6s', size: 3},
  {left: '58%', top: '22%', delay: '3.4s', size: 4},
  {left: '66%', top: '58%', delay: '1.9s', size: 4},
  {left: '74%', top: '36%', delay: '4.0s', size: 3},
  {left: '84%', top: '68%', delay: '2.2s', size: 4},
  {left: '91%', top: '28%', delay: '0.9s', size: 3},
  {left: '29%', top: '82%', delay: '3.1s', size: 3},
] as const;

/** Precomputed crystal spores for Emerald Sanctum dungeon (10 particles, GPU-lightweight) */
const SANCTUM_SPORES = [
  {left: '12%', top: '20%', delay: '0s', size: 4, color: '#5EEAD4'},
  {left: '26%', top: '72%', delay: '1.2s', size: 3, color: '#FDE68A'},
  {left: '38%', top: '34%', delay: '2.4s', size: 4, color: '#2DD4BF'},
  {left: '51%', top: '64%', delay: '0.8s', size: 3, color: '#FDE68A'},
  {left: '63%', top: '28%', delay: '3.1s', size: 4, color: '#6EE7B7'},
  {left: '72%', top: '78%', delay: '1.7s', size: 3, color: '#5EEAD4'},
  {left: '80%', top: '38%', delay: '3.9s', size: 4, color: '#F5B82E'},
  {left: '88%', top: '62%', delay: '2.1s', size: 3, color: '#2DD4BF'},
  {left: '19%', top: '48%', delay: '2.9s', size: 3, color: '#6EE7B7'},
  {left: '93%', top: '26%', delay: '0.5s', size: 3, color: '#FDE68A'},
] as const;

interface WorldMapProps {
  mapId?: MapId;
  playerPos: WorldPositionState;
  walkFrame: 0 | 1;
  isMoving: boolean;
  classId: CharacterClassId;
  callsign: string;
  nearbyNpcId: NpcId | null;
  talkingNpcId: NpcId | null;
  onTalkNpc: (npc: NpcDefinition) => void;
  onNpcTooFar?: (npc: NpcDefinition) => void;
  nearbyMonsterId?: MonsterId | null;
  onEngageMonster?: (monster: MonsterDefinition) => void;
  nearbyPortalId?: string | null;
  onUsePortal?: (portal: MapPortal) => void;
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
    mapId = DEFAULT_MAP_ID,
    playerPos,
    walkFrame,
    isMoving,
    classId,
    callsign,
    nearbyNpcId,
    talkingNpcId,
    onTalkNpc,
    onNpcTooFar,
    nearbyMonsterId = null,
    onEngageMonster,
    nearbyPortalId = null,
    onUsePortal,
    rewardPopups = [],
    stepDust = null,
  },
  ref,
) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cameraLayerRef = useRef<HTMLDivElement | null>(null);
  const parallaxFarRef = useRef<HTMLDivElement | null>(null);
  const parallaxMidRef = useRef<HTMLDivElement | null>(null);
  const parallaxFgRef = useRef<HTMLDivElement | null>(null);
  const playerElRef = useRef<HTMLDivElement | null>(null);
  const viewportSizeRef = useRef({width: 360, height: 320});
  const [ambientTick, setAmbientTick] = useState<number>(0);
  const waterFrame = (ambientTick % 3) as 0 | 1 | 2;

  const mapDef = getMapDefinition(mapId);
  const mapNpcs = getNpcsForMap(mapDef.id);
  const mapMonsters = getMonstersForMap(mapDef.id);
  const mapPixelWidth = mapDef.cols * TILE_PIXEL_SIZE;
  const mapPixelHeight = mapDef.rows * TILE_PIXEL_SIZE;

  // Refs for smooth 60fps camera damping without causing full-grid React re-renders
  const targetCamRef = useRef({x: 0, y: 0});
  const currentCamRef = useRef({x: 0, y: 0});
  const hasSnappedRef = useRef(false);
  const latestPlayerPosRef = useRef(playerPos);
  const cameraRafRef = useRef<number | null>(null);
  const lastCamTimeRef = useRef<number>(0);

  const applyCameraTransform = useCallback(
    (camX: number, camY: number) => {
      const roundedX = Math.round(camX * 2) / 2;
      const roundedY = Math.round(camY * 2) / 2;
      const el = cameraLayerRef.current;
      if (el) {
        el.style.transform = `translate3d(${-roundedX}px, ${-roundedY}px, 0)`;
      }
      // Normalized clamped parallax stays safely inside layer bleed margins (-inset-x-24 / -inset-12)
      const maxScrollX = Math.max(0, mapPixelWidth - viewportSizeRef.current.width);
      const maxScrollY = Math.max(0, mapPixelHeight - viewportSizeRef.current.height);
      const nx = maxScrollX > 0 ? Math.max(-0.5, Math.min(0.5, roundedX / maxScrollX - 0.5)) : 0;
      const ny = maxScrollY > 0 ? Math.max(-0.5, Math.min(0.5, roundedY / maxScrollY - 0.5)) : 0;

      if (parallaxFarRef.current) {
        parallaxFarRef.current.style.transform = `translate3d(${Math.round(-nx * 52)}px, ${Math.round(-ny * 20)}px, 0)`;
      }
      if (parallaxMidRef.current) {
        parallaxMidRef.current.style.transform = `translate3d(${Math.round(-nx * 100)}px, ${Math.round(-ny * 36)}px, 0)`;
      }
      if (parallaxFgRef.current) {
        parallaxFgRef.current.style.transform = `translate3d(${Math.round(-nx * 36)}px, ${Math.round(-ny * 22)}px, 0)`;
      }
    },
    [mapPixelHeight, mapPixelWidth],
  );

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
        playerNode.style.zIndex = String(getDepthZIndex(pos.y + 0.08));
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

  // Snap camera immediately on map switch so warping never lerps across maps
  useEffect(() => {
    hasSnappedRef.current = false;
  }, [mapDef.id]);

  // Keep camera synced when playerPos updates via React (initial load / reset spawn / map warp)
  useEffect(() => {
    syncPlayerPosition(playerPos);
  }, [mapDef.id, playerPos, syncPlayerPosition]);

  // Cleanup camera rAF on unmount
  useEffect(() => {
    return () => {
      if (cameraRafRef.current !== null) {
        window.cancelAnimationFrame(cameraRafRef.current);
        cameraRafRef.current = null;
      }
    };
  }, []);

  // Gentle shared ambient timer for flowing river (3 frames) & world monster idle sheets.
  // Pauses automatically when browser tab is hidden to save mobile CPU/battery.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setAmbientTick((prev) => prev + 1);
    }, 480);
    return () => window.clearInterval(timer);
  }, []);

  const waterTileCoords = useMemo(() => {
    const coords: Array<{colIdx: number; rowIdx: number; variant: 0 | 1 | 2 | 3}> = [];
    for (let rowIdx = 0; rowIdx < mapDef.grid.length; rowIdx++) {
      const row = mapDef.grid[rowIdx];
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        if (row[colIdx] === 'water') {
          coords.push({
            colIdx,
            rowIdx,
            variant: ((colIdx * 7 + rowIdx * 13) % 4) as 0 | 1 | 2 | 3,
          });
        }
      }
    }
    return coords;
  }, [mapDef]);

  const staticGridElement = useMemo(
    () => (
      <div
        className="relative grid"
        style={{
          gridTemplateColumns: `repeat(${mapDef.cols}, ${TILE_PIXEL_SIZE}px)`,
          gridTemplateRows: `repeat(${mapDef.rows}, ${TILE_PIXEL_SIZE}px)`,
          zIndex: 1,
          filter:
            mapDef.id === 'emerald_sanctum'
              ? 'brightness(0.74) saturate(0.92) hue-rotate(12deg) contrast(1.08)'
              : undefined,
        }}
      >
        {mapDef.grid.map((row, rowIdx) =>
          row.map((tileType, colIdx) => {
            const variant = ((colIdx * 7 + rowIdx * 13) % 4) as 0 | 1 | 2 | 3;
            return (
              <WorldTileCell
                key={`${colIdx}-${rowIdx}`}
                type={tileType}
                waterFrame={0}
                variant={variant}
              />
            );
          }),
        )}
      </div>
    ),
    [mapDef],
  );

  const staticDepthOverlaysElement = useMemo(
    () => (
      <>
        <WorldGroundShadows mapId={mapDef.id} />
        <WorldRoofAccents mapId={mapDef.id} />
        <WorldElevatedTrees mapId={mapDef.id} />
        <WorldDecorPropsLayer mapId={mapDef.id} />
      </>
    ),
    [mapDef.id],
  );

  return (
    <div
      ref={viewportRef}
      className="relative isolate z-0 w-full h-full overflow-hidden bg-[#102030] select-none"
      aria-label={`แผนที่${mapDef.nameThai} EduSpace RPG`}
    >
      {/* Layer 0: Far & Mid Parallax Sky, Pixel Mountains & Pine Hills */}
      <ParallaxFarBackdrop
        farRef={parallaxFarRef}
        midRef={parallaxMidRef}
        theme={mapDef.theme}
      />

      {/* Camera Layer: Smooth Exponential Follow & Strictly Clamped Inside Map */}
      <div
        ref={cameraLayerRef}
        className="relative will-change-transform"
        style={{
          width: `${mapPixelWidth}px`,
          height: `${mapPixelHeight}px`,
          zIndex: 1,
        }}
      >
        {/* Layer 1: Memoized Static High-Detail Pixel Tile Grid (built once per map) */}
        {staticGridElement}

        {/* Layer 1.1: Animated Water Cells Only (avoids re-rendering all static tiles every 480ms) */}
        {waterTileCoords.length > 0 && waterFrame !== 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              zIndex: 1,
              filter:
                mapDef.id === 'emerald_sanctum'
                  ? 'brightness(0.74) saturate(0.92) hue-rotate(12deg) contrast(1.08)'
                  : undefined,
            }}
          >
            {waterTileCoords.map((w) => (
              <div
                key={`w-${w.colIdx}-${w.rowIdx}`}
                className="absolute"
                style={{
                  left: `${w.colIdx * TILE_PIXEL_SIZE}px`,
                  top: `${w.rowIdx * TILE_PIXEL_SIZE}px`,
                  width: `${TILE_PIXEL_SIZE}px`,
                  height: `${TILE_PIXEL_SIZE}px`,
                }}
              >
                <WorldTileCell
                  type="water"
                  waterFrame={waterFrame}
                  variant={w.variant}
                />
              </div>
            ))}
          </div>
        )}

        {/* Layer 1.5 & 2: Memoized Static Shadows, Gables, Tree Crowns & Decorative Props */}
        {staticDepthOverlaysElement}

        {/* Crisp Map Landmark Labels (above canopies/roofs inside isolated map stack) */}
        {mapDef.id === 'starter_village' && (
          <div
            className="absolute pointer-events-none px-1.5 py-[2px] bg-[#0D1021]/86 border border-[#F5B82E]/90 shadow-md"
            style={{
              left: `${4.2 * TILE_PIXEL_SIZE}px`,
              top: `${1.25 * TILE_PIXEL_SIZE}px`,
              zIndex: 520,
            }}
          >
            <span className="font-pixel text-[8px] text-[#FDE68A] whitespace-nowrap block leading-none">
              ACADEMY
            </span>
          </div>
        )}

        {/* Map Portals (Pulsing Pixel Rune Pads + Clear Thai Destination Label) */}
        {mapDef.portals.map((portal) => {
          const isNear = nearbyPortalId === portal.id;
          const accent = mapDef.theme?.portalAccentHex ?? '#2EE59D';
          const glowRgb = mapDef.theme?.portalGlowRgb ?? '46, 229, 157';
          return (
            <button
              key={portal.id}
              type="button"
              onClick={() => onUsePortal?.(portal)}
              aria-label={portal.labelThai}
              className="absolute flex items-center justify-center cursor-pointer group"
              style={{
                left: `${portal.x * TILE_PIXEL_SIZE}px`,
                top: `${portal.y * TILE_PIXEL_SIZE}px`,
                width: `${TILE_PIXEL_SIZE}px`,
                height: `${TILE_PIXEL_SIZE}px`,
                zIndex: getDepthZIndex(portal.y - 0.12),
              }}
            >
              {/* Soft Pulsing Outer Aura */}
              <span
                aria-hidden="true"
                className="world-portal-pulse pointer-events-none absolute inset-[-6px] rounded-full"
                style={{
                  background: `radial-gradient(circle, rgba(${glowRgb}, 0.55) 0%, rgba(${glowRgb}, 0.18) 54%, rgba(${glowRgb}, 0) 74%)`,
                }}
              />
              {/* Pixel Portal Pad */}
              <span
                aria-hidden="true"
                className="pointer-events-none relative w-9 h-9 border-2 flex items-center justify-center transition-transform group-hover:scale-105"
                style={{
                  borderColor: isNear ? '#FFF3C4' : accent,
                  backgroundColor: `rgba(${glowRgb}, ${isNear ? 0.42 : 0.25})`,
                  boxShadow: isNear
                    ? `0 0 0 2px ${accent}, inset 0 0 8px rgba(255, 255, 255, 0.55)`
                    : `inset 0 0 6px rgba(${glowRgb}, 0.65)`,
                }}
              >
                <span
                  className="w-4 h-4 rotate-45 border"
                  style={{
                    borderColor: isNear ? '#FFFFFF' : '#E2FBE9',
                    backgroundColor: accent,
                    opacity: isNear ? 0.95 : 0.8,
                  }}
                />
              </span>
              {/* Compact Non-Blocking Thai Destination Badge */}
              <span
                className={`pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 px-1.5 py-[2px] bg-[#0D1021]/92 border font-thai text-[9px] font-bold whitespace-nowrap leading-none shadow-md ${
                  isNear
                    ? 'border-[#F5B82E] text-[#FEF08A]'
                    : 'border-[#4B5896] text-[#E2E8F0]'
                }`}
              >
                {portal.labelThai}
              </span>
            </button>
          );
        })}

        {/* Walking Footstep Dust Puff */}
        {stepDust && (
          <div
            key={stepDust.key}
            aria-hidden="true"
            className="world-step-dust absolute pointer-events-none w-3 h-2 bg-[#E6D5B8]/70"
            style={{
              left: `${(stepDust.x + 0.5) * TILE_PIXEL_SIZE}px`,
              top: `${(stepDust.y + 0.85) * TILE_PIXEL_SIZE}px`,
              zIndex: getDepthZIndex(stepDust.y - 0.1),
            }}
          />
        )}

        {/* Stationary Map NPCs (Naturally Turn Toward Player When Within Range) */}
        {mapNpcs.map((npc) => {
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
              onTooFarClick={onNpcTooFar}
            />
          );
        })}

        {/* Designated Area Monster Spawns (Y-sorted + crisp 2.5D contact shadow) */}
        {mapMonsters.map((monster) => {
          const isNear = nearbyMonsterId === monster.id;
          return (
            <button
              key={monster.id}
              type="button"
              onClick={() => onEngageMonster?.(monster)}
              aria-label={`ต่อสู้กับ ${monster.nameThai} (${monster.nameEnglish})`}
              className="absolute flex flex-col items-center cursor-pointer group"
              style={{
                left: `${monster.spawnX * TILE_PIXEL_SIZE}px`,
                top: `${monster.spawnY * TILE_PIXEL_SIZE}px`,
                width: `${TILE_PIXEL_SIZE}px`,
                height: `${TILE_PIXEL_SIZE}px`,
                zIndex: getDepthZIndex(monster.spawnY),
              }}
            >
              {/* Grounded Pixel Contact Shadow */}
              <PixelGroundShadow
                widthPx={34}
                heightPx={10}
                opacity={0.5}
                className="absolute bottom-[1px] left-1/2 -translate-x-1/2"
              />
              <div
                className={`-mt-4 px-1 py-[1px] bg-[#0D1021]/85 border text-[7.5px] font-pixel whitespace-nowrap pointer-events-none ${
                  isNear ? 'border-[#F5B82E] text-[#FDE68A]' : 'border-[#FB7185] text-[#FECACA]'
                }`}
              >
                {monster.nameEnglish}
              </div>
              <div
                className={`relative transition-transform ${
                  monster.id === 'ancient_treant' || monster.id === 'emerald_archon'
                    ? 'w-12 h-12'
                    : monster.id === 'sanctum_sentinel'
                      ? 'w-10 h-11'
                      : monster.id === 'wolf'
                        ? 'w-[45px] h-9'
                        : monster.id === 'skeleton'
                          ? 'w-9 h-[40px]'
                          : 'w-10 h-10'
                } ${isNear ? 'scale-110' : 'group-hover:scale-105'}`}
              >
                <MonsterPixelSprite
                  monsterId={monster.id}
                  className="w-full h-full"
                  animState="idle"
                  frameElapsedMs={ambientTick * 480}
                />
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
            className={`world-reward-float absolute pointer-events-none font-pixel text-[10px] sm:text-xs font-bold whitespace-nowrap px-1.5 py-0.5 bg-[#0D1021]/85 border shadow-md ${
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
              zIndex: 540,
            }}
          >
            {popup.text}
          </div>
        ))}
      </div>

      {/* Layer 3: Foreground Parallax Foliage Rim, Sunlight Shafts & Ambient Particles */}
      <ParallaxForegroundOverlay fgRef={parallaxFgRef} theme={mapDef.theme} />

      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{zIndex: 565}}
        aria-hidden="true"
      >
        {mapDef.theme?.particleKind === 'spores'
          ? SANCTUM_SPORES.map((spore, i) => (
              <span
                key={`sp-${i}`}
                className="world-firefly-drift absolute"
                style={{
                  left: spore.left,
                  top: spore.top,
                  width: `${spore.size}px`,
                  height: `${spore.size}px`,
                  backgroundColor: spore.color,
                  animationDelay: spore.delay,
                  boxShadow: `0 0 7px ${spore.color}`,
                }}
              />
            ))
          : mapDef.theme?.particleKind === 'fireflies'
            ? EMERALD_FIREFLIES.map((fly, i) => (
                <span
                  key={`ff-${i}`}
                  className="world-firefly-drift absolute bg-[#A7F3D0]"
                  style={{
                    left: fly.left,
                    top: fly.top,
                    width: `${fly.size}px`,
                    height: `${fly.size}px`,
                    animationDelay: fly.delay,
                    boxShadow: '0 0 6px #6EE7B7',
                  }}
                />
              ))
            : AMBIENT_MOTES.map((mote, i) => (
                <span
                  key={`mote-${i}`}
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
      </div>
    </div>
  );
});
