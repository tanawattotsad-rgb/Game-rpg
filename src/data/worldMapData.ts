import type {TileType, WorldPositionState} from '../types/rpg';
import {NPC_HITBOX_HALF, VILLAGE_NPCS} from './npcData';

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

export function getTileAt(x: number, y: number): TileType | null {
  if (y < 0 || y >= WORLD_ROWS || x < 0 || x >= WORLD_COLS) {
    return null;
  }
  return STARTER_VILLAGE_GRID[y][x];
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

export function canOccupyPosition(x: number, y: number): boolean {
  if (x < 0 || x > WORLD_COLS - 1 || y < 0 || y > WORLD_ROWS - 1) {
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
    if (!isTileWalkable(getTileAt(tx, ty))) {
      return false;
    }
  }

  const minNpcDist = PLAYER_HITBOX_HALF + NPC_HITBOX_HALF;
  for (const npc of VILLAGE_NPCS) {
    if (Math.abs(x - npc.x) < minNpcDist && Math.abs(y - npc.y) < minNpcDist) {
      return false;
    }
  }

  return true;
}

export function getBlockingReason(x: number, y: number): TileType | 'boundary' | 'npc' | null {
  if (x < 0 || x > WORLD_COLS - 1 || y < 0 || y > WORLD_ROWS - 1) {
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
    const tile = getTileAt(Math.floor(px), Math.floor(py));
    if (!isTileWalkable(tile)) {
      return tile ?? 'boundary';
    }
  }

  const minNpcDist = PLAYER_HITBOX_HALF + NPC_HITBOX_HALF;
  for (const npc of VILLAGE_NPCS) {
    if (Math.abs(x - npc.x) < minNpcDist && Math.abs(y - npc.y) < minNpcDist) {
      return 'npc';
    }
  }

  return null;
}

export function getZoneLabelAt(x: number, y: number): string {
  const tx = Math.round(x);
  const ty = Math.round(y);
  if (tx >= 14 && tx <= 15 && (ty === 9 || ty === 10)) {
    return 'สะพานไม้ข้ามแม่น้ำ';
  }
  if (tx >= 16) {
    return 'ฝั่งตะวันออก · ย่านกิลด์และที่พัก';
  }
  if (tx <= 8 && ty <= 6) {
    return 'หอวิชาการ EduSpace Academy';
  }
  if (tx <= 8 && ty >= 11) {
    return 'ย่านห้องสมุดและบ้านพัก';
  }
  return 'ลานกลางหมู่บ้านเริ่มต้น';
}
