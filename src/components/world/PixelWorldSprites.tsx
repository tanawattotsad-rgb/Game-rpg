import type {CSSProperties} from 'react';
import type {CharacterClassId, Direction, NpcId, TileType} from '../../types/rpg';

export type CharacterAnimState = 'idle' | 'walk' | 'attack' | 'skill' | 'hit' | 'death';

interface TileSpriteProps {
  type: TileType;
  waterFrame: 0 | 1 | 2;
  variant?: 0 | 1 | 2 | 3;
}

/**
 * High-detail 16x16 top-down Fantasy Pixel Art map tiles with deterministic variants
 * and 3-frame flowing river animation. Zero blurring, strict crispEdges pixel grid.
 */
export function WorldTileSprite({type, waterFrame, variant = 0}: TileSpriteProps) {
  switch (type) {
    case 'grass':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#358546" />
          {/* Subtle value variation dither patches */}
          {variant === 0 && (
            <>
              <rect x="0" y="0" width="8" height="7" fill="#3A8F4B" />
              <rect x="8" y="9" width="8" height="7" fill="#317D41" />
              <rect x="2" y="3" width="1" height="2" fill="#52BA60" />
              <rect x="3" y="4" width="1" height="1" fill="#276634" />
              <rect x="11" y="2" width="1" height="2" fill="#52BA60" />
              <rect x="12" y="10" width="1" height="2" fill="#52BA60" />
              <rect x="13" y="11" width="1" height="1" fill="#276634" />
              <rect x="5" y="12" width="1" height="2" fill="#46A654" />
              <rect x="6" y="13" width="1" height="1" fill="#276634" />
            </>
          )}
          {variant === 1 && (
            <>
              <rect x="6" y="0" width="10" height="8" fill="#3B914D" />
              <rect x="0" y="10" width="6" height="6" fill="#307A40" />
              <rect x="3" y="6" width="2" height="1" fill="#57C466" />
              <rect x="3" y="7" width="1" height="1" fill="#276634" />
              <rect x="10" y="4" width="1" height="2" fill="#57C466" />
              <rect x="9" y="5" width="1" height="1" fill="#276634" />
              <rect x="12" y="12" width="2" height="1" fill="#49AD58" />
              <rect x="7" y="11" width="1" height="1" fill="#276634" />
              <rect x="8" y="10" width="1" height="2" fill="#57C466" />
            </>
          )}
          {variant === 2 && (
            <>
              <rect x="0" y="8" width="9" height="8" fill="#3B914D" />
              <rect x="1" y="2" width="1" height="2" fill="#49AD58" />
              <rect x="2" y="3" width="1" height="1" fill="#276634" />
              {/* Tiny pebble accent */}
              <rect x="11" y="6" width="2" height="1" fill="#64748B" />
              <rect x="11" y="7" width="2" height="1" fill="#334155" />
              <rect x="4" y="11" width="1" height="2" fill="#57C466" />
              <rect x="5" y="10" width="1" height="3" fill="#49AD58" />
              <rect x="6" y="12" width="1" height="1" fill="#276634" />
            </>
          )}
          {variant === 3 && (
            <>
              <rect x="0" y="0" width="16" height="5" fill="#3B914D" />
              <rect x="3" y="2" width="1" height="2" fill="#57C466" />
              <rect x="8" y="6" width="1" height="2" fill="#52BA60" />
              <rect x="9" y="7" width="1" height="1" fill="#276634" />
              {/* Small clover patch */}
              <rect x="12" y="10" width="1" height="1" fill="#63D172" />
              <rect x="13" y="11" width="1" height="1" fill="#63D172" />
              <rect x="11" y="11" width="1" height="1" fill="#46A654" />
              <rect x="2" y="12" width="1" height="2" fill="#49AD58" />
              <rect x="3" y="13" width="1" height="1" fill="#276634" />
            </>
          )}
        </svg>
      );

    case 'flower':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#358546" />
          <rect x="0" y="0" width="9" height="8" fill="#3B914D" />
          <rect x="2" y="11" width="1" height="2" fill="#52BA60" />
          <rect x="13" y="2" width="1" height="2" fill="#52BA60" />
          <rect x="6" y="13" width="1" height="1" fill="#276634" />
          {/* Golden blossom */}
          <rect x="4" y="7" width="1" height="2" fill="#1F592C" />
          <rect x="3" y="4" width="3" height="3" fill="#F5B82E" />
          <rect x="4" y="3" width="1" height="1" fill="#FDE68A" />
          <rect x="4" y="5" width="1" height="1" fill="#FFFBEB" />
          {/* Sky blossom */}
          <rect x="11" y="12" width="1" height="2" fill="#1F592C" />
          <rect x="10" y="9" width="3" height="3" fill="#38BDF8" />
          <rect x="11" y="10" width="1" height="1" fill="#F0F9FF" />
          {/* Coral bud */}
          {variant % 2 === 0 ? (
            <>
              <rect x="11" y="4" width="2" height="2" fill="#FB7185" />
              <rect x="11" y="4" width="1" height="1" fill="#FFE4E6" />
            </>
          ) : (
            <>
              <rect x="4" y="11" width="2" height="2" fill="#C084FC" />
              <rect x="4" y="11" width="1" height="1" fill="#F3E8FF" />
            </>
          )}
        </svg>
      );

    case 'road':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#9E7446" />
          {/* Warm cobblestone paving */}
          <rect x="1" y="1" width="6" height="6" fill="#CFA574" />
          <rect x="1" y="1" width="5" height="1" fill="#E3C196" />
          <rect x="8" y="1" width="7" height="5" fill="#BE905E" />
          <rect x="8" y="1" width="6" height="1" fill="#D6B083" />
          <rect x="1" y="8" width="5" height="7" fill="#BC8D5B" />
          <rect x="1" y="8" width="4" height="1" fill="#D5AE7E" />
          <rect x="7" y="7" width="8" height="8" fill="#CFA574" />
          <rect x="7" y="7" width="7" height="1" fill="#E3C196" />
          {/* Pebbles & mortar wear */}
          {variant % 2 === 0 ? (
            <>
              <rect x="4" y="4" width="1" height="1" fill="#B58654" />
              <rect x="11" y="11" width="2" height="1" fill="#B58654" />
              <rect x="10" y="3" width="1" height="1" fill="#9B6F41" />
            </>
          ) : (
            <>
              <rect x="2" y="12" width="2" height="1" fill="#9B6F41" />
              <rect x="12" y="9" width="1" height="1" fill="#E3C196" />
              <rect x="5" y="2" width="1" height="1" fill="#B58654" />
            </>
          )}
          <rect x="0" y="0" width="1" height="16" fill="#8C643A" />
          <rect x="0" y="15" width="16" height="1" fill="#825B33" />
        </svg>
      );

    case 'water':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#1860B8" />
          {/* Shaded riverbanks & subtle foam edge */}
          <rect x="0" y="0" width="2" height="16" fill="#124A91" />
          <rect x="2" y="0" width="1" height="16" fill="#3B82F6" />
          <rect x="14" y="0" width="2" height="16" fill="#124A91" />
          <rect x="13" y="0" width="1" height="16" fill="#3B82F6" />
          {/* Deeper current band */}
          <rect x="5" y="0" width="6" height="16" fill="#1556A6" />
          {/* 3-Frame Flowing Ripple Highlights */}
          {waterFrame === 0 && (
            <>
              <rect x="4" y="2" width="4" height="1" fill="#38BDF8" />
              <rect x="9" y="6" width="3" height="1" fill="#7DD3FC" />
              <rect x="5" y="10" width="5" height="1" fill="#38BDF8" />
              <rect x="7" y="14" width="3" height="1" fill="#BAE6FD" />
              <rect x="3" y="7" width="1" height="1" fill="#93C5FD" />
            </>
          )}
          {waterFrame === 1 && (
            <>
              <rect x="6" y="4" width="4" height="1" fill="#7DD3FC" />
              <rect x="4" y="8" width="4" height="1" fill="#38BDF8" />
              <rect x="8" y="12" width="4" height="1" fill="#7DD3FC" />
              <rect x="5" y="1" width="3" height="1" fill="#BAE6FD" />
              <rect x="11" y="9" width="1" height="1" fill="#93C5FD" />
            </>
          )}
          {waterFrame === 2 && (
            <>
              <rect x="5" y="3" width="5" height="1" fill="#BAE6FD" />
              <rect x="8" y="7" width="4" height="1" fill="#38BDF8" />
              <rect x="4" y="11" width="4" height="1" fill="#7DD3FC" />
              <rect x="6" y="15" width="4" height="1" fill="#38BDF8" />
              <rect x="3" y="13" width="1" height="1" fill="#93C5FD" />
            </>
          )}
        </svg>
      );

    case 'bridge':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          {/* Flowing river edge beneath */}
          <rect width="16" height="16" fill="#1860B8" />
          <rect x="0" y="15" width="16" height="1" fill="#124A91" />
          {/* Guard rails & drop shadow */}
          <rect x="0" y="0" width="16" height="2" fill="#472611" />
          <rect x="0" y="1" width="16" height="1" fill="#7A4420" />
          <rect x="0" y="13" width="16" height="2" fill="#472611" />
          <rect x="0" y="14" width="16" height="1" fill="#633619" />
          {/* Wooden planks with wood grain */}
          <rect x="0" y="2" width="16" height="11" fill="#8C522B" />
          <rect x="0" y="3" width="3" height="9" fill="#B57444" />
          <rect x="1" y="5" width="1" height="4" fill="#9B5E34" />
          <rect x="4" y="3" width="3" height="9" fill="#9E6036" />
          <rect x="8" y="3" width="3" height="9" fill="#B57444" />
          <rect x="9" y="6" width="1" height="3" fill="#9B5E34" />
          <rect x="12" y="3" width="3" height="9" fill="#9E6036" />
          {/* Rope & brass corner posts */}
          <rect x="2" y="0" width="2" height="3" fill="#D97706" />
          <rect x="2" y="0" width="1" height="1" fill="#FDE68A" />
          <rect x="12" y="0" width="2" height="3" fill="#D97706" />
          <rect x="12" y="0" width="1" height="1" fill="#FDE68A" />
          <rect x="2" y="12" width="2" height="3" fill="#D97706" />
          <rect x="2" y="12" width="1" height="1" fill="#FDE68A" />
          <rect x="12" y="12" width="2" height="3" fill="#D97706" />
          <rect x="12" y="12" width="1" height="1" fill="#FDE68A" />
          {/* Iron plank rivets */}
          <rect x="1" y="3" width="1" height="1" fill="#334155" />
          <rect x="1" y="11" width="1" height="1" fill="#334155" />
          <rect x="9" y="3" width="1" height="1" fill="#334155" />
          <rect x="9" y="11" width="1" height="1" fill="#334155" />
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#358546" />
          {/* Wide soft contact shadow */}
          <rect x="2" y="12" width="12" height="3" fill="#1F512A" />
          <rect x="3" y="14" width="10" height="1" fill="#173E20" />
          {/* Bark trunk */}
          <rect x="6" y="10" width="4" height="4" fill="#593219" />
          <rect x="7" y="10" width="2" height="4" fill="#7D4A29" />
          <rect x="7" y="11" width="1" height="2" fill="#9A5D36" />
          {/* Layered pixel canopy with subtle sway */}
          <g className="world-tree-sway">
            <rect x="3" y="2" width="10" height="8" fill="#134E2E" />
            <rect x="2" y="4" width="12" height="6" fill="#134E2E" />
            <rect x="4" y="1" width="8" height="2" fill="#1B6B3D" />
            <rect x="3" y="3" width="10" height="6" fill="#1E7543" />
            <rect x="4" y="2" width="7" height="4" fill="#2A9151" />
            <rect x="5" y="2" width="4" height="2" fill="#46B868" />
            {/* Leaf specular accents */}
            <rect x="6" y="3" width="1" height="1" fill="#86EFAC" />
            <rect x="10" y="5" width="2" height="2" fill="#2A9151" />
            <rect x="3" y="7" width="2" height="2" fill="#165C35" />
            {variant % 2 === 0 && <rect x="11" y="6" width="1" height="1" fill="#FDE047" />}
          </g>
        </svg>
      );

    case 'house_roof':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#8A2424" />
          {/* Layered slate-crimson shingle rows */}
          <rect x="0" y="0" width="16" height="2" fill="#A63232" />
          <rect x="0" y="3" width="16" height="1" fill="#631616" />
          <rect x="0" y="4" width="16" height="3" fill="#B83B3B" />
          <rect x="0" y="7" width="16" height="1" fill="#631616" />
          <rect x="0" y="8" width="16" height="3" fill="#A63232" />
          <rect x="0" y="11" width="16" height="1" fill="#631616" />
          <rect x="0" y="12" width="16" height="2" fill="#B83B3B" />
          {/* Vertical tile joints */}
          <rect x="3" y="0" width="1" height="3" fill="#701A1A" />
          <rect x="10" y="0" width="1" height="3" fill="#701A1A" />
          <rect x="6" y="4" width="1" height="3" fill="#701A1A" />
          <rect x="13" y="4" width="1" height="3" fill="#701A1A" />
          <rect x="2" y="8" width="1" height="3" fill="#701A1A" />
          <rect x="9" y="8" width="1" height="3" fill="#701A1A" />
          {/* Gold cornice trim & eave highlight */}
          <rect x="0" y="14" width="16" height="1" fill="#F5B82E" />
          <rect x="0" y="15" width="16" height="1" fill="#7A520B" />
        </svg>
      );

    case 'house_wall':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#E3D4B8" />
          {/* Warm plaster shading */}
          <rect x="2" y="2" width="12" height="2" fill="#D4C2A3" />
          <rect x="2" y="12" width="12" height="2" fill="#C9B493" />
          {/* Timber framing */}
          <rect x="0" y="0" width="16" height="2" fill="#5E381E" />
          <rect x="0" y="14" width="16" height="2" fill="#472914" />
          <rect x="0" y="0" width="2" height="16" fill="#5E381E" />
          <rect x="14" y="0" width="2" height="16" fill="#5E381E" />
          {/* Warm glowing cottage window */}
          <rect x="4" y="4" width="8" height="7" fill="#3B2314" />
          <rect x="5" y="5" width="6" height="5" fill="#FACC15" />
          <rect x="6" y="5" width="4" height="2" fill="#FEF08A" />
          <rect x="7" y="5" width="2" height="5" fill="#3B2314" />
          <rect x="5" y="7" width="6" height="1" fill="#3B2314" />
          {/* Window sill */}
          <rect x="3" y="11" width="10" height="1" fill="#7D4927" />
        </svg>
      );

    case 'house_door':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#E3D4B8" />
          <rect x="0" y="0" width="16" height="2" fill="#5E381E" />
          <rect x="0" y="0" width="2" height="16" fill="#5E381E" />
          <rect x="14" y="0" width="2" height="16" fill="#5E381E" />
          {/* Arched oak door frame */}
          <rect x="3" y="3" width="10" height="12" fill="#3B2110" />
          <rect x="4" y="4" width="8" height="11" fill="#754322" />
          <rect x="5" y="5" width="2" height="9" fill="#8C522B" />
          <rect x="9" y="5" width="2" height="9" fill="#8C522B" />
          <rect x="4" y="9" width="8" height="1" fill="#4A2A15" />
          {/* Brass handle */}
          <rect x="10" y="10" width="1" height="2" fill="#F5B82E" />
          <rect x="10" y="10" width="1" height="1" fill="#FEF08A" />
          {/* Warm porch lantern */}
          <rect x="12" y="4" width="2" height="2" fill="#FACC15" />
          {/* Stone doorstep */}
          <rect x="2" y="14" width="12" height="2" fill="#94A3B8" />
          <rect x="3" y="14" width="10" height="1" fill="#CBD5E1" />
        </svg>
      );
  }
}

interface TopDownPlayerSpriteProps {
  classId: CharacterClassId;
  direction: Direction;
  walkFrame: 0 | 1;
  animState?: CharacterAnimState;
  showShadow?: boolean;
}

/**
 * High-detail 24x24 Fantasy Pixel Art Character Sprites for Warrior, Mage, Archer, Healer.
 * Supports true 4-direction facing (up back-view, down front-view, left/right side profile)
 * and all 8 animation states (idle, walk U/D/L/R, attack, hit, death).
 */
export function TopDownPlayerSprite({
  classId,
  direction,
  walkFrame,
  animState = 'idle',
  showShadow = true,
}: TopDownPlayerSpriteProps) {
  const isLeft = direction === 'left';
  const facingUp = direction === 'up';
  const isSide = direction === 'left' || direction === 'right';
  const isAttacking = animState === 'attack';
  const isSkill = animState === 'skill';
  const isAction = isAttacking || isSkill;
  const isHit = animState === 'hit';
  const isDead = animState === 'death';

  const leftFootY = animState === 'walk' ? (walkFrame === 0 ? 19 : 18) : 19;
  const rightFootY = animState === 'walk' ? (walkFrame === 0 ? 18 : 19) : 19;
  const weaponBob = isSkill ? -3 : isAttacking ? -2 : animState === 'walk' && walkFrame === 1 ? -1 : 0;
  const stateClass = isDead
    ? 'player-anim-death'
    : isHit
      ? 'player-anim-hit'
      : isSkill
        ? 'player-anim-skill'
        : isAttacking
          ? 'player-anim-attack'
          : '';
  const motionVars = {
    '--facing-dir': isLeft ? -1 : 1,
    '--hit-dir': isLeft ? 1 : -1,
  } as CSSProperties;

  return (
    <div
      className={`relative w-full h-full ${stateClass}`}
      style={motionVars}
      data-class-id={classId}
      data-anim-state={animState}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-full h-full block"
        style={{
          transform: isLeft ? 'scaleX(-1)' : undefined,
        }}
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {/* Crisp contact drop shadow (disabled inside world map where separate grounded shadow is used) */}
        {showShadow && (
          <>
            <rect x="6" y="20" width="12" height="3" fill="rgba(6, 9, 20, 0.5)" />
            <rect x="8" y="21" width="8" height="1" fill="rgba(6, 9, 20, 0.35)" />
          </>
        )}

        {classId === 'warrior' && (
          <>
            {/* Flowing Crimson Cape (visible behind & full on back view) */}
            {facingUp ? (
              <>
                <rect x="6" y="10" width="12" height="9" fill="#991B1B" />
                <rect x="7" y="11" width="10" height="7" fill="#DC2626" />
                <rect x="8" y="11" width="3" height="6" fill="#EF4444" />
                <rect x="6" y="18" width="12" height="1" fill="#F5B82E" />
              </>
            ) : (
              <>
                <rect x="5" y="11" width="2" height="7" fill="#991B1B" />
                <rect x="17" y="11" width="2" height="6" fill="#B91C1C" />
              </>
            )}

            {/* Knight Helmet & Red Plume Outline */}
            <rect x="9" y="1" width="6" height="3" fill="#0F172A" />
            <rect x="10" y="2" width="4" height="2" fill="#EF4444" />
            <rect x="11" y="2" width="2" height="1" fill="#FCA5A5" />
            <rect x="6" y="3" width="12" height="7" fill="#0F172A" />
            <rect x="7" y="4" width="10" height="5" fill="#2563EB" />
            <rect x="8" y="4" width="8" height="2" fill="#60A5FA" />
            <rect x="7" y="6" width="10" height="1" fill="#F5B82E" />

            {/* Face (front/side only) */}
            {!facingUp && (
              <>
                <rect x={isSide ? 9 : 8} y="7" width={isSide ? 7 : 8} height="3" fill="#FDBA74" />
                <rect x={isSide ? 13 : 9} y="8" width="1" height="1" fill="#0F172A" />
                {!isSide && <rect x="14" y="8" width="1" height="1" fill="#0F172A" />}
                <rect x={isSide ? 14 : 11} y="9" width="2" height="1" fill="#FB923C" />
              </>
            )}

            {/* Steel Armor & Gold Pauldrons */}
            <rect x="5" y="10" width="14" height="9" fill="#0F172A" />
            <rect x="5" y="10" width="4" height="3" fill="#F5B82E" />
            <rect x="15" y="10" width="4" height="3" fill="#F5B82E" />
            <rect x="6" y="10" width="2" height="1" fill="#FEF08A" />
            <rect x="16" y="10" width="2" height="1" fill="#FEF08A" />
            <rect x="7" y="11" width="10" height="7" fill="#1D4ED8" />
            <rect x="8" y="11" width="8" height="3" fill="#3B82F6" />
            <rect x="10" y="12" width="4" height="2" fill="#93C5FD" />
            <rect x="7" y="15" width="10" height="2" fill="#78350F" />
            <rect x="10" y="15" width="4" height="2" fill="#F5B82E" />

            {/* Knight Kite Shield (left) */}
            {!isSide && (
              <>
                <rect x="3" y="11" width="4" height="7" fill="#0F172A" />
                <rect x="4" y="12" width="2" height="5" fill="#F5B82E" />
                <rect x="4" y="13" width="2" height="2" fill="#38BDF8" />
              </>
            )}

            {/* Broadsword (swings forward on Attack, raised crest cleave on Skill) */}
            <g
              transform={
                isSkill
                  ? 'translate(2, -3) rotate(-28 19 14)'
                  : isAttacking
                    ? 'translate(3, -1) rotate(32 19 14)'
                    : `translate(0, ${weaponBob})`
              }
            >
              <rect x="18" y="4" width="3" height="10" fill="#0F172A" />
              <rect x="19" y="5" width="1" height="8" fill="#F1F5F9" />
              <rect x="20" y="6" width="1" height="7" fill="#94A3B8" />
              <rect x="17" y="13" width="5" height="2" fill="#F5B82E" />
              <rect x="19" y="15" width="1" height="3" fill="#78350F" />
            </g>

            {/* Armored Greaves / Boots */}
            <rect x="7" y={leftFootY} width="4" height="3" fill="#0F172A" />
            <rect x="8" y={leftFootY} width="2" height="2" fill="#475569" />
            <rect x="13" y={rightFootY} width="4" height="3" fill="#0F172A" />
            <rect x="14" y={rightFootY} width="2" height="2" fill="#475569" />
          </>
        )}

        {classId === 'mage' && (
          <>
            {/* Pointed Wizard Hat with Gold Band */}
            <rect x="10" y="0" width="4" height="3" fill="#0F172A" />
            <rect x="11" y="1" width="2" height="2" fill="#4338CA" />
            <rect x="8" y="2" width="8" height="3" fill="#0F172A" />
            <rect x="9" y="3" width="6" height="2" fill="#4F46E5" />
            <rect x="4" y="5" width="16" height="3" fill="#0F172A" />
            <rect x="5" y="6" width="14" height="1" fill="#312E81" />
            <rect x="7" y="5" width="10" height="1" fill="#F5B82E" />
            <rect x="11" y="5" width="2" height="1" fill="#38BDF8" />

            {/* Hair / Face */}
            {facingUp ? (
              <rect x="7" y="8" width="10" height="3" fill="#312E81" />
            ) : (
              <>
                <rect x="7" y="7" width="10" height="4" fill="#0F172A" />
                <rect x={isSide ? 9 : 8} y="8" width={isSide ? 7 : 8} height="3" fill="#FDBA74" />
                <rect x={isSide ? 13 : 9} y="9" width="1" height="1" fill="#0F172A" />
                {!isSide && <rect x="14" y="9" width="1" height="1" fill="#0F172A" />}
              </>
            )}

            {/* Indigo Astral Robe */}
            <rect x="5" y="11" width="14" height="8" fill="#0F172A" />
            <rect x="6" y="11" width="12" height="7" fill="#3730A3" />
            <rect x="7" y="12" width="10" height="5" fill="#4338CA" />
            <rect x="10" y="11" width="4" height="7" fill="#F5B82E" />
            <rect x="11" y="11" width="2" height="7" fill="#312E81" />
            <rect x="6" y="17" width="12" height="1" fill="#F5B82E" />

            {/* Arcane Rune Staff (thrust on Attack, lifted high on Skill) */}
            <g
              transform={
                isSkill
                  ? 'translate(1, -4) rotate(-14 19 14)'
                  : isAttacking
                    ? 'translate(3, -2) rotate(24 19 14)'
                    : `translate(0, ${weaponBob})`
              }
            >
              <rect x="18" y="3" width="4" height="5" fill="#0F172A" />
              <rect x="19" y="4" width="2" height="3" fill="#38BDF8" />
              <rect x="19" y="4" width="1" height="1" fill="#E0F2FE" />
              <rect x="19" y="8" width="2" height="11" fill="#78350F" />
              <rect x="20" y="8" width="1" height="11" fill="#5B3218" />
            </g>

            {/* Boots */}
            <rect x="8" y={leftFootY} width="3" height="3" fill="#0F172A" />
            <rect x="9" y={leftFootY} width="1" height="2" fill="#312E81" />
            <rect x="13" y={rightFootY} width="3" height="3" fill="#0F172A" />
            <rect x="14" y={rightFootY} width="1" height="2" fill="#312E81" />
          </>
        )}

        {classId === 'archer' && (
          <>
            {/* Quiver peeking behind shoulder (back or front) */}
            <rect x={facingUp ? 7 : 5} y="8" width="3" height="8" fill="#78350F" />
            <rect x={facingUp ? 7 : 5} y="7" width="1" height="2" fill="#E2E8F0" />
            <rect x={facingUp ? 9 : 7} y="7" width="1" height="2" fill="#F5B82E" />

            {/* Emerald Ranger Hood */}
            <rect x="6" y="2" width="12" height="7" fill="#0F172A" />
            <rect x="7" y="3" width="10" height="5" fill="#059669" />
            <rect x="8" y="3" width="7" height="2" fill="#10B981" />
            <rect x="10" y="2" width="4" height="1" fill="#34D399" />

            {/* Feather accent */}
            <rect x="16" y="2" width="2" height="3" fill="#F5B82E" />

            {/* Face or Hood back */}
            {facingUp ? (
              <rect x="7" y="7" width="10" height="3" fill="#047857" />
            ) : (
              <>
                <rect x={isSide ? 9 : 8} y="6" width={isSide ? 7 : 8} height="3" fill="#FDBA74" />
                <rect x={isSide ? 13 : 9} y="7" width="1" height="1" fill="#0F172A" />
                {!isSide && <rect x="14" y="7" width="1" height="1" fill="#0F172A" />}
              </>
            )}

            {/* Cloak & Leather Tunic */}
            <rect x="5" y="10" width="14" height="9" fill="#0F172A" />
            <rect x="6" y="10" width="12" height="8" fill="#047857" />
            <rect x="8" y="11" width="8" height="7" fill="#92400E" />
            <rect x="9" y="11" width="6" height="4" fill="#B45309" />
            <rect x="7" y="15" width="10" height="1" fill="#F5B82E" />

            {/* Astral Recurve Bow (draws taut on Skill) */}
            <g
              transform={
                isSkill
                  ? 'translate(3, -1) scale(1.08)'
                  : isAttacking
                    ? 'translate(2, -1) scale(1.05)'
                    : `translate(0, ${weaponBob})`
              }
            >
              <rect x="18" y="5" width="2" height="3" fill="#38BDF8" />
              <rect x="19" y="8" width="2" height="7" fill="#F5B82E" />
              <rect x="18" y="15" width="2" height="3" fill="#38BDF8" />
              <rect x="17" y="7" width="1" height="9" fill="#E2E8F0" />
            </g>

            {/* Boots */}
            <rect x="8" y={leftFootY} width="3" height="3" fill="#0F172A" />
            <rect x="9" y={leftFootY} width="1" height="2" fill="#78350F" />
            <rect x="13" y={rightFootY} width="3" height="3" fill="#0F172A" />
            <rect x="14" y={rightFootY} width="1" height="2" fill="#78350F" />
          </>
        )}

        {classId === 'healer' && (
          <>
            {/* Golden Halo */}
            <rect x="8" y="1" width="8" height="1" fill="#F5B82E" />
            <rect x="9" y="0" width="6" height="1" fill="#FEF08A" />

            {/* Blonde Hair & Circlet */}
            <rect x="6" y="3" width="12" height="7" fill="#0F172A" />
            <rect x="7" y="4" width="10" height="5" fill="#FDE047" />
            <rect x="8" y="4" width="8" height="1" fill="#FEF9C3" />
            <rect x="7" y="5" width="10" height="1" fill="#F5B82E" />

            {/* Face (front/side) */}
            {!facingUp && (
              <>
                <rect x={isSide ? 9 : 8} y="6" width={isSide ? 7 : 8} height="4" fill="#FED7AA" />
                <rect x={isSide ? 13 : 9} y="7" width="1" height="1" fill="#0F172A" />
                {!isSide && <rect x="14" y="7" width="1" height="1" fill="#0F172A" />}
                <rect x="8" y="8" width="1" height="1" fill="#FDA4AF" />
                {!isSide && <rect x="15" y="8" width="1" height="1" fill="#FDA4AF" />}
              </>
            )}

            {/* Ivory & Sky-Blue Priest Vestments */}
            <rect x="5" y="10" width="14" height="9" fill="#0F172A" />
            <rect x="6" y="10" width="12" height="8" fill="#F8FAFC" />
            <rect x="9" y="10" width="6" height="8" fill="#38BDF8" />
            <rect x="11" y="12" width="2" height="4" fill="#FEF08A" />
            <rect x="10" y="13" width="4" height="2" fill="#F5B82E" />
            <rect x="6" y="10" width="12" height="1" fill="#F5B82E" />
            <rect x="6" y="17" width="12" height="1" fill="#E0F2FE" />

            {/* Sun-Crystal Healing Staff (raises overhead on Skill) */}
            <g
              transform={
                isSkill
                  ? 'translate(1, -4) rotate(-12 19 14)'
                  : isAttacking
                    ? 'translate(2, -2) rotate(18 19 14)'
                    : `translate(0, ${weaponBob})`
              }
            >
              <rect x="18" y="3" width="4" height="5" fill="#0F172A" />
              <rect x="19" y="4" width="2" height="3" fill="#F5B82E" />
              <rect x="19" y="4" width="1" height="1" fill="#FEF9C3" />
              <rect x="19" y="8" width="2" height="11" fill="#92400E" />
            </g>

            {/* Boots */}
            <rect x="8" y={leftFootY} width="3" height="3" fill="#0F172A" />
            <rect x="9" y={leftFootY} width="1" height="2" fill="#0284C7" />
            <rect x="13" y={rightFootY} width="3" height="3" fill="#0F172A" />
            <rect x="14" y={rightFootY} width="1" height="2" fill="#0284C7" />
          </>
        )}
      </svg>

      {/* Attack Slash / Magic Burst Pixel Overlay */}
      {isAction && (
        <svg
          viewBox="0 0 24 24"
          className={`${isSkill ? 'skill-aura-burst' : 'slash-arc-sweep'} absolute inset-0 w-full h-full pointer-events-none`}
          style={{transform: isLeft ? 'scaleX(-1)' : undefined}}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {classId === 'warrior' && !isSkill && (
            <>
              <rect x="17" y="4" width="4" height="2" fill="#FEF08A" />
              <rect x="20" y="6" width="3" height="6" fill="#FFFFFF" />
              <rect x="19" y="12" width="3" height="4" fill="#F5B82E" />
            </>
          )}
          {classId === 'warrior' && isSkill && (
            <>
              <rect x="15" y="1" width="6" height="2" fill="#FEF08A" />
              <rect x="18" y="3" width="4" height="5" fill="#F5B82E" />
              <rect x="20" y="5" width="3" height="9" fill="#FFFFFF" />
              <rect x="16" y="13" width="6" height="3" fill="#F5B82E" />
            </>
          )}
          {classId === 'mage' && !isSkill && (
            <>
              <rect x="18" y="3" width="4" height="4" fill="#38BDF8" />
              <rect x="19" y="4" width="2" height="2" fill="#FFFFFF" />
              <rect x="16" y="7" width="2" height="2" fill="#BAE6FD" />
              <rect x="21" y="9" width="2" height="2" fill="#7DD3FC" />
            </>
          )}
          {classId === 'mage' && isSkill && (
            <>
              <rect x="16" y="0" width="6" height="2" fill="#38BDF8" />
              <rect x="18" y="2" width="4" height="4" fill="#FFFFFF" />
              <rect x="14" y="3" width="2" height="2" fill="#BAE6FD" />
              <rect x="22" y="4" width="2" height="2" fill="#F5B82E" />
              <rect x="16" y="6" width="2" height="2" fill="#7DD3FC" />
            </>
          )}
          {classId === 'archer' && !isSkill && (
            <>
              <rect x="15" y="10" width="8" height="2" fill="#BAE6FD" />
              <rect x="21" y="9" width="2" height="4" fill="#FFFFFF" />
            </>
          )}
          {classId === 'archer' && isSkill && (
            <>
              <rect x="14" y="9" width="9" height="4" fill="#38BDF8" />
              <rect x="16" y="10" width="7" height="2" fill="#FFFFFF" />
              <rect x="20" y="6" width="2" height="2" fill="#FEF08A" />
              <rect x="20" y="14" width="2" height="2" fill="#FEF08A" />
            </>
          )}
          {classId === 'healer' && !isSkill && (
            <>
              <rect x="18" y="2" width="2" height="6" fill="#FEF08A" />
              <rect x="16" y="4" width="6" height="2" fill="#F5B82E" />
              <rect x="18" y="4" width="2" height="2" fill="#FFFFFF" />
            </>
          )}
          {classId === 'healer' && isSkill && (
            <>
              <rect x="17" y="0" width="4" height="9" fill="#FEF08A" />
              <rect x="14" y="3" width="10" height="3" fill="#F5B82E" />
              <rect x="18" y="2" width="2" height="5" fill="#FFFFFF" />
              <rect x="5" y="1" width="14" height="1" fill="#FEF9C3" />
            </>
          )}
        </svg>
      )}

      {/* Crisp Compositor-Safe Hit Flash Overlay (no expensive CSS filter repaints) */}
      {isHit && !isDead && (
        <svg
          viewBox="0 0 24 24"
          className="absolute inset-0 w-full h-full pointer-events-none"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect x="6" y="4" width="12" height="14" fill="rgba(255, 250, 235, 0.36)" />
          <rect x="5" y="7" width="14" height="8" fill="rgba(251, 113, 133, 0.24)" />
        </svg>
      )}
    </div>
  );
}

interface TopDownNpcSpriteProps {
  npcId: NpcId;
  facing?: Direction;
  walkFrame?: 0 | 1;
  showShadow?: boolean;
}

/**
 * High-detail 24x24 Fantasy Pixel Art NPC Sprites (Elder, Merchant, Scholar, Quest Master, Blacksmith)
 */
export function TopDownNpcSprite({
  npcId,
  facing = 'down',
  walkFrame = 0,
  showShadow = true,
}: TopDownNpcSpriteProps) {
  const flipHorizontal = facing === 'left';
  const leftFootY = walkFrame === 1 ? 18 : 19;
  const rightFootY = walkFrame === 1 ? 19 : 18;

  return (
    <svg
      viewBox="0 0 24 24"
      className="w-full h-full block"
      style={{
        transform: flipHorizontal ? 'scaleX(-1)' : undefined,
      }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Contact shadow (disabled inside world map where separate grounded shadow is used) */}
      {showShadow && (
        <rect x="6" y="20" width="12" height="3" fill="rgba(6, 9, 20, 0.52)" />
      )}

      {npcId === 'elder' && (
        <>
          <rect x="6" y="2" width="12" height="7" fill="#0F172A" />
          <rect x="7" y="3" width="10" height="4" fill="#E2E8F0" />
          <rect x="6" y="5" width="12" height="1" fill="#F5B82E" />
          <rect x="8" y="6" width="8" height="4" fill="#FDBA74" />
          <rect x="9" y="7" width="1" height="1" fill="#0F172A" />
          <rect x="14" y="7" width="1" height="1" fill="#0F172A" />
          {/* Long White Sage Beard */}
          <rect x="8" y="9" width="8" height="5" fill="#F8FAFC" />
          <rect x="9" y="14" width="6" height="2" fill="#CBD5E1" />
          {/* Robe */}
          <rect x="5" y="11" width="14" height="8" fill="#0F172A" />
          <rect x="6" y="11" width="12" height="7" fill="#92400E" />
          <rect x="8" y="11" width="8" height="5" fill="#F8FAFC" />
          <rect x="6" y="17" width="12" height="1" fill="#F5B82E" />
          {/* Amber Orb Staff */}
          <rect x="19" y="4" width="3" height="4" fill="#0F172A" />
          <rect x="20" y="5" width="1" height="2" fill="#F5B82E" />
          <rect x="20" y="4" width="1" height="1" fill="#FEF08A" />
          <rect x="20" y="8" width="1" height="12" fill="#5B3218" />
          <rect x="8" y={leftFootY} width="3" height="3" fill="#451A03" />
          <rect x="13" y={rightFootY} width="3" height="3" fill="#451A03" />
        </>
      )}

      {npcId === 'merchant' && (
        <>
          {/* Crimson Merchant Beret */}
          <rect x="5" y="2" width="14" height="4" fill="#0F172A" />
          <rect x="6" y="3" width="12" height="2" fill="#DC2626" />
          <rect x="5" y="5" width="14" height="1" fill="#F5B82E" />
          {/* Face & Mustache */}
          <rect x="7" y="6" width="10" height="5" fill="#0F172A" />
          <rect x="8" y="6" width="8" height="4" fill="#FDBA74" />
          <rect x="9" y="7" width="1" height="1" fill="#0F172A" />
          <rect x="14" y="7" width="1" height="1" fill="#0F172A" />
          <rect x="9" y="9" width="6" height="1" fill="#78350F" />
          {/* Pack + Emerald & Gold Tunic */}
          <rect x="3" y="10" width="3" height="7" fill="#78350F" />
          <rect x="3" y="11" width="2" height="5" fill="#B45309" />
          <rect x="6" y="11" width="12" height="8" fill="#0F172A" />
          <rect x="7" y="11" width="10" height="7" fill="#059669" />
          <rect x="10" y="11" width="4" height="7" fill="#F59E0B" />
          <rect x="7" y="15" width="10" height="1" fill="#78350F" />
          {/* Golden Coin Pouch */}
          <rect x="18" y="12" width="3" height="4" fill="#0F172A" />
          <rect x="19" y="13" width="1" height="2" fill="#F5B82E" />
          <rect x="19" y="12" width="1" height="1" fill="#FEF08A" />
          <rect x="8" y={leftFootY} width="3" height="3" fill="#451A03" />
          <rect x="13" y={rightFootY} width="3" height="3" fill="#451A03" />
        </>
      )}

      {npcId === 'scholar' && (
        <>
          {/* Academic Mortar Cap & Tassel */}
          <rect x="4" y="2" width="16" height="2" fill="#0F172A" />
          <rect x="5" y="2" width="14" height="1" fill="#1E3A8A" />
          <rect x="7" y="3" width="10" height="3" fill="#1D4ED8" />
          <rect x="18" y="3" width="1" height="4" fill="#F5B82E" />
          {/* Face & Spectacles */}
          <rect x="7" y="6" width="10" height="4" fill="#FED7AA" />
          <rect x="8" y="7" width="3" height="2" fill="#38BDF8" />
          <rect x="13" y="7" width="3" height="2" fill="#38BDF8" />
          <rect x="11" y="7" width="2" height="1" fill="#1E293B" />
          {/* Navy & Cyan Robe */}
          <rect x="5" y="10" width="14" height="9" fill="#0F172A" />
          <rect x="6" y="11" width="12" height="7" fill="#1E40AF" />
          <rect x="9" y="11" width="6" height="7" fill="#38BDF8" />
          <rect x="6" y="11" width="12" height="1" fill="#F5B82E" />
          {/* Open Tome */}
          <rect x="18" y="11" width="4" height="5" fill="#0F172A" />
          <rect x="19" y="12" width="2" height="3" fill="#F8FAFC" />
          <rect x="20" y="12" width="1" height="3" fill="#CBD5E1" />
          <rect x="8" y={leftFootY} width="3" height="3" fill="#0F172A" />
          <rect x="13" y={rightFootY} width="3" height="3" fill="#0F172A" />
        </>
      )}

      {npcId === 'questmaster' && (
        <>
          {/* Guild Crest Cap & Violet Plume */}
          <rect x="9" y="0" width="6" height="3" fill="#A78BFA" />
          <rect x="6" y="3" width="12" height="4" fill="#0F172A" />
          <rect x="7" y="4" width="10" height="2" fill="#5B21B6" />
          <rect x="6" y="6" width="12" height="1" fill="#F5B82E" />
          {/* Face */}
          <rect x="7" y="7" width="10" height="4" fill="#FDBA74" />
          <rect x="9" y="8" width="1" height="1" fill="#0F172A" />
          <rect x="14" y="8" width="1" height="1" fill="#0F172A" />
          {/* Guild Coat & Gold Shoulder Guards */}
          <rect x="5" y="11" width="14" height="8" fill="#0F172A" />
          <rect x="5" y="11" width="3" height="3" fill="#F5B82E" />
          <rect x="16" y="11" width="3" height="3" fill="#F5B82E" />
          <rect x="7" y="11" width="10" height="7" fill="#5B21B6" />
          <rect x="10" y="11" width="4" height="7" fill="#7C3AED" />
          <rect x="7" y="15" width="10" height="1" fill="#F5B82E" />
          {/* Quest Scroll */}
          <rect x="18" y="11" width="4" height="6" fill="#0F172A" />
          <rect x="19" y="12" width="2" height="4" fill="#FEF3C7" />
          <rect x="19" y="13" width="2" height="1" fill="#F59E0B" />
          <rect x="8" y={leftFootY} width="3" height="3" fill="#1E1B4B" />
          <rect x="13" y={rightFootY} width="3" height="3" fill="#1E1B4B" />
        </>
      )}

      {npcId === 'blacksmith' && (
        <>
          {/* Ember Forge Bandana */}
          <rect x="6" y="2" width="12" height="4" fill="#0F172A" />
          <rect x="7" y="3" width="10" height="2" fill="#EA580C" />
          <rect x="6" y="5" width="12" height="1" fill="#F59E0B" />
          <rect x="18" y="4" width="2" height="2" fill="#C2410C" />
          {/* Face & Thick Beard */}
          <rect x="7" y="6" width="10" height="5" fill="#0F172A" />
          <rect x="8" y="6" width="8" height="3" fill="#FDBA74" />
          <rect x="9" y="7" width="1" height="1" fill="#0F172A" />
          <rect x="14" y="7" width="1" height="1" fill="#0F172A" />
          <rect x="8" y="9" width="8" height="3" fill="#451A03" />
          {/* Leather Apron */}
          <rect x="5" y="11" width="14" height="8" fill="#0F172A" />
          <rect x="6" y="11" width="12" height="7" fill="#9A3412" />
          <rect x="8" y="12" width="8" height="6" fill="#78350F" />
          <rect x="9" y="13" width="6" height="1" fill="#F59E0B" />
          {/* Forging Hammer & Ember Spark */}
          <rect x="18" y="5" width="5" height="4" fill="#0F172A" />
          <rect x="19" y="6" width="3" height="2" fill="#94A3B8" />
          <rect x="19" y="6" width="2" height="1" fill="#E2E8F0" />
          <rect x="20" y="9" width="1" height="9" fill="#78350F" />
          <rect x="21" y="3" width="1" height="1" fill="#FDE047" />
          <rect x="8" y={leftFootY} width="3" height="3" fill="#1C1917" />
          <rect x="13" y={rightFootY} width="3" height="3" fill="#1C1917" />
        </>
      )}

      {npcId === 'ranger' && (
        <>
          {/* Quiver peeking behind shoulder */}
          <rect x="3" y="8" width="3" height="7" fill="#451A03" />
          <rect x="3" y="7" width="1" height="2" fill="#E2E8F0" />
          <rect x="5" y="7" width="1" height="2" fill="#F5B82E" />
          {/* Forest Ranger Hood & Gold Feather */}
          <rect x="6" y="2" width="12" height="6" fill="#0F172A" />
          <rect x="7" y="3" width="10" height="4" fill="#065F46" />
          <rect x="8" y="3" width="7" height="2" fill="#10B981" />
          <rect x="16" y="2" width="2" height="3" fill="#F5B82E" />
          {/* Face */}
          <rect x="7" y="7" width="10" height="4" fill="#0F172A" />
          <rect x="8" y="7" width="8" height="3" fill="#FDBA74" />
          <rect x="9" y="8" width="1" height="1" fill="#0F172A" />
          <rect x="14" y="8" width="1" height="1" fill="#0F172A" />
          {/* Emerald Cloak & Leather Tunic */}
          <rect x="5" y="10" width="14" height="9" fill="#0F172A" />
          <rect x="6" y="10" width="12" height="8" fill="#047857" />
          <rect x="8" y="11" width="8" height="7" fill="#78350F" />
          <rect x="9" y="11" width="6" height="4" fill="#92400E" />
          <rect x="10" y="11" width="4" height="1" fill="#F5B82E" />
          <rect x="7" y="15" width="10" height="1" fill="#10B981" />
          {/* Wooden Recurve Bow */}
          <rect x="19" y="6" width="2" height="3" fill="#92400E" />
          <rect x="20" y="9" width="2" height="6" fill="#B45309" />
          <rect x="19" y="15" width="2" height="3" fill="#92400E" />
          <rect x="18" y="8" width="1" height="8" fill="#E2E8F0" />
          <rect x="8" y={leftFootY} width="3" height="3" fill="#451A03" />
          <rect x="13" y={rightFootY} width="3" height="3" fill="#451A03" />
        </>
      )}

      {npcId === 'druid' && (
        <>
          {/* Antler Laurel Circlet */}
          <rect x="5" y="1" width="2" height="4" fill="#78350F" />
          <rect x="17" y="1" width="2" height="4" fill="#78350F" />
          <rect x="7" y="2" width="10" height="2" fill="#10B981" />
          <rect x="10" y="2" width="4" height="1" fill="#6EE7B7" />
          {/* Hair & Face */}
          <rect x="6" y="4" width="12" height="7" fill="#0F172A" />
          <rect x="7" y="4" width="10" height="3" fill="#065F46" />
          <rect x="8" y="7" width="8" height="3" fill="#FED7AA" />
          <rect x="9" y="8" width="1" height="1" fill="#0F172A" />
          <rect x="14" y="8" width="1" height="1" fill="#0F172A" />
          {/* Sage & Mint Druid Vestments */}
          <rect x="5" y="10" width="14" height="9" fill="#0F172A" />
          <rect x="6" y="10" width="12" height="8" fill="#047857" />
          <rect x="9" y="11" width="6" height="7" fill="#34D399" />
          <rect x="10" y="12" width="4" height="4" fill="#A7F3D0" />
          <rect x="6" y="10" width="12" height="1" fill="#F5B82E" />
          <rect x="6" y="17" width="12" height="1" fill="#6EE7B7" />
          {/* Living Jade Orb Staff */}
          <rect x="18" y="3" width="4" height="5" fill="#0F172A" />
          <rect x="19" y="4" width="2" height="3" fill="#34D399" />
          <rect x="19" y="4" width="1" height="1" fill="#FFFFFF" />
          <rect x="19" y="8" width="2" height="11" fill="#5B3218" />
          <rect x="8" y={leftFootY} width="3" height="3" fill="#022C22" />
          <rect x="13" y={rightFootY} width="3" height="3" fill="#022C22" />
        </>
      )}
    </svg>
  );
}

/* Custom 16x16 Pixel Art Icons for Collapsible Quick Menu & HUD (Zero Emoji) */

export function PixelBattleIcon({className = 'w-5 h-5'}: {className?: string}) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="2" width="2" height="2" fill="#F1F5F9" />
      <rect x="4" y="4" width="2" height="2" fill="#E2E8F0" />
      <rect x="6" y="6" width="2" height="2" fill="#CBD5E1" />
      <rect x="8" y="8" width="2" height="2" fill="#FB7185" />
      <rect x="10" y="10" width="2" height="2" fill="#F5B82E" />
      <rect x="12" y="12" width="2" height="2" fill="#78350F" />
      <rect x="9" y="11" width="1" height="2" fill="#F5B82E" />
      <rect x="11" y="9" width="2" height="1" fill="#F5B82E" />
      <rect x="12" y="2" width="2" height="2" fill="#F1F5F9" />
      <rect x="10" y="4" width="2" height="2" fill="#E2E8F0" />
      <rect x="8" y="6" width="2" height="2" fill="#CBD5E1" />
      <rect x="6" y="8" width="2" height="2" fill="#FB7185" />
      <rect x="4" y="10" width="2" height="2" fill="#F5B82E" />
      <rect x="2" y="12" width="2" height="2" fill="#78350F" />
    </svg>
  );
}

export function PixelAcademyIcon({className = 'w-5 h-5'}: {className?: string}) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="3" width="12" height="10" fill="#0F172A" />
      <rect x="3" y="4" width="4" height="8" fill="#F8FAFC" />
      <rect x="9" y="4" width="4" height="8" fill="#E2E8F0" />
      <rect x="7" y="4" width="2" height="8" fill="#F5B82E" />
      <rect x="4" y="6" width="2" height="1" fill="#38BDF8" />
      <rect x="4" y="8" width="2" height="1" fill="#94A3B8" />
      <rect x="10" y="6" width="2" height="1" fill="#38BDF8" />
      <rect x="10" y="8" width="2" height="1" fill="#94A3B8" />
      <rect x="2" y="12" width="12" height="2" fill="#78350F" />
    </svg>
  );
}

export function PixelQuestIcon({className = 'w-5 h-5'}: {className?: string}) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="2" width="10" height="12" fill="#0F172A" />
      <rect x="4" y="3" width="8" height="10" fill="#FEF3C7" />
      <rect x="3" y="1" width="10" height="2" fill="#D97706" />
      <rect x="3" y="13" width="10" height="2" fill="#D97706" />
      <rect x="5" y="5" width="6" height="1" fill="#92400E" />
      <rect x="5" y="7" width="4" height="1" fill="#92400E" />
      <rect x="7" y="9" width="2" height="2" fill="#A78BFA" />
      <rect x="6" y="10" width="4" height="1" fill="#7C3AED" />
    </svg>
  );
}

export function PixelBagIcon({className = 'w-5 h-5'}: {className?: string}) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="5" y="2" width="6" height="3" fill="#0F172A" />
      <rect x="6" y="3" width="4" height="1" fill="#F5B82E" />
      <rect x="2" y="5" width="12" height="9" fill="#0F172A" />
      <rect x="3" y="6" width="10" height="7" fill="#0284C7" />
      <rect x="3" y="6" width="10" height="3" fill="#38BDF8" />
      <rect x="6" y="8" width="4" height="3" fill="#F5B82E" />
      <rect x="7" y="9" width="2" height="1" fill="#FEF08A" />
    </svg>
  );
}

export function PixelQuickMenuIcon({className = 'w-5 h-5'}: {className?: string}) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="2" width="5" height="5" fill="#F5B82E" />
      <rect x="9" y="2" width="5" height="5" fill="#38BDF8" />
      <rect x="2" y="9" width="5" height="5" fill="#A78BFA" />
      <rect x="9" y="9" width="5" height="5" fill="#2EE59D" />
    </svg>
  );
}
