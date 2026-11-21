import type {CharacterClassId, Direction, TileType} from '../../types/rpg';

interface TileSpriteProps {
  type: TileType;
  waterFrame: 0 | 1;
}

/**
 * Crisp 16x16 top-down Pixel Art map tiles (grass, flower, road, water, bridge, tree, house)
 */
export function WorldTileSprite({type, waterFrame}: TileSpriteProps) {
  switch (type) {
    case 'grass':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#378C47" />
          <rect x="2" y="3" width="1" height="2" fill="#4BAE5A" />
          <rect x="4" y="4" width="1" height="1" fill="#2A6D37" />
          <rect x="10" y="2" width="1" height="2" fill="#4BAE5A" />
          <rect x="12" y="10" width="1" height="2" fill="#4BAE5A" />
          <rect x="6" y="12" width="1" height="1" fill="#2A6D37" />
          <rect x="7" y="11" width="1" height="2" fill="#4BAE5A" />
        </svg>
      );

    case 'flower':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#378C47" />
          <rect x="2" y="10" width="1" height="2" fill="#4BAE5A" />
          <rect x="12" y="3" width="1" height="2" fill="#4BAE5A" />
          {/* Golden blossom */}
          <rect x="4" y="4" width="3" height="3" fill="#F5B82E" />
          <rect x="5" y="5" width="1" height="1" fill="#FFFBEB" />
          <rect x="5" y="7" width="1" height="2" fill="#2A6D37" />
          {/* Sky blossom */}
          <rect x="10" y="9" width="3" height="3" fill="#38BDF8" />
          <rect x="11" y="10" width="1" height="1" fill="#FFFFFF" />
          <rect x="11" y="12" width="1" height="2" fill="#2A6D37" />
        </svg>
      );

    case 'road':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#C79D6B" />
          <rect x="1" y="1" width="6" height="5" fill="#D5AE7E" />
          <rect x="9" y="2" width="5" height="4" fill="#B58957" />
          <rect x="2" y="8" width="5" height="6" fill="#B58957" />
          <rect x="8" y="8" width="6" height="6" fill="#D5AE7E" />
          <rect x="7" y="1" width="1" height="14" fill="#9E7446" />
          <rect x="1" y="7" width="14" height="1" fill="#9E7446" />
        </svg>
      );

    case 'water':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#1D67C2" />
          <rect x="0" y="0" width="2" height="16" fill="#1854A3" />
          <rect x="14" y="0" width="2" height="16" fill="#1854A3" />
          {waterFrame === 0 ? (
            <>
              <rect x="3" y="3" width="4" height="1" fill="#38BDF8" />
              <rect x="8" y="8" width="5" height="1" fill="#7DD3FC" />
              <rect x="4" y="12" width="3" height="1" fill="#38BDF8" />
            </>
          ) : (
            <>
              <rect x="5" y="4" width="4" height="1" fill="#7DD3FC" />
              <rect x="4" y="9" width="5" height="1" fill="#38BDF8" />
              <rect x="7" y="13" width="4" height="1" fill="#7DD3FC" />
            </>
          )}
        </svg>
      );

    case 'bridge':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          {/* River edge peeking above & below */}
          <rect width="16" height="16" fill="#1D67C2" />
          {/* Guard rails */}
          <rect x="0" y="1" width="16" height="2" fill="#5B3218" />
          <rect x="0" y="13" width="16" height="2" fill="#5B3218" />
          {/* Wooden planks */}
          <rect x="0" y="3" width="16" height="10" fill="#9B5E34" />
          <rect x="1" y="3" width="3" height="10" fill="#AE6D40" />
          <rect x="5" y="3" width="3" height="10" fill="#8C522B" />
          <rect x="9" y="3" width="3" height="10" fill="#AE6D40" />
          <rect x="13" y="3" width="3" height="10" fill="#8C522B" />
          {/* Nails & posts */}
          <rect x="2" y="1" width="2" height="2" fill="#F5B82E" />
          <rect x="12" y="1" width="2" height="2" fill="#F5B82E" />
          <rect x="2" y="13" width="2" height="2" fill="#F5B82E" />
          <rect x="12" y="13" width="2" height="2" fill="#F5B82E" />
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#378C47" />
          {/* Ground shadow */}
          <rect x="3" y="13" width="10" height="2" fill="#21542C" />
          {/* Trunk */}
          <rect x="6" y="10" width="4" height="4" fill="#6D4023" />
          <rect x="7" y="10" width="1" height="4" fill="#8A5430" />
          {/* Canopy */}
          <rect x="3" y="3" width="10" height="8" fill="#1B5E3A" />
          <rect x="2" y="5" width="12" height="5" fill="#1B5E3A" />
          <rect x="4" y="2" width="8" height="2" fill="#28804C" />
          <rect x="3" y="4" width="9" height="5" fill="#28804C" />
          <rect x="5" y="3" width="5" height="3" fill="#3BA35E" />
        </svg>
      );

    case 'house_roof':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#9A2D2D" />
          <rect x="0" y="2" width="16" height="2" fill="#B83B3B" />
          <rect x="0" y="6" width="16" height="2" fill="#B83B3B" />
          <rect x="0" y="10" width="16" height="2" fill="#B83B3B" />
          <rect x="0" y="14" width="16" height="2" fill="#F5B82E" />
          <rect x="4" y="0" width="1" height="14" fill="#7A1F1F" />
          <rect x="11" y="0" width="1" height="14" fill="#7A1F1F" />
        </svg>
      );

    case 'house_wall':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#E6D9C0" />
          {/* Timber beams */}
          <rect x="0" y="0" width="16" height="2" fill="#6E4427" />
          <rect x="0" y="14" width="16" height="2" fill="#54331C" />
          <rect x="0" y="0" width="2" height="16" fill="#6E4427" />
          <rect x="14" y="0" width="2" height="16" fill="#6E4427" />
          {/* Glowing window */}
          <rect x="5" y="5" width="6" height="6" fill="#47301E" />
          <rect x="6" y="6" width="4" height="4" fill="#FDE047" />
          <rect x="7" y="6" width="1" height="4" fill="#47301E" />
          <rect x="6" y="7" width="4" height="1" fill="#47301E" />
        </svg>
      );

    case 'house_door':
      return (
        <svg viewBox="0 0 16 16" className="w-full h-full block" shapeRendering="crispEdges" aria-hidden="true">
          <rect width="16" height="16" fill="#E6D9C0" />
          <rect x="0" y="0" width="16" height="2" fill="#6E4427" />
          <rect x="0" y="0" width="2" height="16" fill="#6E4427" />
          <rect x="14" y="0" width="2" height="16" fill="#6E4427" />
          {/* Door frame & oak door */}
          <rect x="4" y="4" width="8" height="12" fill="#4A2B16" />
          <rect x="5" y="5" width="6" height="10" fill="#7D4927" />
          <rect x="9" y="10" width="1" height="2" fill="#F5B82E" />
          {/* Stone doorstep */}
          <rect x="3" y="15" width="10" height="1" fill="#94A3B8" />
        </svg>
      );
  }
}

interface TopDownPlayerSpriteProps {
  classId: CharacterClassId;
  direction: Direction;
  walkFrame: 0 | 1;
}

/**
 * Crisp 16x16 Top-Down Pixel Art Character Sprites for Warrior, Mage, Archer, Healer
 */
export function TopDownPlayerSprite({
  classId,
  direction,
  walkFrame,
}: TopDownPlayerSpriteProps) {
  const flipHorizontal = direction === 'left';
  const facingUp = direction === 'up';
  const leftFootY = walkFrame === 0 ? 13 : 12;
  const rightFootY = walkFrame === 0 ? 12 : 13;

  return (
    <svg
      viewBox="0 0 16 16"
      className="w-full h-full block"
      style={{
        transform: flipHorizontal ? 'scaleX(-1)' : undefined,
      }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Ground drop shadow */}
      <rect x="4" y="14" width="8" height="2" fill="rgba(8, 10, 23, 0.55)" />

      {classId === 'warrior' && (
        <>
          {/* Plume & Helmet */}
          <rect x="6" y="1" width="4" height="2" fill="#EF4444" />
          <rect x="4" y="3" width="8" height="4" fill="#3B82F6" />
          <rect x="5" y="3" width="6" height="1" fill="#93C5FD" />
          {!facingUp && (
            <>
              <rect x="5" y="5" width="6" height="2" fill="#FDBA74" />
              <rect x="6" y="5" width="1" height="1" fill="#0F172A" />
              <rect x="9" y="5" width="1" height="1" fill="#0F172A" />
            </>
          )}
          {/* Gold Pauldrons & Armor */}
          <rect x="3" y="7" width="10" height="2" fill="#F5B82E" />
          <rect x="4" y="8" width="8" height="4" fill="#2563EB" />
          <rect x="6" y="8" width="4" height="2" fill="#93C5FD" />
          {/* Shield (left) & Broadsword (right) */}
          <rect x="2" y="8" width="2" height="4" fill="#F5B82E" />
          <rect x="12" y="5" width="2" height="6" fill="#E2E8F0" />
          <rect x="11" y="10" width="3" height="1" fill="#F5B82E" />
          {/* Boots */}
          <rect x="5" y={leftFootY} width="2" height="2" fill="#1E293B" />
          <rect x="9" y={rightFootY} width="2" height="2" fill="#1E293B" />
        </>
      )}

      {classId === 'mage' && (
        <>
          {/* Pointed Wizard Hat */}
          <rect x="7" y="0" width="2" height="2" fill="#312E81" />
          <rect x="5" y="2" width="6" height="2" fill="#3730A3" />
          <rect x="3" y="4" width="10" height="1" fill="#F5B82E" />
          <rect x="2" y="5" width="12" height="1" fill="#312E81" />
          {!facingUp && (
            <>
              <rect x="5" y="6" width="6" height="2" fill="#FDBA74" />
              <rect x="6" y="6" width="1" height="1" fill="#0F172A" />
              <rect x="9" y="6" width="1" height="1" fill="#0F172A" />
            </>
          )}
          {/* Indigo Wizard Robe */}
          <rect x="4" y="8" width="8" height="4" fill="#4338CA" />
          <rect x="6" y="8" width="4" height="4" fill="#F5B82E" />
          <rect x="7" y="8" width="2" height="4" fill="#312E81" />
          {/* Glowing Cyan Rune Staff */}
          <rect x="13" y="3" width="2" height="2" fill="#38BDF8" />
          <rect x="13" y="4" width="1" height="1" fill="#E0F2FE" />
          <rect x="13" y="5" width="1" height="8" fill="#78350F" />
          {/* Boots */}
          <rect x="5" y={leftFootY} width="2" height="2" fill="#1E1B4B" />
          <rect x="9" y={rightFootY} width="2" height="2" fill="#1E1B4B" />
        </>
      )}

      {classId === 'archer' && (
        <>
          {/* Emerald Ranger Hood */}
          <rect x="5" y="1" width="6" height="2" fill="#059669" />
          <rect x="4" y="3" width="8" height="4" fill="#10B981" />
          {!facingUp && (
            <>
              <rect x="5" y="5" width="6" height="2" fill="#FDBA74" />
              <rect x="6" y="5" width="1" height="1" fill="#0F172A" />
              <rect x="9" y="5" width="1" height="1" fill="#0F172A" />
            </>
          )}
          {/* Cloak & Leather Tunic */}
          <rect x="3" y="7" width="10" height="4" fill="#047857" />
          <rect x="5" y="7" width="6" height="5" fill="#78350F" />
          <rect x="5" y="10" width="6" height="1" fill="#F5B82E" />
          {/* Astral Bow */}
          <rect x="12" y="4" width="2" height="2" fill="#38BDF8" />
          <rect x="13" y="6" width="1" height="4" fill="#F5B82E" />
          <rect x="12" y="10" width="2" height="2" fill="#38BDF8" />
          {/* Boots */}
          <rect x="5" y={leftFootY} width="2" height="2" fill="#451A03" />
          <rect x="9" y={rightFootY} width="2" height="2" fill="#451A03" />
        </>
      )}

      {classId === 'healer' && (
        <>
          {/* Golden Halo & Hair */}
          <rect x="6" y="0" width="4" height="1" fill="#F5B82E" />
          <rect x="4" y="2" width="8" height="4" fill="#FDE047" />
          {!facingUp && (
            <>
              <rect x="5" y="4" width="6" height="3" fill="#FED7AA" />
              <rect x="6" y="5" width="1" height="1" fill="#0F172A" />
              <rect x="9" y="5" width="1" height="1" fill="#0F172A" />
            </>
          )}
          {/* Ivory & Sky-Blue Vestments */}
          <rect x="4" y="7" width="8" height="5" fill="#F8FAFC" />
          <rect x="6" y="7" width="4" height="5" fill="#38BDF8" />
          <rect x="5" y="7" width="6" height="1" fill="#F5B82E" />
          {/* Sun-Crystal Healing Staff */}
          <rect x="12" y="3" width="3" height="3" fill="#F5B82E" />
          <rect x="13" y="4" width="1" height="1" fill="#FEF08A" />
          <rect x="13" y="6" width="1" height="7" fill="#92400E" />
          {/* Boots */}
          <rect x="5" y={leftFootY} width="2" height="2" fill="#0369A1" />
          <rect x="9" y={rightFootY} width="2" height="2" fill="#0369A1" />
        </>
      )}
    </svg>
  );
}

interface TopDownNpcSpriteProps {
  npcId: 'elder' | 'merchant' | 'scholar' | 'questmaster';
  facing?: Direction;
}

/**
 * Crisp 16x16 Top-Down Pixel Art NPC Sprites (Elder, Merchant, Scholar, Quest Master)
 */
export function TopDownNpcSprite({npcId, facing = 'down'}: TopDownNpcSpriteProps) {
  const flipHorizontal = facing === 'left';

  return (
    <svg
      viewBox="0 0 16 16"
      className="w-full h-full block"
      style={{
        transform: flipHorizontal ? 'scaleX(-1)' : undefined,
      }}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Ground drop shadow */}
      <rect x="4" y="14" width="8" height="2" fill="rgba(8, 10, 23, 0.55)" />

      {npcId === 'elder' && (
        <>
          {/* Silver Hair & Golden Sage Circlet */}
          <rect x="5" y="1" width="6" height="2" fill="#E2E8F0" />
          <rect x="4" y="3" width="8" height="1" fill="#F5B82E" />
          <rect x="4" y="4" width="8" height="2" fill="#CBD5E1" />
          {/* Face & Long White Beard */}
          <rect x="5" y="4" width="6" height="3" fill="#FDBA74" />
          <rect x="6" y="5" width="1" height="1" fill="#0F172A" />
          <rect x="9" y="5" width="1" height="1" fill="#0F172A" />
          <rect x="5" y="7" width="6" height="3" fill="#F8FAFC" />
          <rect x="6" y="10" width="4" height="1" fill="#E2E8F0" />
          {/* Warm Brown & Gold Elder Robe */}
          <rect x="3" y="7" width="2" height="5" fill="#78350F" />
          <rect x="11" y="7" width="2" height="5" fill="#78350F" />
          <rect x="4" y="8" width="8" height="5" fill="#92400E" />
          <rect x="5" y="11" width="6" height="1" fill="#F5B82E" />
          {/* Wooden Sage Staff with Amber Orb */}
          <rect x="13" y="3" width="2" height="2" fill="#F5B82E" />
          <rect x="13" y="3" width="1" height="1" fill="#FEF08A" />
          <rect x="13" y="5" width="1" height="9" fill="#5B3218" />
          {/* Boots */}
          <rect x="5" y="13" width="2" height="2" fill="#451A03" />
          <rect x="9" y="13" width="2" height="2" fill="#451A03" />
        </>
      )}

      {npcId === 'merchant' && (
        <>
          {/* Crimson & Gold Merchant Beret */}
          <rect x="4" y="1" width="8" height="2" fill="#DC2626" />
          <rect x="3" y="3" width="10" height="1" fill="#F5B82E" />
          <rect x="4" y="4" width="8" height="1" fill="#991B1B" />
          {/* Face & Mustache */}
          <rect x="5" y="4" width="6" height="3" fill="#FDBA74" />
          <rect x="6" y="5" width="1" height="1" fill="#0F172A" />
          <rect x="9" y="5" width="1" height="1" fill="#0F172A" />
          <rect x="6" y="6" width="4" height="1" fill="#78350F" />
          {/* Emerald & Gold Tunic + Leather Backpack */}
          <rect x="2" y="7" width="2" height="5" fill="#92400E" />
          <rect x="2" y="8" width="1" height="3" fill="#B45309" />
          <rect x="4" y="7" width="8" height="5" fill="#059669" />
          <rect x="6" y="7" width="4" height="5" fill="#F59E0B" />
          <rect x="4" y="10" width="8" height="1" fill="#78350F" />
          {/* Golden Coin Pouch */}
          <rect x="12" y="8" width="2" height="3" fill="#F5B82E" />
          <rect x="12" y="8" width="1" height="1" fill="#FEF08A" />
          {/* Boots */}
          <rect x="5" y="12" width="2" height="3" fill="#451A03" />
          <rect x="9" y="12" width="2" height="3" fill="#451A03" />
        </>
      )}

      {npcId === 'scholar' && (
        <>
          {/* Academic Mortar Cap & Golden Tassel */}
          <rect x="3" y="1" width="10" height="1" fill="#1E3A8A" />
          <rect x="5" y="2" width="6" height="2" fill="#1D4ED8" />
          <rect x="12" y="2" width="1" height="3" fill="#F5B82E" />
          {/* Face & Spectacles */}
          <rect x="5" y="4" width="6" height="3" fill="#FED7AA" />
          <rect x="5" y="5" width="2" height="1" fill="#38BDF8" />
          <rect x="9" y="5" width="2" height="1" fill="#38BDF8" />
          <rect x="7" y="5" width="2" height="1" fill="#1E293B" />
          {/* Navy & Cyan Scholar Robe */}
          <rect x="4" y="7" width="8" height="5" fill="#1E40AF" />
          <rect x="6" y="7" width="4" height="5" fill="#38BDF8" />
          <rect x="5" y="7" width="6" height="1" fill="#F5B82E" />
          {/* Open Pixel Tome */}
          <rect x="12" y="7" width="3" height="4" fill="#F8FAFC" />
          <rect x="13" y="7" width="1" height="4" fill="#CBD5E1" />
          <rect x="11" y="10" width="4" height="1" fill="#78350F" />
          {/* Boots */}
          <rect x="5" y="12" width="2" height="3" fill="#0F172A" />
          <rect x="9" y="12" width="2" height="3" fill="#0F172A" />
        </>
      )}

      {npcId === 'questmaster' && (
        <>
          {/* Guild Crest Cap & Violet Plume */}
          <rect x="6" y="0" width="4" height="2" fill="#A78BFA" />
          <rect x="4" y="2" width="8" height="2" fill="#4C1D95" />
          <rect x="4" y="3" width="8" height="1" fill="#F5B82E" />
          {/* Face & Determined Eyes */}
          <rect x="5" y="4" width="6" height="3" fill="#FDBA74" />
          <rect x="6" y="5" width="1" height="1" fill="#0F172A" />
          <rect x="9" y="5" width="1" height="1" fill="#0F172A" />
          {/* Royal Violet Guild Coat & Golden Shoulder Guard */}
          <rect x="3" y="7" width="2" height="2" fill="#F5B82E" />
          <rect x="11" y="7" width="2" height="2" fill="#F5B82E" />
          <rect x="4" y="7" width="8" height="5" fill="#5B21B6" />
          <rect x="6" y="7" width="4" height="5" fill="#7C3AED" />
          <rect x="5" y="10" width="6" height="1" fill="#F5B82E" />
          {/* Quest Scroll in Hand */}
          <rect x="12" y="7" width="3" height="4" fill="#FEF3C7" />
          <rect x="12" y="8" width="3" height="1" fill="#F59E0B" />
          <rect x="13" y="9" width="1" height="1" fill="#92400E" />
          {/* Boots */}
          <rect x="5" y="12" width="2" height="3" fill="#1E1B4B" />
          <rect x="9" y="12" width="2" height="3" fill="#1E1B4B" />
        </>
      )}
    </svg>
  );
}
