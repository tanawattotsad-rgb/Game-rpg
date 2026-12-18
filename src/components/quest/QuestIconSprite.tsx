import type {QuestItemIconType} from '../../types/rpg';

interface QuestItemPixelSpriteProps {
  iconType: QuestItemIconType;
  className?: string;
}

export function QuestItemPixelSprite({
  iconType,
  className = 'w-8 h-8',
}: QuestItemPixelSpriteProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {iconType === 'crest' && (
        <>
          <rect x="3" y="2" width="10" height="8" fill="#B45309" />
          <rect x="4" y="3" width="8" height="7" fill="#F5B82E" />
          <rect x="5" y="10" width="6" height="2" fill="#F5B82E" />
          <rect x="7" y="12" width="2" height="2" fill="#D97706" />
          <rect x="7" y="4" width="2" height="5" fill="#FEF3C7" />
          <rect x="5" y="6" width="6" height="1" fill="#FEF3C7" />
        </>
      )}

      {iconType === 'flask' && (
        <>
          <rect x="6" y="1" width="4" height="2" fill="#92400E" />
          <rect x="7" y="3" width="2" height="2" fill="#BAE6FD" />
          <rect x="5" y="5" width="6" height="2" fill="#38BDF8" />
          <rect x="3" y="7" width="10" height="6" fill="#0EA5E9" />
          <rect x="4" y="8" width="8" height="4" fill="#2EE59D" />
          <rect x="5" y="9" width="2" height="2" fill="#A7F3D0" />
          <rect x="4" y="13" width="8" height="1" fill="#0369A1" />
        </>
      )}

      {iconType === 'tome' && (
        <>
          <rect x="3" y="2" width="10" height="12" fill="#4C1D95" />
          <rect x="4" y="3" width="8" height="10" fill="#7C3AED" />
          <rect x="3" y="2" width="2" height="12" fill="#F5B82E" />
          <rect x="6" y="5" width="5" height="2" fill="#FEF08A" />
          <rect x="6" y="8" width="4" height="1" fill="#DDD6FE" />
          <rect x="6" y="10" width="4" height="1" fill="#DDD6FE" />
        </>
      )}

      {iconType === 'rune' && (
        <>
          <rect x="4" y="2" width="8" height="12" fill="#475569" />
          <rect x="5" y="3" width="6" height="10" fill="#1E293B" />
          <rect x="7" y="4" width="2" height="8" fill="#F5B82E" />
          <rect x="5" y="6" width="6" height="2" fill="#F5B82E" />
          <rect x="6" y="5" width="4" height="1" fill="#FEF08A" />
        </>
      )}

      {iconType === 'core' && (
        <>
          <rect x="6" y="1" width="4" height="2" fill="#DDD6FE" />
          <rect x="4" y="3" width="8" height="3" fill="#A78BFA" />
          <rect x="2" y="6" width="12" height="4" fill="#7C3AED" />
          <rect x="4" y="10" width="8" height="3" fill="#6D28D9" />
          <rect x="6" y="13" width="4" height="2" fill="#4C1D95" />
          <rect x="6" y="6" width="4" height="4" fill="#38BDF8" />
          <rect x="7" y="7" width="2" height="2" fill="#E0F2FE" />
        </>
      )}

      {iconType === 'map' && (
        <>
          <rect x="2" y="3" width="12" height="10" fill="#D97706" />
          <rect x="3" y="4" width="10" height="8" fill="#FEF3C7" />
          <rect x="4" y="6" width="3" height="2" fill="#2EE59D" />
          <rect x="8" y="8" width="3" height="2" fill="#38BDF8" />
          <rect x="7" y="6" width="2" height="2" fill="#EF4444" />
        </>
      )}

      {iconType === 'compass' && (
        <>
          <rect x="5" y="1" width="6" height="2" fill="#F5B82E" />
          <rect x="3" y="3" width="10" height="10" fill="#B45309" />
          <rect x="4" y="4" width="8" height="8" fill="#0F172A" />
          <rect x="7" y="5" width="2" height="3" fill="#EF4444" />
          <rect x="7" y="8" width="2" height="3" fill="#E2E8F0" />
          <rect x="7" y="7" width="2" height="2" fill="#F5B82E" />
        </>
      )}

      {iconType === 'guardian_crest' && (
        <>
          <rect x="5" y="1" width="6" height="2" fill="#F5B82E" />
          <rect x="3" y="3" width="10" height="9" fill="#065F46" />
          <rect x="4" y="4" width="8" height="7" fill="#10B981" />
          <rect x="6" y="5" width="4" height="5" fill="#A7F3D0" />
          <rect x="7" y="6" width="2" height="3" fill="#F5B82E" />
          <rect x="6" y="12" width="4" height="2" fill="#047857" />
        </>
      )}

      {iconType === 'hunter_badge' && (
        <>
          <rect x="4" y="2" width="8" height="8" fill="#7C2D12" />
          <rect x="5" y="3" width="6" height="6" fill="#EA580C" />
          <rect x="6" y="10" width="4" height="3" fill="#F5B82E" />
          <rect x="6" y="4" width="4" height="4" fill="#FEF3C7" />
          <rect x="7" y="5" width="2" height="2" fill="#EF4444" />
        </>
      )}
    </svg>
  );
}

export function PixelCoinIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="5" y="2" width="6" height="12" fill="#B45309" />
      <rect x="3" y="4" width="10" height="8" fill="#D97706" />
      <rect x="4" y="3" width="8" height="10" fill="#F5B82E" />
      <rect x="7" y="5" width="2" height="6" fill="#FEF3C7" />
    </svg>
  );
}

export function PixelQuestScrollIcon({className = 'w-5 h-5'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="3" y="2" width="10" height="2" fill="#D97706" />
      <rect x="4" y="4" width="8" height="8" fill="#FEF3C7" />
      <rect x="3" y="12" width="10" height="2" fill="#D97706" />
      <rect x="6" y="5" width="4" height="1" fill="#92400E" />
      <rect x="6" y="7" width="5" height="1" fill="#92400E" />
      <rect x="6" y="9" width="3" height="1" fill="#B45309" />
    </svg>
  );
}
