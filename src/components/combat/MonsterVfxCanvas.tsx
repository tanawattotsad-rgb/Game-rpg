import {forwardRef, useEffect, useImperativeHandle, useRef} from 'react';
import type {MonsterId} from '../../types/rpg';
import {
  getMonsterAttackVfxKind,
  getMonsterDissolvePalette,
  MONSTER_SPRITE_SPECS,
  type MonsterAttackVfxKind,
} from '../../utils/monsterSpriteSheets';
import {ARENA_HEIGHT, ARENA_WIDTH} from './CombatVfxLayer';

export interface MonsterVfxHandle {
  emitHit: (x: number, y: number, isCrit: boolean, monsterId: MonsterId) => void;
  emitAttack: (
    x: number,
    y: number,
    targetX: number,
    targetY: number,
    monsterId: MonsterId,
    isHeavy?: boolean,
  ) => void;
  emitDeathDissolve: (x: number, y: number, monsterId: MonsterId) => void;
  clear: () => void;
}

type ParticleKind = 'spark' | 'drop' | 'ember' | 'dissolve' | 'loot';

interface PixelParticle {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

interface AttackGraphic {
  kind: MonsterAttackVfxKind;
  x: number;
  y: number;
  angleRad: number;
  life: number;
  maxLife: number;
  color: string;
  isHeavy: boolean;
}

const MAX_PARTICLES = 180;
const MAX_GRAPHICS = 20;

/**
 * Balanced Capped Pixel VFX Canvas for Monsters (Phase 4.12C).
 * Single overlay <canvas> using object-pooled integer-aligned pixel particles
 * for Attack (Slash/Impact/Magic/Boss Slam), Hit Sparks, and Death Pixel Dissolve + Loot Burst.
 * Keeps Android Landscape frame rates smooth with zero DOM churn.
 */
export const MonsterVfxCanvas = forwardRef<MonsterVfxHandle>(function MonsterVfxCanvas(
  _props,
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<PixelParticle[]>([]);
  const graphicsRef = useRef<AttackGraphic[]>([]);
  const reducedMotionRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const ensurePool = () => {
    if (particlesRef.current.length === MAX_PARTICLES) return;
    particlesRef.current = Array.from({length: MAX_PARTICLES}, () => ({
      active: false,
      kind: 'spark',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      color: '#FFFFFF',
      life: 0,
      maxLife: 1,
      gravity: 0,
    }));
  };

  const spawnParticle = (cfg: Omit<PixelParticle, 'active' | 'life'>) => {
    ensurePool();
    const pool = particlesRef.current;
    // Find free slot, otherwise recycle oldest shortest-remaining slot
    let slot: PixelParticle | null = null;
    let lowestLife = Infinity;
    for (let i = 0; i < pool.length; i++) {
      if (!pool[i].active) {
        slot = pool[i];
        break;
      }
      if (pool[i].life < lowestLife) {
        lowestLife = pool[i].life;
        slot = pool[i];
      }
    }
    if (!slot) return;
    slot.active = true;
    slot.kind = cfg.kind;
    slot.x = cfg.x;
    slot.y = cfg.y;
    slot.vx = cfg.vx;
    slot.vy = cfg.vy;
    slot.size = cfg.size;
    slot.color = cfg.color;
    slot.life = cfg.maxLife;
    slot.maxLife = cfg.maxLife;
    slot.gravity = cfg.gravity;
  };

  const ensureLoop = () => {
    if (rafRef.current !== null || typeof window === 'undefined') return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      const canvas = canvasRef.current;
      let anyActive = false;

      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(1.5, window.devicePixelRatio || 1);
        const targetW = Math.max(1, Math.round(rect.width * dpr));
        const targetH = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, targetW, targetH);
          ctx.imageSmoothingEnabled = false;
          const sx = targetW / ARENA_WIDTH;
          const sy = targetH / ARENA_HEIGHT;

          // Render & update Attack Graphics (Slash arcs, Impact rings, Magic waves, Boss Slam)
          const nextGraphics: AttackGraphic[] = [];
          for (const g of graphicsRef.current) {
            g.life -= dt;
            if (g.life <= 0) continue;
            anyActive = true;
            const t = 1 - g.life / g.maxLife; // 0 -> 1
            const pxX = g.x * sx;
            const pxY = g.y * sy;
            const unitPx = Math.min(sx, sy);

            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - t * t);

            if (g.kind === 'slash') {
              ctx.translate(pxX, pxY);
              ctx.rotate(g.angleRad);
              const r = unitPx * (0.65 + t * 0.65);
              ctx.strokeStyle = g.color;
              ctx.lineWidth = Math.max(2, Math.round(unitPx * 0.14 * (1 - t * 0.5)));
              ctx.beginPath();
              ctx.arc(0, 0, r, -0.95, 0.95);
              ctx.stroke();

              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = Math.max(1.5, Math.round(unitPx * 0.06));
              ctx.beginPath();
              ctx.arc(0, 0, r * 0.88, -0.7, 0.7);
              ctx.stroke();
            } else if (g.kind === 'impact') {
              const r = unitPx * (0.35 + t * 0.95);
              ctx.strokeStyle = g.color;
              ctx.lineWidth = Math.max(2, Math.round(unitPx * 0.12 * (1 - t * 0.6)));
              ctx.beginPath();
              ctx.ellipse(pxX, pxY + unitPx * 0.15, r, r * 0.55, 0, 0, Math.PI * 2);
              ctx.stroke();
            } else if (g.kind === 'magic') {
              const r = unitPx * (0.3 + t * 1.15);
              ctx.strokeStyle = '#A78BFA';
              ctx.lineWidth = Math.max(2, Math.round(unitPx * 0.11));
              ctx.beginPath();
              ctx.arc(pxX, pxY, r, 0, Math.PI * 2);
              ctx.stroke();
              ctx.strokeStyle = '#E0E7FF';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(pxX, pxY, r * 0.62, 0, Math.PI * 2);
              ctx.stroke();
            } else if (g.kind === 'boss_slam') {
              const maxR = g.isHeavy ? 2.6 : 1.9;
              const r = unitPx * (0.45 + t * maxR);
              // Outer shockwave
              ctx.strokeStyle = '#EF4444';
              ctx.lineWidth = Math.max(3, Math.round(unitPx * 0.18 * (1 - t * 0.5)));
              ctx.beginPath();
              ctx.ellipse(pxX, pxY + unitPx * 0.2, r, r * 0.52, 0, 0, Math.PI * 2);
              ctx.stroke();
              // Inner amber energy wave
              ctx.strokeStyle = '#FDE68A';
              ctx.lineWidth = Math.max(2, Math.round(unitPx * 0.1 * (1 - t * 0.4)));
              ctx.beginPath();
              ctx.ellipse(pxX, pxY + unitPx * 0.2, r * 0.72, r * 0.38, 0, 0, Math.PI * 2);
              ctx.stroke();
              // Ground pixel fissure spokes
              if (t < 0.75) {
                ctx.fillStyle = '#F5B82E';
                for (let k = 0; k < 6; k++) {
                  const a = (k / 6) * Math.PI * 2;
                  const fx = pxX + Math.cos(a) * r * 0.85;
                  const fy = pxY + unitPx * 0.2 + Math.sin(a) * r * 0.44;
                  ctx.fillRect(Math.round(fx - 3), Math.round(fy - 3), 6, 6);
                }
              }
            }

            ctx.restore();
            nextGraphics.push(g);
          }
          graphicsRef.current = nextGraphics;

          // Render & update Pixel Particles
          const pool = particlesRef.current;
          for (let i = 0; i < pool.length; i++) {
            const p = pool[i];
            if (!p.active) continue;
            p.life -= dt;
            if (p.life <= 0) {
              p.active = false;
              continue;
            }
            anyActive = true;
            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;

            const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
            const pxSize = Math.max(2, Math.round(p.size * dpr * (p.kind === 'dissolve' ? 0.5 + 0.5 * alpha : 1)));
            ctx.globalAlpha = p.kind === 'loot' ? (alpha > 0.5 ? 1 : alpha * 2) : alpha;
            ctx.fillStyle = p.color;
            ctx.fillRect(
              Math.round(p.x * sx - pxSize / 2),
              Math.round(p.y * sy - pxSize / 2),
              pxSize,
              pxSize,
            );
          }
          ctx.globalAlpha = 1;
        }
      }

      if (anyActive) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotionRef.current = mq.matches;
      const onChange = (ev: MediaQueryListEvent) => {
        reducedMotionRef.current = ev.matches;
      };
      mq.addEventListener?.('change', onChange);
      return () => {
        mq.removeEventListener?.('change', onChange);
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  useImperativeHandle(ref, () => ({
    emitHit(x, y, isCrit, monsterId) {
      const reduced = reducedMotionRef.current;
      const count = reduced ? 4 : isCrit ? 12 : 7;
      const spec = MONSTER_SPRITE_SPECS[monsterId];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = (isCrit ? 2.8 : 1.9) + Math.random() * 2.2;
        spawnParticle({
          kind: 'spark',
          x,
          y: y - 0.15,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          size: isCrit ? 5 : 4,
          color: isCrit ? (i % 2 === 0 ? '#FDE68A' : '#F5B82E') : i % 2 === 0 ? '#FFFFFF' : spec.accentHex,
          maxLife: isCrit ? 0.34 : 0.24,
          gravity: 4.5,
        });
      }
      ensureLoop();
    },

    emitAttack(x, y, targetX, targetY, monsterId, isHeavy = false) {
      const reduced = reducedMotionRef.current;
      const vfxKind = getMonsterAttackVfxKind(monsterId);
      const spec = MONSTER_SPRITE_SPECS[monsterId];
      const angleRad = Math.atan2(targetY - y, targetX - x);

      if (graphicsRef.current.length >= MAX_GRAPHICS) {
        graphicsRef.current.shift();
      }
      graphicsRef.current.push({
        kind: vfxKind,
        x: vfxKind === 'boss_slam' ? x : targetX,
        y: vfxKind === 'boss_slam' ? y : targetY,
        angleRad,
        life: vfxKind === 'boss_slam' ? 0.46 : 0.3,
        maxLife: vfxKind === 'boss_slam' ? 0.46 : 0.3,
        color: vfxKind === 'slash' ? (monsterId === 'wolf' ? '#FB7185' : '#E2E8F0') : spec.accentHex,
        isHeavy,
      });

      const burstCount = reduced ? 4 : vfxKind === 'boss_slam' ? 18 : 8;
      const cx = vfxKind === 'boss_slam' ? x : targetX;
      const cy = vfxKind === 'boss_slam' ? y : targetY;
      for (let i = 0; i < burstCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = (vfxKind === 'boss_slam' ? 3.2 : 1.8) + Math.random() * 2.4;
        const colorPool =
          vfxKind === 'magic'
            ? ['#A78BFA', '#C084FC', '#FFFFFF']
            : vfxKind === 'boss_slam'
              ? ['#F5B82E', '#EF4444', '#4ADE80', '#78350F']
              : [spec.accentHex, '#FFFFFF'];
        spawnParticle({
          kind: vfxKind === 'impact' ? 'drop' : 'ember',
          x: cx,
          y: cy,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - (vfxKind === 'boss_slam' ? 2.2 : 0.8),
          size: vfxKind === 'boss_slam' ? 6 : 4,
          color: colorPool[i % colorPool.length],
          maxLife: vfxKind === 'boss_slam' ? 0.5 : 0.32,
          gravity: vfxKind === 'magic' ? -0.8 : 5.5,
        });
      }
      ensureLoop();
    },

    emitDeathDissolve(x, y, monsterId) {
      const reduced = reducedMotionRef.current;
      const palette = getMonsterDissolvePalette(monsterId);
      const spec = MONSTER_SPRITE_SPECS[monsterId];
      const dissolveCount = reduced ? 10 : spec.isBoss ? 52 : 28;
      const lootCount = reduced ? 4 : spec.isBoss ? 14 : 7;

      // Pixel Dissolve fragments using the monster's real color palette
      for (let i = 0; i < dissolveCount; i++) {
        const spreadX = (Math.random() - 0.5) * (spec.isBoss ? 1.55 : 0.95);
        const spreadY = (Math.random() - 0.55) * (spec.isBoss ? 1.45 : 0.95);
        spawnParticle({
          kind: 'dissolve',
          x: x + spreadX,
          y: y + spreadY,
          vx: spreadX * 1.9 + (Math.random() - 0.5) * 1.2,
          vy: -1.4 - Math.random() * (spec.isBoss ? 3.2 : 2.1),
          size: spec.isBoss ? 6 : 5,
          color: palette[i % palette.length],
          maxLife: 0.55 + Math.random() * 0.42,
          gravity: 5.2,
        });
      }

      // Small golden/emerald Loot Burst embers rising gently
      for (let i = 0; i < lootCount; i++) {
        const a = (Math.PI * 2 * i) / lootCount + (Math.random() - 0.5) * 0.3;
        const speed = 1.1 + Math.random() * 1.4;
        spawnParticle({
          kind: 'loot',
          x,
          y: y - 0.15,
          vx: Math.cos(a) * speed,
          vy: -1.8 - Math.random() * 1.6,
          size: i % 2 === 0 ? 5 : 4,
          color: i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#F5B82E' : '#2EE59D',
          maxLife: 0.65 + Math.random() * 0.3,
          gravity: 1.8,
        });
      }

      ensureLoop();
    },

    clear() {
      graphicsRef.current = [];
      for (const p of particlesRef.current) p.active = false;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-[25]"
    />
  );
});
