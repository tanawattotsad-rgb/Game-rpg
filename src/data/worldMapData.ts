import type {
  MapId,
  MapZoneDef,
  TileType,
  WorldMapDefinition,
  WorldPositionState,
} from '../types/rpg';
import {getNpcsForMap, NPC_HITBOX_HALF} from './npcData';

export const DEFAULT_MAP_ID: MapId = 'starter_village';
export const WORLD_COLS = 24;
export const WORLD_ROWS = 18;
export const TILE_PIXEL_SIZE = 48;

export const INITIAL_WORLD_POSITION: WorldPositionState = {
  x: 9,
  y: 9,
  direction: 'down',
};

const CHAR_TO_TILE: Record<string, TileType> = {
  G: 'grass',
  F: 'flower',
  R: 'road',
  W: 'water',
  B: 'bridge',
  T: 'tree',
  H: 'house_roof',
  M: 'house_wall',
  D: 'house_door',
};

const RAW_VILLAGE_ROWS = [
  'TTTTTTTTTTTTTTWWTTTTTTTT',
  'TTGGGGGGGGGGGGWWGGGGGGTT',
  'TTGGHHHHGGGGGGWWGGHHHGGT',
  'TTGGHHHHGGFGGGWWGGHHHGGT',
  'TTGGMMDMGGGGRRWWGGMDMGGT',
  'TTGGFGRGGGGGRGWWGGGRGGGT',
  'TTGGGGRGGGTGRGWWGGGRGFGT',
  'TTRRRRRRRRRRRGWWGGGRGGGT',
  'TTGGGFGGGRGGRRWWRRRRGGGT',
  'TTGGGGGGGRGGGRBBRGGGGGGT',
  'TTGTGFGGGRRRRRBBRGFGGGGT',
  'TTGGGGGGGGGGGGWWRGGHHHGT',
  'TTGGHHHGGGFGGGWWRGGHHHGT',
  'TTGGMDMGGGGGGGWWRGGMDMGT',
  'TTGGGRGGGGFGGGWWRRRRRGGT',
  'TTGGGRRRRGGGGGWWRGGGGGGT',
  'TTGGGGGGGGFGGGWWGGFGGGGT',
  'TTTTTTTTTTTTTTWWTTTTTTTT',
];

export const STARTER_VILLAGE_GRID: TileType[][] = RAW_VILLAGE_ROWS.map((row) =>
  row.split('').map((ch) => CHAR_TO_TILE[ch] ?? 'grass'),
);

const STARTER_VILLAGE_ZONES: MapZoneDef[] = [
  {
    id: 'starter-bridge',
    labelThai: 'สะพานไม้ข้ามแม่น้ำ',
    match: (tx, ty) => tx >= 14 && tx <= 15 && (ty === 9 || ty === 10),
  },
  {
    id: 'starter-east-guild',
    labelThai: 'ฝั่งตะวันออก · ย่านกิลด์และที่พัก',
    match: (tx) => tx >= 16,
  },
  {
    id: 'starter-academy',
    labelThai: 'หอวิชาการ EduSpace Academy',
    match: (tx, ty) => tx <= 8 && ty <= 6,
  },
  {
    id: 'starter-library-homes',
    labelThai: 'ย่านห้องสมุดและบ้านพัก',
    match: (tx, ty) => tx <= 8 && ty >= 11,
  },
  {
    id: 'starter-central-plaza',
    labelThai: 'ลานกลางหมู่บ้านเริ่มต้น',
    match: () => true,
  },
];

export const MAP_REGISTRY: Record<MapId, WorldMapDefinition> = {
  starter_village: {
    id: 'starter_village',
    nameThai: 'หมู่บ้านเริ่มต้น',
    nameEnglish: 'Starter Village',
    cols: WORLD_COLS,
    rows: WORLD_ROWS,
    grid: STARTER_VILLAGE_GRID,
    defaultSpawn: INITIAL_WORLD_POSITION,
    zones: STARTER_VILLAGE_ZONES,
    portals: [],
  },
};

export function isValidMapId(value: unknown): value is MapId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(MAP_REGISTRY, value);
}

export function getMapDefinition(mapId?: MapId): WorldMapDefinition {
  if (mapId && isValidMapId(mapId)) {
    return MAP_REGISTRY[mapId];
  }
  return MAP_REGISTRY[DEFAULT_MAP_ID];
}

export function clampPositionToMap(
  x: number,
  y: number,
  mapId: MapId = DEFAULT_MAP_ID,
): {x: number; y: number} {
  const mapDef = getMapDefinition(mapId);
  const maxX = Math.max(0, mapDef.cols - 1);
  const maxY = Math.max(0, mapDef.rows - 1);
  const safeX = Number.isFinite(x) ? Math.max(0, Math.min(maxX, x)) : mapDef.defaultSpawn.x;
  const safeY = Number.isFinite(y) ? Math.max(0, Math.min(maxY, y)) : mapDef.defaultSpawn.y;
  return {x: safeX, y: safeY};
}

export function getTileAt(
  x: number,
  y: number,
  mapId: MapId = DEFAULT_MAP_ID,
): TileType | null {
  const mapDef = getMapDefinition(mapId);
  if (y < 0 || y >= mapDef.rows || x < 0 || x >= mapDef.cols) {
    return null;
  }
  return mapDef.grid[y][x];
}

/**
 * Only open terrain (grass, flower, road, bridge) is walkable.
 * Trees, river water, house walls, house roofs, and locked doors block movement.
 */
export function isTileWalkable(tile: TileType | null): boolean {
  if (!tile) return false;
  return tile === 'grass' || tile === 'flower' || tile === 'road' || tile === 'bridge';
}

export const PLAYER_HITBOX_HALF = 0.28;

export function canOccupyPosition(
  x: number,
  y: number,
  mapId: MapId = DEFAULT_MAP_ID,
): boolean {
  const mapDef = getMapDefinition(mapId);
  if (x < 0 || x > mapDef.cols - 1 || y < 0 || y > mapDef.rows - 1) {
    return false;
  }

  const cx = x + 0.5;
  const cy = y + 0.5;
  const corners = [
    [cx - PLAYER_HITBOX_HALF, cy - PLAYER_HITBOX_HALF],
    [cx + PLAYER_HITBOX_HALF, cy - PLAYER_HITBOX_HALF],
    [cx - PLAYER_HITBOX_HALF, cy + PLAYER_HITBOX_HALF],
    [cx + PLAYER_HITBOX_HALF, cy + PLAYER_HITBOX_HALF],
  ];

  for (const [px, py] of corners) {
    const tx = Math.floor(px);
    const ty = Math.floor(py);
    if (!isTileWalkable(getTileAt(tx, ty, mapDef.id))) {
      return false;
    }
  }

  const minNpcDist = PLAYER_HITBOX_HALF + NPC_HITBOX_HALF;
  for (const npc of getNpcsForMap(mapDef.id)) {
    if (Math.abs(x - npc.x) < minNpcDist && Math.abs(y - npc.y) < minNpcDist) {
      return false;
    }
  }

  return true;
}

export function getBlockingReason(
  x: number,
  y: number,
  mapId: MapId = DEFAULT_MAP_ID,
): TileType | 'boundary' | 'npc' | null {
  const mapDef = getMapDefinition(mapId);
  if (x < 0 || x > mapDef.cols - 1 || y < 0 || y > mapDef.rows - 1) {
    return 'boundary';
  }
  const cx = x + 0.5;
  const cy = y + 0.5;
  const corners = [
    [cx - PLAYER_HITBOX_HALF, cy - PLAYER_HITBOX_HALF],
    [cx + PLAYER_HITBOX_HALF, cy - PLAYER_HITBOX_HALF],
    [cx - PLAYER_HITBOX_HALF, cy + PLAYER_HITBOX_HALF],
    [cx + PLAYER_HITBOX_HALF, cy + PLAYER_HITBOX_HALF],
  ];

  for (const [px, py] of corners) {
    const tile = getTileAt(Math.floor(px), Math.floor(py), mapDef.id);
    if (!isTileWalkable(tile)) {
      return tile ?? 'boundary';
    }
  }

  const minNpcDist = PLAYER_HITBOX_HALF + NPC_HITBOX_HALF;
  for (const npc of getNpcsForMap(mapDef.id)) {
    if (Math.abs(x - npc.x) < minNpcDist && Math.abs(y - npc.y) < minNpcDist) {
      return 'npc';
    }
  }

  return null;
}

export function getZoneLabelAt(
  x: number,
  y: number,
  mapId: MapId = DEFAULT_MAP_ID,
): string {
  const mapDef = getMapDefinition(mapId);
  const tx = Math.round(x);
  const ty = Math.round(y);
  for (const zone of mapDef.zones) {
    if (zone.match(tx, ty)) {
      return zone.labelThai;
    }
  }
  return mapDef.nameThai;
}
