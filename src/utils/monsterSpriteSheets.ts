import type {MonsterId} from '../types/rpg';

export type MonsterSpriteAnimState =
  | 'idle'
  | 'walk'
  | 'telegraph'
  | 'attack'
  | 'hit'
  | 'dead';

export type MonsterAttackVfxKind = 'impact' | 'slash' | 'magic' | 'boss_slam';

export interface MonsterSpriteSpec {
  id: MonsterId;
  frameWidth: number;
  frameHeight: number;
  anchorX: number;
  anchorY: number;
  isBoss: boolean;
  renderScale: number;
  attackVfx: MonsterAttackVfxKind;
  dissolvePalette: string[];
  accentHex: string;
  frameCounts: Record<MonsterSpriteAnimState, number>;
  frameDurationMs: Record<MonsterSpriteAnimState, number>;
}

const ANIM_STATE_ORDER: MonsterSpriteAnimState[] = [
  'idle',
  'walk',
  'telegraph',
  'attack',
  'hit',
  'dead',
];

export const MONSTER_SPRITE_SPECS: Record<MonsterId, MonsterSpriteSpec> = {
  slime: {
    id: 'slime',
    frameWidth: 32,
    frameHeight: 32,
    anchorX: 16,
    anchorY: 29,
    isBoss: false,
    renderScale: 1.0,
    attackVfx: 'impact',
    dissolvePalette: ['#047857', '#059669', '#10B981', '#34D399', '#A7F3D0', '#FDE68A'],
    accentHex: '#2EE59D',
    frameCounts: {idle: 2, walk: 3, telegraph: 2, attack: 2, hit: 1, dead: 1},
    frameDurationMs: {idle: 420, walk: 160, telegraph: 180, attack: 120, hit: 160, dead: 500},
  },
  goblin: {
    id: 'goblin',
    frameWidth: 32,
    frameHeight: 32,
    anchorX: 16,
    anchorY: 30,
    isBoss: false,
    renderScale: 1.02,
    attackVfx: 'slash',
    dissolvePalette: ['#4D7C0F', '#65A30D', '#84CC16', '#78350F', '#E2E8F0', '#F5B82E'],
    accentHex: '#84CC16',
    frameCounts: {idle: 2, walk: 3, telegraph: 2, attack: 2, hit: 1, dead: 1},
    frameDurationMs: {idle: 380, walk: 140, telegraph: 160, attack: 110, hit: 160, dead: 500},
  },
  wolf: {
    id: 'wolf',
    frameWidth: 40,
    frameHeight: 32,
    anchorX: 20,
    anchorY: 29,
    isBoss: false,
    renderScale: 1.15,
    attackVfx: 'slash',
    dissolvePalette: ['#1E293B', '#334155', '#475569', '#64748B', '#CBD5E1', '#38BDF8'],
    accentHex: '#38BDF8',
    frameCounts: {idle: 2, walk: 3, telegraph: 2, attack: 2, hit: 1, dead: 1},
    frameDurationMs: {idle: 340, walk: 115, telegraph: 150, attack: 105, hit: 150, dead: 500},
  },
  skeleton: {
    id: 'skeleton',
    frameWidth: 32,
    frameHeight: 36,
    anchorX: 16,
    anchorY: 34,
    isBoss: false,
    renderScale: 1.12,
    attackVfx: 'magic',
    dissolvePalette: ['#3B0764', '#6D28D9', '#A78BFA', '#94A3B8', '#CBD5E1', '#F8FAFC'],
    accentHex: '#A78BFA',
    frameCounts: {idle: 2, walk: 3, telegraph: 2, attack: 2, hit: 1, dead: 1},
    frameDurationMs: {idle: 440, walk: 165, telegraph: 185, attack: 120, hit: 160, dead: 520},
  },
  forest_guardian: {
    id: 'forest_guardian',
    frameWidth: 56,
    frameHeight: 56,
    anchorX: 28,
    anchorY: 53,
    isBoss: true,
    renderScale: 1.48,
    attackVfx: 'boss_slam',
    dissolvePalette: ['#14532D', '#16A34A', '#4ADE80', '#451A03', '#78350F', '#F5B82E', '#FEF08A'],
    accentHex: '#F5B82E',
    frameCounts: {idle: 2, walk: 3, telegraph: 2, attack: 2, hit: 1, dead: 1},
    frameDurationMs: {idle: 480, walk: 200, telegraph: 170, attack: 140, hit: 180, dead: 650},
  },
  moss_sprite: {
    id: 'moss_sprite',
    frameWidth: 32,
    frameHeight: 32,
    anchorX: 16,
    anchorY: 29,
    isBoss: false,
    renderScale: 1.06,
    attackVfx: 'magic',
    dissolvePalette: ['#064E3B', '#047857', '#10B981', '#34D399', '#6EE7B7', '#FEF08A'],
    accentHex: '#34D399',
    frameCounts: {idle: 2, walk: 3, telegraph: 2, attack: 2, hit: 1, dead: 1},
    frameDurationMs: {idle: 380, walk: 145, telegraph: 170, attack: 115, hit: 155, dead: 500},
  },
  ancient_treant: {
    id: 'ancient_treant',
    frameWidth: 56,
    frameHeight: 56,
    anchorX: 28,
    anchorY: 53,
    isBoss: true,
    renderScale: 1.54,
    attackVfx: 'boss_slam',
    dissolvePalette: ['#022C22', '#065F46', '#10B981', '#34D399', '#292524', '#2DD4BF', '#FEF08A'],
    accentHex: '#10B981',
    frameCounts: {idle: 2, walk: 3, telegraph: 2, attack: 2, hit: 1, dead: 1},
    frameDurationMs: {idle: 460, walk: 195, telegraph: 165, attack: 135, hit: 175, dead: 660},
  },
  sanctum_sentinel: {
    id: 'sanctum_sentinel',
    frameWidth: 36,
    frameHeight: 40,
    anchorX: 18,
    anchorY: 37,
    isBoss: false,
    renderScale: 1.18,
    attackVfx: 'slash',
    dissolvePalette: ['#0F172A', '#1E293B', '#0F766E', '#2DD4BF', '#99F6E4', '#F5B82E'],
    accentHex: '#2DD4BF',
    frameCounts: {idle: 2, walk: 3, telegraph: 2, attack: 2, hit: 1, dead: 1},
    frameDurationMs: {idle: 430, walk: 160, telegraph: 170, attack: 120, hit: 160, dead: 520},
  },
  emerald_archon: {
    id: 'emerald_archon',
    frameWidth: 56,
    frameHeight: 56,
    anchorX: 28,
    anchorY: 53,
    isBoss: true,
    renderScale: 1.6,
    attackVfx: 'boss_slam',
    dissolvePalette: ['#022C22', '#0D9488', '#2DD4BF', '#10B981', '#F5B82E', '#FEF08A', '#FFFFFF'],
    accentHex: '#F5B82E',
    frameCounts: {idle: 2, walk: 3, telegraph: 2, attack: 2, hit: 1, dead: 1},
    frameDurationMs: {idle: 440, walk: 185, telegraph: 160, attack: 130, hit: 175, dead: 680},
  },
};

export interface CachedSpriteSheet {
  canvas: HTMLCanvasElement;
  spec: MonsterSpriteSpec;
  rowByState: Record<MonsterSpriteAnimState, number>;
  maxCols: number;
}

const OUTLINE = '#0B0E1D';

// Helper to draw crisp integer pixel rectangles with optional dithering
function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Helper for crisp dark ground shadow ellipse built from integer pixel bars
function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  rx: number,
  alpha = 0.55,
) {
  ctx.fillStyle = `rgba(6, 9, 20, ${alpha})`;
  ctx.fillRect(Math.round(cx - rx + 2), Math.round(y - 1), Math.round((rx - 2) * 2), 1);
  ctx.fillRect(Math.round(cx - rx), Math.round(y), Math.round(rx * 2), 2);
  ctx.fillRect(Math.round(cx - rx + 2), Math.round(y + 2), Math.round((rx - 2) * 2), 1);
}

// Helper for checkerboard pixel dithering shade transitions
function dither(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  for (let py = 0; py < h; py++) {
    for (let pxOff = 0; pxOff < w; pxOff++) {
      if ((py + pxOff) % 2 === 0) {
        ctx.fillRect(Math.round(x + pxOff), Math.round(y + py), 1, 1);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 1. SLIME (32x32) — Translucent layered emerald gel, bubbles, core, spikes
// ---------------------------------------------------------------------------
function drawSlimeFrame(
  ctx: CanvasRenderingContext2D,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  if (state === 'dead') {
    drawGroundShadow(ctx, 16, 28, 12, 0.35);
    px(ctx, 5, 25, 22, 4, OUTLINE);
    px(ctx, 6, 26, 20, 2, '#047857');
    px(ctx, 8, 25, 14, 2, '#059669');
    px(ctx, 10, 26, 5, 1, '#34D399');
    px(ctx, 13, 25, 6, 1, '#6EE7B7');
    return;
  }

  let sx = 0;
  let sy = 0;
  let dy = 0;
  let dx = 0;

  if (state === 'idle') {
    sx = frame === 1 ? 1 : 0;
    sy = frame === 1 ? -1 : 0;
  } else if (state === 'walk') {
    if (frame === 0) {
      sx = 2;
      sy = -2;
      dy = 1;
    } else if (frame === 1) {
      sx = -2;
      sy = 3;
      dy = -4;
    } else {
      sx = 1;
      sy = -1;
      dy = 0;
    }
  } else if (state === 'telegraph') {
    sx = frame === 0 ? 2 : 3;
    sy = frame === 0 ? -3 : -4;
    dy = 2;
  } else if (state === 'attack') {
    sx = frame === 0 ? -2 : 2;
    sy = frame === 0 ? 2 : -1;
    dx = frame === 0 ? -4 : -2;
    dy = frame === 0 ? -2 : 1;
  } else if (state === 'hit') {
    sx = 2;
    sy = -2;
    dx = 3;
    dy = 1;
  }

  const left = 5 - sx + dx;
  const right = 27 + sx + dx;
  const width = Math.max(14, right - left);
  const base = 28 + dy;
  const height = Math.max(10, 18 + sy);
  const top = base - height;

  drawGroundShadow(ctx, 16 + dx, 28, Math.round(width * 0.48), dy < -1 ? 0.35 : 0.56);

  // Outer pixel silhouette outline
  px(ctx, left + 4, top, width - 8, 2, OUTLINE);
  px(ctx, left + 2, top + 2, width - 4, 3, OUTLINE);
  px(ctx, left, top + 5, width, height - 7, OUTLINE);
  px(ctx, left + 2, base - 2, width - 4, 3, OUTLINE);

  // Gel base & shaded layers
  px(ctx, left + 5, top + 1, width - 10, 2, '#6EE7B7');
  px(ctx, left + 3, top + 3, width - 6, height - 6, '#10B981');
  px(ctx, left + 1, top + 6, width - 2, height - 8, '#059669');
  px(ctx, left + 3, top + 5, width - 6, Math.round((height - 6) * 0.58), '#10B981');
  px(ctx, left + 3, base - 4, width - 6, 4, '#047857');
  dither(ctx, left + 2, base - 6, width - 4, 3, '#065F46');
  px(ctx, left + 4, top + 2, width - 8, 3, '#34D399');

  // Rim highlight & glossy specular reflection
  px(ctx, left + 4, top + 3, 4, 2, '#D1FAE5');
  px(ctx, left + 3, top + 5, 2, 3, '#A7F3D0');
  px(ctx, left + 6, top + 2, 3, 1, '#FFFFFF');

  // Rising inner bubbles
  const bOff = state === 'idle' ? frame : frame % 2;
  px(ctx, left + 5, base - 6 - bOff, 2, 2, '#6EE7B7');
  px(ctx, right - 6, base - 8 - bOff, 2, 2, '#34D399');
  px(ctx, left + width - 7, top + 6 + bOff, 1, 1, '#D1FAE5');

  // Glowing inner core crystal
  const coreColor =
    state === 'telegraph' || state === 'attack'
      ? '#FDE68A'
      : state === 'hit'
        ? '#FFFFFF'
        : '#6EE7B7';
  const cx = Math.round(left + width / 2);
  px(ctx, cx - 2, base - 7, 4, 4, state === 'telegraph' ? '#EF4444' : '#047857');
  px(ctx, cx - 1, base - 6, 2, 2, coreColor);

  // Acid crest spikes (flared when angry)
  const spikeCol = state === 'telegraph' ? '#FDE68A' : '#2EE59D';
  px(ctx, left - 1, top + 9, 2, 4, OUTLINE);
  px(ctx, left, top + 10, 1, 2, spikeCol);
  px(ctx, right - 1, top + 8, 2, 4, OUTLINE);
  px(ctx, right - 1, top + 9, 1, 2, spikeCol);
  if (state === 'telegraph' || state === 'attack') {
    px(ctx, cx - 1, top - 2, 2, 3, '#F5B82E');
    px(ctx, left + 2, top - 1, 2, 2, spikeCol);
  }

  // Expressive Eyes (facing left toward player)
  const eyeY = top + Math.round(height * 0.44);
  const eyeCol = state === 'telegraph' || state === 'attack' ? '#EF4444' : '#FFFFFF';
  if (state === 'hit') {
    px(ctx, cx - 6, eyeY, 3, 1, OUTLINE);
    px(ctx, cx - 5, eyeY + 1, 2, 1, OUTLINE);
    px(ctx, cx + 1, eyeY, 3, 1, OUTLINE);
    px(ctx, cx + 1, eyeY + 1, 2, 1, OUTLINE);
  } else {
    px(ctx, cx - 6, eyeY, 3, 3, OUTLINE);
    px(ctx, cx + 1, eyeY, 3, 3, OUTLINE);
    px(ctx, cx - 6, eyeY, 1, 2, eyeCol);
    px(ctx, cx + 1, eyeY, 1, 2, eyeCol);
    if (state === 'telegraph' || state === 'attack') {
      // Fierce brow
      px(ctx, cx - 6, eyeY - 1, 3, 1, '#064E3B');
      px(ctx, cx + 1, eyeY - 1, 3, 1, '#064E3B');
    }
  }
}

// ---------------------------------------------------------------------------
// 2. GOBLIN (32x32) — Hunched raider, pointed ears, leather gear, dagger
// ---------------------------------------------------------------------------
function drawGoblinFrame(
  ctx: CanvasRenderingContext2D,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  if (state === 'dead') {
    drawGroundShadow(ctx, 16, 28, 12, 0.36);
    px(ctx, 5, 22, 22, 6, OUTLINE);
    px(ctx, 6, 23, 8, 4, '#65A30D');
    px(ctx, 14, 24, 10, 3, '#78350F');
    px(ctx, 10, 25, 2, 1, '#0F172A');
    px(ctx, 21, 25, 5, 1, '#CBD5E1');
    return;
  }

  let bobY = state === 'idle' && frame === 1 ? 1 : 0;
  let leanX = 0;
  let legOffset = 0;
  let armLift = 0;
  let daggerFwd = 0;

  if (state === 'walk') {
    legOffset = frame === 0 ? -2 : frame === 1 ? 2 : 0;
    bobY = frame === 1 ? -1 : 0;
    leanX = -1;
  } else if (state === 'telegraph') {
    bobY = frame === 1 ? 2 : 1;
    leanX = 2;
    armLift = -4 - frame;
  } else if (state === 'attack') {
    leanX = frame === 0 ? -4 : -2;
    armLift = frame === 0 ? 2 : 0;
    daggerFwd = frame === 0 ? -4 : -2;
  } else if (state === 'hit') {
    leanX = 3;
    bobY = -1;
    armLift = -2;
  }

  const cx = 16 + leanX;
  const by = 29 + bobY;

  drawGroundShadow(ctx, 16, 29, 9, 0.56);

  // Legs & leather boots
  px(ctx, cx - 5 + legOffset, by - 7, 4, 7, OUTLINE);
  px(ctx, cx + 1 - legOffset, by - 7, 4, 7, OUTLINE);
  px(ctx, cx - 4 + legOffset, by - 6, 2, 3, '#65A30D');
  px(ctx, cx + 2 - legOffset, by - 6, 2, 3, '#65A30D');
  px(ctx, cx - 4 + legOffset, by - 3, 3, 3, '#451A03');
  px(ctx, cx + 2 - legOffset, by - 3, 3, 3, '#451A03');

  // Torso: studded leather vest & gold belt buckle
  px(ctx, cx - 6, by - 16, 12, 10, OUTLINE);
  px(ctx, cx - 5, by - 15, 10, 8, '#78350F');
  px(ctx, cx - 4, by - 14, 8, 5, '#92400E');
  dither(ctx, cx - 5, by - 10, 10, 3, '#5C2B0C');
  px(ctx, cx - 5, by - 9, 10, 2, '#451A03');
  px(ctx, cx - 2, by - 9, 4, 2, '#F5B82E');
  // Steel pauldron
  px(ctx, cx + 3, by - 16, 5, 4, OUTLINE);
  px(ctx, cx + 4, by - 15, 3, 2, '#94A3B8');
  px(ctx, cx + 4, by - 15, 2, 1, '#E2E8F0');

  // Head + pointed ears
  px(ctx, cx - 11, by - 23, 6, 4, OUTLINE);
  px(ctx, cx + 5, by - 23, 6, 4, OUTLINE);
  px(ctx, cx - 10, by - 22, 4, 2, '#65A30D');
  px(ctx, cx + 6, by - 22, 4, 2, '#84CC16');
  px(ctx, cx - 6, by - 26, 12, 11, OUTLINE);
  px(ctx, cx - 5, by - 25, 10, 9, '#84CC16');
  px(ctx, cx - 5, by - 25, 10, 2, '#A3E635');
  dither(ctx, cx - 5, by - 18, 10, 2, '#4D7C0F');

  // Crimson raider headband
  px(ctx, cx - 6, by - 24, 12, 2, '#991B1B');
  px(ctx, cx - 5, by - 24, 8, 1, '#EF4444');
  px(ctx, cx + 5, by - 23, 3, 4, '#B91C1C');

  // Fierce amber/red eyes & fanged grin
  const eyeCol = state === 'telegraph' || state === 'attack' ? '#FEF08A' : '#EF4444';
  px(ctx, cx - 4, by - 21, 3, 2, '#1A2E05');
  px(ctx, cx + 1, by - 21, 3, 2, '#1A2E05');
  px(ctx, cx - 4, by - 20, 2, 1, eyeCol);
  px(ctx, cx + 1, by - 20, 2, 1, eyeCol);
  px(ctx, cx - 4, by - 18, 7, 2, '#365314');
  px(ctx, cx - 3, by - 18, 1, 1, '#FFFFFF');
  px(ctx, cx + 1, by - 18, 1, 1, '#FFFFFF');

  // Front arm & jagged iron dagger (left facing)
  const wx = cx - 9 + daggerFwd;
  const wy = by - 17 + armLift;
  px(ctx, wx, wy - 5, 4, 10, OUTLINE);
  px(ctx, wx + 1, wy - 4, 2, 8, '#CBD5E1');
  px(ctx, wx + 1, wy - 4, 1, 7, '#F8FAFC');
  px(ctx, wx - 1, wy + 2, 5, 2, '#F5B82E');
  px(ctx, wx + 1, wy + 4, 2, 3, '#78350F');
  if (state === 'telegraph') {
    // Glint on raised blade
    px(ctx, wx - 1, wy - 6, 3, 2, '#FEF08A');
  }
}

// ---------------------------------------------------------------------------
// 3. WOLF (40x32) — Wide quadruped predator, dark mane, fangs, bushy tail
// ---------------------------------------------------------------------------
function drawWolfFrame(
  ctx: CanvasRenderingContext2D,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  if (state === 'dead') {
    drawGroundShadow(ctx, 20, 28, 15, 0.36);
    px(ctx, 5, 22, 30, 6, OUTLINE);
    px(ctx, 6, 23, 26, 4, '#475569');
    px(ctx, 8, 22, 14, 3, '#334155');
    px(ctx, 10, 24, 2, 1, '#0F172A');
    return;
  }

  let bobY = state === 'idle' && frame === 1 ? 1 : 0;
  let leanX = 0;
  let frontLeg = 0;
  let backLeg = 0;
  let tailLift = state === 'idle' ? frame : 0;

  if (state === 'walk') {
    if (frame === 0) {
      frontLeg = -3;
      backLeg = 3;
      bobY = -1;
    } else if (frame === 1) {
      frontLeg = 2;
      backLeg = -2;
      bobY = -2;
    } else {
      frontLeg = 0;
      backLeg = 0;
      bobY = 0;
    }
    leanX = -1;
  } else if (state === 'telegraph') {
    bobY = 2;
    leanX = 2;
    frontLeg = 2;
    tailLift = 3;
  } else if (state === 'attack') {
    leanX = frame === 0 ? -5 : -2;
    bobY = frame === 0 ? -3 : 0;
    frontLeg = -4;
    backLeg = 3;
  } else if (state === 'hit') {
    leanX = 3;
    bobY = -1;
  }

  const cx = 20 + leanX;
  const by = 28 + bobY;

  drawGroundShadow(ctx, 20, 28, 14, 0.56);

  // Bushy tail
  px(ctx, cx + 10, by - 14 - tailLift, 8, 5, OUTLINE);
  px(ctx, cx + 11, by - 13 - tailLift, 6, 3, '#64748B');
  px(ctx, cx + 14, by - 14 - tailLift, 3, 2, '#CBD5E1');

  // Back legs
  px(ctx, cx + 5 + backLeg, by - 10, 4, 10, OUTLINE);
  px(ctx, cx + 6 + backLeg, by - 9, 2, 7, '#334155');
  px(ctx, cx + 4 + backLeg, by - 2, 3, 2, '#CBD5E1');

  // Front legs
  px(ctx, cx - 8 + frontLeg, by - 10, 4, 10, OUTLINE);
  px(ctx, cx - 7 + frontLeg, by - 9, 2, 7, '#475569');
  px(ctx, cx - 9 + frontLeg, by - 2, 3, 2, '#F8FAFC');

  // Muscular torso with shaded belly & dorsal highlight
  px(ctx, cx - 10, by - 16, 20, 9, OUTLINE);
  px(ctx, cx - 9, by - 15, 18, 7, '#475569');
  px(ctx, cx - 8, by - 15, 16, 3, '#64748B');
  px(ctx, cx - 6, by - 15, 12, 1, '#94A3B8');
  dither(ctx, cx - 8, by - 10, 16, 2, '#334155');

  // Dark bristled shoulder mane
  px(ctx, cx - 11, by - 19, 10, 8, OUTLINE);
  px(ctx, cx - 10, by - 18, 8, 6, '#1E293B');
  px(ctx, cx - 9, by - 18, 6, 2, '#334155');

  // Sharp predator ears
  px(ctx, cx - 12, by - 25, 4, 5, OUTLINE);
  px(ctx, cx - 7, by - 25, 4, 5, OUTLINE);
  px(ctx, cx - 11, by - 24, 2, 4, '#475569');
  px(ctx, cx - 6, by - 24, 2, 4, '#475569');

  // Head & snarling snout
  px(ctx, cx - 14, by - 21, 10, 8, OUTLINE);
  px(ctx, cx - 19, by - 18, 6, 6, OUTLINE);
  px(ctx, cx - 13, by - 20, 8, 6, '#64748B');
  px(ctx, cx - 18, by - 17, 6, 4, '#94A3B8');
  px(ctx, cx - 18, by - 17, 2, 2, '#0B0E1D');
  // Bared fangs
  px(ctx, cx - 17, by - 13, 1, 2, '#FFFFFF');
  px(ctx, cx - 14, by - 13, 1, 2, '#FFFFFF');
  // Glowing eyes
  const eyeCol = state === 'telegraph' || state === 'attack' ? '#EF4444' : '#38BDF8';
  px(ctx, cx - 12, by - 18, 3, 2, OUTLINE);
  px(ctx, cx - 11, by - 18, 2, 1, eyeCol);
  if (state === 'telegraph') {
    px(ctx, cx - 15, by - 19, 2, 2, '#EF4444');
  }
}

// ---------------------------------------------------------------------------
// 4. SKELETON (32x36) — Tall undead knight, horned helm, shield, broadsword
// ---------------------------------------------------------------------------
function drawSkeletonFrame(
  ctx: CanvasRenderingContext2D,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  if (state === 'dead') {
    drawGroundShadow(ctx, 16, 33, 12, 0.35);
    px(ctx, 5, 28, 22, 6, OUTLINE);
    px(ctx, 7, 29, 7, 4, '#CBD5E1');
    px(ctx, 15, 30, 9, 3, '#4C1D95');
    px(ctx, 9, 31, 2, 1, '#0F172A');
    px(ctx, 18, 29, 6, 2, '#F8FAFC');
    return;
  }

  let bobY = state === 'idle' && frame === 1 ? 1 : 0;
  let leanX = 0;
  let legOffset = 0;
  let swordShiftY = 0;
  let swordShiftX = 0;

  if (state === 'walk') {
    legOffset = frame === 0 ? -2 : frame === 1 ? 2 : 0;
    bobY = frame === 1 ? -1 : 0;
  } else if (state === 'telegraph') {
    swordShiftY = -5 - frame;
    leanX = 2;
  } else if (state === 'attack') {
    leanX = frame === 0 ? -3 : -1;
    swordShiftX = frame === 0 ? -4 : -2;
    swordShiftY = frame === 0 ? 4 : 2;
  } else if (state === 'hit') {
    leanX = 3;
    bobY = -1;
  }

  const cx = 16 + leanX;
  const by = 34 + bobY;

  drawGroundShadow(ctx, 16, 34, 10, 0.56);

  // Tattered violet cloak behind body
  px(ctx, cx - 7, by - 21, 14, 14, OUTLINE);
  px(ctx, cx - 6, by - 20, 12, 12, '#3B0764');
  dither(ctx, cx - 6, by - 12, 12, 4, '#2E1065');

  // Bone legs & iron greaves
  px(ctx, cx - 5 + legOffset, by - 9, 4, 9, OUTLINE);
  px(ctx, cx + 1 - legOffset, by - 9, 4, 9, OUTLINE);
  px(ctx, cx - 4 + legOffset, by - 8, 2, 5, '#E2E8F0');
  px(ctx, cx + 2 - legOffset, by - 8, 2, 5, '#CBD5E1');
  px(ctx, cx - 4 + legOffset, by - 3, 3, 3, '#475569');
  px(ctx, cx + 2 - legOffset, by - 3, 3, 3, '#334155');

  // Ribcage & armored torso
  px(ctx, cx - 6, by - 21, 12, 12, OUTLINE);
  px(ctx, cx - 5, by - 20, 10, 10, '#1E293B');
  px(ctx, cx - 4, by - 19, 8, 2, '#E2E8F0');
  px(ctx, cx - 4, by - 16, 8, 1, '#CBD5E1');
  px(ctx, cx - 4, by - 14, 8, 1, '#94A3B8');
  px(ctx, cx - 1, by - 19, 2, 8, '#E2E8F0');
  // Ornate belt
  px(ctx, cx - 5, by - 11, 10, 2, '#4C1D95');
  px(ctx, cx - 2, by - 11, 4, 2, '#A78BFA');

  // Horned Iron Helm & Skull
  px(ctx, cx - 8, by - 33, 3, 6, OUTLINE);
  px(ctx, cx + 5, by - 33, 3, 6, OUTLINE);
  px(ctx, cx - 7, by - 32, 2, 4, '#CBD5E1');
  px(ctx, cx + 5, by - 32, 2, 4, '#94A3B8');
  px(ctx, cx - 6, by - 31, 12, 11, OUTLINE);
  px(ctx, cx - 5, by - 30, 10, 4, '#4C1D95');
  px(ctx, cx - 4, by - 30, 8, 2, '#6D28D9');
  px(ctx, cx - 5, by - 26, 10, 5, '#E2E8F0');
  px(ctx, cx - 4, by - 22, 8, 2, '#94A3B8');
  // Glowing soul eyes
  const eyeCol = state === 'telegraph' || state === 'attack' ? '#EF4444' : '#C084FC';
  px(ctx, cx - 4, by - 26, 3, 3, OUTLINE);
  px(ctx, cx + 1, by - 26, 3, 3, OUTLINE);
  px(ctx, cx - 3, by - 25, 2, 2, eyeCol);
  px(ctx, cx + 1, by - 25, 2, 2, eyeCol);

  // Cracked Tower Shield (right side)
  px(ctx, cx + 5, by - 21, 7, 13, OUTLINE);
  px(ctx, cx + 6, by - 20, 5, 11, '#475569');
  px(ctx, cx + 7, by - 18, 3, 7, '#A78BFA');
  px(ctx, cx + 8, by - 17, 1, 5, '#F5F3FF');

  // Bone Broadsword (left facing)
  const sx = cx - 11 + swordShiftX;
  const sy = by - 27 + swordShiftY;
  px(ctx, sx, sy, 4, 15, OUTLINE);
  px(ctx, sx + 1, sy + 1, 2, 13, '#F8FAFC');
  px(ctx, sx + 1, sy + 1, 1, 11, state === 'telegraph' ? '#C084FC' : '#E2E8F0');
  px(ctx, sx - 2, sy + 13, 8, 2, '#A78BFA');
  px(ctx, sx + 1, sy + 15, 2, 4, '#334155');
}

// ---------------------------------------------------------------------------
// 5. FOREST GUARDIAN BOSS (56x56) — Massive ancient treant with antlers & rune core
// ---------------------------------------------------------------------------
function drawForestGuardianFrame(
  ctx: CanvasRenderingContext2D,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  if (state === 'dead') {
    drawGroundShadow(ctx, 28, 51, 23, 0.35);
    px(ctx, 6, 38, 44, 13, OUTLINE);
    px(ctx, 8, 40, 40, 10, '#451A03');
    px(ctx, 10, 39, 36, 5, '#5B3218');
    px(ctx, 12, 37, 14, 5, '#14532D');
    px(ctx, 30, 38, 12, 4, '#16A34A');
    px(ctx, 24, 43, 8, 4, '#4B5563');
    return;
  }

  let bobY = state === 'idle' && frame === 1 ? 1 : 0;
  let leanX = 0;
  let legShift = 0;
  let fistLift = 0;
  let runeHot = false;

  if (state === 'walk') {
    legShift = frame === 0 ? -2 : frame === 1 ? 2 : 0;
    bobY = frame === 1 ? -1 : 0;
    fistLift = frame === 0 ? -2 : 2;
  } else if (state === 'telegraph') {
    runeHot = true;
    fistLift = -11 - frame * 2;
    bobY = -2;
    leanX = 1;
  } else if (state === 'attack') {
    runeHot = true;
    fistLift = frame === 0 ? 7 : 3;
    leanX = frame === 0 ? -4 : -2;
    bobY = frame === 0 ? 2 : 0;
  } else if (state === 'hit') {
    leanX = 3;
    bobY = -1;
  }

  const cx = 28 + leanX;
  const by = 52 + bobY;

  // Wide boss ground shadow
  drawGroundShadow(ctx, 28, 52, 21, 0.62);

  // Branching antlers behind crown
  px(ctx, cx - 22, by - 49, 6, 15, OUTLINE);
  px(ctx, cx + 16, by - 49, 6, 15, OUTLINE);
  px(ctx, cx - 21, by - 48, 4, 13, '#451A03');
  px(ctx, cx + 17, by - 48, 4, 13, '#451A03');
  px(ctx, cx - 25, by - 44, 5, 4, '#5B3218');
  px(ctx, cx + 20, by - 44, 5, 4, '#5B3218');
  px(ctx, cx - 24, by - 51, 5, 5, '#16A34A');
  px(ctx, cx + 19, by - 51, 5, 5, '#16A34A');
  px(ctx, cx - 23, by - 50, 3, 2, '#4ADE80');
  px(ctx, cx + 20, by - 50, 3, 2, '#4ADE80');

  // Lush canopy crown
  px(ctx, cx - 16, by - 50, 32, 13, OUTLINE);
  px(ctx, cx - 15, by - 49, 30, 11, '#14532D');
  px(ctx, cx - 13, by - 48, 26, 8, '#16A34A');
  px(ctx, cx - 9, by - 48, 18, 4, '#4ADE80');
  px(ctx, cx - 5, by - 47, 10, 2, '#86EFAC');
  dither(ctx, cx - 14, by - 42, 28, 3, '#064E3B');

  // Massive ancient root legs
  px(ctx, cx - 15 + legShift, by - 13, 12, 13, OUTLINE);
  px(ctx, cx + 3 - legShift, by - 13, 12, 13, OUTLINE);
  px(ctx, cx - 14 + legShift, by - 12, 10, 11, '#451A03');
  px(ctx, cx + 4 - legShift, by - 12, 10, 11, '#451A03');
  px(ctx, cx - 12 + legShift, by - 11, 6, 4, '#10B981');
  px(ctx, cx + 6 - legShift, by - 11, 6, 4, '#10B981');

  // Armored bark torso
  px(ctx, cx - 15, by - 35, 30, 24, OUTLINE);
  px(ctx, cx - 14, by - 34, 28, 22, '#5B3218');
  px(ctx, cx - 12, by - 33, 24, 18, '#78350F');
  dither(ctx, cx - 13, by - 20, 26, 6, '#451A03');
  // Carved bark grooves
  px(ctx, cx - 10, by - 32, 2, 18, '#451A03');
  px(ctx, cx + 8, by - 32, 2, 18, '#451A03');

  // Massive stone & moss shoulder pauldrons
  px(ctx, cx - 22, by - 36, 10, 14, OUTLINE);
  px(ctx, cx + 12, by - 36, 10, 14, OUTLINE);
  px(ctx, cx - 21, by - 35, 8, 12, '#064E3B');
  px(ctx, cx + 13, by - 35, 8, 12, '#064E3B');
  px(ctx, cx - 20, by - 34, 6, 7, '#10B981');
  px(ctx, cx + 14, by - 34, 6, 7, '#10B981');
  px(ctx, cx - 19, by - 34, 4, 2, '#6EE7B7');
  px(ctx, cx + 15, by - 34, 4, 2, '#6EE7B7');

  // Glowing golden/crimson core rune chamber
  px(ctx, cx - 7, by - 29, 14, 14, OUTLINE);
  px(ctx, cx - 6, by - 28, 12, 12, runeHot ? '#7F1D1D' : '#047857');
  px(ctx, cx - 4, by - 26, 8, 8, runeHot ? '#EF4444' : '#F5B82E');
  px(ctx, cx - 2, by - 24, 4, 4, runeHot ? '#FEF08A' : '#FDE68A');
  px(ctx, cx - 1, by - 23, 2, 2, '#FFFFFF');

  // Boss bark head & blazing eyes
  px(ctx, cx - 13, by - 41, 26, 12, OUTLINE);
  px(ctx, cx - 12, by - 40, 24, 10, '#5B3218');
  px(ctx, cx - 10, by - 39, 20, 7, '#78350F');
  const eyeCol = runeHot ? '#EF4444' : '#F5B82E';
  px(ctx, cx - 9, by - 36, 6, 4, OUTLINE);
  px(ctx, cx + 3, by - 36, 6, 4, OUTLINE);
  px(ctx, cx - 8, by - 35, 4, 2, eyeCol);
  px(ctx, cx + 4, by - 35, 4, 2, eyeCol);
  px(ctx, cx - 7, by - 35, 2, 1, '#FFFFFF');
  px(ctx, cx + 5, by - 35, 2, 1, '#FFFFFF');

  // Massive root fists (raise dramatically during Telegraph, slam during Attack!)
  const leftFistY = by - 22 + fistLift;
  const rightFistY = by - 22 + (state === 'telegraph' ? fistLift : -Math.round(fistLift * 0.5));
  px(ctx, cx - 25, leftFistY, 10, 12, OUTLINE);
  px(ctx, cx - 24, leftFistY + 1, 8, 10, '#451A03');
  px(ctx, cx - 23, leftFistY + 2, 6, 4, '#10B981');
  if (runeHot) {
    px(ctx, cx - 23, leftFistY + 7, 6, 3, '#F5B82E');
    px(ctx, cx - 22, leftFistY + 8, 4, 1, '#FEF08A');
  }

  px(ctx, cx + 15, rightFistY, 10, 12, OUTLINE);
  px(ctx, cx + 16, rightFistY + 1, 8, 10, '#451A03');
  px(ctx, cx + 17, rightFistY + 2, 6, 4, '#10B981');
  if (runeHot) {
    px(ctx, cx + 17, rightFistY + 7, 6, 3, '#F5B82E');
    px(ctx, cx + 18, rightFistY + 8, 4, 1, '#FEF08A');
  }
}

// ---------------------------------------------------------------------------
// 6. MOSS SPRITE (32x32) — Hovering emerald forest spirit with spore wisps & vine whip
// ---------------------------------------------------------------------------
function drawMossSpriteFrame(
  ctx: CanvasRenderingContext2D,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  if (state === 'dead') {
    drawGroundShadow(ctx, 16, 28, 11, 0.32);
    px(ctx, 7, 24, 18, 5, OUTLINE);
    px(ctx, 8, 25, 16, 3, '#065F46');
    px(ctx, 10, 24, 11, 2, '#10B981');
    px(ctx, 13, 25, 5, 1, '#6EE7B7');
    px(ctx, 19, 23, 2, 2, '#FDE68A');
    return;
  }

  let bobY = state === 'idle' ? (frame === 1 ? -2 : 0) : 0;
  let leanX = 0;
  let wingFlap = frame % 2 === 1 ? -1 : 1;
  let whipExtend = 0;

  if (state === 'walk') {
    bobY = frame === 1 ? -3 : frame === 2 ? -1 : 0;
    leanX = -1;
    wingFlap = frame === 1 ? -2 : 1;
  } else if (state === 'telegraph') {
    bobY = frame === 1 ? -3 : -2;
    leanX = 2;
    wingFlap = -2;
  } else if (state === 'attack') {
    leanX = frame === 0 ? -4 : -2;
    bobY = frame === 0 ? -1 : 0;
    whipExtend = frame === 0 ? 5 : 2;
  } else if (state === 'hit') {
    leanX = 3;
    bobY = 1;
  }

  const cx = 16 + leanX;
  const by = 27 + bobY;

  drawGroundShadow(ctx, 16 + leanX, 28, bobY < -1 ? 7 : 9, bobY < -1 ? 0.36 : 0.5);

  // Floating spore wisps orbiting sprite
  const orbShift = state === 'idle' ? frame : frame % 2;
  px(ctx, cx - 12, by - 16 - orbShift, 3, 3, OUTLINE);
  px(ctx, cx - 11, by - 15 - orbShift, 1, 1, state === 'telegraph' ? '#FEF08A' : '#6EE7B7');
  px(ctx, cx + 9, by - 18 + orbShift, 3, 3, OUTLINE);
  px(ctx, cx + 10, by - 17 + orbShift, 1, 1, '#A7F3D0');

  // Side leaf wings
  px(ctx, cx - 12, by - 13 + wingFlap, 6, 4, OUTLINE);
  px(ctx, cx - 11, by - 12 + wingFlap, 4, 2, '#10B981');
  px(ctx, cx - 10, by - 12 + wingFlap, 2, 1, '#6EE7B7');
  px(ctx, cx + 6, by - 13 - wingFlap, 6, 4, OUTLINE);
  px(ctx, cx + 7, by - 12 - wingFlap, 4, 2, '#059669');
  px(ctx, cx + 8, by - 12 - wingFlap, 2, 1, '#34D399');

  // Lower tattered moss cloak tail
  px(ctx, cx - 5, by - 7, 10, 5, OUTLINE);
  px(ctx, cx - 4, by - 6, 8, 3, '#065F46');
  px(ctx, cx - 3, by - 3, 2, 2, '#047857');
  px(ctx, cx + 1, by - 4, 2, 3, '#047857');
  dither(ctx, cx - 4, by - 8, 8, 3, '#047857');

  // Rounded moss spirit hood & body
  px(ctx, cx - 7, by - 18, 14, 12, OUTLINE);
  px(ctx, cx - 6, by - 17, 12, 10, '#047857');
  px(ctx, cx - 5, by - 16, 10, 8, '#10B981');
  px(ctx, cx - 4, by - 16, 8, 3, '#34D399');
  px(ctx, cx - 2, by - 17, 4, 2, '#6EE7B7');

  // Pointed leaf sprout crest on top of hood
  px(ctx, cx - 2, by - 23, 5, 6, OUTLINE);
  px(ctx, cx - 1, by - 22, 3, 4, '#34D399');
  px(ctx, cx - 1, by - 22, 2, 2, '#A7F3D0');
  px(ctx, cx + 2, by - 24, 3, 3, '#10B981');
  px(ctx, cx + 3, by - 24, 1, 1, '#FEF08A');

  // Shadowed hollow face & glowing eyes
  px(ctx, cx - 5, by - 14, 10, 6, '#022C22');
  const eyeCol =
    state === 'telegraph' || state === 'attack'
      ? '#FEF08A'
      : state === 'hit'
        ? '#FFFFFF'
        : '#6EE7B7';
  if (state === 'hit') {
    px(ctx, cx - 4, by - 12, 3, 1, eyeCol);
    px(ctx, cx + 1, by - 12, 3, 1, eyeCol);
  } else {
    px(ctx, cx - 4, by - 13, 3, 3, '#047857');
    px(ctx, cx + 1, by - 13, 3, 3, '#047857');
    px(ctx, cx - 3, by - 12, 2, 2, eyeCol);
    px(ctx, cx + 1, by - 12, 2, 2, eyeCol);
    px(ctx, cx - 3, by - 12, 1, 1, '#FFFFFF');
    px(ctx, cx + 1, by - 12, 1, 1, '#FFFFFF');
  }

  // Vine whip lash (facing left) during telegraph/attack
  if (state === 'telegraph') {
    px(ctx, cx - 11, by - 10, 5, 3, OUTLINE);
    px(ctx, cx - 10, by - 9, 4, 1, '#F5B82E');
    px(ctx, cx - 12, by - 11, 2, 2, '#FEF08A');
  } else if (state === 'attack') {
    const reach = 7 + whipExtend;
    px(ctx, cx - 5 - reach, by - 10, reach, 3, OUTLINE);
    px(ctx, cx - 4 - reach, by - 9, reach - 1, 1, '#34D399');
    px(ctx, cx - 5 - reach, by - 10, 3, 2, '#FEF08A');
  }
}

// ---------------------------------------------------------------------------
// 7. ANCIENT TREANT BOSS (56x56) — Moonlit elder treant, jade rune core, hanging moss
// ---------------------------------------------------------------------------
function drawAncientTreantFrame(
  ctx: CanvasRenderingContext2D,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  if (state === 'dead') {
    drawGroundShadow(ctx, 28, 51, 24, 0.35);
    px(ctx, 5, 39, 46, 12, OUTLINE);
    px(ctx, 7, 41, 42, 9, '#1C1917');
    px(ctx, 9, 40, 38, 4, '#292524');
    px(ctx, 11, 38, 16, 4, '#065F46');
    px(ctx, 30, 39, 13, 4, '#10B981');
    px(ctx, 24, 43, 8, 4, '#14B8A6');
    px(ctx, 26, 44, 4, 2, '#99F6E4');
    return;
  }

  let bobY = state === 'idle' && frame === 1 ? 1 : 0;
  let leanX = 0;
  let legShift = 0;
  let fistLift = 0;
  let runeHot = false;

  if (state === 'walk') {
    legShift = frame === 0 ? -2 : frame === 1 ? 2 : 0;
    bobY = frame === 1 ? -1 : 0;
    fistLift = frame === 0 ? -2 : 2;
  } else if (state === 'telegraph') {
    runeHot = true;
    fistLift = -12 - frame * 2;
    bobY = -2;
    leanX = 1;
  } else if (state === 'attack') {
    runeHot = true;
    fistLift = frame === 0 ? 8 : 4;
    leanX = frame === 0 ? -4 : -2;
    bobY = frame === 0 ? 2 : 0;
  } else if (state === 'hit') {
    leanX = 3;
    bobY = -1;
  }

  const cx = 28 + leanX;
  const by = 52 + bobY;

  drawGroundShadow(ctx, 28, 52, 22, 0.64);

  // Towering moonlit antler branches & glowing jade buds
  px(ctx, cx - 24, by - 51, 7, 17, OUTLINE);
  px(ctx, cx + 17, by - 51, 7, 17, OUTLINE);
  px(ctx, cx - 23, by - 50, 5, 15, '#292524');
  px(ctx, cx + 18, by - 50, 5, 15, '#292524');
  px(ctx, cx - 27, by - 45, 5, 4, '#44403C');
  px(ctx, cx + 22, by - 45, 5, 4, '#44403C');
  // Glowing teal spirit blossoms on tips
  const budCol = runeHot ? '#FEF08A' : '#2DD4BF';
  px(ctx, cx - 25, by - 53, 5, 4, '#065F46');
  px(ctx, cx + 20, by - 53, 5, 4, '#065F46');
  px(ctx, cx - 24, by - 52, 3, 2, budCol);
  px(ctx, cx + 21, by - 52, 3, 2, budCol);

  // Elder emerald canopy & hanging moss curtains
  px(ctx, cx - 18, by - 51, 36, 14, OUTLINE);
  px(ctx, cx - 17, by - 50, 34, 12, '#022C22');
  px(ctx, cx - 15, by - 49, 30, 9, '#065F46');
  px(ctx, cx - 11, by - 49, 22, 5, '#10B981');
  px(ctx, cx - 6, by - 48, 12, 2, '#6EE7B7');
  // Hanging moss strands
  px(ctx, cx - 15, by - 38, 3, 6, '#10B981');
  px(ctx, cx - 14, by - 33, 2, 3, '#34D399');
  px(ctx, cx + 12, by - 38, 3, 7, '#10B981');
  px(ctx, cx + 13, by - 32, 2, 3, '#34D399');

  // Floating spirit crystal halo above crown
  const crownLift = state === 'idle' ? frame : 1;
  px(ctx, cx - 3, by - 55 - crownLift, 6, 4, OUTLINE);
  px(ctx, cx - 2, by - 54 - crownLift, 4, 2, runeHot ? '#EF4444' : '#34D399');
  px(ctx, cx - 1, by - 54 - crownLift, 2, 1, '#FFFFFF');

  // Ancient twisted root legs
  px(ctx, cx - 16 + legShift, by - 14, 13, 14, OUTLINE);
  px(ctx, cx + 3 - legShift, by - 14, 13, 14, OUTLINE);
  px(ctx, cx - 15 + legShift, by - 13, 11, 12, '#292524');
  px(ctx, cx + 4 - legShift, by - 13, 11, 12, '#292524');
  px(ctx, cx - 13 + legShift, by - 12, 7, 4, '#059669');
  px(ctx, cx + 6 - legShift, by - 12, 7, 4, '#059669');
  px(ctx, cx - 12 + legShift, by - 11, 4, 1, '#6EE7B7');
  px(ctx, cx + 7 - legShift, by - 11, 4, 1, '#6EE7B7');

  // Charcoal-ironbark torso with jade veins
  px(ctx, cx - 16, by - 36, 32, 24, OUTLINE);
  px(ctx, cx - 15, by - 35, 30, 22, '#292524');
  px(ctx, cx - 13, by - 34, 26, 18, '#44403C');
  dither(ctx, cx - 14, by - 21, 28, 6, '#1C1917');
  // Glowing rune veins along chest
  px(ctx, cx - 10, by - 32, 2, 16, '#065F46');
  px(ctx, cx + 8, by - 32, 2, 16, '#065F46');
  px(ctx, cx - 10, by - 27, 1, 5, runeHot ? '#F5B82E' : '#2DD4BF');
  px(ctx, cx + 9, by - 27, 1, 5, runeHot ? '#F5B82E' : '#2DD4BF');

  // Massive moss-draped stone pauldrons
  px(ctx, cx - 23, by - 37, 10, 14, OUTLINE);
  px(ctx, cx + 13, by - 37, 10, 14, OUTLINE);
  px(ctx, cx - 22, by - 36, 8, 12, '#022C22');
  px(ctx, cx + 14, by - 36, 8, 12, '#022C22');
  px(ctx, cx - 21, by - 35, 6, 7, '#059669');
  px(ctx, cx + 15, by - 35, 6, 7, '#059669');
  px(ctx, cx - 20, by - 35, 4, 2, '#6EE7B7');
  px(ctx, cx + 16, by - 35, 4, 2, '#6EE7B7');

  // Radiant Jade Heart Core Chamber
  px(ctx, cx - 7, by - 30, 14, 15, OUTLINE);
  px(ctx, cx - 6, by - 29, 12, 13, runeHot ? '#7F1D1D' : '#022C22');
  px(ctx, cx - 4, by - 27, 8, 9, runeHot ? '#EF4444' : '#10B981');
  px(ctx, cx - 2, by - 25, 4, 5, runeHot ? '#FEF08A' : '#5EEAD4');
  px(ctx, cx - 1, by - 24, 2, 2, '#FFFFFF');

  // Elder Bark Face & Piercing Cyan/Amber Eyes
  px(ctx, cx - 13, by - 42, 26, 12, OUTLINE);
  px(ctx, cx - 12, by - 41, 24, 10, '#292524');
  px(ctx, cx - 10, by - 40, 20, 7, '#44403C');
  const eyeCol = runeHot ? '#EF4444' : '#2DD4BF';
  px(ctx, cx - 9, by - 37, 6, 4, OUTLINE);
  px(ctx, cx + 3, by - 37, 6, 4, OUTLINE);
  px(ctx, cx - 8, by - 36, 4, 2, eyeCol);
  px(ctx, cx + 4, by - 36, 4, 2, eyeCol);
  px(ctx, cx - 7, by - 36, 2, 1, '#FFFFFF');
  px(ctx, cx + 5, by - 36, 2, 1, '#FFFFFF');

  // Massive jade-tipped root fists
  const leftFistY = by - 22 + fistLift;
  const rightFistY = by - 22 + (state === 'telegraph' ? fistLift : -Math.round(fistLift * 0.5));
  px(ctx, cx - 26, leftFistY, 10, 12, OUTLINE);
  px(ctx, cx - 25, leftFistY + 1, 8, 10, '#1C1917');
  px(ctx, cx - 24, leftFistY + 2, 6, 4, '#059669');
  px(ctx, cx - 23, leftFistY + 2, 4, 1, '#6EE7B7');
  if (runeHot) {
    px(ctx, cx - 24, leftFistY + 7, 6, 3, '#F5B82E');
    px(ctx, cx - 23, leftFistY + 8, 4, 1, '#FEF08A');
  }

  px(ctx, cx + 16, rightFistY, 10, 12, OUTLINE);
  px(ctx, cx + 17, rightFistY + 1, 8, 10, '#1C1917');
  px(ctx, cx + 18, rightFistY + 2, 6, 4, '#059669');
  px(ctx, cx + 19, rightFistY + 2, 4, 1, '#6EE7B7');
  if (runeHot) {
    px(ctx, cx + 18, rightFistY + 7, 6, 3, '#F5B82E');
    px(ctx, cx + 19, rightFistY + 8, 4, 1, '#FEF08A');
  }
}

// ---------------------------------------------------------------------------
// 8. SANCTUM SENTINEL (36x40) — Armored emerald-stone guardian knight with halberd
// ---------------------------------------------------------------------------
function drawSanctumSentinelFrame(
  ctx: CanvasRenderingContext2D,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  if (state === 'dead') {
    drawGroundShadow(ctx, 18, 36, 14, 0.36);
    px(ctx, 5, 30, 26, 7, OUTLINE);
    px(ctx, 6, 31, 14, 5, '#334155');
    px(ctx, 19, 32, 11, 4, '#0F766E');
    px(ctx, 11, 33, 5, 2, '#2DD4BF');
    px(ctx, 22, 32, 4, 2, '#F5B82E');
    return;
  }

  let bobY = state === 'idle' && frame === 1 ? 1 : 0;
  let leanX = 0;
  let legShift = 0;
  let weaponLift = 0;
  let weaponFwd = 0;
  const hot = state === 'telegraph' || state === 'attack';

  if (state === 'walk') {
    legShift = frame === 0 ? -2 : frame === 1 ? 2 : 0;
    bobY = frame === 1 ? -1 : 0;
  } else if (state === 'telegraph') {
    weaponLift = -6 - frame;
    leanX = 2;
  } else if (state === 'attack') {
    leanX = frame === 0 ? -4 : -2;
    weaponFwd = frame === 0 ? -5 : -2;
    weaponLift = frame === 0 ? 4 : 2;
  } else if (state === 'hit') {
    leanX = 3;
    bobY = -1;
  }

  const cx = 18 + leanX;
  const by = 37 + bobY;
  drawGroundShadow(ctx, 18, 37, 12, 0.58);

  // Armored greaves
  px(ctx, cx - 6 + legShift, by - 10, 5, 10, OUTLINE);
  px(ctx, cx + 1 - legShift, by - 10, 5, 10, OUTLINE);
  px(ctx, cx - 5 + legShift, by - 9, 3, 8, '#334155');
  px(ctx, cx + 2 - legShift, by - 9, 3, 8, '#334155');
  px(ctx, cx - 5 + legShift, by - 4, 3, 2, '#0F766E');
  px(ctx, cx + 2 - legShift, by - 4, 3, 2, '#0F766E');

  // Heavy stone-jade breastplate & gold trim
  px(ctx, cx - 8, by - 24, 16, 15, OUTLINE);
  px(ctx, cx - 7, by - 23, 14, 13, '#1E293B');
  px(ctx, cx - 6, by - 22, 12, 9, '#334155');
  px(ctx, cx - 5, by - 21, 10, 3, '#475569');
  // Glowing teal rune crest on chest
  px(ctx, cx - 2, by - 20, 4, 6, '#0F766E');
  px(ctx, cx - 1, by - 19, 2, 4, hot ? '#FEF08A' : '#2DD4BF');
  px(ctx, cx - 7, by - 12, 14, 2, '#F5B82E');

  // Broad shoulder pauldrons
  px(ctx, cx - 12, by - 25, 6, 8, OUTLINE);
  px(ctx, cx + 6, by - 25, 6, 8, OUTLINE);
  px(ctx, cx - 11, by - 24, 4, 6, '#0F766E');
  px(ctx, cx + 7, by - 24, 4, 6, '#0F766E');
  px(ctx, cx - 11, by - 24, 4, 2, '#F5B82E');
  px(ctx, cx + 7, by - 24, 4, 2, '#F5B82E');

  // Crested guardian helm & glowing visor
  px(ctx, cx - 1, by - 38, 3, 5, '#F5B82E');
  px(ctx, cx - 6, by - 34, 12, 11, OUTLINE);
  px(ctx, cx - 5, by - 33, 10, 9, '#334155');
  px(ctx, cx - 4, by - 33, 8, 2, '#64748B');
  px(ctx, cx - 4, by - 29, 8, 3, '#0B0E1D');
  px(ctx, cx - 3, by - 28, 6, 1, hot ? '#EF4444' : '#5EEAD4');
  px(ctx, cx - 2, by - 28, 2, 1, '#FFFFFF');

  // Tower Aegis Shield (right side)
  px(ctx, cx + 7, by - 22, 7, 15, OUTLINE);
  px(ctx, cx + 8, by - 21, 5, 13, '#0F766E');
  px(ctx, cx + 9, by - 19, 3, 9, '#2DD4BF');
  px(ctx, cx + 10, by - 17, 1, 5, '#F5B82E');

  // Jade Crystal Halberd (left side, raised during telegraph)
  const hx = cx - 13 + weaponFwd;
  const hy = by - 30 + weaponLift;
  px(ctx, hx, hy + 2, 2, 25, '#451A03');
  px(ctx, hx - 3, hy - 3, 6, 10, OUTLINE);
  px(ctx, hx - 2, hy - 2, 4, 8, hot ? '#FEF08A' : '#2DD4BF');
  px(ctx, hx - 1, hy - 1, 2, 6, '#FFFFFF');
}

// ---------------------------------------------------------------------------
// 9. EMERALD ARCHON BOSS (56x56) — Crowned temple archon, crystal wings, gold halo
// ---------------------------------------------------------------------------
function drawEmeraldArchonFrame(
  ctx: CanvasRenderingContext2D,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  if (state === 'dead') {
    drawGroundShadow(ctx, 28, 51, 24, 0.34);
    px(ctx, 6, 38, 44, 13, OUTLINE);
    px(ctx, 8, 40, 40, 10, '#022C22');
    px(ctx, 11, 39, 34, 5, '#0F766E');
    px(ctx, 19, 38, 18, 4, '#F5B82E');
    px(ctx, 24, 42, 8, 4, '#5EEAD4');
    return;
  }

  let bobY = state === 'idle' ? (frame === 1 ? -2 : 0) : 0;
  let leanX = 0;
  let wingSpread = state === 'idle' ? (frame === 1 ? 1 : 0) : 0;
  let armLift = 0;
  let coreHot = false;

  if (state === 'walk') {
    bobY = frame === 1 ? -3 : -1;
    wingSpread = frame === 1 ? 2 : 0;
  } else if (state === 'telegraph') {
    coreHot = true;
    bobY = -3;
    wingSpread = 3;
    armLift = -10 - frame * 2;
    leanX = 1;
  } else if (state === 'attack') {
    coreHot = true;
    leanX = frame === 0 ? -4 : -2;
    armLift = frame === 0 ? 7 : 3;
    wingSpread = 2;
  } else if (state === 'hit') {
    leanX = 3;
    bobY = 1;
  }

  const cx = 28 + leanX;
  const by = 52 + bobY;
  drawGroundShadow(ctx, 28, 52, 22, 0.6);

  // Floating Golden Crown Halo behind head
  const haloCol = coreHot ? '#EF4444' : '#F5B82E';
  px(ctx, cx - 14, by - 51, 28, 3, OUTLINE);
  px(ctx, cx - 13, by - 50, 26, 1, haloCol);
  px(ctx, cx - 11, by - 53, 4, 3, '#FEF08A');
  px(ctx, cx + 7, by - 53, 4, 3, '#FEF08A');
  px(ctx, cx - 2, by - 55, 4, 5, '#FEF08A');

  // Floating Jade Crystal Prism Wings
  const lw = cx - 26 - wingSpread;
  const rw = cx + 16 + wingSpread;
  px(ctx, lw, by - 42, 10, 24, OUTLINE);
  px(ctx, lw + 1, by - 41, 8, 22, '#065F46');
  px(ctx, lw + 2, by - 39, 6, 16, coreHot ? '#FDE68A' : '#2DD4BF');
  px(ctx, lw + 3, by - 37, 3, 10, '#FFFFFF');
  px(ctx, lw + 2, by - 19, 6, 2, '#F5B82E');

  px(ctx, rw, by - 42, 10, 24, OUTLINE);
  px(ctx, rw + 1, by - 41, 8, 22, '#065F46');
  px(ctx, rw + 2, by - 39, 6, 16, coreHot ? '#FDE68A' : '#2DD4BF');
  px(ctx, rw + 4, by - 37, 3, 10, '#FFFFFF');
  px(ctx, rw + 2, by - 19, 6, 2, '#F5B82E');

  // Floating Lower Robe / Root Taper
  px(ctx, cx - 14, by - 18, 28, 15, OUTLINE);
  px(ctx, cx - 13, by - 17, 26, 12, '#022C22');
  px(ctx, cx - 10, by - 16, 20, 10, '#065F46');
  px(ctx, cx - 5, by - 15, 10, 12, '#F5B82E');
  px(ctx, cx - 3, by - 14, 6, 10, '#0D9488');

  // Royal Emerald-Gold Torso Armor
  px(ctx, cx - 15, by - 36, 30, 20, OUTLINE);
  px(ctx, cx - 14, by - 35, 28, 18, '#022C22');
  px(ctx, cx - 12, by - 34, 24, 15, '#0F766E');
  px(ctx, cx - 12, by - 34, 24, 3, '#F5B82E');
  px(ctx, cx - 12, by - 20, 24, 3, '#F5B82E');

  // Sculpted Gold Pauldrons
  px(ctx, cx - 20, by - 36, 8, 11, OUTLINE);
  px(ctx, cx + 12, by - 36, 8, 11, OUTLINE);
  px(ctx, cx - 19, by - 35, 6, 9, '#F5B82E');
  px(ctx, cx + 13, by - 35, 6, 9, '#F5B82E');
  px(ctx, cx - 18, by - 34, 4, 4, '#FEF08A');
  px(ctx, cx + 14, by - 34, 4, 4, '#FEF08A');

  // Radiant Sanctum Core Gem
  px(ctx, cx - 6, by - 31, 12, 12, OUTLINE);
  px(ctx, cx - 5, by - 30, 10, 10, coreHot ? '#7F1D1D' : '#022C22');
  px(ctx, cx - 4, by - 29, 8, 8, coreHot ? '#EF4444' : '#2DD4BF');
  px(ctx, cx - 2, by - 27, 4, 4, coreHot ? '#FEF08A' : '#FFFFFF');

  // Archon Horned Mask & Piercing Eyes
  px(ctx, cx - 11, by - 46, 22, 12, OUTLINE);
  px(ctx, cx - 10, by - 45, 20, 10, '#1C1917');
  px(ctx, cx - 8, by - 44, 16, 4, '#F5B82E');
  const eyeCol = coreHot ? '#EF4444' : '#5EEAD4';
  px(ctx, cx - 7, by - 40, 5, 3, OUTLINE);
  px(ctx, cx + 2, by - 40, 5, 3, OUTLINE);
  px(ctx, cx - 6, by - 39, 3, 2, eyeCol);
  px(ctx, cx + 3, by - 39, 3, 2, eyeCol);
  px(ctx, cx - 5, by - 39, 1, 1, '#FFFFFF');
  px(ctx, cx + 4, by - 39, 1, 1, '#FFFFFF');

  // Floating Crystal Gauntlets + Scythe Arc
  const fy = by - 21 + armLift;
  px(ctx, cx - 23, fy, 8, 10, OUTLINE);
  px(ctx, cx - 22, fy + 1, 6, 8, '#0F766E');
  px(ctx, cx - 21, fy + 2, 4, 3, coreHot ? '#FEF08A' : '#5EEAD4');

  px(ctx, cx + 15, fy, 8, 10, OUTLINE);
  px(ctx, cx + 16, fy + 1, 6, 8, '#0F766E');
  px(ctx, cx + 17, fy + 2, 4, 3, coreHot ? '#FEF08A' : '#5EEAD4');
  if (coreHot) {
    px(ctx, cx - 26, fy - 4, 5, 16, '#F5B82E');
    px(ctx, cx - 25, fy - 3, 3, 14, '#FEF08A');
  }
}

function drawMonsterFrame(
  ctx: CanvasRenderingContext2D,
  monsterId: MonsterId,
  state: MonsterSpriteAnimState,
  frame: number,
) {
  switch (monsterId) {
    case 'slime':
      drawSlimeFrame(ctx, state, frame);
      break;
    case 'goblin':
      drawGoblinFrame(ctx, state, frame);
      break;
    case 'wolf':
      drawWolfFrame(ctx, state, frame);
      break;
    case 'skeleton':
      drawSkeletonFrame(ctx, state, frame);
      break;
    case 'forest_guardian':
      drawForestGuardianFrame(ctx, state, frame);
      break;
    case 'moss_sprite':
      drawMossSpriteFrame(ctx, state, frame);
      break;
    case 'ancient_treant':
      drawAncientTreantFrame(ctx, state, frame);
      break;
    case 'sanctum_sentinel':
      drawSanctumSentinelFrame(ctx, state, frame);
      break;
    case 'emerald_archon':
      drawEmeraldArchonFrame(ctx, state, frame);
      break;
  }
}

const sheetCache = new Map<MonsterId, CachedSpriteSheet>();

export function getMonsterSpriteSheet(monsterId: MonsterId): CachedSpriteSheet | null {
  if (typeof document === 'undefined') return null;
  const existing = sheetCache.get(monsterId);
  if (existing) return existing;

  const spec = MONSTER_SPRITE_SPECS[monsterId];
  const maxCols = Math.max(...ANIM_STATE_ORDER.map((st) => spec.frameCounts[st]));
  const rows = ANIM_STATE_ORDER.length;

  const canvas = document.createElement('canvas');
  canvas.width = maxCols * spec.frameWidth;
  canvas.height = rows * spec.frameHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;

  const rowByState = {} as Record<MonsterSpriteAnimState, number>;

  ANIM_STATE_ORDER.forEach((state, rowIdx) => {
    rowByState[state] = rowIdx;
    const count = spec.frameCounts[state];
    for (let col = 0; col < count; col++) {
      ctx.save();
      ctx.translate(col * spec.frameWidth, rowIdx * spec.frameHeight);
      drawMonsterFrame(ctx, monsterId, state, col);
      ctx.restore();
    }
  });

  const cached: CachedSpriteSheet = {canvas, spec, rowByState, maxCols};
  sheetCache.set(monsterId, cached);
  return cached;
}

export function getMonsterFrameIndex(
  monsterId: MonsterId,
  state: MonsterSpriteAnimState,
  elapsedMs: number,
): number {
  const spec = MONSTER_SPRITE_SPECS[monsterId];
  const count = spec.frameCounts[state];
  if (count <= 1) return 0;
  const dur = Math.max(60, spec.frameDurationMs[state]);
  return Math.floor(Math.max(0, elapsedMs) / dur) % count;
}

export function getMonsterDissolvePalette(monsterId: MonsterId): string[] {
  return MONSTER_SPRITE_SPECS[monsterId].dissolvePalette;
}

export function getMonsterAttackVfxKind(monsterId: MonsterId): MonsterAttackVfxKind {
  return MONSTER_SPRITE_SPECS[monsterId].attackVfx;
}
