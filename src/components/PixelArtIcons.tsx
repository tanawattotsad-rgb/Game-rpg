import {useEffect, useState} from 'react';

interface IconProps {
  className?: string;
}

/**
 * Hand-crafted 16x16 pixel-grid Sword & Shield Crest for EduSpace RPG Logo
 */
export function PixelLogoCrest({className = 'w-8 h-8'}: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Shield outline */}
      <rect x="3" y="2" width="10" height="2" fill="#F5B82E" />
      <rect x="2" y="3" width="12" height="6" fill="#232A52" />
      <rect x="2" y="3" width="1" height="6" fill="#F5B82E" />
      <rect x="13" y="3" width="1" height="6" fill="#F5B82E" />
      <rect x="3" y="9" width="10" height="2" fill="#232A52" />
      <rect x="3" y="9" width="1" height="2" fill="#F5B82E" />
      <rect x="12" y="9" width="1" height="2" fill="#F5B82E" />
      <rect x="4" y="11" width="8" height="2" fill="#232A52" />
      <rect x="4" y="11" width="1" height="2" fill="#F5B82E" />
      <rect x="11" y="11" width="1" height="2" fill="#F5B82E" />
      <rect x="5" y="13" width="6" height="1" fill="#F5B82E" />
      <rect x="7" y="14" width="2" height="1" fill="#F5B82E" />
      {/* Center crystal & sword blade */}
      <rect x="7" y="1" width="2" height="9" fill="#38BDF8" />
      <rect x="7" y="4" width="2" height="3" fill="#2EE59D" />
      <rect x="5" y="6" width="6" height="1" fill="#F4F6FF" />
      <rect x="6" y="10" width="4" height="1" fill="#F5B82E" />
    </svg>
  );
}

/**
 * 16x16 Pixel Spellbook Tome for Learning System card
 */
export function PixelBookSprite({className = 'w-14 h-14'}: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="11" height="12" fill="#1E3A8A" />
      <rect x="2" y="2" width="2" height="12" fill="#F5B82E" />
      <rect x="4" y="2" width="9" height="1" fill="#60A5FA" />
      <rect x="4" y="13" width="9" height="1" fill="#0F172A" />
      <rect x="13" y="3" width="1" height="10" fill="#F4F6FF" />
      {/* Glowing rune on cover */}
      <rect x="7" y="5" width="3" height="1" fill="#2EE59D" />
      <rect x="6" y="6" width="1" height="3" fill="#2EE59D" />
      <rect x="10" y="6" width="1" height="3" fill="#2EE59D" />
      <rect x="7" y="9" width="3" height="1" fill="#2EE59D" />
      <rect x="8" y="7" width="1" height="1" fill="#F5B82E" />
    </svg>
  );
}

/**
 * 16x16 Pixel Astral XP Crystal for Level System card
 */
export function PixelCrystalSprite({className = 'w-14 h-14'}: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="7" y="1" width="2" height="2" fill="#A7F3D0" />
      <rect x="6" y="3" width="4" height="2" fill="#2EE59D" />
      <rect x="5" y="5" width="6" height="5" fill="#10B981" />
      <rect x="6" y="4" width="1" height="5" fill="#A7F3D0" />
      <rect x="9" y="5" width="2" height="5" fill="#059669" />
      <rect x="6" y="10" width="4" height="2" fill="#047857" />
      <rect x="7" y="12" width="2" height="2" fill="#065F46" />
      {/* Sparkle pixels */}
      <rect x="3" y="4" width="1" height="1" fill="#F5B82E" />
      <rect x="12" y="8" width="1" height="1" fill="#F5B82E" />
    </svg>
  );
}

/**
 * 16x16 Pixel Sound Icon (On / Muted)
 */
export function PixelSpeakerIcon({muted, className = 'w-5 h-5'}: {muted: boolean; className?: string}) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="2" y="6" width="3" height="4" fill="currentColor" />
      <rect x="5" y="4" width="2" height="8" fill="currentColor" />
      <rect x="7" y="2" width="2" height="12" fill="currentColor" />
      {muted ? (
        <>
          <rect x="11" y="5" width="1" height="1" fill="#EF4444" />
          <rect x="12" y="6" width="1" height="1" fill="#EF4444" />
          <rect x="13" y="7" width="1" height="2" fill="#EF4444" />
          <rect x="12" y="9" width="1" height="1" fill="#EF4444" />
          <rect x="11" y="10" width="1" height="1" fill="#EF4444" />
          <rect x="14" y="5" width="1" height="1" fill="#EF4444" />
          <rect x="14" y="10" width="1" height="1" fill="#EF4444" />
        </>
      ) : (
        <>
          <rect x="11" y="6" width="1" height="4" fill="#2EE59D" />
          <rect x="13" y="4" width="1" height="8" fill="#2EE59D" />
        </>
      )}
    </svg>
  );
}

interface PixelImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel: string;
  pixelated?: boolean;
  loading?: 'lazy' | 'eager';
}

/**
 * Zero-Broken-Image resilient pixel art image container
 */
export function PixelImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  pixelated = true,
  loading,
}: PixelImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1A2044] to-[#0E1228] p-4 text-center">
        <PixelLogoCrest className="w-10 h-10 mb-2" />
        <span className="font-pixel text-xs text-[#F5B82E]">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      decoding="async"
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${pixelated ? 'pixel-art ' : ''}${className}`}
    />
  );
}
