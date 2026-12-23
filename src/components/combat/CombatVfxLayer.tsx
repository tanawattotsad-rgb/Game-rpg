import type {CombatVfxType} from '../../types/rpg';

export const ARENA_WIDTH = 16;
export const ARENA_HEIGHT = 9;

export interface ActiveProjectile {
  id: string;
  vfxType: 'fireball' | 'ice_shard' | 'arrow' | 'multi_arrow' | 'piercing_arrow' | 'holy_light';
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetEnemyId: string | null;
  pierce: boolean;
  hitEnemyIds: Set<string>;
  remainingLifeMs: number;
  maxLifeMs: number;
  damageMultiplier: number;
  skillId: string;
  aoeRadius?: number;
}

export interface ActiveVfxEffect {
  id: string;
  type: CombatVfxType | 'explosion' | 'frost_burst';
  x: number;
  y: number;
  angleDeg?: number;
  radiusUnits?: number;
  createdAtMs: number;
  durationMs: number;
}

interface CombatVfxLayerProps {
  projectiles: ActiveProjectile[];
  effects: ActiveVfxEffect[];
}

function toPctX(x: number): string {
  return `${(x / ARENA_WIDTH) * 100}%`;
}

function toPctY(y: number): string {
  return `${(y / ARENA_HEIGHT) * 100}%`;
}

/**
 * Pure Pixel Art SVG VFX & Projectile Renderer (zero emojis).
 * All effects auto-expire via BattleArenaView's combat loop so nothing ever sticks on screen.
 */
export function CombatVfxLayer({projectiles, effects}: CombatVfxLayerProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-20"
      aria-hidden="true"
    >
      {/* Active Flying Projectiles */}
      {projectiles.map((proj) => {
        const angle = (Math.atan2(proj.vy, proj.vx) * 180) / Math.PI;
        return (
          <div
            key={proj.id}
            className="absolute will-change-transform"
            style={{
              left: toPctX(proj.x),
              top: toPctY(proj.y),
              transform: `translate(-50%, -50%) rotate(${angle}deg)`,
            }}
          >
            {proj.vfxType === 'fireball' && (
              <svg
                viewBox="0 0 24 14"
                className="w-9 h-6 drop-shadow-[0_0_6px_rgba(251,113,133,0.9)]"
                shapeRendering="crispEdges"
              >
                <rect x="0" y="5" width="8" height="4" fill="#F97316" opacity="0.55" />
                <rect x="4" y="4" width="6" height="6" fill="#EF4444" opacity="0.8" />
                <rect x="10" y="2" width="10" height="10" fill="#EF4444" />
                <rect x="12" y="3" width="8" height="8" fill="#F97316" />
                <rect x="15" y="4" width="5" height="6" fill="#FDE68A" />
                <rect x="18" y="6" width="3" height="2" fill="#FFFFFF" />
              </svg>
            )}

            {proj.vfxType === 'ice_shard' && (
              <svg
                viewBox="0 0 24 12"
                className="w-8 h-5 drop-shadow-[0_0_6px_rgba(56,189,248,0.95)]"
                shapeRendering="crispEdges"
              >
                <rect x="0" y="5" width="8" height="2" fill="#BAE6FD" opacity="0.5" />
                <rect x="6" y="4" width="12" height="4" fill="#0284C7" />
                <rect x="8" y="3" width="10" height="6" fill="#38BDF8" />
                <rect x="12" y="4" width="8" height="4" fill="#BAE68A" opacity="0" />
                <rect x="12" y="4" width="9" height="4" fill="#E0F2FE" />
                <rect x="20" y="5" width="3" height="2" fill="#FFFFFF" />
              </svg>
            )}

            {(proj.vfxType === 'arrow' || proj.vfxType === 'multi_arrow') && (
              <svg
                viewBox="0 0 24 10"
                className="w-8 h-3.5"
                shapeRendering="crispEdges"
              >
                <rect x="0" y="4" width="16" height="2" fill="#CBD5E1" opacity="0.4" />
                <rect x="5" y="3" width="3" height="1" fill="#F5B82E" />
                <rect x="5" y="6" width="3" height="1" fill="#F5B82E" />
                <rect x="6" y="4" width="12" height="2" fill="#A16207" />
                <rect x="17" y="3" width="3" height="4" fill="#E2E8F0" />
                <rect x="20" y="4" width="4" height="2" fill="#FFFFFF" />
              </svg>
            )}

            {proj.vfxType === 'piercing_arrow' && (
              <svg
                viewBox="0 0 36 12"
                className="w-12 h-4 drop-shadow-[0_0_8px_rgba(56,189,248,0.95)]"
                shapeRendering="crispEdges"
              >
                <rect x="0" y="4" width="22" height="4" fill="#38BDF8" opacity="0.45" />
                <rect x="6" y="5" width="24" height="2" fill="#E0F2FE" />
                <rect x="26" y="2" width="6" height="8" fill="#38BDF8" />
                <rect x="30" y="4" width="6" height="4" fill="#FFFFFF" />
              </svg>
            )}

            {proj.vfxType === 'holy_light' && (
              <svg
                viewBox="0 0 20 14"
                className="w-7 h-5 drop-shadow-[0_0_6px_rgba(253,230,138,0.95)]"
                shapeRendering="crispEdges"
              >
                <rect x="0" y="5" width="8" height="4" fill="#F5B82E" opacity="0.45" />
                <rect x="7" y="3" width="8" height="8" fill="#FDE68A" />
                <rect x="9" y="1" width="4" height="12" fill="#FDE68A" opacity="0.85" />
                <rect x="9" y="5" width="6" height="4" fill="#FFFFFF" />
              </svg>
            )}
          </div>
        );
      })}

      {/* Burst / AoE / Slash / Lightning / Heal VFX */}
      {effects.map((fx) => {
        const sizePctW = fx.radiusUnits
          ? `${(fx.radiusUnits * 2 / ARENA_WIDTH) * 100}%`
          : undefined;
        const sizePctH = fx.radiusUnits
          ? `${(fx.radiusUnits * 2 / ARENA_HEIGHT) * 100}%`
          : undefined;

        if (fx.type === 'slash' || fx.type === 'power_slash') {
          const isPower = fx.type === 'power_slash';
          return (
            <div
              key={fx.id}
              className="vfx-slash-arc absolute"
              style={{
                left: toPctX(fx.x),
                top: toPctY(fx.y),
                width: isPower ? '92px' : '66px',
                height: isPower ? '92px' : '66px',
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-full h-full"
                style={{transform: `rotate(${fx.angleDeg ?? 0}deg)`}}
                shapeRendering="crispEdges"
              >
                <path
                  d="M4 18 L10 10 L18 4 L21 7 L13 13 L7 21 Z"
                  fill={isPower ? '#F5B82E' : '#38BDF8'}
                />
                <path
                  d="M7 17 L11 11 L18 6 L19 8 L12 13 L9 19 Z"
                  fill="#FFFFFF"
                />
                {isPower && (
                  <rect x="14" y="2" width="3" height="3" fill="#FEF08A" />
                )}
              </svg>
            </div>
          );
        }

        if (fx.type === 'whirlwind') {
          return (
            <div
              key={fx.id}
              className="vfx-whirlwind-spin absolute"
              style={{
                left: toPctX(fx.x),
                top: toPctY(fx.y),
                width: sizePctW ?? '220px',
                height: sizePctH ?? '220px',
              }}
            >
              <svg viewBox="0 0 48 48" className="w-full h-full" shapeRendering="crispEdges">
                <circle
                  cx="24"
                  cy="24"
                  r="19"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="3"
                  strokeDasharray="10 6"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="13"
                  fill="none"
                  stroke="#E0F2FE"
                  strokeWidth="2"
                  strokeDasharray="7 5"
                />
                <rect x="2" y="22" width="8" height="4" fill="#FFFFFF" />
                <rect x="38" y="22" width="8" height="4" fill="#FFFFFF" />
              </svg>
            </div>
          );
        }

        if (fx.type === 'holy_nova' || fx.type === 'shield') {
          const stroke = fx.type === 'shield' ? '#2EE59D' : '#FDE68A';
          const fill = fx.type === 'shield' ? 'rgba(46,229,157,0.12)' : 'rgba(253,230,138,0.18)';
          return (
            <div
              key={fx.id}
              className="vfx-ring-expand absolute"
              style={{
                left: toPctX(fx.x),
                top: toPctY(fx.y),
                width: sizePctW ?? '220px',
                height: sizePctH ?? '220px',
              }}
            >
              <svg viewBox="0 0 48 48" className="w-full h-full" shapeRendering="crispEdges">
                <circle cx="24" cy="24" r="20" fill={fill} stroke={stroke} strokeWidth="3" />
                <circle
                  cx="24"
                  cy="24"
                  r="14"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
              </svg>
            </div>
          );
        }

        if (fx.type === 'explosion') {
          return (
            <div
              key={fx.id}
              className="vfx-explosion-burst absolute w-24 h-24 sm:w-28 sm:h-28"
              style={{left: toPctX(fx.x), top: toPctY(fx.y)}}
            >
              <svg viewBox="0 0 24 24" className="w-full h-full" shapeRendering="crispEdges">
                <rect x="7" y="2" width="10" height="20" fill="#EF4444" opacity="0.85" />
                <rect x="2" y="7" width="20" height="10" fill="#EF4444" opacity="0.85" />
                <rect x="5" y="5" width="14" height="14" fill="#F97316" />
                <rect x="8" y="8" width="8" height="8" fill="#FDE68A" />
                <rect x="10" y="10" width="4" height="4" fill="#FFFFFF" />
              </svg>
            </div>
          );
        }

        if (fx.type === 'frost_burst') {
          return (
            <div
              key={fx.id}
              className="vfx-explosion-burst absolute w-20 h-20"
              style={{left: toPctX(fx.x), top: toPctY(fx.y)}}
            >
              <svg viewBox="0 0 24 24" className="w-full h-full" shapeRendering="crispEdges">
                <rect x="11" y="2" width="2" height="20" fill="#38BDF8" />
                <rect x="2" y="11" width="20" height="2" fill="#38BDF8" />
                <rect x="5" y="5" width="14" height="14" fill="none" stroke="#BAE6FD" strokeWidth="2" />
                <rect x="9" y="9" width="6" height="6" fill="#E0F2FE" />
              </svg>
            </div>
          );
        }

        if (fx.type === 'lightning' || fx.type === 'holy_light') {
          const isHoly = fx.type === 'holy_light';
          return (
            <div
              key={fx.id}
              className="vfx-lightning-strike absolute"
              style={{
                left: toPctX(fx.x),
                top: toPctY(fx.y + 0.35),
                width: isHoly ? '44px' : '52px',
                height: '185px',
              }}
            >
              <svg viewBox="0 0 18 48" className="w-full h-full" shapeRendering="crispEdges">
                {isHoly ? (
                  <>
                    <rect x="4" y="0" width="10" height="48" fill="#F5B82E" opacity="0.45" />
                    <rect x="6" y="0" width="6" height="48" fill="#FDE68A" opacity="0.9" />
                    <rect x="8" y="0" width="2" height="48" fill="#FFFFFF" />
                  </>
                ) : (
                  <>
                    <path
                      d="M11 0 L6 16 L12 16 L4 34 L10 34 L6 48 L15 29 L9 29 L16 12 L10 12 Z"
                      fill="#F5B82E"
                    />
                    <path
                      d="M10 2 L7 15 L12 15 L6 33 L10 33 L7 46"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                    />
                  </>
                )}
              </svg>
            </div>
          );
        }

        if (fx.type === 'heal') {
          return (
            <div
              key={fx.id}
              className="vfx-heal-rise absolute w-20 h-20"
              style={{left: toPctX(fx.x), top: toPctY(fx.y)}}
            >
              <svg viewBox="0 0 24 24" className="w-full h-full" shapeRendering="crispEdges">
                <rect x="4" y="10" width="2" height="6" fill="#2EE59D" />
                <rect x="2" y="12" width="6" height="2" fill="#2EE59D" />
                <rect x="17" y="6" width="2" height="6" fill="#4ADE80" />
                <rect x="15" y="8" width="6" height="2" fill="#4ADE80" />
                <rect x="11" y="2" width="2" height="6" fill="#FDE68A" />
                <rect x="9" y="4" width="6" height="2" fill="#FDE68A" />
                <rect x="10" y="15" width="4" height="2" fill="#FFFFFF" opacity="0.85" />
              </svg>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}

/**
 * Custom 16x16 Fantasy Pixel Art Icon for every Attack/Skill button (zero emojis).
 */
export function PixelSkillIcon({
  vfxType,
  className = 'w-5 h-5',
}: {
  vfxType?: CombatVfxType;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" className={`${className} shrink-0`} shapeRendering="crispEdges" aria-hidden="true">
      {(vfxType === 'slash' || vfxType === 'power_slash' || !vfxType) && (
        <>
          <rect x="10" y="2" width="4" height="3" fill={vfxType === 'power_slash' ? '#F5B82E' : '#E2E8F0'} />
          <rect x="7" y="5" width="4" height="3" fill={vfxType === 'power_slash' ? '#FDE68A' : '#CBD5E1'} />
          <rect x="5" y="7" width="3" height="3" fill="#94A3B8" />
          <rect x="3" y="9" width="4" height="2" fill="#F5B82E" />
          <rect x="2" y="11" width="3" height="3" fill="#78350F" />
        </>
      )}
      {vfxType === 'whirlwind' && (
        <>
          <rect x="4" y="2" width="8" height="2" fill="#38BDF8" />
          <rect x="2" y="5" width="3" height="6" fill="#BAE6FD" />
          <rect x="11" y="5" width="3" height="6" fill="#BAE6FD" />
          <rect x="4" y="12" width="8" height="2" fill="#38BDF8" />
          <rect x="6" y="6" width="4" height="4" fill="#FFFFFF" />
        </>
      )}
      {vfxType === 'shield' && (
        <>
          <rect x="3" y="2" width="10" height="7" fill="#2EE59D" />
          <rect x="4" y="9" width="8" height="3" fill="#10B981" />
          <rect x="6" y="12" width="4" height="2" fill="#047857" />
          <rect x="7" y="4" width="2" height="6" fill="#FFFFFF" />
          <rect x="5" y="6" width="6" height="2" fill="#FFFFFF" />
        </>
      )}
      {vfxType === 'fireball' && (
        <>
          <rect x="5" y="2" width="6" height="12" fill="#EF4444" />
          <rect x="3" y="5" width="10" height="7" fill="#F97316" />
          <rect x="5" y="6" width="6" height="5" fill="#FDE68A" />
          <rect x="7" y="7" width="3" height="3" fill="#FFFFFF" />
        </>
      )}
      {vfxType === 'ice_shard' && (
        <>
          <rect x="7" y="1" width="2" height="14" fill="#38BDF8" />
          <rect x="1" y="7" width="14" height="2" fill="#38BDF8" />
          <rect x="4" y="4" width="8" height="8" fill="#0EA5E9" opacity="0.65" />
          <rect x="6" y="6" width="4" height="4" fill="#E0F2FE" />
        </>
      )}
      {vfxType === 'lightning' && (
        <>
          <path d="M9 1 L3 9 L8 9 L6 15 L13 6 L8 6 Z" fill="#F5B82E" />
          <rect x="7" y="7" width="3" height="2" fill="#FFFFFF" />
        </>
      )}
      {(vfxType === 'arrow' || vfxType === 'piercing_arrow') && (
        <>
          <rect x="2" y="7" width="10" height="2" fill={vfxType === 'piercing_arrow' ? '#38BDF8' : '#A16207'} />
          <rect x="10" y="5" width="3" height="6" fill={vfxType === 'piercing_arrow' ? '#E0F2FE' : '#E2E8F0'} />
          <rect x="12" y="7" width="3" height="2" fill="#FFFFFF" />
          <rect x="2" y="5" width="2" height="2" fill="#F5B82E" />
          <rect x="2" y="9" width="2" height="2" fill="#F5B82E" />
        </>
      )}
      {vfxType === 'multi_arrow' && (
        <>
          <rect x="2" y="3" width="11" height="2" fill="#F5B82E" />
          <rect x="12" y="2" width="2" height="4" fill="#FFFFFF" />
          <rect x="2" y="7" width="12" height="2" fill="#FDE68A" />
          <rect x="13" y="6" width="2" height="4" fill="#FFFFFF" />
          <rect x="2" y="11" width="11" height="2" fill="#F5B82E" />
          <rect x="12" y="10" width="2" height="4" fill="#FFFFFF" />
        </>
      )}
      {vfxType === 'holy_light' && (
        <>
          <rect x="6" y="1" width="4" height="14" fill="#FDE68A" />
          <rect x="3" y="6" width="10" height="4" fill="#F5B82E" />
          <rect x="7" y="4" width="2" height="8" fill="#FFFFFF" />
        </>
      )}
      {vfxType === 'heal' && (
        <>
          <rect x="6" y="2" width="4" height="12" fill="#2EE59D" />
          <rect x="2" y="6" width="12" height="4" fill="#2EE59D" />
          <rect x="7" y="4" width="2" height="8" fill="#A7F3D0" />
          <rect x="4" y="7" width="8" height="2" fill="#A7F3D0" />
        </>
      )}
      {vfxType === 'holy_nova' && (
        <>
          <rect x="4" y="2" width="8" height="2" fill="#FDE68A" />
          <rect x="4" y="12" width="8" height="2" fill="#FDE68A" />
          <rect x="2" y="4" width="2" height="8" fill="#FDE68A" />
          <rect x="12" y="4" width="2" height="8" fill="#FDE68A" />
          <rect x="6" y="6" width="4" height="4" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}
