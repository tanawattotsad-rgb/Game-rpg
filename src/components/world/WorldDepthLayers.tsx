import {memo, useMemo} from 'react';
import {
  DEFAULT_MAP_ID,
  getMapDefinition,
  STARTER_VILLAGE_GRID,
  TILE_PIXEL_SIZE,
  WORLD_COLS,
  WORLD_ROWS,
} from '../../data/worldMapData';
import type {MapId, MapThemeConfig} from '../../types/rpg';

/**
 * Shared Y-sorting scale for all 2.5D actors (Player, NPCs, Monsters, Trees, Props).
 * Always scoped inside WorldMap's `isolate` stacking context so HUD overlays stay on top.
 */
export function getDepthZIndex(footY: number): number {
  return 100 + Math.round(footY * 20);
}

/**
 * Crisp stepped Pixel Art ground contact shadow (zero blur/filter, GPU-friendly).
 */
export function PixelGroundShadow({
  widthPx = 32,
  heightPx = 10,
  opacity = 0.5,
  className = '',
}: {
  widthPx?: number;
  heightPx?: number;
  opacity?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 16 6"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={`pointer-events-none block ${className}`}
      style={{width: `${widthPx}px`, height: `${heightPx}px`, opacity}}
    >
      <rect x="3" y="0" width="10" height="1" fill="#060914" />
      <rect x="1" y="1" width="14" height="3" fill="#060914" />
      <rect x="3" y="4" width="10" height="1" fill="#060914" />
      <rect x="5" y="5" width="6" height="1" fill="#060914" opacity="0.6" />
    </svg>
  );
}

interface WorldPropDef {
  id: string;
  kind:
    | 'boulder'
    | 'signpost'
    | 'lantern'
    | 'crates'
    | 'brazier'
    | 'books'
    | 'bush'
    | 'lilypad'
    | 'tuft'
    | 'pebbles';
  /** Tile column (may be fractional for tucked edge placement) */
  x: number;
  /** Tile row (depth sorting anchors near bottom edge) */
  y: number;
  /** Ground-level props sit strictly underneath actors (z=3) */
  groundOnly?: boolean;
}

/**
 * Hand-placed 2.5D decorative props tucked along borders, water, and building corners.
 * Purely visual (pointer-events-none) — does NOT alter collision, NPCs, or walkable paths.
 */
export const WORLD_DECOR_PROPS: WorldPropDef[] = [
  // River lilypads (ground level, adds depth to water channel)
  {id: 'lily-1', kind: 'lilypad', x: 14.1, y: 1.5, groundOnly: true},
  {id: 'lily-2', kind: 'lilypad', x: 15.05, y: 5.2, groundOnly: true},
  {id: 'lily-3', kind: 'lilypad', x: 14.08, y: 12.15, groundOnly: true},
  {id: 'lily-4', kind: 'lilypad', x: 15.08, y: 16.05, groundOnly: true},

  // Academy signpost & scholarly crate
  {id: 'sign-academy', kind: 'signpost', x: 5.05, y: 5.02},
  {id: 'books-academy', kind: 'books', x: 7.05, y: 4.18},

  // Village warm pixel lanterns framing roads & bridge approaches
  {id: 'lantern-west-road', kind: 'lantern', x: 8.15, y: 6.18},
  {id: 'lantern-plaza', kind: 'lantern', x: 12.15, y: 6.18},
  {id: 'lantern-bridge-w', kind: 'lantern', x: 13.15, y: 8.18},
  {id: 'lantern-bridge-e', kind: 'lantern', x: 16.1, y: 8.18},
  {id: 'lantern-south', kind: 'lantern', x: 6.15, y: 13.15},

  // Guild & Merchant supply crates tucked beside the east building
  {id: 'crates-guild', kind: 'crates', x: 21.05, y: 3.92},
  {id: 'crates-merchant', kind: 'crates', x: 20.15, y: 8.02},

  // Blacksmith Forge glowing ember brazier
  {id: 'brazier-forge', kind: 'brazier', x: 21.1, y: 13.05},

  // Mossy boulders & forest edge bushes adding foreground/midground framing
  {id: 'boulder-w1', kind: 'boulder', x: 2.02, y: 8.08},
  {id: 'boulder-e1', kind: 'boulder', x: 21.95, y: 5.88},
  {id: 'boulder-n1', kind: 'boulder', x: 12.88, y: 1.02},
  {id: 'boulder-sw', kind: 'boulder', x: 2.08, y: 14.08},
  {id: 'boulder-se', kind: 'boulder', x: 21.85, y: 16.02},
  {id: 'bush-c1', kind: 'bush', x: 12.95, y: 15.95},
  {id: 'bush-w2', kind: 'bush', x: 2.15, y: 5.08},
  {id: 'bush-e2', kind: 'bush', x: 21.92, y: 1.88},
  {id: 'bush-s1', kind: 'bush', x: 7.95, y: 15.95},

  // Subtle non-obstructing ground grass tufts & pebbles (strictly below actors)
  {id: 'tuft-1', kind: 'tuft', x: 8.8, y: 1.9, groundOnly: true},
  {id: 'tuft-2', kind: 'tuft', x: 11.4, y: 3.1, groundOnly: true},
  {id: 'tuft-3', kind: 'tuft', x: 3.1, y: 6.2, groundOnly: true},
  {id: 'tuft-4', kind: 'tuft', x: 6.2, y: 9.1, groundOnly: true},
  {id: 'tuft-5', kind: 'tuft', x: 9.1, y: 12.2, groundOnly: true},
  {id: 'tuft-6', kind: 'tuft', x: 17.2, y: 14.3, groundOnly: true},
  {id: 'tuft-7', kind: 'tuft', x: 19.6, y: 5.2, groundOnly: true},
  {id: 'peb-1', kind: 'pebbles', x: 10.2, y: 8.8, groundOnly: true},
  {id: 'peb-2', kind: 'pebbles', x: 12.3, y: 13.4, groundOnly: true},
  {id: 'peb-3', kind: 'pebbles', x: 16.8, y: 11.2, groundOnly: true},
];

/**
 * Hand-placed 2.5D decorative props specifically for Emerald Forest (28x20).
 * Strictly isolated from Starter Village so zero village props bleed across maps.
 */
export const EMERALD_FOREST_DECOR_PROPS: WorldPropDef[] = [
  // Stream lilypads tucked inside the forest brook (cols 18..19)
  {id: 'ef-lily-1', kind: 'lilypad', x: 18.08, y: 2.3, groundOnly: true},
  {id: 'ef-lily-2', kind: 'lilypad', x: 19.04, y: 9.2, groundOnly: true},
  {id: 'ef-lily-3', kind: 'lilypad', x: 18.12, y: 16.1, groundOnly: true},

  // West forest gate signpost & soft lantern marking return portal clearly
  {id: 'ef-sign-west', kind: 'signpost', x: 3.1, y: 8.85},
  {id: 'ef-lantern-gate', kind: 'lantern', x: 3.15, y: 11.18},

  // Bridge marker lanterns guiding player across north & south wooden bridges
  {id: 'ef-lantern-nb-w', kind: 'lantern', x: 17.05, y: 5.05},
  {id: 'ef-lantern-sb-w', kind: 'lantern', x: 17.05, y: 12.05},

  // Mossy boulders & forest bushes framing clearings
  {id: 'ef-boulder-nw', kind: 'boulder', x: 6.08, y: 3.12},
  {id: 'ef-boulder-glade', kind: 'boulder', x: 15.1, y: 7.12},
  {id: 'ef-boulder-east', kind: 'boulder', x: 24.05, y: 4.18},
  {id: 'ef-boulder-se', kind: 'boulder', x: 24.1, y: 16.05},
  {id: 'ef-bush-1', kind: 'bush', x: 8.1, y: 14.08},
  {id: 'ef-bush-2', kind: 'bush', x: 13.05, y: 15.02},
  {id: 'ef-bush-3', kind: 'bush', x: 22.95, y: 9.1},
  {id: 'ef-bush-4', kind: 'bush', x: 23.85, y: 11.95},

  // Subtle ground tufts & pebbles below actors
  {id: 'ef-tuft-1', kind: 'tuft', x: 7.4, y: 8.2, groundOnly: true},
  {id: 'ef-tuft-2', kind: 'tuft', x: 11.8, y: 7.4, groundOnly: true},
  {id: 'ef-tuft-3', kind: 'tuft', x: 14.4, y: 11.2, groundOnly: true},
  {id: 'ef-tuft-4', kind: 'tuft', x: 22.2, y: 7.6, groundOnly: true},
  {id: 'ef-peb-1', kind: 'pebbles', x: 9.2, y: 10.6, groundOnly: true},
  {id: 'ef-peb-2', kind: 'pebbles', x: 15.6, y: 13.2, groundOnly: true},
];

/**
 * Hand-placed 2.5D glowing braziers, ancient stones & crystal rubble for Emerald Sanctum (20x16).
 * Strictly isolated from Starter Village and Emerald Forest.
 */
export const EMERALD_SANCTUM_DECOR_PROPS: WorldPropDef[] = [
  // Entrance & bridge approach braziers casting warm gold-jade pools
  {id: 'es-brazier-in-n', kind: 'brazier', x: 3.1, y: 6.2},
  {id: 'es-brazier-in-s', kind: 'brazier', x: 3.1, y: 9.2},
  {id: 'es-brazier-br-w1', kind: 'brazier', x: 10.05, y: 6.1},
  {id: 'es-brazier-br-w2', kind: 'brazier', x: 10.05, y: 9.1},
  {id: 'es-brazier-br-e1', kind: 'brazier', x: 13.1, y: 6.1},
  {id: 'es-brazier-br-e2', kind: 'brazier', x: 13.1, y: 9.1},
  // Boss throne flank braziers
  {id: 'es-brazier-boss-n', kind: 'brazier', x: 16.0, y: 5.2},
  {id: 'es-brazier-boss-s', kind: 'brazier', x: 16.0, y: 10.2},
  // Ancient mossy boulders & rubble framing the sanctum halls
  {id: 'es-boulder-nw', kind: 'boulder', x: 4.1, y: 2.2},
  {id: 'es-boulder-sw', kind: 'boulder', x: 4.1, y: 13.1},
  {id: 'es-boulder-ne', kind: 'boulder', x: 16.0, y: 2.1},
  {id: 'es-boulder-se', kind: 'boulder', x: 16.0, y: 13.1},
  // Subtle floor pebbles & crystal canal lilypads
  {id: 'es-peb-1', kind: 'pebbles', x: 6.2, y: 7.4, groundOnly: true},
  {id: 'es-peb-2', kind: 'pebbles', x: 9.2, y: 10.4, groundOnly: true},
  {id: 'es-peb-3', kind: 'pebbles', x: 14.4, y: 7.2, groundOnly: true},
  {id: 'es-peb-4', kind: 'pebbles', x: 15.2, y: 9.4, groundOnly: true},
  {id: 'es-lily-n', kind: 'lilypad', x: 11.2, y: 3.3, groundOnly: true},
  {id: 'es-lily-s', kind: 'lilypad', x: 12.1, y: 12.2, groundOnly: true},
];

interface InteriorTreeAnchor {
  x: number;
  y: number;
  variant: 0 | 1;
}

/**
 * Interior and foreground-adjacent trees rendered with raised 2.5D canopies
 * so the player naturally walks BEHIND the crown (north) or IN FRONT (south).
 */
export const ELEVATED_TREE_ANCHORS: InteriorTreeAnchor[] = (() => {
  const anchors: InteriorTreeAnchor[] = [];
  for (let row = 0; row < WORLD_ROWS; row++) {
    for (let col = 0; col < WORLD_COLS; col++) {
      if (STARTER_VILLAGE_GRID[row][col] !== 'tree') continue;
      // Only lift interior trees and inner border trees where player can pass directly north/south
      const isInnerBorder =
        row === 0 || row === WORLD_ROWS - 1 || col === 1 || col === WORLD_COLS - 2;
      const isInterior = row > 0 && row < WORLD_ROWS - 1 && col > 1 && col < WORLD_COLS - 2;
      if (isInterior || (isInnerBorder && (row === 0 || row === WORLD_ROWS - 1))) {
        anchors.push({x: col, y: row, variant: ((col + row) % 2) as 0 | 1});
      }
    }
  }
  return anchors;
})();

/**
 * Precomputed directional south-east 2.5D pixel shadows cast by trees and buildings
 * onto ground tiles. Rendered statically beneath all actors (zero per-frame cost).
 */
export const WorldGroundShadows = memo(function WorldGroundShadows({
  mapId = DEFAULT_MAP_ID,
}: {
  mapId?: MapId;
}) {
  const mapDef = getMapDefinition(mapId);
  const {treeShadows, wallShadows} = useMemo(() => {
    const nextTreeShadows: Array<{x: number; y: number}> = [];
    const nextWallShadows: Array<{x: number; y: number}> = [];

    for (let row = 0; row < mapDef.rows; row++) {
      for (let col = 0; col < mapDef.cols; col++) {
        const tile = mapDef.grid[row][col];
        if (tile === 'tree' && row < mapDef.rows - 1) {
          const southTile = mapDef.grid[row + 1][col];
          if (southTile !== 'tree' && southTile !== 'water') {
            nextTreeShadows.push({x: col, y: row + 1});
          }
        }
        if ((tile === 'house_wall' || tile === 'house_door') && row < mapDef.rows - 1) {
          nextWallShadows.push({x: col, y: row + 1});
        }
      }
    }
    return {treeShadows: nextTreeShadows, wallShadows: nextWallShadows};
  }, [mapDef]);

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{zIndex: 2}}
      aria-hidden="true"
    >
      {/* Subtle directional building cast shadows (sun from top-left -> shadow south-east) */}
      {wallShadows.map((s) => (
        <div
          key={`ws-${s.x}-${s.y}`}
          className="absolute"
          style={{
            left: `${s.x * TILE_PIXEL_SIZE + 6}px`,
            top: `${s.y * TILE_PIXEL_SIZE}px`,
            width: `${TILE_PIXEL_SIZE + 4}px`,
            height: `${Math.round(TILE_PIXEL_SIZE * 0.42)}px`,
            background:
              'linear-gradient(180deg, rgba(10, 15, 36, 0.34) 0%, rgba(10, 15, 36, 0.14) 68%, rgba(10, 15, 36, 0) 100%)',
          }}
        />
      ))}

      {/* Crisp stepped pixel tree cast shadows onto grass/paths south of trees */}
      {treeShadows.map((s) => (
        <div
          key={`ts-${s.x}-${s.y}`}
          className="absolute"
          style={{
            left: `${s.x * TILE_PIXEL_SIZE + 6}px`,
            top: `${s.y * TILE_PIXEL_SIZE - 2}px`,
          }}
        >
          <PixelGroundShadow
            widthPx={TILE_PIXEL_SIZE - 4}
            heightPx={Math.round(TILE_PIXEL_SIZE * 0.34)}
            opacity={0.3}
          />
        </div>
      ))}

      {/* Zone Atmosphere Light Pools — strictly scoped per map */}
      {mapDef.id === 'starter_village' && (
        <>
          <div
            className="absolute"
            style={{
              left: `${18.2 * TILE_PIXEL_SIZE}px`,
              top: `${11.2 * TILE_PIXEL_SIZE}px`,
              width: `${4.8 * TILE_PIXEL_SIZE}px`,
              height: `${3.8 * TILE_PIXEL_SIZE}px`,
              background:
                'radial-gradient(ellipse at center, rgba(251, 146, 60, 0.18) 0%, rgba(251, 146, 60, 0) 70%)',
            }}
          />
          <div
            className="absolute"
            style={{
              left: `${7.2 * TILE_PIXEL_SIZE}px`,
              top: `${6.2 * TILE_PIXEL_SIZE}px`,
              width: `${6.4 * TILE_PIXEL_SIZE}px`,
              height: `${5.2 * TILE_PIXEL_SIZE}px`,
              background:
                'radial-gradient(ellipse at center, rgba(254, 240, 138, 0.11) 0%, rgba(254, 240, 138, 0) 72%)',
            }}
          />
        </>
      )}

      {mapDef.id === 'emerald_forest' && (
        <>
          {/* Central mossy sunlit glade */}
          <div
            className="absolute"
            style={{
              left: `${9.2 * TILE_PIXEL_SIZE}px`,
              top: `${6.8 * TILE_PIXEL_SIZE}px`,
              width: `${7.8 * TILE_PIXEL_SIZE}px`,
              height: `${6.4 * TILE_PIXEL_SIZE}px`,
              background:
                'radial-gradient(ellipse at center, rgba(110, 231, 183, 0.18) 0%, rgba(52, 211, 153, 0.08) 48%, rgba(16, 185, 129, 0) 74%)',
            }}
          />
          {/* Eastern sanctuary emerald glow */}
          <div
            className="absolute"
            style={{
              left: `${20.8 * TILE_PIXEL_SIZE}px`,
              top: `${6.4 * TILE_PIXEL_SIZE}px`,
              width: `${5.4 * TILE_PIXEL_SIZE}px`,
              height: `${6.8 * TILE_PIXEL_SIZE}px`,
              background:
                'radial-gradient(ellipse at center, rgba(52, 211, 153, 0.16) 0%, rgba(16, 185, 129, 0) 72%)',
            }}
          />
          {/* Soft mist glow hugging the forest stream */}
          <div
            className="absolute"
            style={{
              left: `${17.1 * TILE_PIXEL_SIZE}px`,
              top: `${1.5 * TILE_PIXEL_SIZE}px`,
              width: `${3.8 * TILE_PIXEL_SIZE}px`,
              height: `${17 * TILE_PIXEL_SIZE}px`,
              background:
                'linear-gradient(90deg, rgba(16, 185, 129, 0) 0%, rgba(110, 231, 183, 0.08) 50%, rgba(16, 185, 129, 0) 100%)',
            }}
          />
        </>
      )}

      {mapDef.id === 'emerald_sanctum' && (
        <>
          {/* Glowing jade crystal moat strip (cols 11..12) */}
          <div
            className="absolute"
            style={{
              left: `${10.3 * TILE_PIXEL_SIZE}px`,
              top: `${1 * TILE_PIXEL_SIZE}px`,
              width: `${3.4 * TILE_PIXEL_SIZE}px`,
              height: `${14 * TILE_PIXEL_SIZE}px`,
              background:
                'linear-gradient(90deg, rgba(45, 212, 191, 0) 0%, rgba(45, 212, 191, 0.22) 50%, rgba(45, 212, 191, 0) 100%)',
            }}
          />
          {/* Entrance sanctum portal halo */}
          <div
            className="absolute"
            style={{
              left: `${1.6 * TILE_PIXEL_SIZE}px`,
              top: `${5.6 * TILE_PIXEL_SIZE}px`,
              width: `${5.2 * TILE_PIXEL_SIZE}px`,
              height: `${5.2 * TILE_PIXEL_SIZE}px`,
              background:
                'radial-gradient(ellipse at center, rgba(245, 184, 46, 0.2) 0%, rgba(45, 212, 191, 0.1) 48%, rgba(0, 0, 0, 0) 76%)',
            }}
          />
          {/* Boss throne radiant gold-emerald dais */}
          <div
            className="absolute"
            style={{
              left: `${13.6 * TILE_PIXEL_SIZE}px`,
              top: `${5.2 * TILE_PIXEL_SIZE}px`,
              width: `${5.6 * TILE_PIXEL_SIZE}px`,
              height: `${6.2 * TILE_PIXEL_SIZE}px`,
              background:
                'radial-gradient(ellipse at center, rgba(245, 184, 46, 0.26) 0%, rgba(16, 185, 129, 0.18) 46%, rgba(0, 0, 0, 0) 75%)',
            }}
          />
          {/* Sentinel watch floor glow */}
          <div
            className="absolute"
            style={{
              left: `${6.5 * TILE_PIXEL_SIZE}px`,
              top: `${4.5 * TILE_PIXEL_SIZE}px`,
              width: `${4 * TILE_PIXEL_SIZE}px`,
              height: `${3.8 * TILE_PIXEL_SIZE}px`,
              background:
                'radial-gradient(ellipse at center, rgba(45, 212, 191, 0.18) 0%, rgba(0, 0, 0, 0) 72%)',
            }}
          />
        </>
      )}
    </div>
  );
});

/**
 * 2.5D Raised Building Gables, Chimneys & Warm Roof Depth Accents.
 * Drawn slightly above roof tiles so rooftops read as raised multi-story structures.
 */
export const WorldRoofAccents = memo(function WorldRoofAccents({
  mapId = DEFAULT_MAP_ID,
}: {
  mapId?: MapId;
}) {
  const mapDef = getMapDefinition(mapId);
  if (mapDef.id !== 'starter_village') {
    return null;
  }

  const roofs = [
    {id: 'academy', x: 4, y: 2, w: 4, h: 2, chimneyX: 6.9},
    {id: 'guild', x: 18, y: 2, w: 3, h: 2, chimneyX: 19.9},
    {id: 'library', x: 4, y: 12, w: 3, h: 1, chimneyX: 5.95},
    {id: 'forge', x: 19, y: 11, w: 3, h: 2, chimneyX: 20.9},
  ];

  return (
    <div className="pointer-events-none" aria-hidden="true">
      {roofs.map((roof) => (
        <div key={roof.id}>
          {/* Subtle upper gable ridge highlight (creates 2.5D pitched roof volume) */}
          <div
            className="absolute"
            style={{
              left: `${roof.x * TILE_PIXEL_SIZE - 2}px`,
              top: `${roof.y * TILE_PIXEL_SIZE - 6}px`,
              width: `${roof.w * TILE_PIXEL_SIZE + 4}px`,
              height: '8px',
              background:
                'linear-gradient(180deg, #FDE68A 0%, #D97706 42%, #7A1E1E 100%)',
              borderTop: '2px solid #2A1212',
              zIndex: getDepthZIndex(roof.y + 0.1),
            }}
          />

          {/* Pixel Stone Chimney rising above roof ridge */}
          <div
            className="absolute"
            style={{
              left: `${roof.chimneyX * TILE_PIXEL_SIZE}px`,
              top: `${roof.y * TILE_PIXEL_SIZE - 18}px`,
              width: '18px',
              height: '20px',
              zIndex: getDepthZIndex(roof.y + 0.12),
            }}
          >
            <svg viewBox="0 0 12 14" className="w-full h-full block" shapeRendering="crispEdges">
              <rect x="2" y="2" width="8" height="12" fill="#475569" />
              <rect x="2" y="2" width="3" height="12" fill="#64748B" />
              <rect x="8" y="2" width="2" height="12" fill="#334155" />
              <rect x="1" y="0" width="10" height="3" fill="#94A3B8" />
              <rect x="2" y="0" width="8" height="1" fill="#CBD5E1" />
              <rect x="3" y="5" width="2" height="1" fill="#334155" />
              <rect x="6" y="8" width="2" height="1" fill="#334155" />
            </svg>
            {/* Subtle rising chimney smoke puff (compositor-only) */}
            <span
              className={`world-smoke-puff absolute left-1/2 -top-2 w-2.5 h-2.5 ${
                roof.id === 'forge' ? 'bg-[#FDBA74]/50' : 'bg-[#E2E8F0]/45'
              }`}
            />
          </div>
        </div>
      ))}
    </div>
  );
});

/**
 * Raised 2.5D tree crowns anchored at their southern trunk line so the player
 * walks behind the swaying treetop when north of the tree and in front when south.
 */
export const WorldElevatedTrees = memo(function WorldElevatedTrees({
  mapId = DEFAULT_MAP_ID,
}: {
  mapId?: MapId;
}) {
  const mapDef = getMapDefinition(mapId);
  const treeAnchors = useMemo<InteriorTreeAnchor[]>(() => {
    if (mapDef.id === 'starter_village') {
      return ELEVATED_TREE_ANCHORS;
    }
    const anchors: InteriorTreeAnchor[] = [];
    for (let row = 0; row < mapDef.rows; row++) {
      for (let col = 0; col < mapDef.cols; col++) {
        if (mapDef.grid[row][col] !== 'tree') continue;
        const isInnerBorder =
          row === 0 || row === mapDef.rows - 1 || col === 1 || col === mapDef.cols - 2;
        const isInterior = row > 0 && row < mapDef.rows - 1 && col > 1 && col < mapDef.cols - 2;
        if (isInterior || (isInnerBorder && (row === 0 || row === mapDef.rows - 1))) {
          anchors.push({x: col, y: row, variant: ((col + row) % 2) as 0 | 1});
        }
      }
    }
    return anchors;
  }, [mapDef]);

  return (
    <div className="pointer-events-none" aria-hidden="true">
      {treeAnchors.map((tree) => (
        <div
          key={`etree-${tree.x}-${tree.y}`}
          className="absolute"
          style={{
            left: `${tree.x * TILE_PIXEL_SIZE - 6}px`,
            top: `${tree.y * TILE_PIXEL_SIZE - 20}px`,
            width: `${TILE_PIXEL_SIZE + 12}px`,
            height: `${TILE_PIXEL_SIZE + 6}px`,
            // Anchor right below the mid-row so player on row-1 slips behind the crown!
            zIndex: getDepthZIndex(tree.y + 0.55),
          }}
        >
          <svg
            viewBox="0 0 20 18"
            className="w-full h-full block world-tree-sway"
            shapeRendering="crispEdges"
          >
            {/* Upper 2.5D layered pixel foliage dome */}
            <rect x="4" y="2" width="12" height="9" fill="#0F4026" />
            <rect x="2" y="5" width="16" height="7" fill="#0F4026" />
            <rect x="5" y="1" width="10" height="3" fill="#1A6A3C" />
            <rect x="3" y="4" width="14" height="7" fill="#1E7B46" />
            <rect x="4" y="2" width="10" height="5" fill="#2CA15A" />
            <rect x="6" y="2" width="6" height="3" fill="#49C36D" />
            <rect x="7" y="2" width="3" height="1" fill="#86EFAC" />
            <rect x="12" y="6" width="3" height="2" fill="#2CA15A" />
            <rect x="3" y="9" width="3" height="2" fill="#145631" />
            {tree.variant === 0 && (
              <>
                <rect x="13" y="5" width="1" height="1" fill="#FDE047" />
                <rect x="6" y="7" width="1" height="1" fill="#86EFAC" />
              </>
            )}
          </svg>
        </div>
      ))}
    </div>
  );
});

/** Lightweight 16x16 Fantasy Pixel Art Decorative Props with built-in contact shadows */
function WorldPropSprite({kind}: {kind: WorldPropDef['kind']}) {
  switch (kind) {
    case 'boulder':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="2" y="12" width="13" height="3" fill="rgba(8, 12, 24, 0.42)" />
          <rect x="3" y="6" width="10" height="7" fill="#334155" />
          <rect x="2" y="8" width="12" height="5" fill="#475569" />
          <rect x="4" y="5" width="7" height="3" fill="#64748B" />
          <rect x="5" y="5" width="4" height="2" fill="#94A3B8" />
          {/* Moss accent */}
          <rect x="3" y="9" width="3" height="2" fill="#2A9151" />
          <rect x="4" y="9" width="2" height="1" fill="#52BA60" />
        </svg>
      );

    case 'bush':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="2" y="12" width="12" height="3" fill="rgba(8, 18, 14, 0.38)" />
          <rect x="2" y="7" width="12" height="6" fill="#134E2E" />
          <rect x="3" y="5" width="10" height="6" fill="#1E7543" />
          <rect x="4" y="5" width="7" height="3" fill="#359E55" />
          <rect x="5" y="5" width="3" height="1" fill="#63D172" />
          <rect x="10" y="8" width="2" height="2" fill="#F5B82E" />
          <rect x="5" y="9" width="1" height="1" fill="#FB7185" />
        </svg>
      );

    case 'signpost':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="4" y="13" width="8" height="2" fill="rgba(8, 12, 24, 0.44)" />
          <rect x="7" y="7" width="2" height="7" fill="#593219" />
          <rect x="7" y="7" width="1" height="7" fill="#7D4A29" />
          <rect x="2" y="3" width="12" height="5" fill="#472611" />
          <rect x="3" y="4" width="10" height="3" fill="#B57444" />
          <rect x="4" y="4" width="8" height="1" fill="#D9A066" />
          <rect x="5" y="5" width="5" height="1" fill="#FEF08A" />
        </svg>
      );

    case 'lantern':
      return (
        <svg viewBox="0 0 16 20" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="4" y="17" width="8" height="2" fill="rgba(8, 12, 24, 0.45)" />
          <rect x="7" y="6" width="2" height="12" fill="#334155" />
          <rect x="5" y="16" width="6" height="2" fill="#475569" />
          <rect x="6" y="4" width="6" height="1" fill="#475569" />
          <rect x="9" y="5" width="4" height="5" fill="#1E293B" />
          <rect x="10" y="6" width="2" height="3" fill="#F5B82E" className="world-lantern-glow" />
          <rect x="10" y="6" width="1" height="2" fill="#FEF9C3" />
        </svg>
      );

    case 'crates':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="1" y="13" width="14" height="2" fill="rgba(8, 12, 24, 0.46)" />
          <rect x="1" y="6" width="8" height="8" fill="#593219" />
          <rect x="2" y="7" width="6" height="6" fill="#9E6036" />
          <rect x="2" y="7" width="6" height="1" fill="#CFA574" />
          <rect x="2" y="10" width="6" height="1" fill="#593219" />
          {/* Companion wooden barrel */}
          <rect x="9" y="7" width="6" height="7" fill="#472611" />
          <rect x="10" y="8" width="4" height="5" fill="#8C522B" />
          <rect x="9" y="9" width="6" height="1" fill="#64748B" />
          <rect x="9" y="12" width="6" height="1" fill="#64748B" />
        </svg>
      );

    case 'brazier':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="3" y="13" width="10" height="2" fill="rgba(8, 12, 24, 0.5)" />
          <rect x="4" y="8" width="8" height="5" fill="#1E293B" />
          <rect x="5" y="12" width="2" height="2" fill="#334155" />
          <rect x="9" y="12" width="2" height="2" fill="#334155" />
          <rect x="3" y="7" width="10" height="2" fill="#475569" />
          <g className="world-lantern-glow">
            <rect x="5" y="4" width="6" height="4" fill="#EA580C" />
            <rect x="6" y="2" width="4" height="4" fill="#F59E0B" />
            <rect x="7" y="4" width="2" height="2" fill="#FEF08A" />
          </g>
        </svg>
      );

    case 'books':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="2" y="13" width="12" height="2" fill="rgba(8, 12, 24, 0.4)" />
          <rect x="2" y="10" width="10" height="4" fill="#1E3A8A" />
          <rect x="3" y="11" width="8" height="2" fill="#F8FAFC" />
          <rect x="3" y="7" width="9" height="3" fill="#7C2D12" />
          <rect x="4" y="8" width="7" height="1" fill="#F5B82E" />
          <rect x="4" y="5" width="7" height="2" fill="#047857" />
        </svg>
      );

    case 'lilypad':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="4" y="8" width="8" height="5" fill="#15803D" />
          <rect x="5" y="7" width="6" height="4" fill="#22C55E" />
          <rect x="9" y="8" width="3" height="2" fill="#1860B8" />
          <rect x="5" y="6" width="2" height="2" fill="#FBCFE8" />
          <rect x="5" y="6" width="1" height="1" fill="#FFFFFF" />
        </svg>
      );

    case 'tuft':
      return (
        <svg viewBox="0 0 12 10" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="2" y="5" width="2" height="4" fill="#276634" />
          <rect x="3" y="3" width="1" height="5" fill="#52BA60" />
          <rect x="5" y="2" width="2" height="7" fill="#317D41" />
          <rect x="5" y="2" width="1" height="4" fill="#63D172" />
          <rect x="8" y="4" width="2" height="5" fill="#276634" />
          <rect x="8" y="4" width="1" height="3" fill="#52BA60" />
        </svg>
      );

    case 'pebbles':
      return (
        <svg viewBox="0 0 12 8" className="w-full h-full block" shapeRendering="crispEdges">
          <rect x="1" y="4" width="4" height="2" fill="#475569" />
          <rect x="1" y="3" width="3" height="2" fill="#94A3B8" />
          <rect x="7" y="5" width="3" height="2" fill="#334155" />
          <rect x="7" y="4" width="2" height="2" fill="#64748B" />
          <rect x="5" y="2" width="2" height="1" fill="#CBD5E1" />
        </svg>
      );
  }
}

export const WorldDecorPropsLayer = memo(function WorldDecorPropsLayer({
  mapId = DEFAULT_MAP_ID,
}: {
  mapId?: MapId;
}) {
  const mapDef = getMapDefinition(mapId);
  const propsForMap =
    mapDef.id === 'starter_village'
      ? WORLD_DECOR_PROPS
      : mapDef.id === 'emerald_forest'
        ? EMERALD_FOREST_DECOR_PROPS
        : mapDef.id === 'emerald_sanctum'
          ? EMERALD_SANCTUM_DECOR_PROPS
          : [];

  if (propsForMap.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none" aria-hidden="true">
      {propsForMap.map((prop) => {
        const size =
          prop.kind === 'lantern'
            ? 32
            : prop.kind === 'lilypad'
              ? 28
              : prop.kind === 'tuft' || prop.kind === 'pebbles'
                ? 22
                : 34;
        const leftPx = prop.x * TILE_PIXEL_SIZE + (TILE_PIXEL_SIZE - size) / 2;
        const topPx = prop.y * TILE_PIXEL_SIZE + (TILE_PIXEL_SIZE - size) * 0.85;
        const lanternGlowBg =
          mapDef.id === 'emerald_forest'
            ? 'radial-gradient(ellipse at center, rgba(110, 231, 183, 0.28) 0%, rgba(110, 231, 183, 0) 70%)'
            : 'radial-gradient(ellipse at center, rgba(254, 240, 138, 0.28) 0%, rgba(254, 240, 138, 0) 70%)';

        return (
          <div
            key={prop.id}
            className="absolute"
            style={{
              left: `${leftPx}px`,
              top: `${topPx}px`,
              width: `${size}px`,
              height: prop.kind === 'lantern' ? `${size + 8}px` : `${size}px`,
              zIndex: prop.groundOnly ? 3 : getDepthZIndex(prop.y + 0.16),
            }}
          >
            {(prop.kind === 'lantern' || (prop.kind === 'brazier' && mapDef.id === 'emerald_sanctum')) && (
              <div
                className="absolute -bottom-2 -left-4 w-16 h-8 pointer-events-none"
                style={{
                  background:
                    prop.kind === 'brazier'
                      ? 'radial-gradient(ellipse at center, rgba(245, 184, 46, 0.34) 0%, rgba(45, 212, 191, 0.14) 48%, rgba(0, 0, 0, 0) 74%)'
                      : lanternGlowBg,
                }}
              />
            )}
            <WorldPropSprite kind={prop.kind} />
          </div>
        );
      })}
    </div>
  );
});

/**
 * Far Parallax Horizon Backdrop (Royal Navy -> Dusk Azure sky, drifting clouds,
 * distant pixel mountains, and pine ridge). Driven directly by DOM refs at 60fps.
 */
export const ParallaxFarBackdrop = memo(function ParallaxFarBackdrop({
  farRef,
  midRef,
  theme,
}: {
  farRef: React.RefObject<HTMLDivElement | null>;
  midRef: React.RefObject<HTMLDivElement | null>;
  theme?: MapThemeConfig;
}) {
  const skyBg =
    theme?.skyGradient ??
    'linear-gradient(180deg, #0B1228 0%, #14224A 38%, #1C3566 68%, #153129 100%)';
  const mountainColor = theme?.mountainColor ?? '#172A4F';
  const hillFarColor = theme?.hillFarColor ?? '#143B2E';
  const hillNearColor = theme?.hillNearColor ?? '#112E24';
  const starColor =
    theme?.particleKind === 'spores'
      ? '#2DD4BF'
      : theme?.particleKind === 'fireflies'
        ? '#6EE7B7'
        : '#FEF08A';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{background: skyBg}}
      aria-hidden="true"
    >
      {/* Distant Twinkling Stars */}
      <div className="absolute inset-0 opacity-70">
        {[
          {left: '8%', top: '12%'},
          {left: '21%', top: '8%'},
          {left: '37%', top: '15%'},
          {left: '58%', top: '9%'},
          {left: '74%', top: '14%'},
          {left: '89%', top: '7%'},
        ].map((star, idx) => (
          <span
            key={idx}
            className="absolute w-1 h-1"
            style={{left: star.left, top: star.top, backgroundColor: starColor}}
          />
        ))}
      </div>

      {/* Far Layer (normalized bounded parallax): Pixel Mountains & Soft Clouds */}
      <div
        ref={farRef}
        className="absolute -inset-x-24 -top-12 -bottom-8 will-change-transform opacity-90"
      >
        <svg
          viewBox="0 0 640 220"
          preserveAspectRatio="none"
          className="w-full h-full block"
          shapeRendering="crispEdges"
        >
          {/* Stepped Pixel Clouds */}
          <rect x="64" y="28" width="52" height="10" fill={theme?.particleKind === 'fireflies' ? '#134E3A' : '#2A447B'} />
          <rect x="78" y="20" width="28" height="8" fill={theme?.particleKind === 'fireflies' ? '#1E6B50' : '#3B5B9C'} />
          <rect x="290" y="34" width="64" height="10" fill={theme?.particleKind === 'fireflies' ? '#134E3A' : '#2A447B'} />
          <rect x="308" y="26" width="32" height="8" fill={theme?.particleKind === 'fireflies' ? '#1E6B50' : '#3B5B9C'} />
          <rect x="498" y="22" width="58" height="10" fill={theme?.particleKind === 'fireflies' ? '#134E3A' : '#2A447B'} />
          <rect x="514" y="14" width="28" height="8" fill={theme?.particleKind === 'fireflies' ? '#1E6B50' : '#3B5B9C'} />

          {/* Far Mountain Range Silhouettes */}
          <polygon points="0,220 0,130 58,86 122,128 190,74 268,126 338,88 412,130 492,68 564,122 640,94 640,220" fill={mountainColor} />
          {/* Snow / canopy mist highlights */}
          <polygon points="190,74 172,94 190,90 208,96" fill={theme?.particleKind === 'fireflies' ? '#6EE7B7' : '#93C5FD'} opacity="0.32" />
          <polygon points="492,68 474,90 494,86 510,92" fill={theme?.particleKind === 'fireflies' ? '#6EE7B7' : '#93C5FD'} opacity="0.32" />
        </svg>
      </div>

      {/* Mid Layer (normalized bounded parallax): Rolling Pine Hills */}
      <div
        ref={midRef}
        className="absolute -inset-x-24 -top-8 -bottom-8 will-change-transform opacity-95"
      >
        <svg
          viewBox="0 0 640 220"
          preserveAspectRatio="none"
          className="w-full h-full block"
          shapeRendering="crispEdges"
        >
          <polygon
            points="0,220 0,152 46,136 108,150 172,128 242,148 310,134 388,154 456,130 532,148 594,132 640,146 640,220"
            fill={hillFarColor}
          />
          <polygon
            points="0,220 0,174 88,158 184,172 288,156 392,174 496,158 640,172 640,220"
            fill={hillNearColor}
          />
        </svg>
      </div>
    </div>
  );
});

/**
 * Foreground Parallax Depth Rim (1.12x Camera Parallax): subtle overhanging foliage
 * corners & drifting sunlit pixel pollen creating near/mid/far separation.
 */
export const ParallaxForegroundOverlay = memo(function ParallaxForegroundOverlay({
  fgRef,
  theme,
}: {
  fgRef: React.RefObject<HTMLDivElement | null>;
  theme?: MapThemeConfig;
}) {
  const canopyColor = theme?.canopySilhouetteColor ?? '#0B2A1E';
  const beamColor = theme?.sunbeamColor ?? '#FEF08A';
  const beamOpacity = theme?.sunbeamOpacity ?? 0.1;
  const ambientTint = theme?.ambientTint ?? 'rgba(254, 240, 138, 0.04)';
  const isForest = theme?.particleKind === 'fireflies';
  const isDungeon = theme?.particleKind === 'spores';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{zIndex: 560}}
      aria-hidden="true"
    >
      {/* Subtle Top Atmospheric Sky-Wash, Map Ambient Tint & Soft Corner Depth Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: isDungeon
            ? `linear-gradient(180deg, rgba(2, 12, 12, 0.42) 0%, ${ambientTint} 26%, rgba(4, 24, 22, 0.08) 76%, rgba(2, 10, 10, 0.5) 100%)`
            : isForest
              ? `linear-gradient(180deg, rgba(6, 36, 26, 0.28) 0%, ${ambientTint} 28%, rgba(6, 28, 22, 0.04) 80%, rgba(4, 18, 14, 0.34) 100%)`
              : `linear-gradient(180deg, rgba(16, 28, 62, 0.22) 0%, ${ambientTint} 24%, rgba(8, 13, 24, 0) 82%, rgba(7, 11, 22, 0.26) 100%)`,
          boxShadow: isDungeon
            ? 'inset 0 0 84px rgba(2, 10, 12, 0.72)'
            : isForest
              ? 'inset 0 0 58px rgba(4, 20, 16, 0.5)'
              : 'inset 0 0 46px rgba(7, 11, 22, 0.42)',
        }}
      />

      {/* Near-camera Parallax Foliage Silhouettes & Sunbeams (1.12x offset via DOM ref) */}
      <div
        ref={fgRef}
        className="absolute -inset-12 will-change-transform opacity-75"
      >
        {/* Top-left overhanging pine cluster */}
        <svg
          viewBox="0 0 64 40"
          className="absolute top-6 left-6 w-20 h-12 opacity-60"
          shapeRendering="crispEdges"
        >
          <rect x="0" y="0" width="38" height="12" fill={canopyColor} />
          <rect x="0" y="12" width="24" height="10" fill={canopyColor} />
          <rect x="4" y="10" width="14" height="6" fill={isForest ? '#0F4D36' : '#13422E'} />
          <rect x="18" y="2" width="12" height="5" fill={isForest ? '#166B4A' : '#18523A'} />
        </svg>

        {/* Top-right overhanging pine cluster */}
        <svg
          viewBox="0 0 64 40"
          className="absolute top-6 right-6 w-20 h-12 opacity-55"
          style={{transform: 'scaleX(-1)'}}
          shapeRendering="crispEdges"
        >
          <rect x="0" y="0" width="34" height="11" fill={canopyColor} />
          <rect x="0" y="11" width="20" height="9" fill={canopyColor} />
          <rect x="6" y="4" width="14" height="5" fill={isForest ? '#166B4A' : '#18523A'} />
        </svg>

        {/* Diagonal sunlight / canopy shafts (compositor-only, non-blocking) */}
        <div
          className="absolute -top-10 left-[18%] w-28 h-[135%] rotate-[18deg]"
          style={{
            opacity: beamOpacity,
            background: `linear-gradient(180deg, ${beamColor} 0%, rgba(255,255,255,0) 100%)`,
          }}
        />
        <div
          className="absolute -top-10 left-[54%] w-20 h-[135%] rotate-[18deg]"
          style={{
            opacity: beamOpacity * 0.7,
            background: `linear-gradient(180deg, ${beamColor} 0%, rgba(255,255,255,0) 100%)`,
          }}
        />
        {isForest && (
          <div
            className="absolute -top-10 left-[78%] w-24 h-[130%] rotate-[18deg]"
            style={{
              opacity: beamOpacity * 0.65,
              background: `linear-gradient(180deg, ${beamColor} 0%, rgba(255,255,255,0) 100%)`,
            }}
          />
        )}
      </div>
    </div>
  );
});
