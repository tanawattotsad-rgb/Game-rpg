import type {ItemPixelIconType, QuestItemIconType} from '../../types/rpg';
import {QuestItemPixelSprite} from '../quest/QuestIconSprite';

const QUEST_ICON_SET = new Set<string>([
  'crest',
  'flask',
  'tome',
  'rune',
  'core',
  'map',
  'compass',
  'guardian_crest',
  'hunter_badge',
]);

interface ItemPixelSpriteProps {
  iconType: ItemPixelIconType;
  className?: string;
}

export function ItemPixelSprite({
  iconType,
  className = 'w-8 h-8',
}: ItemPixelSpriteProps) {
  if (QUEST_ICON_SET.has(iconType)) {
    return (
      <QuestItemPixelSprite
        iconType={iconType as QuestItemIconType}
        className={className}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {iconType === 'sword_iron' && (
        <>
          <rect x="11" y="2" width="3" height="3" fill="#E2E8F0" />
          <rect x="9" y="4" width="3" height="3" fill="#CBD5E1" />
          <rect x="7" y="6" width="3" height="3" fill="#94A3B8" />
          <rect x="5" y="8" width="3" height="2" fill="#F5B82E" />
          <rect x="6" y="10" width="2" height="2" fill="#F5B82E" />
          <rect x="3" y="11" width="3" height="2" fill="#78350F" />
          <rect x="2" y="12" width="2" height="2" fill="#D97706" />
        </>
      )}

      {iconType === 'staff_arcane' && (
        <>
          <rect x="10" y="1" width="4" height="4" fill="#38BDF8" />
          <rect x="11" y="2" width="2" height="2" fill="#E0F2FE" />
          <rect x="9" y="5" width="2" height="2" fill="#F5B82E" />
          <rect x="7" y="7" width="2" height="2" fill="#92400E" />
          <rect x="5" y="9" width="2" height="2" fill="#78350F" />
          <rect x="3" y="11" width="2" height="3" fill="#78350F" />
        </>
      )}

      {iconType === 'bow_wind' && (
        <>
          <rect x="5" y="1" width="4" height="2" fill="#92400E" />
          <rect x="9" y="3" width="2" height="3" fill="#2EE59D" />
          <rect x="10" y="6" width="2" height="4" fill="#B45309" />
          <rect x="9" y="10" width="2" height="3" fill="#2EE59D" />
          <rect x="5" y="13" width="4" height="2" fill="#92400E" />
          <rect x="5" y="3" width="1" height="10" fill="#E2E8F0" />
        </>
      )}

      {iconType === 'rod_dawn' && (
        <>
          <rect x="10" y="2" width="4" height="3" fill="#F5B82E" />
          <rect x="11" y="1" width="2" height="5" fill="#FEF08A" />
          <rect x="9" y="5" width="2" height="2" fill="#CBD5E1" />
          <rect x="7" y="7" width="2" height="2" fill="#38BDF8" />
          <rect x="5" y="9" width="2" height="2" fill="#92400E" />
          <rect x="3" y="11" width="2" height="3" fill="#78350F" />
        </>
      )}

      {iconType === 'helm_leather' && (
        <>
          <rect x="5" y="3" width="6" height="2" fill="#92400E" />
          <rect x="3" y="5" width="10" height="5" fill="#B45309" />
          <rect x="5" y="6" width="6" height="2" fill="#D97706" />
          <rect x="3" y="10" width="10" height="2" fill="#78350F" />
        </>
      )}

      {iconType === 'helm_knight' && (
        <>
          <rect x="6" y="1" width="4" height="2" fill="#EF4444" />
          <rect x="4" y="3" width="8" height="3" fill="#CBD5E1" />
          <rect x="3" y="6" width="10" height="5" fill="#94A3B8" />
          <rect x="5" y="7" width="6" height="2" fill="#0F172A" />
          <rect x="7" y="7" width="2" height="4" fill="#E2E8F0" />
          <rect x="4" y="11" width="8" height="2" fill="#64748B" />
        </>
      )}

      {iconType === 'helm_crown' && (
        <>
          <rect x="3" y="3" width="2" height="4" fill="#F5B82E" />
          <rect x="7" y="2" width="2" height="5" fill="#F5B82E" />
          <rect x="11" y="3" width="2" height="4" fill="#F5B82E" />
          <rect x="3" y="7" width="10" height="4" fill="#38BDF8" />
          <rect x="7" y="8" width="2" height="2" fill="#E0F2FE" />
          <rect x="3" y="11" width="10" height="2" fill="#F5B82E" />
        </>
      )}

      {iconType === 'armor_tunic' && (
        <>
          <rect x="4" y="2" width="3" height="2" fill="#1D4ED8" />
          <rect x="9" y="2" width="3" height="2" fill="#1D4ED8" />
          <rect x="2" y="4" width="12" height="4" fill="#2563EB" />
          <rect x="4" y="4" width="8" height="9" fill="#1E40AF" />
          <rect x="4" y="9" width="8" height="1" fill="#F5B82E" />
        </>
      )}

      {iconType === 'armor_scale' && (
        <>
          <rect x="4" y="2" width="3" height="2" fill="#CBD5E1" />
          <rect x="9" y="2" width="3" height="2" fill="#CBD5E1" />
          <rect x="2" y="4" width="12" height="4" fill="#94A3B8" />
          <rect x="4" y="4" width="8" height="9" fill="#64748B" />
          <rect x="5" y="6" width="2" height="2" fill="#E2E8F0" />
          <rect x="9" y="6" width="2" height="2" fill="#E2E8F0" />
          <rect x="4" y="9" width="8" height="1" fill="#F5B82E" />
        </>
      )}

      {iconType === 'armor_robe' && (
        <>
          <rect x="5" y="2" width="6" height="2" fill="#7C3AED" />
          <rect x="3" y="4" width="10" height="9" fill="#5B21B6" />
          <rect x="6" y="4" width="4" height="9" fill="#38BDF8" />
          <rect x="5" y="4" width="6" height="1" fill="#F5B82E" />
        </>
      )}

      {iconType === 'boots_leather' && (
        <>
          <rect x="3" y="4" width="4" height="7" fill="#92400E" />
          <rect x="3" y="10" width="6" height="3" fill="#78350F" />
          <rect x="9" y="4" width="4" height="7" fill="#B45309" />
          <rect x="9" y="10" width="5" height="3" fill="#92400E" />
        </>
      )}

      {iconType === 'boots_gale' && (
        <>
          <rect x="3" y="4" width="4" height="7" fill="#059669" />
          <rect x="2" y="5" width="2" height="2" fill="#E0F2FE" />
          <rect x="3" y="10" width="6" height="3" fill="#047857" />
          <rect x="9" y="4" width="4" height="7" fill="#10B981" />
          <rect x="9" y="10" width="5" height="3" fill="#059669" />
        </>
      )}

      {iconType === 'ring_stone' && (
        <>
          <rect x="5" y="2" width="6" height="3" fill="#2EE59D" />
          <rect x="7" y="3" width="2" height="1" fill="#A7F3D0" />
          <rect x="4" y="5" width="8" height="2" fill="#F5B82E" />
          <rect x="3" y="7" width="2" height="4" fill="#F5B82E" />
          <rect x="11" y="7" width="2" height="4" fill="#F5B82E" />
          <rect x="4" y="11" width="8" height="2" fill="#D97706" />
        </>
      )}

      {(iconType === 'potion_hp' || iconType === 'potion_hp_hi') && (
        <>
          <rect x="6" y="1" width="4" height="2" fill="#92400E" />
          <rect x="6" y="3" width="4" height="2" fill="#CBD5E1" />
          <rect x="4" y="5" width="8" height="3" fill="#EF4444" />
          <rect
            x="3"
            y="8"
            width="10"
            height="5"
            fill={iconType === 'potion_hp_hi' ? '#DC2626' : '#EF4444'}
          />
          <rect x="5" y="9" width="2" height="2" fill="#FECACA" />
          {iconType === 'potion_hp_hi' && (
            <rect x="8" y="6" width="3" height="1" fill="#F5B82E" />
          )}
          <rect x="4" y="13" width="8" height="1" fill="#991B1B" />
        </>
      )}

      {(iconType === 'potion_mp' || iconType === 'potion_mp_hi') && (
        <>
          <rect x="6" y="1" width="4" height="2" fill="#92400E" />
          <rect x="6" y="3" width="4" height="2" fill="#CBD5E1" />
          <rect x="4" y="5" width="8" height="3" fill="#38BDF8" />
          <rect
            x="3"
            y="8"
            width="10"
            height="5"
            fill={iconType === 'potion_mp_hi' ? '#2563EB' : '#0284C7'}
          />
          <rect x="5" y="9" width="2" height="2" fill="#BAE6FD" />
          {iconType === 'potion_mp_hi' && (
            <rect x="8" y="6" width="3" height="1" fill="#F5B82E" />
          )}
          <rect x="4" y="13" width="8" height="1" fill="#1E3A8A" />
        </>
      )}

      {iconType === 'sword_solar' && (
        <>
          <rect x="11" y="1" width="4" height="4" fill="#FDE047" />
          <rect x="9" y="3" width="4" height="4" fill="#F5B82E" />
          <rect x="7" y="5" width="4" height="4" fill="#EAB308" />
          <rect x="4" y="8" width="5" height="2" fill="#38BDF8" />
          <rect x="6" y="10" width="2" height="2" fill="#38BDF8" />
          <rect x="3" y="11" width="3" height="2" fill="#92400E" />
          <rect x="1" y="12" width="3" height="3" fill="#F5B82E" />
        </>
      )}

      {iconType === 'staff_celestial' && (
        <>
          <rect x="9" y="1" width="5" height="5" fill="#A78BFA" />
          <rect x="11" y="2" width="2" height="3" fill="#E0F2FE" />
          <rect x="8" y="5" width="3" height="2" fill="#F5B82E" />
          <rect x="7" y="7" width="2" height="2" fill="#38BDF8" />
          <rect x="5" y="9" width="2" height="2" fill="#6366F1" />
          <rect x="3" y="11" width="2" height="3" fill="#4338CA" />
        </>
      )}

      {iconType === 'bow_silver' && (
        <>
          <rect x="4" y="1" width="5" height="2" fill="#E2E8F0" />
          <rect x="9" y="2" width="2" height="4" fill="#38BDF8" />
          <rect x="10" y="6" width="2" height="4" fill="#CBD5E1" />
          <rect x="9" y="10" width="2" height="4" fill="#38BDF8" />
          <rect x="4" y="13" width="5" height="2" fill="#E2E8F0" />
          <rect x="4" y="3" width="1" height="10" fill="#BAE6FD" />
        </>
      )}

      {iconType === 'rod_seraph' && (
        <>
          <rect x="9" y="1" width="6" height="4" fill="#FDE68A" />
          <rect x="11" y="2" width="2" height="2" fill="#2EE59D" />
          <rect x="9" y="5" width="2" height="2" fill="#F5B82E" />
          <rect x="7" y="7" width="2" height="2" fill="#E2E8F0" />
          <rect x="5" y="9" width="2" height="2" fill="#F5B82E" />
          <rect x="3" y="11" width="2" height="3" fill="#92400E" />
        </>
      )}

      {iconType === 'amulet_brass' && (
        <>
          <rect x="6" y="2" width="4" height="2" fill="#F5B82E" />
          <rect x="4" y="4" width="8" height="2" fill="#D97706" />
          <rect x="4" y="6" width="8" height="6" fill="#F5B82E" />
          <rect x="6" y="7" width="4" height="4" fill="#38BDF8" />
          <rect x="7" y="8" width="2" height="2" fill="#E0F2FE" />
          <rect x="5" y="12" width="6" height="2" fill="#B45309" />
        </>
      )}

      {iconType === 'forge_stone' && (
        <>
          {/* Rough Forged Ember Ore Chunk */}
          <rect x="4" y="3" width="8" height="2" fill="#78716C" />
          <rect x="3" y="5" width="10" height="6" fill="#57534E" />
          <rect x="4" y="11" width="8" height="2" fill="#44403C" />
          <rect x="5" y="5" width="4" height="2" fill="#A8A29E" />
          {/* Molten Forge Core Veins */}
          <rect x="6" y="6" width="4" height="4" fill="#EA580C" />
          <rect x="7" y="7" width="3" height="2" fill="#F97316" />
          <rect x="8" y="7" width="1" height="2" fill="#FDE047" />
          <rect x="11" y="4" width="1" height="1" fill="#FDE047" />
        </>
      )}

      {iconType === 'star_crystal' && (
        <>
          {/* Faceted Starlight Crystal Shard */}
          <rect x="7" y="1" width="2" height="2" fill="#E0F2FE" />
          <rect x="6" y="3" width="4" height="2" fill="#38BDF8" />
          <rect x="4" y="5" width="8" height="5" fill="#6366F1" />
          <rect x="5" y="4" width="2" height="5" fill="#7DD3FC" />
          <rect x="9" y="5" width="2" height="4" fill="#A78BFA" />
          <rect x="7" y="6" width="2" height="3" fill="#FEF08A" />
          <rect x="5" y="10" width="6" height="2" fill="#4338CA" />
          <rect x="6" y="12" width="4" height="2" fill="#312E81" />
          <rect x="2" y="4" width="1" height="1" fill="#FDE047" />
          <rect x="13" y="6" width="1" height="1" fill="#FDE047" />
        </>
      )}
    </svg>
  );
}

