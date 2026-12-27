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

export type ExtendedVfxType =
  | CombatVfxType
  | 'explosion'
  | 'frost_burst'
  | 'crit_burst'
  | 'magic_circle'
  | 'holy_aura'
  | 'heavy_impact'
  | 'arrow_impact'
  | 'hit_flash';

export interface ActiveVfxEffect {
  id: string;
  type: ExtendedVfxType;
  x: number;
  y: number;
  angleDeg?: number;
  radiusUnits?: number;
  colorHex?: string;
  createdAtMs: number;
  durationMs: number;
}

interface CombatVfxLayerProps {
  projectiles: ActiveProjectile[];
  effects: ActiveVfxEffect[];
  layer?: 'ground' | 'air' | 'all';
}

const GROUND_VFX_TYPES = new Set<ExtendedVfxType>([
  'magic_circle',
  'holy_aura',
  'heavy_impact',
]);

function toPctX(x: number): string {
  return `${(x / ARENA_WIDTH) * 100}%`;
}

function toPctY(y: number): string {
  return `${(y / ARENA_HEIGHT) * 100}%`;
}

/**
 * Pure Pixel Art SVG VFX & Projectile Renderer (zero emojis, zero expensive CSS blur/drop-shadow filters).
 * Supports split ground/air rendering so magic circles & shockwaves sit beneath feet while
 * projectiles & impact bursts stay crisply above characters and monsters.
 */
export function CombatVfxLayer({
  projectiles,
  effects,
  layer = 'all',
}: CombatVfxLayerProps) {
  const showProjectiles = layer === 'air' || layer === 'all';
  const filteredEffects =
    layer === 'all'
      ? effects
      : layer === 'ground'
        ? effects.filter((fx) => GROUND_VFX_TYPES.has(fx.type))
        : effects.filter((fx) => !GROUND_VFX_TYPES.has(fx.type));

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        layer === 'ground' ? 'z-[2]' : 'z-20'
      }`}
      aria-hidden="true"
    >
      {/* Active Flying Projectiles (multi-segment pixel glow & directional trails, zero drop-shadow filter) */}
      {showProjectiles &&
        projectiles.map((proj) => {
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
                <svg viewBox="0 0 28 14" className="w-10 h-6" shapeRendering="crispEdges">
                  {/* Stepped ember trail */}
                  <rect x="0" y="6" width="5" height="2" fill="#EF4444" opacity="0.45" />
                  <rect x="4" y="5" width="7" height="4" fill="#F97316" opacity="0.7" />
                  <rect x="8" y="4" width="6" height="6" fill="#EF4444" opacity="0.88" />
                  {/* Layered pixel flame halo (replaces expensive blur filter) */}
                  <rect x="13" y="1" width="12" height="12" fill="#F97316" opacity="0.32" />
                  <rect x="14" y="2" width="10" height="10" fill="#EF4444" />
                  <rect x="16" y="3" width="8" height="8" fill="#F97316" />
                  <rect x="19" y="4" width="5" height="6" fill="#FDE68A" />
                  <rect x="22" y="6" width="3" height="2" fill="#FFFFFF" />
                </svg>
              )}

              {proj.vfxType === 'ice_shard' && (
                <svg viewBox="0 0 28 12" className="w-9 h-5" shapeRendering="crispEdges">
                  {/* Frost crystal shimmer wake */}
                  <rect x="0" y="5" width="6" height="2" fill="#7DD3FC" opacity="0.4" />
                  <rect x="4" y="4" width="6" height="1" fill="#E0F2FE" opacity="0.75" />
                  <rect x="6" y="7" width="4" height="1" fill="#38BDF8" opacity="0.65" />
                  <rect x="10" y="3" width="14" height="6" fill="#0284C7" opacity="0.35" />
                  <rect x="10" y="4" width="12" height="4" fill="#0284C7" />
                  <rect x="12" y="3" width="10" height="6" fill="#38BDF8" />
                  <rect x="16" y="4" width="9" height="4" fill="#E0F2FE" />
                  <rect x="24" y="5" width="3" height="2" fill="#FFFFFF" />
                </svg>
              )}

              {(proj.vfxType === 'arrow' || proj.vfxType === 'multi_arrow') && (
                <svg viewBox="0 0 28 10" className="w-9 h-3.5" shapeRendering="crispEdges">
                  {/* Fast wind-streak arrow trail */}
                  <rect x="0" y="4" width="10" height="2" fill="#E2E8F0" opacity="0.35" />
                  <rect x="5" y="4" width="14" height="2" fill="#CBD5E1" opacity="0.58" />
                  <rect x="9" y="3" width="3" height="1" fill="#F5B82E" />
                  <rect x="9" y="6" width="3" height="1" fill="#F5B82E" />
                  <rect x="10" y="4" width="12" height="2" fill="#A16207" />
                  <rect x="21" y="3" width="3" height="4" fill="#E2E8F0" />
                  <rect x="24" y="4" width="4" height="2" fill="#FFFFFF" />
                </svg>
              )}

              {proj.vfxType === 'piercing_arrow' && (
                <svg viewBox="0 0 38 14" className="w-12 h-4.5" shapeRendering="crispEdges">
                  {/* High-speed cyan astral piercing wake */}
                  <rect x="0" y="6" width="12" height="2" fill="#38BDF8" opacity="0.32" />
                  <rect x="4" y="4" width="22" height="6" fill="#38BDF8" opacity="0.28" />
                  <rect x="8" y="5" width="24" height="4" fill="#38BDF8" opacity="0.62" />
                  <rect x="10" y="6" width="22" height="2" fill="#E0F2FE" />
                  <rect x="26" y="3" width="2" height="8" fill="#7DD3FC" />
                  <rect x="28" y="2" width="6" height="10" fill="#38BDF8" />
                  <rect x="32" y="5" width="6" height="4" fill="#FFFFFF" />
                </svg>
              )}

              {proj.vfxType === 'holy_light' && (
                <svg viewBox="0 0 24 14" className="w-8 h-5" shapeRendering="crispEdges">
                  <rect x="0" y="6" width="6" height="2" fill="#F5B82E" opacity="0.38" />
                  <rect x="4" y="5" width="8" height="4" fill="#FDE68A" opacity="0.58" />
                  <rect x="9" y="1" width="10" height="12" fill="#F5B82E" opacity="0.3" />
                  <rect x="10" y="3" width="8" height="8" fill="#FDE68A" />
                  <rect x="12" y="1" width="4" height="12" fill="#FDE68A" opacity="0.9" />
                  <rect x="12" y="5" width="6" height="4" fill="#FFFFFF" />
                </svg>
              )}
            </div>
          );
        })}

      {/* Ground & Aerial Pixel VFX Effects */}
      {filteredEffects.map((fx) => {
        const sizePctW = fx.radiusUnits
          ? `${(fx.radiusUnits * 2 / ARENA_WIDTH) * 100}%`
          : undefined;
        const sizePctH = fx.radiusUnits
          ? `${(fx.radiusUnits * 2 / ARENA_HEIGHT) * 100}%`
          : undefined;

        if (fx.type === 'magic_circle') {
          const ringColor = fx.colorHex ?? '#38BDF8';
          return (
            <div
              key={fx.id}
              className="vfx-magic-circle absolute w-24 h-12 sm:w-28 sm:h-14"
              style={{left: toPctX(fx.x), top: toPctY(fx.y + 0.35)}}
            >
              <svg viewBox="0 0 48 24" className="w-full h-full" shapeRendering="crispEdges">
                <ellipse cx="24" cy="12" rx="22" ry="10" fill={`${ringColor}22`} stroke={ringColor} strokeWidth="2" strokeDasharray="6 3" />
                <ellipse cx="24" cy="12" rx="14" ry="6" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4 4" />
                <rect x="22" y="10" width="4" height="4" fill={ringColor} />
                <rect x="6" y="11" width="2" height="2" fill="#FFFFFF" />
                <rect x="40" y="11" width="2" height="2" fill="#FFFFFF" />
              </svg>
            </div>
          );
        }

        if (fx.type === 'holy_aura') {
          return (
            <div
              key={fx.id}
              className="vfx-holy-aura absolute w-24 h-12 sm:w-28 sm:h-14"
              style={{left: toPctX(fx.x), top: toPctY(fx.y + 0.35)}}
            >
              <svg viewBox="0 0 48 24" className="w-full h-full" shapeRendering="crispEdges">
                <ellipse cx="24" cy="12" rx="22" ry="10" fill="rgba(46,229,157,0.18)" stroke="#FDE68A" strokeWidth="2" />
                <ellipse cx="24" cy="12" rx="14" ry="6" fill="none" stroke="#2EE59D" strokeWidth="1.5" strokeDasharray="5 3" />
              </svg>
            </div>
          );
        }

        if (fx.type === 'heavy_impact') {
          return (
            <div
              key={fx.id}
              className="vfx-ring-expand absolute w-28 h-14 sm:w-32 sm:h-16"
              style={{left: toPctX(fx.x), top: toPctY(fx.y + 0.32)}}
            >
              <svg viewBox="0 0 48 24" className="w-full h-full" shapeRendering="crispEdges">
                <ellipse cx="24" cy="12" rx="21" ry="9" fill="rgba(245,184,46,0.16)" stroke="#F5B82E" strokeWidth="2.5" />
                <ellipse cx="24" cy="12" rx="12" ry="5" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4 4" />
              </svg>
            </div>
          );
        }

        if (fx.type === 'slash' || fx.type === 'power_slash') {
          const isPower = fx.type === 'power_slash';
          return (
            <div
              key={fx.id}
              className="vfx-slash-arc absolute"
              style={{
                left: toPctX(fx.x),
                top: toPctY(fx.y),
                width: isPower ? '104px' : '72px',
                height: isPower ? '104px' : '72px',
              }}
            >
              <svg
                viewBox="0 0 28 28"
                className="w-full h-full"
                style={{transform: `rotate(${fx.angleDeg ?? 0}deg)`}}
                shapeRendering="crispEdges"
              >
                {/* Trailing outer weapon arc */}
                <path
                  d="M2 20 L10 10 L20 2 L24 6 L14 14 L6 24 Z"
                  fill={isPower ? '#EA580C' : '#0284C7'}
                  opacity="0.52"
                />
                {/* Crisp primary steel/gold blade arc */}
                <path
                  d="M5 20 L12 11 L21 4 L24 7 L15 14 L8 23 Z"
                  fill={isPower ? '#F5B82E' : '#38BDF8'}
                />
                <path
                  d="M8 19 L13 12 L21 6 L22 8 L14 14 L10 21 Z"
                  fill="#FFFFFF"
                />
                {isPower && (
                  <>
                    <rect x="17" y="2" width="3" height="3" fill="#FEF08A" />
                    <rect x="23" y="9" width="2" height="2" fill="#FDE68A" />
                    <rect x="4" y="13" width="2" height="2" fill="#F5B82E" />
                  </>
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
                  stroke="#F5B82E"
                  strokeWidth="2"
                  strokeDasharray="7 5"
                />
                <rect x="2" y="22" width="8" height="4" fill="#FFFFFF" />
                <rect x="38" y="22" width="8" height="4" fill="#FFFFFF" />
                <rect x="22" y="2" width="4" height="6" fill="#FDE68A" />
                <rect x="22" y="40" width="4" height="6" fill="#FDE68A" />
              </svg>
            </div>
          );
        }

        if (fx.type === 'holy_nova' || fx.type === 'shield') {
          const stroke = fx.type === 'shield' ? '#2EE59D' : '#FDE68A';
          const fill = fx.type === 'shield' ? 'rgba(46,229,157,0.14)' : 'rgba(253,230,138,0.18)';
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
                {fx.type === 'shield' && (
                  <>
                    <rect x="22" y="2" width="4" height="4" fill="#A7F3D0" />
                    <rect x="22" y="42" width="4" height="4" fill="#A7F3D0" />
                  </>
                )}
              </svg>
            </div>
          );
        }

        if (fx.type === 'crit_burst') {
          return (
            <div
              key={fx.id}
              className="vfx-crit-burst absolute w-24 h-24 sm:w-28 sm:h-28"
              style={{left: toPctX(fx.x), top: toPctY(fx.y)}}
            >
              <svg viewBox="0 0 28 28" className="w-full h-full" shapeRendering="crispEdges">
                {/* 8-point crisp pixel starburst */}
                <rect x="12" y="1" width="4" height="26" fill="#F5B82E" />
                <rect x="1" y="12" width="26" height="4" fill="#F5B82E" />
                <rect x="5" y="5" width="4" height="4" fill="#FDE68A" />
                <rect x="19" y="5" width="4" height="4" fill="#FDE68A" />
                <rect x="5" y="19" width="4" height="4" fill="#FDE68A" />
                <rect x="19" y="19" width="4" height="4" fill="#FDE68A" />
                <rect x="9" y="9" width="10" height="10" fill="#FEF08A" />
                <rect x="11" y="11" width="6" height="6" fill="#FFFFFF" />
              </svg>
            </div>
          );
        }

        if (fx.type === 'hit_flash') {
          const coreColor = fx.colorHex ?? '#FFFFFF';
          return (
            <div
              key={fx.id}
              className="vfx-impact-flash absolute w-10 h-10 sm:w-12 sm:h-12"
              style={{left: toPctX(fx.x), top: toPctY(fx.y)}}
            >
              <svg viewBox="0 0 12 12" className="w-full h-full" shapeRendering="crispEdges">
                <rect x="5" y="1" width="2" height="10" fill={coreColor} />
                <rect x="1" y="5" width="10" height="2" fill={coreColor} />
                <rect x="4" y="4" width="4" height="4" fill="#FFFFFF" />
              </svg>
            </div>
          );
        }

        if (fx.type === 'arrow_impact') {
          return (
            <div
              key={fx.id}
              className="vfx-arrow-impact absolute w-12 h-12"
              style={{left: toPctX(fx.x), top: toPctY(fx.y)}}
            >
              <svg viewBox="0 0 16 16" className="w-full h-full" shapeRendering="crispEdges">
                <rect x="2" y="2" width="3" height="3" fill="#F5B82E" />
                <rect x="11" y="2" width="3" height="3" fill="#38BDF8" />
                <rect x="2" y="11" width="3" height="3" fill="#38BDF8" />
                <rect x="11" y="11" width="3" height="3" fill="#F5B82E" />
                <rect x="6" y="6" width="4" height="4" fill="#FFFFFF" />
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
                <rect x="7" y="2" width="10" height="20" fill="#EF4444" opacity="0.88" />
                <rect x="2" y="7" width="20" height="10" fill="#EF4444" opacity="0.88" />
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
              className="vfx-heal-rise absolute w-22 h-22"
              style={{left: toPctX(fx.x), top: toPctY(fx.y)}}
            >
              <svg viewBox="0 0 24 24" className="w-full h-full" shapeRendering="crispEdges">
                <rect x="4" y="10" width="2" height="6" fill="#2EE59D" />
                <rect x="2" y="12" width="6" height="2" fill="#2EE59D" />
                <rect x="17" y="6" width="2" height="6" fill="#4ADE80" />
                <rect x="15" y="8" width="6" height="2" fill="#4ADE80" />
                <rect x="11" y="2" width="2" height="6" fill="#FDE68A" />
                <rect x="9" y="4" width="6" height="2" fill="#FDE68A" />
                <rect x="10" y="15" width="4" height="2" fill="#FFFFFF" opacity="0.88" />
                <rect x="6" y="17" width="2" height="2" fill="#A7F3D0" />
                <rect x="16" y="14" width="2" height="2" fill="#FEF08A" />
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
