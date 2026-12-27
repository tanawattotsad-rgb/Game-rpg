import {Map as MapIcon, Maximize2, Minimize2, X} from 'lucide-react';
import {memo, useEffect, useState} from 'react';
import {getMonstersForMap} from '../../data/combatData';
import {getNpcsForMap} from '../../data/npcData';
import {DEFAULT_MAP_ID, getMapDefinition} from '../../data/worldMapData';
import type {MapId, NpcId, TileType, WorldPositionState} from '../../types/rpg';

interface MiniMapProps {
  mapId?: MapId;
  playerPos: WorldPositionState;
  talkedNpcIds: NpcId[];
  isOpen: boolean;
  onToggle: () => void;
  isShortLandscape?: boolean;
  viewportHeight?: number;
}

const TILE_MINI_COLOR: Record<TileType, string> = {
  grass: '#378C47',
  flower: '#4BAE5A',
  road: '#C79D6B',
  water: '#1D67C2',
  bridge: '#F59E0B',
  tree: '#14452B',
  house_roof: '#B83B3B',
  house_wall: '#E6D9C0',
  house_door: '#7D4927',
};

const StaticTerrainLayer = memo(function StaticTerrainLayer({
  mapId,
}: {
  mapId: MapId;
}) {
  const mapDef = getMapDefinition(mapId);
  return (
    <g>
      {mapDef.grid.map((row, y) =>
        row.map((tile, x) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={1}
            height={1}
            fill={TILE_MINI_COLOR[tile]}
          />
        )),
      )}
    </g>
  );
});

export function MiniMap({
  mapId = DEFAULT_MAP_ID,
  playerPos,
  talkedNpcIds,
  isOpen,
  onToggle,
  isShortLandscape = false,
  viewportHeight = 720,
}: MiniMapProps) {
  const [sizeMode, setSizeMode] = useState<'auto' | 'compact' | 'expanded'>('auto');
  const mapDef = getMapDefinition(mapId);
  const mapNpcs = getNpcsForMap(mapDef.id);
  const mapMonsters = getMonstersForMap(mapDef.id);

  // Auto-reset expansion override if viewport shrinks vertically (e.g., Chrome address bar opens)
  useEffect(() => {
    if (isShortLandscape && viewportHeight <= 360 && sizeMode === 'expanded') {
      setSizeMode('auto');
    }
  }, [isShortLandscape, viewportHeight, sizeMode]);

  const effectiveCompact =
    sizeMode === 'compact' || (sizeMode === 'auto' && isShortLandscape);

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="เปิดแผนที่ย่อ"
        className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-30 pixel-btn-secondary inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[44px] font-thai text-xs font-bold shadow-lg cursor-pointer"
      >
        <MapIcon className="w-4 h-4 text-[#F5B82E] shrink-0" />
        <span>แผนที่</span>
      </button>
    );
  }

  // Clamp width & clearance so MiniMap never collides with bottom-right Action buttons
  const widthClass = effectiveCompact
    ? 'w-[96px] sm:w-[112px]'
    : 'w-[144px] sm:w-[186px] [@media(orientation:landscape)_and_(max-height:560px)]:w-[136px]';

  return (
    <aside
      aria-label={`แผนที่ย่อ${mapDef.nameThai}`}
      className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 z-30 ${widthClass} max-h-[calc(100%-138px)] overflow-hidden bg-[#0D1021]/92 border-2 border-[#F5B82E] ${
        effectiveCompact ? 'p-1' : 'p-1.5 sm:p-2'
      } shadow-2xl select-none`}
    >
      {/* Header + Shrink/Expand + Close Toggle */}
      <div className="flex items-center justify-between gap-1 mb-1">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <MapIcon className="w-3 h-3 text-[#F5B82E] shrink-0" />
            <span className="font-thai font-bold text-[10px] sm:text-[11px] text-[#F5B82E] leading-none truncate">
              แผนที่
            </span>
          </div>
          {!effectiveCompact && (
            <span className="font-pixel text-[8px] text-[#2EE59D] tabular-nums block mt-0.5">
              X:{Math.round(playerPos.x)} Y:{Math.round(playerPos.y)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              setSizeMode((prev) =>
                effectiveCompact || prev === 'compact' ? 'expanded' : 'compact',
              )
            }
            aria-label={effectiveCompact ? 'ขยายขนาดแผนที่' : 'ย่อขนาดแผนที่'}
            title={effectiveCompact ? 'ขยายแผนที่' : 'ย่อแผนที่'}
            className="w-7 h-7 sm:w-8 sm:h-8 inline-flex items-center justify-center bg-[#182042] hover:bg-[#253060] border border-[#475596] text-[#F5B82E] cursor-pointer"
          >
            {effectiveCompact ? (
              <Maximize2 className="w-3 h-3" />
            ) : (
              <Minimize2 className="w-3 h-3" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggle}
            aria-label="ปิดแผนที่"
            title="ปิดแผนที่"
            className="w-7 h-7 sm:w-8 sm:h-8 inline-flex items-center justify-center bg-[#182042] hover:bg-[#253060] border border-[#475596] text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Crisp Dynamic SVG Mini Map */}
      <div className="w-full border border-[#344075] bg-[#13291E] overflow-hidden">
        <svg
          viewBox={`0 0 ${mapDef.cols} ${mapDef.rows}`}
          className="w-full h-auto block"
          shapeRendering="crispEdges"
          role="img"
          aria-label={`ตำแหน่งผู้เล่น X ${Math.round(playerPos.x)} Y ${Math.round(playerPos.y)}`}
        >
          <StaticTerrainLayer mapId={mapDef.id} />

          {/* NPC Positions */}
          {mapNpcs.map((npc) => {
            const hasTalked = talkedNpcIds.includes(npc.id);
            return (
              <g key={npc.id}>
                <rect
                  x={npc.x + 0.12}
                  y={npc.y + 0.12}
                  width={0.76}
                  height={0.76}
                  fill="#0D1021"
                />
                <rect
                  x={npc.x + 0.22}
                  y={npc.y + 0.22}
                  width={0.56}
                  height={0.56}
                  fill={npc.accentHex}
                  opacity={hasTalked ? 0.85 : 1}
                />
              </g>
            );
          })}

          {/* Monster Spawn Markers */}
          {mapMonsters.map((monster) => (
            <g key={monster.id}>
              <rect
                x={monster.spawnX + 0.16}
                y={monster.spawnY + 0.16}
                width={0.68}
                height={0.68}
                fill="#0D1021"
              />
              <rect
                x={monster.spawnX + 0.26}
                y={monster.spawnY + 0.26}
                width={0.48}
                height={0.48}
                fill="#FB7185"
              />
            </g>
          ))}

          {/* Portal Warp Markers (Distinct Diamond Shape) */}
          {mapDef.portals.map((portal) => {
            const cx = portal.x + 0.5;
            const cy = portal.y + 0.5;
            const accent = mapDef.theme?.portalAccentHex ?? '#2EE59D';
            return (
              <g key={portal.id}>
                <polygon
                  points={`${cx},${cy - 0.62} ${cx + 0.62},${cy} ${cx},${cy + 0.62} ${cx - 0.62},${cy}`}
                  fill="#0D1021"
                />
                <polygon
                  points={`${cx},${cy - 0.42} ${cx + 0.42},${cy} ${cx},${cy + 0.42} ${cx - 0.42},${cy}`}
                  fill={accent}
                />
              </g>
            );
          })}

          {/* Real-Time Player Marker */}
          <g>
            <rect
              x={playerPos.x + 0.05}
              y={playerPos.y + 0.05}
              width={0.9}
              height={0.9}
              fill="#FFFFFF"
            />
            <rect
              x={playerPos.x + 0.2}
              y={playerPos.y + 0.2}
              width={0.6}
              height={0.6}
              fill="#2EE59D"
            />
          </g>
        </svg>
      </div>

      {/* Compact Color Legend (Hidden in compact mode or short landscape screens) */}
      {!effectiveCompact && (
        <div className="mt-1.5 [@media(orientation:landscape)_and_(max-height:440px)]:hidden grid grid-cols-3 gap-x-1.5 gap-y-1 text-[10px] text-[#C8D0F0]">
          <div className="flex items-center gap-1 min-w-0">
            <span className="w-2 h-2 bg-[#2EE59D] border border-white shrink-0" />
            <span className="truncate">ผู้เล่น</span>
          </div>
          {mapNpcs.length > 0 ? (
            <div className="flex items-center gap-1 min-w-0">
              <span className="w-2 h-2 bg-[#F5B82E] shrink-0" />
              <span className="truncate">NPC</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 min-w-0">
              <span className="w-2 h-2 bg-[#14452B] shrink-0" />
              <span className="truncate">ต้นไม้</span>
            </div>
          )}
          <div className="flex items-center gap-1 min-w-0">
            <span
              className="w-2 h-2 rotate-45 border border-[#0D1021] shrink-0"
              style={{backgroundColor: mapDef.theme?.portalAccentHex ?? '#2EE59D'}}
            />
            <span className="truncate">วาร์ป</span>
          </div>
          {mapDef.id === 'starter_village' ? (
            <div className="flex items-center gap-1 min-w-0">
              <span className="w-2 h-2 bg-[#B83B3B] shrink-0" />
              <span className="truncate">บ้าน</span>
            </div>
          ) : mapDef.id === 'emerald_sanctum' ? (
            <div className="flex items-center gap-1 min-w-0">
              <span className="w-2 h-2 bg-[#2DD4BF] shrink-0" />
              <span className="truncate">วิหาร</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 min-w-0">
              <span className="w-2 h-2 bg-[#4BAE5A] shrink-0" />
              <span className="truncate">ทุ่งหญ้า</span>
            </div>
          )}
          <div className="flex items-center gap-1 min-w-0">
            <span className="w-2 h-2 bg-[#1D67C2] shrink-0" />
            <span className="truncate">แม่น้ำ</span>
          </div>
          <div className="flex items-center gap-1 min-w-0">
            <span className="w-2 h-2 bg-[#F59E0B] shrink-0" />
            <span className="truncate">สะพาน</span>
          </div>
        </div>
      )}
    </aside>
  );
}
