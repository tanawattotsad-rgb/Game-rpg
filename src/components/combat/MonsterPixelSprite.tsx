import type {MonsterId} from '../../types/rpg';

interface MonsterPixelSpriteProps {
  monsterId: MonsterId;
  className?: string;
  isTelegraphing?: boolean;
  isHit?: boolean;
  isDefeated?: boolean;
  animState?: 'idle' | 'walk' | 'attack' | 'hit' | 'dead';
  facing?: 'left' | 'right';
  statusEffect?: 'slow' | 'freeze' | null;
}

/**
 * Upgraded 24x24 Fantasy Pixel Art Monster Sprites (Phase 4.12):
 * Distinct silhouettes, weapons, armor, glowing boss runes, dark crisp outlines,
 * full animation states (idle, walk, attack, hit, dead), and Slow/Freeze frost visuals.
 */
export function MonsterPixelSprite({
  monsterId,
  className = 'w-16 h-16',
  isTelegraphing = false,
  isHit = false,
  isDefeated = false,
  animState,
  facing = 'left',
  statusEffect = null,
}: MonsterPixelSpriteProps) {
  const effectiveDead = isDefeated || animState === 'dead';
  const effectiveHit = !effectiveDead && (isHit || animState === 'hit');
  const effectiveWalk = !effectiveDead && !effectiveHit && animState === 'walk';
  const effectiveAttack = !effectiveDead && (isTelegraphing || animState === 'attack');

  const filterClass = effectiveDead
    ? 'monster-anim-death grayscale'
    : effectiveHit
      ? 'brightness-175 contrast-125'
      : statusEffect === 'freeze'
        ? 'brightness-115 saturate-150 drop-shadow-[0_0_8px_rgba(125,211,252,0.95)]'
        : statusEffect === 'slow'
          ? 'hue-rotate-15 saturate-125 drop-shadow-[0_0_6px_rgba(56,189,248,0.8)]'
          : isTelegraphing
            ? monsterId === 'forest_guardian'
              ? 'boss-warn-pulse drop-shadow-[0_0_12px_rgba(239,68,68,0.95)]'
              : 'drop-shadow-[0_0_8px_rgba(245,184,46,0.9)]'
            : '';

  const motionClass = effectiveWalk && statusEffect !== 'freeze' ? 'monster-anim-walk' : '';
  const flipStyle = facing === 'right' ? {transform: 'scaleX(-1)'} : undefined;

  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} ${filterClass} ${motionClass} block transition-opacity duration-150`}
      style={flipStyle}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Crisp Ground Shadow */}
      <rect x="4" y="21" width="16" height="2" fill="rgba(6, 9, 20, 0.62)" />

      {/* SLIME: Layered Emerald Gel + Crystal Core + Dark Outline */}
      {monsterId === 'slime' && (
        <>
          <rect x="8" y="4" width="8" height="2" fill="#0F172A" />
          <rect x="5" y="6" width="14" height="3" fill="#0F172A" />
          <rect x="3" y="9" width="18" height="9" fill="#0F172A" />
          <rect x="4" y="18" width="16" height="3" fill="#0F172A" />
          {/* Body Layers */}
          <rect x="9" y="5" width="6" height="2" fill="#34D399" />
          <rect x="6" y="7" width="12" height="3" fill="#10B981" />
          <rect x="4" y="10" width="16" height="7" fill="#059669" />
          <rect x="5" y="9" width="14" height="6" fill="#10B981" />
          <rect x="5" y="17" width="14" height="3" fill="#047857" />
          {/* Specular Sheen */}
          <rect x="6" y="8" width="5" height="2" fill="#A7F3D0" />
          <rect x="5" y="10" width="2" height="2" fill="#D1FAE5" />
          {/* Inner Glowing Core */}
          <rect x="10" y="15" width="4" height="2" fill={effectiveAttack ? '#FDE68A' : '#6EE7B7'} />
          {/* Fierce Eyes */}
          <rect x="7" y="12" width="3" height="2" fill="#0F172A" />
          <rect x="14" y="12" width="3" height="2" fill="#0F172A" />
          <rect x="7" y="12" width="1" height="1" fill={effectiveAttack ? '#EF4444' : '#FFFFFF'} />
          <rect x="14" y="12" width="1" height="1" fill={effectiveAttack ? '#EF4444' : '#FFFFFF'} />
          {/* Acid Spikes */}
          <rect x="3" y="14" width="2" height="3" fill="#2EE59D" />
          <rect x="19" y="13" width="2" height="3" fill="#2EE59D" />
        </>
      )}

      {/* GOBLIN: Fierce Raider with Leather Armor, Pauldron & Jagged Dagger */}
      {monsterId === 'goblin' && (
        <>
          {/* Outline */}
          <rect x="7" y="3" width="10" height="8" fill="#0F172A" />
          <rect x="2" y="5" width="5" height="3" fill="#0F172A" />
          <rect x="17" y="5" width="5" height="3" fill="#0F172A" />
          <rect x="6" y="11" width="12" height="7" fill="#0F172A" />
          <rect x="7" y="18" width="4" height="4" fill="#0F172A" />
          <rect x="13" y="18" width="4" height="4" fill="#0F172A" />
          {/* Ears & Head */}
          <rect x="3" y="6" width="4" height="2" fill="#65A30D" />
          <rect x="17" y="6" width="4" height="2" fill="#65A30D" />
          <rect x="8" y="4" width="8" height="6" fill="#84CC16" />
          <rect x="8" y="4" width="8" height="2" fill="#A3E635" />
          {/* Angry Brow & Red Eyes */}
          <rect x="9" y="6" width="2" height="1" fill="#3F6212" />
          <rect x="13" y="6" width="2" height="1" fill="#3F6212" />
          <rect x="9" y="7" width="2" height="1" fill={effectiveAttack ? '#FDE68A' : '#EF4444'} />
          <rect x="13" y="7" width="2" height="1" fill={effectiveAttack ? '#FDE68A' : '#EF4444'} />
          {/* Fanged Grin */}
          <rect x="10" y="9" width="4" height="1" fill="#365314" />
          <rect x="10" y="9" width="1" height="1" fill="#FFFFFF" />
          <rect x="13" y="9" width="1" height="1" fill="#FFFFFF" />
          {/* Armored Leather Tunic & Belt */}
          <rect x="7" y="11" width="10" height="6" fill="#78350F" />
          <rect x="8" y="12" width="8" height="3" fill="#92400E" />
          <rect x="7" y="15" width="10" height="1" fill="#F5B82E" />
          <rect x="6" y="11" width="3" height="2" fill="#64748B" />
          <rect x="15" y="11" width="3" height="2" fill="#64748B" />
          {/* Boots */}
          <rect x="8" y="18" width="2" height="3" fill="#451A03" />
          <rect x="14" y="18" width="2" height="3" fill="#451A03" />
          {/* Raised Jagged Dagger (Left attack hand) */}
          <rect
            x={effectiveAttack ? '1' : '3'}
            y={effectiveAttack ? '7' : '10'}
            width="2"
            height="6"
            fill="#E2E8F0"
          />
          <rect
            x={effectiveAttack ? '2' : '4'}
            y={effectiveAttack ? '7' : '10'}
            width="1"
            height="5"
            fill="#94A3B8"
          />
          <rect
            x={effectiveAttack ? '1' : '3'}
            y={effectiveAttack ? '13' : '15'}
            width="3"
            height="2"
            fill="#78350F"
          />
        </>
      )}

      {/* WOLF: Predator Silhouette, Bristled Mane, Fangs & Lunge Claws */}
      {monsterId === 'wolf' && (
        <>
          {/* Outline */}
          <rect x="4" y="4" width="10" height="8" fill="#0F172A" />
          <rect x="1" y="7" width="5" height="4" fill="#0F172A" />
          <rect x="8" y="9" width="12" height="7" fill="#0F172A" />
          <rect x="19" y="6" width="4" height="5" fill="#0F172A" />
          {/* Sharp Ears */}
          <rect x="5" y="3" width="2" height="4" fill="#334155" />
          <rect x="10" y="3" width="2" height="4" fill="#334155" />
          {/* Head & Snout */}
          <rect x="5" y="5" width="8" height="6" fill="#64748B" />
          <rect x="2" y="8" width="4" height="2" fill="#94A3B8" />
          <rect x="2" y="8" width="1" height="1" fill="#0F172A" />
          {/* Bared Fangs */}
          <rect x="2" y="10" width="1" height="1" fill="#FFFFFF" />
          <rect x="4" y="10" width="1" height="1" fill="#FFFFFF" />
          {/* Glowing Predator Eyes */}
          <rect x="6" y="7" width="2" height="1" fill={effectiveAttack ? '#EF4444' : '#38BDF8'} />
          <rect x="10" y="7" width="2" height="1" fill={effectiveAttack ? '#EF4444' : '#38BDF8'} />
          {/* Dark Mane & Muscular Body */}
          <rect x="9" y="8" width="5" height="4" fill="#1E293B" />
          <rect x="9" y="10" width="10" height="5" fill="#475569" />
          <rect x="10" y="11" width="8" height="3" fill="#64748B" />
          {/* Bristled Tail */}
          <rect x="20" y="7" width="2" height="4" fill="#64748B" />
          <rect x="21" y="6" width="1" height="2" fill="#CBD5E1" />
          {/* Legs & Claws */}
          <rect x={effectiveAttack ? '6' : '8'} y="15" width="3" height="6" fill="#334155" />
          <rect x="16" y="15" width="3" height="6" fill="#334155" />
          <rect x={effectiveAttack ? '5' : '7'} y="20" width="2" height="1" fill="#E2E8F0" />
          <rect x="15" y="20" width="2" height="1" fill="#E2E8F0" />
        </>
      )}

      {/* SKELETON: Horned Knight Helm, Dark Iron Plate, Shield & Bone Broadsword */}
      {monsterId === 'skeleton' && (
        <>
          {/* Outline */}
          <rect x="7" y="2" width="10" height="8" fill="#0F172A" />
          <rect x="6" y="10" width="12" height="8" fill="#0F172A" />
          <rect x="8" y="18" width="3" height="4" fill="#0F172A" />
          <rect x="13" y="18" width="3" height="4" fill="#0F172A" />
          {/* Horned Iron Helm */}
          <rect x="5" y="2" width="2" height="3" fill="#CBD5E1" />
          <rect x="17" y="2" width="2" height="3" fill="#CBD5E1" />
          <rect x="8" y="3" width="8" height="6" fill="#E2E8F0" />
          <rect x="7" y="3" width="10" height="2" fill="#4C1D95" />
          {/* Glowing Violet Eye Sockets */}
          <rect x="9" y="5" width="2" height="2" fill="#0F172A" />
          <rect x="13" y="5" width="2" height="2" fill="#0F172A" />
          <rect x="9" y="6" width="1" height="1" fill={effectiveAttack ? '#EF4444' : '#C084FC'} />
          <rect x="13" y="6" width="1" height="1" fill={effectiveAttack ? '#EF4444' : '#C084FC'} />
          {/* Jaw */}
          <rect x="9" y="8" width="6" height="1" fill="#94A3B8" />
          {/* Ribcage & Pauldrons */}
          <rect x="7" y="10" width="10" height="7" fill="#3B0764" />
          <rect x="9" y="10" width="6" height="6" fill="#CBD5E1" />
          <rect x="9" y="12" width="6" height="1" fill="#1E293B" />
          <rect x="9" y="14" width="6" height="1" fill="#1E293B" />
          {/* Heavy Shield (Right hand) */}
          <rect x="17" y="10" width="4" height="7" fill="#475569" />
          <rect x="18" y="11" width="2" height="5" fill="#A78BFA" />
          {/* Bone Broadsword (Left hand) */}
          <rect
            x={effectiveAttack ? '1' : '3'}
            y={effectiveAttack ? '4' : '6'}
            width="2"
            height="10"
            fill="#F8FAFC"
          />
          <rect
            x={effectiveAttack ? '0' : '2'}
            y={effectiveAttack ? '13' : '15'}
            width="4"
            height="1"
            fill="#A78BFA"
          />
          <rect
            x={effectiveAttack ? '1' : '3'}
            y={effectiveAttack ? '14' : '16'}
            width="2"
            height="2"
            fill="#475569"
          />
          {/* Bone Legs */}
          <rect x="9" y="18" width="2" height="3" fill="#E2E8F0" />
          <rect x="13" y="18" width="2" height="3" fill="#E2E8F0" />
        </>
      )}

      {/* FOREST GUARDIAN (BOSS): Massive Ancient Treant with Antlers, Glowing Runes & Heavy Root Fists */}
      {monsterId === 'forest_guardian' && (
        <>
          {/* Antler Crown & Outline */}
          <rect x="2" y="1" width="3" height="6" fill="#451A03" />
          <rect x="19" y="1" width="3" height="6" fill="#451A03" />
          <rect x="5" y="1" width="14" height="5" fill="#14532D" />
          <rect x="6" y="2" width="12" height="3" fill="#16A34A" />
          <rect x="8" y="2" width="8" height="2" fill="#4ADE80" />
          {/* Boss Bark Head */}
          <rect x="5" y="5" width="14" height="7" fill="#0F172A" />
          <rect x="6" y="6" width="12" height="5" fill="#5B3218" />
          <rect x="7" y="7" width="10" height="3" fill="#78350F" />
          {/* Blazing Amber / Red Boss Eyes */}
          <rect x="8" y="7" width="3" height="2" fill={effectiveAttack ? '#EF4444' : '#F5B82E'} />
          <rect x="13" y="7" width="3" height="2" fill={effectiveAttack ? '#EF4444' : '#F5B82E'} />
          <rect x="9" y="7" width="1" height="1" fill="#FFFFFF" />
          <rect x="14" y="7" width="1" height="1" fill="#FFFFFF" />
          {/* Massive Stone & Moss Pauldrons */}
          <rect x="1" y="9" width="5" height="8" fill="#064E3B" />
          <rect x="2" y="10" width="3" height="5" fill="#10B981" />
          <rect x="18" y="9" width="5" height="8" fill="#064E3B" />
          <rect x="19" y="10" width="3" height="5" fill="#10B981" />
          {/* Armored Torso & Glowing Golden Core Rune */}
          <rect x="5" y="11" width="14" height="7" fill="#0F172A" />
          <rect x="6" y="12" width="12" height="5" fill="#5B3218" />
          <rect x="9" y="12" width="6" height="5" fill="#047857" />
          <rect x="10" y="13" width="4" height="3" fill={effectiveAttack ? '#EF4444' : '#F5B82E'} />
          <rect x="11" y="14" width="2" height="1" fill="#FEF08A" />
          {/* Heavy Root Fists */}
          <rect x={effectiveAttack ? '0' : '1'} y={effectiveAttack ? '13' : '16'} width="4" height="4" fill="#451A03" />
          <rect x="19" y="16" width="4" height="4" fill="#451A03" />
          {/* Ancient Root Feet */}
          <rect x="5" y="18" width="5" height="4" fill="#451A03" />
          <rect x="14" y="18" width="5" height="4" fill="#451A03" />
          <rect x="6" y="18" width="3" height="2" fill="#10B981" />
          <rect x="15" y="18" width="3" height="2" fill="#10B981" />
        </>
      )}

      {/* Persistent Freeze Ice Cage Overlay */}
      {statusEffect === 'freeze' && !effectiveDead && (
        <>
          <rect x="2" y="3" width="20" height="18" fill="rgba(125,211,252,0.22)" stroke="#7DD3FC" strokeWidth="1" />
          <rect x="4" y="5" width="3" height="3" fill="#E0F2FE" opacity="0.7" />
          <rect x="17" y="14" width="3" height="3" fill="#E0F2FE" opacity="0.7" />
        </>
      )}
    </svg>
  );
}
