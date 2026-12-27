import {ARENA_HEIGHT, ARENA_WIDTH} from '../components/combat/CombatVfxLayer';
import type {
  EnemyAiPhase,
  EnemyAttackPattern,
  MonsterDefinition,
  MonsterId,
  MonsterStatusEffectDef,
  MonsterStatusEffectType,
} from '../types/rpg';

export const HERO_MOVE_SPEED = 5.4; // arena units per second
export const MONSTER_DETECT_RADIUS = 9.5;
export const MONSTER_ATTACK_RANGE = 2.15;
export const MONSTER_STRIKE_HIT_RANGE = 2.65;

export interface ArenaEnemyEntity {
  id: string;
  monsterId: MonsterId;
  nameThai: string;
  nameEnglish: string;
  isMain: boolean;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  moveSpeed: number;
  facing: 'left' | 'right';
  phase: EnemyAiPhase;
  phaseEndMs: number;
  phaseStartMs: number;
  patternIndex: number;
  activePattern: EnemyAttackPattern;
  hitFlashUntilMs: number;
  attackAnimUntilMs: number;
  aggroed: boolean;
  statusType: MonsterStatusEffectType | null;
  statusUntilMs: number;
  statusSpeedMultiplier: number;
}

/**
 * Spawns the primary encounter monster plus lightweight arena minions (for AoE, Multi Shot,
 * Piercing Arrow, and Target Switching). Only defeating the main monster triggers rewards.
 */
export function createEncounterEnemies(
  monster: MonsterDefinition,
  nowMs: number,
): ArenaEnemyEntity[] {
  const mainPattern = monster.attackPatterns[0];
  const main: ArenaEnemyEntity = {
    id: `enemy-main-${monster.id}`,
    monsterId: monster.id,
    nameThai: monster.nameThai,
    nameEnglish: monster.nameEnglish,
    isMain: true,
    x: 11.8,
    y: 4.5,
    hp: monster.maxHp,
    maxHp: monster.maxHp,
    atk: monster.atk,
    def: monster.def,
    moveSpeed:
      monster.id === 'wolf'
        ? 3.1
        : monster.id === 'goblin'
          ? 2.55
          : monster.id === 'moss_sprite'
            ? 2.35
            : monster.id === 'sanctum_sentinel'
              ? 2.05
              : monster.id === 'forest_guardian' ||
                  monster.id === 'ancient_treant' ||
                  monster.id === 'emerald_archon'
                ? 1.75
                : 2.1,
    facing: 'left',
    phase: 'idle',
    phaseStartMs: nowMs,
    phaseEndMs: nowMs + 750,
    patternIndex: 0,
    activePattern: mainPattern,
    hitFlashUntilMs: 0,
    attackAnimUntilMs: 0,
    aggroed: true,
    statusType: null,
    statusUntilMs: 0,
    statusSpeedMultiplier: 1,
  };

  const minionCount = monster.difficulty === 'Easy' ? 1 : 2;
  const minionCoords: Array<[number, number]> =
    minionCount === 1
      ? [[13.2, 6.7]]
      : [
          [13.4, 2.3],
          [13.2, 6.8],
        ];
  const minionHp = Math.max(40, Math.round(monster.maxHp * 0.34));
  const minionAtk = Math.max(8, Math.round(monster.atk * 0.42));
  const minionDef = Math.max(4, Math.round(monster.def * 0.55));
  const minionId: MonsterId =
    monster.id === 'ancient_treant' || monster.id === 'emerald_archon'
      ? 'moss_sprite'
      : monster.difficulty === 'Boss'
        ? 'goblin'
        : 'slime';
  const minionNameThai =
    minionId === 'moss_sprite'
      ? 'ลูกภูตมอส'
      : minionId === 'goblin'
        ? 'สมุนก็อบลิน'
        : 'ลูกสไลม์';
  const minionNameEnglish =
    minionId === 'moss_sprite'
      ? 'Moss Wisp'
      : minionId === 'goblin'
        ? 'Scout'
        : 'Mini Slime';

  const minions: ArenaEnemyEntity[] = minionCoords.map(([mx, my], idx) => ({
    id: `enemy-minion-${idx + 1}`,
    monsterId: minionId,
    nameThai: minionNameThai,
    nameEnglish: minionNameEnglish,
    isMain: false,
    x: mx,
    y: my,
    hp: minionHp,
    maxHp: minionHp,
    atk: minionAtk,
    def: minionDef,
    moveSpeed: minionId === 'goblin' ? 2.25 : 1.75,
    facing: 'left',
    phase: 'idle',
    phaseStartMs: nowMs,
    phaseEndMs: nowMs + 1300 + idx * 400,
    patternIndex: 0,
    activePattern: {
      id: `minion-bump-${idx}`,
      nameThai: 'พุ่งโจมตี',
      nameEnglish: 'Tackle',
      powerMultiplier: 0.85,
      windupMs: 1200,
      recoveryMs: 1500,
      critChanceBonus: 0,
    },
    hitFlashUntilMs: 0,
    attackAnimUntilMs: 0,
    aggroed: idx === 0,
    statusType: null,
    statusUntilMs: 0,
    statusSpeedMultiplier: 1,
  }));

  return [main, ...minions];
}

export function clampArenaX(x: number): number {
  return Math.max(0.85, Math.min(ARENA_WIDTH - 0.85, x));
}

export function clampArenaY(y: number): number {
  return Math.max(1.25, Math.min(ARENA_HEIGHT - 0.9, y));
}

/**
 * Resolves normalized 8-way arena hero movement (diagonal never faster than cardinal).
 */
export function moveHeroInArena(
  x: number,
  y: number,
  dx: number,
  dy: number,
  dtSec: number,
): {x: number; y: number; moved: boolean} {
  if (dx === 0 && dy === 0) return {x, y, moved: false};
  const norm = Math.hypot(dx, dy);
  const step = HERO_MOVE_SPEED * dtSec;
  const nextX = clampArenaX(x + (dx / norm) * step);
  const nextY = clampArenaY(y + (dy / norm) * step);
  const moved = Math.hypot(nextX - x, nextY - y) > 0.0005;
  return {x: nextX, y: nextY, moved};
}

export function rollMonsterStatusEffect(
  def: MonsterStatusEffectDef | undefined,
  rng: () => number = Math.random,
): {type: MonsterStatusEffectType; durationMs: number; speedMultiplier: number} | null {
  if (!def) return null;
  if (rng() < def.chance) {
    return {
      type: def.type,
      durationMs: def.durationMs,
      speedMultiplier: def.speedMultiplier,
    };
  }
  return null;
}

export function findClosestLivingEnemy(
  enemies: ArenaEnemyEntity[],
  px: number,
  py: number,
): ArenaEnemyEntity | null {
  let best: ArenaEnemyEntity | null = null;
  let bestDist = Infinity;
  for (const e of enemies) {
    if (e.hp <= 0 || e.phase === 'dead') continue;
    const d = Math.hypot(e.x - px, e.y - py);
    if (d < bestDist) {
      bestDist = d;
      best = e;
    }
  }
  return best;
}

export function findEnemiesInRadius(
  enemies: ArenaEnemyEntity[],
  cx: number,
  cy: number,
  radius: number,
): ArenaEnemyEntity[] {
  return enemies.filter(
    (e) => e.hp > 0 && e.phase !== 'dead' && Math.hypot(e.x - cx, e.y - cy) <= radius,
  );
}

/**
 * Pure step for monster AI: detects player within radius, moves smoothly (respecting Slow/Freeze),
 * telegraphs only in melee range, strikes ONLY if hero remains inside strike range (anti-double-hit).
 */
export function stepMonsterAi(params: {
  enemy: ArenaEnemyEntity;
  heroX: number;
  heroY: number;
  dtSec: number;
  nowMs: number;
  attackPatterns: EnemyAttackPattern[];
}): {
  enemy: ArenaEnemyEntity;
  shouldStrikeHero: boolean;
  missedOutOfRange: boolean;
  telegraphStarted: boolean;
} {
  const {heroX, heroY, dtSec, nowMs, attackPatterns} = params;
  const e = {...params.enemy};

  if (e.hp <= 0 || e.phase === 'dead') {
    e.phase = 'dead';
    return {enemy: e, shouldStrikeHero: false, missedOutOfRange: false, telegraphStarted: false};
  }

  // Clear expired status effects
  if (e.statusType && nowMs >= e.statusUntilMs) {
    e.statusType = null;
    e.statusSpeedMultiplier = 1;
  }

  // Completely frozen -> pause movement & delay telegraph finish
  if (e.statusType === 'freeze') {
    e.phaseEndMs += dtSec * 1000;
    return {enemy: e, shouldStrikeHero: false, missedOutOfRange: false, telegraphStarted: false};
  }

  const dx = heroX - e.x;
  const dy = heroY - e.y;
  const dist = Math.hypot(dx, dy);
  if (Math.abs(dx) > 0.08) {
    e.facing = dx < 0 ? 'left' : 'right';
  }

  if (dist <= MONSTER_DETECT_RADIUS) {
    e.aggroed = true;
  }

  // Currently winding up a telegraphed attack
  if (e.phase === 'telegraph') {
    if (nowMs >= e.phaseEndMs) {
      e.phase = 'recovering';
      e.phaseStartMs = nowMs;
      e.phaseEndMs = nowMs + e.activePattern.recoveryMs;
      e.attackAnimUntilMs = nowMs + 260;

      if (dist <= MONSTER_STRIKE_HIT_RANGE) {
        return {
          enemy: e,
          shouldStrikeHero: true,
          missedOutOfRange: false,
          telegraphStarted: false,
        };
      }
      return {
        enemy: e,
        shouldStrikeHero: false,
        missedOutOfRange: true,
        telegraphStarted: false,
      };
    }
    return {enemy: e, shouldStrikeHero: false, missedOutOfRange: false, telegraphStarted: false};
  }

  // Recovery cooldown after an attack
  if (e.phase === 'recovering' && nowMs < e.phaseEndMs) {
    return {enemy: e, shouldStrikeHero: false, missedOutOfRange: false, telegraphStarted: false};
  }

  // If player is within melee range and AI ready -> start telegraph
  if (e.aggroed && dist <= MONSTER_ATTACK_RANGE && nowMs >= e.phaseEndMs) {
    const patterns = e.isMain && attackPatterns.length > 0 ? attackPatterns : [e.activePattern];
    const nextPattern = patterns[e.patternIndex % patterns.length];
    const slowWindupFactor = e.statusType === 'slow' ? 1.35 : 1;
    e.patternIndex += 1;
    e.activePattern = nextPattern;
    e.phase = 'telegraph';
    e.phaseStartMs = nowMs;
    e.phaseEndMs = nowMs + nextPattern.windupMs * slowWindupFactor;
    return {enemy: e, shouldStrikeHero: false, missedOutOfRange: false, telegraphStarted: true};
  }

  // Chase player if aggroed and outside melee range
  if (e.aggroed && dist > MONSTER_ATTACK_RANGE - 0.15) {
    const step = e.moveSpeed * e.statusSpeedMultiplier * dtSec;
    e.x = clampArenaX(e.x + (dx / Math.max(0.001, dist)) * step);
    e.y = clampArenaY(e.y + (dy / Math.max(0.001, dist)) * step);
    e.phase = 'walk';
    return {enemy: e, shouldStrikeHero: false, missedOutOfRange: false, telegraphStarted: false};
  }

  e.phase = 'idle';
  return {enemy: e, shouldStrikeHero: false, missedOutOfRange: false, telegraphStarted: false};
}
