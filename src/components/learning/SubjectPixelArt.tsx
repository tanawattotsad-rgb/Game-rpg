import type {SubjectId} from '../../types/rpg';

interface SubjectPixelArtProps {
  subjectId: SubjectId;
  className?: string;
}

/**
 * Distinct 24x24 Fantasy RPG Pixel Art SVG Illustrations for each Academy Subject.
 * Zero emojis used — strictly crisp stepped pixel art.
 */
export function SubjectPixelArt({
  subjectId,
  className = 'w-16 h-16 sm:w-20 sm:h-20',
}: SubjectPixelArtProps) {
  switch (subjectId) {
    case 'mathematics':
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Deep Indigo Backdrop */}
          <rect width="24" height="24" fill="#13193B" />
          <rect x="1" y="1" width="22" height="22" fill="#18214F" />
          {/* Golden Abacus / Geometry Tablet Frame */}
          <rect x="3" y="4" width="18" height="16" fill="#78350F" />
          <rect x="4" y="5" width="16" height="14" fill="#1E293B" />
          <rect x="3" y="4" width="18" height="2" fill="#F5B82E" />
          <rect x="3" y="18" width="18" height="2" fill="#D97706" />
          {/* Abacus Rods & Golden/Cyan Beads */}
          <rect x="5" y="9" width="14" height="1" fill="#94A3B8" />
          <rect x="5" y="14" width="14" height="1" fill="#94A3B8" />
          {/* Top Beads */}
          <rect x="6" y="8" width="2" height="3" fill="#F5B82E" />
          <rect x="9" y="8" width="2" height="3" fill="#FDE047" />
          <rect x="15" y="8" width="2" height="3" fill="#38BDF8" />
          {/* Bottom Beads */}
          <rect x="7" y="13" width="2" height="3" fill="#38BDF8" />
          <rect x="12" y="13" width="2" height="3" fill="#F5B82E" />
          <rect x="16" y="13" width="2" height="3" fill="#FDE047" />
          {/* Floating Golden Plus & Sparkles */}
          <rect x="18" y="2" width="3" height="1" fill="#FDE047" />
          <rect x="19" y="1" width="1" height="3" fill="#FDE047" />
          <rect x="2" y="2" width="1" height="1" fill="#38BDF8" />
        </svg>
      );

    case 'science':
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Alchemy Chamber Backdrop */}
          <rect width="24" height="24" fill="#0E2421" />
          <rect x="1" y="1" width="22" height="22" fill="#12312C" />
          {/* Erlenmeyer / Alchemy Potion Flask */}
          <rect x="9" y="3" width="6" height="2" fill="#94A3B8" />
          <rect x="10" y="5" width="4" height="4" fill="#CBD5E1" />
          <rect x="11" y="5" width="2" height="4" fill="#A7F3D0" />
          {/* Flask Body Outline */}
          <rect x="8" y="9" width="8" height="2" fill="#E2E8F0" />
          <rect x="6" y="11" width="12" height="3" fill="#E2E8F0" />
          <rect x="5" y="14" width="14" height="5" fill="#E2E8F0" />
          <rect x="6" y="19" width="12" height="2" fill="#CBD5E1" />
          {/* Glowing Emerald Potion Liquid */}
          <rect x="7" y="12" width="10" height="2" fill="#34D399" />
          <rect x="6" y="14" width="12" height="5" fill="#10B981" />
          <rect x="7" y="18" width="10" height="1" fill="#059669" />
          {/* Specular Shine & Rising Bubbles */}
          <rect x="7" y="14" width="2" height="3" fill="#A7F3D0" />
          <rect x="12" y="15" width="2" height="2" fill="#FEF08A" />
          <rect x="11" y="7" width="1" height="1" fill="#2EE59D" />
          <rect x="12" y="1" width="2" height="1" fill="#2EE59D" />
          <rect x="4" y="6" width="2" height="2" fill="#38BDF8" />
          <rect x="18" y="8" width="2" height="2" fill="#F5B82E" />
        </svg>
      );

    case 'english':
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Royal Sky-Navy Backdrop */}
          <rect width="24" height="24" fill="#111B3B" />
          <rect x="1" y="1" width="22" height="22" fill="#172554" />
          {/* Parchment Scroll */}
          <rect x="4" y="4" width="13" height="2" fill="#D97706" />
          <rect x="5" y="6" width="11" height="12" fill="#FEF3C7" />
          <rect x="4" y="18" width="13" height="2" fill="#D97706" />
          <rect x="6" y="5" width="9" height="1" fill="#FDE68A" />
          {/* Pixel Text Lines & "A" Emblem */}
          <rect x="7" y="8" width="3" height="1" fill="#1D4ED8" />
          <rect x="6" y="9" width="1" height="3" fill="#1D4ED8" />
          <rect x="10" y="9" width="1" height="3" fill="#1D4ED8" />
          <rect x="7" y="10" width="3" height="1" fill="#1D4ED8" />
          <rect x="12" y="9" width="3" height="1" fill="#64748B" />
          <rect x="12" y="11" width="3" height="1" fill="#64748B" />
          <rect x="6" y="14" width="8" height="1" fill="#475569" />
          <rect x="6" y="16" width="6" height="1" fill="#475569" />
          {/* Golden Winged Quill Feather */}
          <rect x="18" y="4" width="3" height="3" fill="#38BDF8" />
          <rect x="17" y="7" width="3" height="4" fill="#7DD3FC" />
          <rect x="16" y="11" width="2" height="4" fill="#F5B82E" />
          <rect x="15" y="15" width="1" height="3" fill="#FEF08A" />
        </svg>
      );

    case 'computer-science':
      return (
        <svg
          viewBox="0 0 24 24"
          className={className}
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Arcane Cyber Backdrop */}
          <rect width="24" height="24" fill="#1A1336" />
          <rect x="1" y="1" width="22" height="22" fill="#23194B" />
          {/* Retro Pixel Monitor / Rune Terminal */}
          <rect x="3" y="4" width="18" height="13" fill="#6D28D9" />
          <rect x="4" y="5" width="16" height="11" fill="#0F172A" />
          {/* Terminal Stand */}
          <rect x="10" y="17" width="4" height="2" fill="#8B5CF6" />
          <rect x="7" y="19" width="10" height="2" fill="#A78BFA" />
          {/* Code Prompt ">" and Binary/Syntax Pixels */}
          <rect x="6" y="7" width="1" height="1" fill="#2EE59D" />
          <rect x="7" y="8" width="1" height="1" fill="#2EE59D" />
          <rect x="6" y="9" width="1" height="1" fill="#2EE59D" />
          <rect x="9" y="8" width="5" height="1" fill="#38BDF8" />
          <rect x="15" y="8" width="3" height="1" fill="#F5B82E" />
          <rect x="6" y="11" width="6" height="1" fill="#A78BFA" />
          <rect x="13" y="11" width="4" height="1" fill="#38BDF8" />
          <rect x="6" y="13" width="4" height="1" fill="#2EE59D" />
          <rect x="11" y="13" width="2" height="1" fill="#F472B6" />
          {/* Glowing Cursor */}
          <rect x="14" y="13" width="2" height="1" fill="#FEF08A" />
          {/* Corner Circuit Sparkles */}
          <rect x="2" y="2" width="1" height="1" fill="#38BDF8" />
          <rect x="21" y="2" width="1" height="1" fill="#2EE59D" />
        </svg>
      );
  }
}
