import type {
  DungeonDefinition,
  MapId,
  MapPortal,
  MapThemeConfig,
  MapZoneDef,
  TileType,
  WorldMapDefinition,
  WorldPositionState,
} from '../types/rpg';
import {getNpcsForMap, NPC_HITBOX_HALF} from './npcData';

export const DEFAULT_MAP_ID: MapId = 'starter_village';
export const WORLD_COLS = 24;
export const WORLD_ROWS = 18;
export const EMERALD_FOREST_COLS = 28;
export const EMERALD_FOREST_ROWS = 20;
export const EMERALD_SANCTUM_COLS = 20;
export const EMERALD_SANCTUM_ROWS = 16;
export const TILE_PIXEL_SIZE = 48;
export const PORTAL_INTERACT_RADIUS = 1.35;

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

const RAW_EMERALD_FOREST_ROWS = [
  'TTTTTTTTTTTTTTTTTTWWTTTTTTTT',
  'TTGGGGGFGGGGGGGGTTWWGGGGGGTT',
  'TTGGGTTTTGGFGGGGGGWWGGFGGGTT',
  'TTGGFGGGGGGGGGTTGGWWGGGGGGTT',
  'TTGGGGGGFGGGGGGGGGWWGGTGGGTT',
  'TTGGTGGGGGRRRRRRGGWWGGGFGGTT',
  'TTGGGGGGGRRGGGRRRRBBRRRGGGTT',
  'TTGGFGGGGRGGGGGGGGWWGGRGGGTT',
  'TTGGGGGGGRGGFFGGGGWWGGRFGGTT',
  'TTGGGGGGRRGGGGGGRRWWGGRGGGTT',
  'TTRRRRRRRRRRGGGRGGWWGGRGGGTT',
  'TTGGGGGFGRRGGGGFGGWWGGRGGGTT',
  'TTGGTGGGGRRRRRGGGGWWGGRGGGTT',
  'TTGGGGGGGGGGGRRRRRBBRRRGGGTT',
  'TTGGFGGGGGTGGGGGGGWWGGFGGGTT',
  'TTGGGGGGFGGGGFGGGGWWGGTTGGTT',
  'TTGGTTTGGGGGGGGTTTWWGGGGGGTT',
  'TTGGGGGGFGGGGGGGGGWWGGFGGGTT',
  'TTGGGGGGGGGFGGGGGGWWGGGGGGTT',
  'TTTTTTTTTTTTTTTTTTWWTTTTTTTT',
];

export const EMERALD_FOREST_GRID: TileType[][] = RAW_EMERALD_FOREST_ROWS.map((row) =>
  row.split('').map((ch) => CHAR_TO_TILE[ch] ?? 'grass'),
);

export const EMERALD_FOREST_DEFAULT_SPAWN: WorldPositionState = {
  x: 4,
  y: 10,
  direction: 'right',
};

const RAW_EMERALD_SANCTUM_ROWS = [
  'TTTTTTTTTTTTTTTTTTTT',
  'TTGGGGGGGGGWWGGGGGTT',
  'TTGGFGGTTGGWWGGFGGTT',
  'TTGGGGGGGGGWWGGGGGTT',
  'TTGGGRRRRRRWWGGGGGTT',
  'TTGGGRGGGGGWWRRRGGTT',
  'TTGGGRGGGGGWWRGRGGTT',
  'TTRRRRRRRRRBBRGRRRTT',
  'TTRRRRRRRRRBBRFFRRTT',
  'TTGGGRGGGGGWWRGRGGTT',
  'TTGGGRGGGGGWWRRRGGTT',
  'TTGGGRRRRRRWWGGGGGTT',
  'TTGGGGGGGGGWWGGGGGTT',
  'TTGGFGGTTGGWWGGFGGTT',
  'TTGGGGGGGGGWWGGGGGTT',
  'TTTTTTTTTTTTTTTTTTTT',
];

export const EMERALD_SANCTUM_GRID: TileType[][] = RAW_EMERALD_SANCTUM_ROWS.map((row) =>
  row.split('').map((ch) => CHAR_TO_TILE[ch] ?? 'grass'),
);

export const EMERALD_SANCTUM_DEFAULT_SPAWN: WorldPositionState = {
  x: 4,
  y: 8,
  direction: 'right',
};

const STARTER_VILLAGE_THEME: MapThemeConfig = {
  ambientTint: 'rgba(254, 240, 138, 0.04)',
  fogGlowColor: 'rgba(254, 240, 138, 0.11)',
  particleKind: 'motes',
  skyGradient:
    'linear-gradient(180deg, #0B1228 0%, #14224A 38%, #1C3566 68%, #153129 100%)',
  mountainColor: '#172A4F',
  hillFarColor: '#143B2E',
  hillNearColor: '#112E24',
  canopySilhouetteColor: '#0B2A1E',
  sunbeamColor: '#FEF08A',
  sunbeamOpacity: 0.1,
  portalAccentHex: '#2EE59D',
  portalGlowRgb: '46, 229, 157',
};

const EMERALD_FOREST_THEME: MapThemeConfig = {
  ambientTint: 'rgba(16, 185, 129, 0.09)',
  fogGlowColor: 'rgba(52, 211, 153, 0.18)',
  particleKind: 'fireflies',
  skyGradient:
    'linear-gradient(180deg, #051614 0%, #0A2E25 36%, #0F4736 68%, #0C2B20 100%)',
  mountainColor: '#0D3329',
  hillFarColor: '#0F402E',
  hillNearColor: '#092B20',
  canopySilhouetteColor: '#061F17',
  sunbeamColor: '#6EE7B7',
  sunbeamOpacity: 0.11,
  portalAccentHex: '#F5B82E',
  portalGlowRgb: '245, 184, 46',
};

const EMERALD_SANCTUM_THEME: MapThemeConfig = {
  ambientTint: 'rgba(6, 78, 59, 0.22)',
  fogGlowColor: 'rgba(45, 212, 191, 0.2)',
  particleKind: 'spores',
  skyGradient:
    'linear-gradient(180deg, #030B0D 0%, #061A18 40%, #092622 72%, #051614 100%)',
  mountainColor: '#071E1B',
  hillFarColor: '#0A2923',
  hillNearColor: '#061B17',
  canopySilhouetteColor: '#03120F',
  sunbeamColor: '#2DD4BF',
  sunbeamOpacity: 0.08,
  portalAccentHex: '#F5B82E',
  portalGlowRgb: '245, 184, 46',
};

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

const EMERALD_FOREST_ZONES: MapZoneDef[] = [
  {
    id: 'forest-west-gate',
    labelThai: 'ประตูทางเข้าป่ามรกต',
    match: (tx, ty) => tx <= 6 && ty >= 8 && ty <= 12,
  },
  {
    id: 'forest-north-bridge',
    labelThai: 'สะพานเหนือแห่งสายธาร',
    match: (tx, ty) => tx >= 17 && tx <= 20 && ty >= 5 && ty <= 7,
  },
  {
    id: 'forest-south-bridge',
    labelThai: 'สะพานใต้แห่งหมอกหยก',
    match: (tx, ty) => tx >= 17 && tx <= 20 && ty >= 12 && ty <= 14,
  },
  {
    id: 'forest-east-sanctuary',
    labelThai: 'ลานลึกฝั่งตะวันออก · ป่ามรกตโบราณ',
    match: (tx) => tx >= 20,
  },
  {
    id: 'forest-north-grove',
    labelThai: 'ดงพฤกษาตอนเหนือ',
    match: (_tx, ty) => ty <= 5,
  },
  {
    id: 'forest-south-meadow',
    labelThai: 'ทุ่งหิ่งห้อยตอนใต้',
    match: (_tx, ty) => ty >= 14,
  },
  {
    id: 'forest-heart-glade',
    labelThai: 'ลานกลางป่ามรกตโบราณ',
    match: () => true,
  },
];

const EMERALD_SANCTUM_ZONES: MapZoneDef[] = [
  {
    id: 'sanctum-entrance',
    labelThai: 'โถงทางเข้าวิหารรากมรกต',
    match: (tx) => tx <= 5,
  },
  {
    id: 'sanctum-bridge',
    labelThai: 'สะพานศิลาคริสตัล',
    match: (tx, ty) => tx >= 10 && tx <= 12 && ty >= 6 && ty <= 9,
  },
  {
    id: 'sanctum-throne',
    labelThai: 'โถงบัลลังก์รากมรกต',
    match: (tx) => tx >= 13,
  },
  {
    id: 'sanctum-guard-hall',
    labelThai: 'โถงหน้าสะพานมรกต',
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
    portals: [
      {
        id: 'portal-village-to-forest',
        x: 21,
        y: 9,
        targetMapId: 'emerald_forest',
        targetX: 4,
        targetY: 10,
        targetDirection: 'right',
        labelThai: 'ไปป่ามรกตโบราณ',
      },
    ],
    theme: STARTER_VILLAGE_THEME,
  },
  emerald_forest: {
    id: 'emerald_forest',
    nameThai: 'ป่ามรกตโบราณ',
    nameEnglish: 'Emerald Forest',
    cols: EMERALD_FOREST_COLS,
    rows: EMERALD_FOREST_ROWS,
    grid: EMERALD_FOREST_GRID,
    defaultSpawn: EMERALD_FOREST_DEFAULT_SPAWN,
    zones: EMERALD_FOREST_ZONES,
    portals: [
      {
        id: 'portal-forest-to-village',
        x: 2,
        y: 10,
        targetMapId: 'starter_village',
        targetX: 20,
        targetY: 10,
        targetDirection: 'left',
        labelThai: 'กลับหมู่บ้านเริ่มต้น',
      },
      {
        id: 'portal-forest-to-sanctum',
        x: 24,
        y: 6,
        targetMapId: 'emerald_sanctum',
        targetX: 4,
        targetY: 8,
        targetDirection: 'right',
        labelThai: 'ลงวิหารรากมรกต',
      },
    ],
    theme: EMERALD_FOREST_THEME,
  },
  emerald_sanctum: {
    id: 'emerald_sanctum',
    nameThai: 'วิหารรากมรกต',
    nameEnglish: 'Emerald Sanctum',
    cols: EMERALD_SANCTUM_COLS,
    rows: EMERALD_SANCTUM_ROWS,
    grid: EMERALD_SANCTUM_GRID,
    defaultSpawn: EMERALD_SANCTUM_DEFAULT_SPAWN,
    zones: EMERALD_SANCTUM_ZONES,
    portals: [
      {
        id: 'portal-sanctum-to-forest',
        x: 2,
        y: 8,
        targetMapId: 'emerald_forest',
        targetX: 22,
        targetY: 6,
        targetDirection: 'left',
        labelThai: 'กลับป่ามรกตโบราณ',
      },
    ],
    theme: EMERALD_SANCTUM_THEME,
  },
};

export const DUNGEON_DEFINITIONS: Record<'emerald_sanctum', DungeonDefinition> = {
  emerald_sanctum: {
    id: 'emerald_sanctum',
    mapId: 'emerald_sanctum',
    nameThai: 'วิหารรากมรกต',
    nameEnglish: 'Emerald Sanctum',
    recommendedLevel: 9,
    bossMonsterId: 'emerald_archon',
    guardMonsterIds: ['sanctum_sentinel'],
    clearRewardItemId: 'item-sanctum-relic',
  },
};

export function findDungeonByBossMonsterId(monsterId: string): DungeonDefinition | undefined {
  return Object.values(DUNGEON_DEFINITIONS).find((d) => d.bossMonsterId === monsterId);
}

export function findPortalAt(
  x: number,
  y: number,
  mapId: MapId = DEFAULT_MAP_ID,
): MapPortal | null {
  const mapDef = getMapDefinition(mapId);
  const tx = Math.round(x);
  const ty = Math.round(y);
  for (const portal of mapDef.portals) {
    if (portal.x === tx && portal.y === ty) {
      return portal;
    }
  }
  return null;
}

export function findNearestPortal(
  px: number,
  py: number,
  mapId: MapId = DEFAULT_MAP_ID,
  maxRadius: number = PORTAL_INTERACT_RADIUS,
): MapPortal | null {
  const mapDef = getMapDefinition(mapId);
  let closest: MapPortal | null = null;
  let closestDist = maxRadius;

  for (const portal of mapDef.portals) {
    const dist = Math.hypot(px - portal.x, py - portal.y);
    if (dist <= closestDist) {
      closestDist = dist;
      closest = portal;
    }
  }
  return closest;
}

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
