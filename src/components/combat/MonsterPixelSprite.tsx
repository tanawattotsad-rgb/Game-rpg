import {type CSSProperties, useEffect, useRef} from 'react';
import type {MonsterId} from '../../types/rpg';
import {
  getMonsterFrameIndex,
  getMonsterSpriteSheet,
  MONSTER_SPRITE_SPECS,
  type MonsterSpriteAnimState,
} from '../../utils/monsterSpriteSheets';

interface MonsterPixelSpriteProps {
  monsterId: MonsterId;
  className?: string;
  isTelegraphing?: boolean;
  isHit?: boolean;
  isDefeated?: boolean;
  isChasing?: boolean;
  animState?: 'idle' | 'walk' | 'telegraph' | 'attack' | 'hit' | 'dead';
  facing?: 'left' | 'right';
  statusEffect?: 'slow' | 'freeze' | null;
  frameElapsedMs?: number;
  telegraphProgress?: number;
}

/**
 * High-Detail Shaded Canvas Sprite Sheet Monster Renderer (Phase 4.12C).
 * Draws crisp integer-aligned pixel frames cached on offscreen <canvas> sheets
 * for Slime (32x32), Goblin (32x32), Wolf (40x32), Skeleton (32x36), and
 * Forest Guardian Boss (56x56), with bottom-center ground anchor stability.
 */
export function MonsterPixelSprite({
  monsterId,
  className = 'w-16 h-16',
  isTelegraphing = false,
  isHit = false,
  isDefeated = false,
  isChasing = false,
  animState,
  facing = 'left',
  statusEffect = null,
  frameElapsedMs = 0,
  telegraphProgress = 0,
}: MonsterPixelSpriteProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spec = MONSTER_SPRITE_SPECS[monsterId];

  const effectiveState: MonsterSpriteAnimState =
    isDefeated || animState === 'dead'
      ? 'dead'
      : isHit || animState === 'hit'
        ? 'hit'
        : isTelegraphing || animState === 'telegraph'
          ? 'telegraph'
          : animState === 'attack'
            ? 'attack'
            : animState === 'walk' && statusEffect !== 'freeze'
              ? 'walk'
              : 'idle';

  const activeChase = isChasing && effectiveState === 'walk' && statusEffect !== 'freeze';
  const playbackMs =
    activeChase
      ? frameElapsedMs * 1.28
      : statusEffect === 'slow' && effectiveState === 'walk'
        ? frameElapsedMs * 0.72
        : frameElapsedMs;

  const frameIdx =
    effectiveState === 'dead' || statusEffect === 'freeze'
      ? 0
      : getMonsterFrameIndex(monsterId, effectiveState, playbackMs);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sheet = getMonsterSpriteSheet(monsterId);
    if (!sheet) return;

    const {frameWidth, frameHeight} = spec;
    if (canvas.width !== frameWidth || canvas.height !== frameHeight) {
      canvas.width = frameWidth;
      canvas.height = frameHeight;
    }

    ctx.clearRect(0, 0, frameWidth, frameHeight);
    ctx.imageSmoothingEnabled = false;

    const row = sheet.rowByState[effectiveState] ?? 0;
    const maxFrame = spec.frameCounts[effectiveState] - 1;
    const safeCol = Math.max(0, Math.min(maxFrame, frameIdx));

    // Boss wind-up ambient glow underneath feet/core during telegraph
    if (effectiveState === 'telegraph' && spec.isBoss) {
      const glowAlpha = 0.25 + Math.max(0, Math.min(1, telegraphProgress)) * 0.45;
      ctx.save();
      ctx.fillStyle = `rgba(239, 68, 68, ${glowAlpha.toFixed(2)})`;
      ctx.fillRect(4, frameHeight - 9, frameWidth - 8, 6);
      ctx.fillStyle = `rgba(245, 184, 46, ${(glowAlpha * 0.85).toFixed(2)})`;
      ctx.fillRect(10, frameHeight - 8, frameWidth - 20, 4);
      ctx.restore();
    }

    // Draw sprite frame with optional horizontal flip locked to center axis
    ctx.save();
    if (facing === 'right') {
      ctx.translate(frameWidth, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(
      sheet.canvas,
      safeCol * frameWidth,
      row * frameHeight,
      frameWidth,
      frameHeight,
      0,
      0,
      frameWidth,
      frameHeight,
    );
    ctx.restore();

    // Crisp pixel Hit Flash overlay (source-atop preserves exact silhouette)
    if (effectiveState === 'hit') {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255, 250, 230, 0.72)';
      ctx.fillRect(0, 0, frameWidth, frameHeight);
      ctx.restore();
    } else if (effectiveState === 'telegraph' && spec.isBoss) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      const pulseAlpha = 0.14 + Math.max(0, Math.min(1, telegraphProgress)) * 0.24;
      ctx.fillStyle = `rgba(245, 184, 46, ${pulseAlpha.toFixed(2)})`;
      ctx.fillRect(0, 0, frameWidth, frameHeight);
      ctx.restore();
    } else if (statusEffect === 'slow' && effectiveState !== 'dead') {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.fillRect(0, 0, frameWidth, frameHeight);
      ctx.restore();
    } else if (statusEffect === 'freeze' && effectiveState !== 'dead') {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(125, 211, 252, 0.42)';
      ctx.fillRect(0, 0, frameWidth, frameHeight);
      ctx.restore();

      // Pixel ice cage rim
      ctx.save();
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 3, frameWidth - 4, frameHeight - 6);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
      ctx.fillRect(4, 5, 4, 4);
      ctx.fillRect(frameWidth - 8, frameHeight - 11, 4, 4);
      ctx.restore();
    }
  }, [monsterId, spec, effectiveState, frameIdx, facing, statusEffect, telegraphProgress]);

  const wrapperClass =
    effectiveState === 'dead'
      ? 'monster-anim-death grayscale opacity-70'
      : statusEffect === 'freeze'
        ? ''
        : effectiveState === 'hit'
          ? 'monster-anim-hit'
          : effectiveState === 'attack'
            ? 'monster-anim-attack'
            : effectiveState === 'telegraph'
              ? spec.isBoss
                ? 'boss-warn-pulse monster-anim-telegraph'
                : 'monster-anim-telegraph'
              : activeChase
                ? 'monster-anim-chase'
                : effectiveState === 'walk'
                  ? 'monster-anim-walk'
                  : 'monster-anim-idle';

  const canvasStyle = {
    imageRendering: 'pixelated',
    transformOrigin: '50% 92%',
    '--facing-dir': facing === 'right' ? 1 : -1,
  } as CSSProperties;

  return (
    <canvas
      ref={canvasRef}
      width={spec.frameWidth}
      height={spec.frameHeight}
      data-monster-id={monsterId}
      data-anim-state={effectiveState}
      data-chasing={activeChase ? 'true' : 'false'}
      data-frame={frameIdx}
      data-is-boss={spec.isBoss ? 'true' : 'false'}
      aria-hidden="true"
      className={`${className} ${wrapperClass} block select-none will-change-transform`}
      style={canvasStyle}
    />
  );
}
