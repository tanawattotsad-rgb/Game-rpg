import {
  canOccupyPosition,
  DEFAULT_MAP_ID,
  getBlockingReason,
  getMapDefinition,
} from '../data/worldMapData';
import type {MapId, TileType} from '../types/rpg';

export interface ResolvedMovementResult {
  x: number;
  y: number;
  movedDist: number;
  blockedReason: TileType | 'boundary' | 'npc' | null;
}

/**
 * Binary-search flush snap along a single axis so the player stops cleanly
 * right next to obstacles (trees, houses, riverbanks) without invisible gaps.
 */
function snapAxisMove(
  startVal: number,
  targetVal: number,
  fixedOther: number,
  axis: 'x' | 'y',
  mapId: MapId,
): number {
  let low = startVal;
  let high = targetVal;

  for (let i = 0; i < 5; i++) {
    const mid = (low + high) / 2;
    const ok =
      axis === 'x'
        ? canOccupyPosition(mid, fixedOther, mapId)
        : canOccupyPosition(fixedOther, mid, mapId);
    if (ok) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return low;
}

/**
 * Resolves 8-way player movement with:
 * - Normalized diagonal speed (1 / sqrt(2))
 * - Independent X and Y collision resolution for smooth wall-sliding (including diagonal)
 * - Gentle corner-assist nudge when walking straight into a narrow opening (e.g., bridge/path)
 * - Strict clamping inside [0, mapDef.cols - 1] x [0, mapDef.rows - 1]
 */
export function resolveWorldMovement(
  curX: number,
  curY: number,
  rawDx: number,
  rawDy: number,
  stepDistance: number,
  mapId: MapId = DEFAULT_MAP_ID,
): ResolvedMovementResult {
  const mapDef = getMapDefinition(mapId);
  const maxX = Math.max(0, mapDef.cols - 1);
  const maxY = Math.max(0, mapDef.rows - 1);
  const isDiagonal = rawDx !== 0 && rawDy !== 0;
  const norm = isDiagonal ? Math.SQRT1_2 : 1;
  const moveDist = stepDistance * norm;

  let nextX = curX;
  let nextY = curY;
  let blockedReason: TileType | 'boundary' | 'npc' | null = null;

  // 1. Resolve Horizontal Axis
  if (rawDx !== 0) {
    const rawTargetX = nextX + rawDx * moveDist;
    const clampedX = Math.max(0, Math.min(maxX, rawTargetX));
    if (canOccupyPosition(clampedX, nextY, mapDef.id)) {
      nextX = clampedX;
    } else {
      nextX = snapAxisMove(nextX, clampedX, nextY, 'x', mapDef.id);
      blockedReason = getBlockingReason(rawTargetX, nextY, mapDef.id);

      // Corner-assist nudge when moving purely horizontally toward an opening like the bridge
      if (!isDiagonal && Math.abs(nextX - curX) < 0.001) {
        const nudge = Math.min(0.24, moveDist * 1.15);
        if (canOccupyPosition(clampedX, nextY - nudge, mapDef.id)) {
          nextY = Math.max(0, nextY - nudge);
        } else if (canOccupyPosition(clampedX, nextY + nudge, mapDef.id)) {
          nextY = Math.min(maxY, nextY + nudge);
        }
      }
    }
  }

  // 2. Resolve Vertical Axis (uses updated nextX so diagonal sliding works naturally)
  if (rawDy !== 0) {
    const rawTargetY = nextY + rawDy * moveDist;
    const clampedY = Math.max(0, Math.min(maxY, rawTargetY));
    if (canOccupyPosition(nextX, clampedY, mapDef.id)) {
      nextY = clampedY;
    } else {
      nextY = snapAxisMove(nextY, clampedY, nextX, 'y', mapDef.id);
      if (!blockedReason) {
        blockedReason = getBlockingReason(nextX, rawTargetY, mapDef.id);
      }

      // Corner-assist nudge when moving purely vertically toward an opening
      if (!isDiagonal && Math.abs(nextY - curY) < 0.001) {
        const nudge = Math.min(0.24, moveDist * 1.15);
        if (canOccupyPosition(nextX - nudge, clampedY, mapDef.id)) {
          nextX = Math.max(0, nextX - nudge);
        } else if (canOccupyPosition(nextX + nudge, clampedY, mapDef.id)) {
          nextX = Math.min(maxX, nextX + nudge);
        }
      }
    }
  }

  return {
    x: nextX,
    y: nextY,
    movedDist: Math.hypot(nextX - curX, nextY - curY),
    blockedReason,
  };
}
