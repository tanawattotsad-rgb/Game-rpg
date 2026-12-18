import type {MonsterId} from '../../types/rpg';

interface MonsterPixelSpriteProps {
  monsterId: MonsterId;
  className?: string;
  isTelegraphing?: boolean;
  isHit?: boolean;
  isDefeated?: boolean;
}

/**
 * Crisp 16x16 / 20x20 Fantasy Pixel Art SVG Sprites for Phase 4.7 Combat Monsters:
 * Slime, Goblin, Wolf, Skeleton, and Forest Guardian (Mini-Boss).
 */
export function MonsterPixelSprite({
  monsterId,
  className = 'w-16 h-16',
  isTelegraphing = false,
  isHit = false,
  isDefeated = false,
}: MonsterPixelSpriteProps) {
  const filterClass = isDefeated
    ? 'opacity-35 grayscale'
    : isHit
      ? 'brightness-150'
      : isTelegraphing
        ? 'drop-shadow-[0_0_8px_rgba(245,184,46,0.75)]'
        : '';

  return (
    <svg
      viewBox="0 0 16 16"
      className={`${className} ${filterClass} block transition-opacity duration-150`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <rect x="3" y="14" width="10" height="2" fill="rgba(8, 10, 23, 0.55)" />

      {monsterId === 'slime' && (
        <>
          {/* Translucent Emerald Slime Body */}
          <rect x="6" y="3" width="4" height="2" fill="#2EE59D" />
          <rect x="4" y="5" width="8" height="2" fill="#10B981" />
          <rect x="2" y="7" width="12" height="5" fill="#059669" />
          <rect x="3" y="6" width="10" height="5" fill="#10B981" />
          <rect x="4" y="5" width="4" height="2" fill="#A7F3D0" />
          <rect x="3" y="12" width="10" height="2" fill="#047857" />
          {/* Eyes */}
          <rect x="5" y="8" width="2" height="2" fill="#0F172A" />
          <rect x="9" y="8" width="2" height="2" fill="#0F172A" />
          <rect
            x="5"
            y="8"
            width="1"
            height="1"
            fill={isTelegraphing ? '#F5B82E' : '#FFFFFF'}
          />
          <rect
            x="9"
            y="8"
            width="1"
            height="1"
            fill={isTelegraphing ? '#F5B82E' : '#FFFFFF'}
          />
          {/* Core Crystal */}
          <rect x="7" y="11" width="2" height="1" fill="#A7F3D0" />
        </>
      )}

      {monsterId === 'goblin' && (
        <>
          {/* Pointed Ears & Green Head */}
          <rect x="2" y="4" width="3" height="2" fill="#65A30D" />
          <rect x="11" y="4" width="3" height="2" fill="#65A30D" />
          <rect x="5" y="2" width="6" height="5" fill="#84CC16" />
          <rect x="6" y="4" width="1" height="1" fill={isTelegraphing ? '#F5B82E' : '#EF4444'} />
          <rect x="9" y="4" width="1" height="1" fill={isTelegraphing ? '#F5B82E' : '#EF4444'} />
          <rect x="6" y="6" width="4" height="1" fill="#3F6212" />
          {/* Leather Tunic */}
          <rect x="4" y="7" width="8" height="5" fill="#78350F" />
          <rect x="5" y="8" width="6" height="2" fill="#92400E" />
          <rect x="4" y="10" width="8" height="1" fill="#F5B82E" />
          {/* Curved Dagger */}
          <rect x="12" y="4" width="2" height="4" fill="#CBD5E1" />
          <rect x="12" y="8" width="2" height="2" fill="#78350F" />
          {/* Boots */}
          <rect x="5" y="12" width="2" height="2" fill="#451A03" />
          <rect x="9" y="12" width="2" height="2" fill="#451A03" />
        </>
      )}

      {monsterId === 'wolf' && (
        <>
          {/* Sharp Ears & Snout */}
          <rect x="3" y="2" width="2" height="3" fill="#475569" />
          <rect x="8" y="2" width="2" height="3" fill="#475569" />
          <rect x="3" y="4" width="7" height="4" fill="#64748B" />
          <rect x="1" y="6" width="3" height="2" fill="#94A3B8" />
          <rect x="1" y="6" width="1" height="1" fill="#0F172A" />
          {/* Glowing Eyes */}
          <rect x="4" y="5" width="1" height="1" fill={isTelegraphing ? '#F5B82E' : '#38BDF8'} />
          <rect x="7" y="5" width="1" height="1" fill={isTelegraphing ? '#F5B82E' : '#38BDF8'} />
          {/* Mane & Body */}
          <rect x="5" y="7" width="8" height="4" fill="#334155" />
          <rect x="6" y="8" width="6" height="2" fill="#475569" />
          {/* Tail */}
          <rect x="13" y="5" width="2" height="3" fill="#64748B" />
          {/* Claws & Legs */}
          <rect x="5" y="11" width="2" height="3" fill="#475569" />
          <rect x="10" y="11" width="2" height="3" fill="#475569" />
          <rect x="5" y="13" width="1" height="1" fill="#E2E8F0" />
          <rect x="10" y="13" width="1" height="1" fill="#E2E8F0" />
        </>
      )}

      {monsterId === 'skeleton' && (
        <>
          {/* Skull */}
          <rect x="5" y="1" width="6" height="5" fill="#E2E8F0" />
          <rect x="6" y="3" width="1" height="1" fill={isTelegraphing ? '#F5B82E' : '#A78BFA'} />
          <rect x="9" y="3" width="1" height="1" fill={isTelegraphing ? '#F5B82E' : '#A78BFA'} />
          <rect x="6" y="5" width="4" height="1" fill="#94A3B8" />
          {/* Ribcage & Armor */}
          <rect x="4" y="7" width="8" height="5" fill="#4C1D95" />
          <rect x="6" y="7" width="4" height="4" fill="#CBD5E1" />
          <rect x="6" y="8" width="4" height="1" fill="#1E293B" />
          <rect x="6" y="10" width="4" height="1" fill="#1E293B" />
          {/* Round Shield & Bone Blade */}
          <rect x="2" y="7" width="2" height="5" fill="#94A3B8" />
          <rect x="12" y="3" width="2" height="6" fill="#F8FAFC" />
          <rect x="11" y="9" width="3" height="1" fill="#A78BFA" />
          {/* Legs */}
          <rect x="5" y="12" width="2" height="2" fill="#CBD5E1" />
          <rect x="9" y="12" width="2" height="2" fill="#CBD5E1" />
        </>
      )}

      {monsterId === 'forest_guardian' && (
        <>
          {/* Crown Antlers & Moss Canopy */}
          <rect x="2" y="1" width="2" height="3" fill="#78350F" />
          <rect x="12" y="1" width="2" height="3" fill="#78350F" />
          <rect x="4" y="1" width="8" height="3" fill="#15803D" />
          <rect x="5" y="2" width="6" height="2" fill="#2EE59D" />
          {/* Bark Face & Golden Core Eyes */}
          <rect x="4" y="4" width="8" height="5" fill="#5B3218" />
          <rect x="5" y="5" width="2" height="2" fill={isTelegraphing ? '#EF4444' : '#F5B82E'} />
          <rect x="9" y="5" width="2" height="2" fill={isTelegraphing ? '#EF4444' : '#F5B82E'} />
          <rect x="7" y="7" width="2" height="1" fill="#FDE68A" />
          {/* Heavy Stone & Timber Shoulders */}
          <rect x="2" y="7" width="2" height="5" fill="#047857" />
          <rect x="12" y="7" width="2" height="5" fill="#047857" />
          <rect x="4" y="9" width="8" height="4" fill="#78350F" />
          <rect x="6" y="9" width="4" height="3" fill="#10B981" />
          <rect x="7" y="10" width="2" height="1" fill="#F5B82E" />
          {/* Root Feet */}
          <rect x="4" y="13" width="3" height="2" fill="#451A03" />
          <rect x="9" y="13" width="3" height="2" fill="#451A03" />
        </>
      )}
    </svg>
  );
}
