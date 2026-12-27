import {memo, useEffect, useRef, useState} from 'react';

interface SmoothVitalBarProps {
  label: string;
  current: number;
  max: number;
  colorClass: string;
  highlightClass: string;
  ghostClass: string;
  labelColorClass: string;
  healFlashClass: string;
  barHeightClass?: string;
}

function clampPct(current: number, max: number): number {
  if (!Number.isFinite(max) || max <= 0) return 0;
  if (!Number.isFinite(current)) return 0;
  return Math.max(0, Math.min(100, (current / max) * 100));
}

/**
 * Smooth animated HP/MP bar that preserves exact real numeric values at all times.
 * - On decrease (damage / MP spend): main bar drops smoothly; trailing ghost bar follows after a short beat.
 * - On increase (heal / recover): main bar rises smoothly with a subtle highlight pulse.
 */
export const SmoothVitalBar = memo(function SmoothVitalBar({
  label,
  current,
  max,
  colorClass,
  highlightClass,
  ghostClass,
  labelColorClass,
  healFlashClass,
  barHeightClass = 'h-2.5 sm:h-3',
}: SmoothVitalBarProps) {
  const safeMax = Math.max(1, Math.round(max));
  const safeCurrent = Math.max(0, Math.min(safeMax, Math.round(current)));
  const targetPct = clampPct(safeCurrent, safeMax);

  const [ghostPct, setGhostPct] = useState<number>(targetPct);
  const [flashKey, setFlashKey] = useState<number>(0);
  const prevValueRef = useRef<number>(safeCurrent);

  useEffect(() => {
    const prevVal = prevValueRef.current;
    prevValueRef.current = safeCurrent;

    if (safeCurrent < prevVal) {
      const tid = window.setTimeout(() => {
        setGhostPct(targetPct);
      }, 170);
      return () => window.clearTimeout(tid);
    }

    if (safeCurrent > prevVal) {
      setGhostPct(targetPct);
      setFlashKey((k) => k + 1);
      return;
    }

    setGhostPct(targetPct);
  }, [safeCurrent, targetPct]);

  return (
    <div className="min-w-0 flex items-center gap-1.5">
      <span
        className={`font-pixel text-[9px] sm:text-[10px] leading-none w-[20px] shrink-0 ${labelColorClass}`}
      >
        {label}
      </span>

      <div
        role="progressbar"
        aria-label={`${label} ${safeCurrent} จาก ${safeMax}`}
        aria-valuenow={safeCurrent}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className={`relative flex-1 min-w-[44px] sm:min-w-[64px] ${barHeightClass} bg-[#060914] border border-[#323C6B] p-[1px] overflow-hidden`}
      >
        {/* Delayed trailing ghost bar for smooth damage / MP spend feedback */}
        <div
          aria-hidden="true"
          className={`absolute inset-y-[1px] left-[1px] ${ghostClass} transition-[width] duration-[460ms] ease-out`}
          style={{width: `calc(${ghostPct}% - ${ghostPct > 0 ? 2 : 0}px)`}}
        />

        {/* Real-value primary bar with smooth fill/drain transition */}
        <div
          className={`relative h-full ${colorClass} transition-[width] duration-[280ms] ease-out overflow-hidden`}
          style={{width: `${targetPct}%`}}
        >
          {/* Subtle top specular pixel highlight */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[35%] ${highlightClass} opacity-65`}
          />
        </div>

        {/* Subtle heal/recovery pulse overlay */}
        {flashKey > 0 && (
          <div
            key={flashKey}
            aria-hidden="true"
            className={`status-bar-heal-flash pointer-events-none absolute inset-0 ${healFlashClass}`}
          />
        )}

        {/* Crisp centered numeric overlay for effortless mobile readability */}
        <span
          className="font-pixel text-[8px] sm:text-[8.5px] leading-none text-white tabular-nums absolute inset-0 flex items-center justify-center whitespace-nowrap select-none"
          style={{
            textShadow:
              '0 1px 0 #050711, 1px 0 0 #050711, -1px 0 0 #050711, 0 -1px 0 #050711',
          }}
        >
          {safeCurrent}/{safeMax}
        </span>
      </div>
    </div>
  );
});

interface PlayerStatusPanelProps {
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  classBadge?: string;
  className?: string;
}

/**
 * Compact Horizontal Fantasy Pixel Art Player Status Panel.
 * Displays real-time Level, optional class identity badge, HP (red bar + numbers),
 * and MP (blue bar + numbers) without blocking center gameplay or mobile landscape controls.
 */
export const PlayerStatusPanel = memo(function PlayerStatusPanel({
  level,
  hp,
  maxHp,
  mp,
  maxMp,
  classBadge,
  className = '',
}: PlayerStatusPanelProps) {
  const safeLevel = Math.max(1, Math.floor(level));
  const [levelPopKey, setLevelPopKey] = useState<number>(0);
  const prevLevelRef = useRef<number>(safeLevel);

  useEffect(() => {
    if (safeLevel > prevLevelRef.current) {
      setLevelPopKey((k) => k + 1);
    }
    prevLevelRef.current = safeLevel;
  }, [safeLevel]);

  return (
    <aside
      aria-label="แผงสถานะตัวละคร"
      className={`status-panel-surface relative px-1.5 py-1 sm:px-2 sm:py-1.5 w-[172px] sm:w-[228px] max-w-[calc(100%-174px)] sm:max-w-[248px] pointer-events-none select-none ${className}`}
    >
      {/* Subtle 2px gold corner pixel rivets */}
      <span
        aria-hidden="true"
        className="absolute top-[2px] left-[2px] w-[2px] h-[2px] bg-[#F5B82E]/80"
      />
      <span
        aria-hidden="true"
        className="absolute top-[2px] right-[2px] w-[2px] h-[2px] bg-[#F5B82E]/80"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-[2px] left-[2px] w-[2px] h-[2px] bg-[#F5B82E]/80"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-[2px] right-[2px] w-[2px] h-[2px] bg-[#F5B82E]/80"
      />

      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        {/* Compact LV Badge */}
        <div
          key={levelPopKey}
          className={`${
            levelPopKey > 0 ? 'status-level-pop' : ''
          } flex flex-col items-center justify-center min-w-[44px] sm:min-w-[48px] px-1.5 py-1 bg-[#141A38] border border-[#F5B82E]/85 shrink-0`}
        >
          <span className="font-pixel text-[7px] sm:text-[8px] leading-none text-[#FDE68A]">
            LV.
          </span>
          <span className="font-pixel text-[11px] sm:text-xs leading-tight text-[#F5B82E] font-bold tabular-nums mt-[1px]">
            {safeLevel}
          </span>
          {safeLevel >= 50 ? (
            <span className="font-pixel text-[6.5px] leading-none text-[#2EE59D] mt-[1px]">
              MAX
            </span>
          ) : classBadge ? (
            <span className="font-pixel text-[5.5px] leading-none text-[#9AA6D6] mt-[1px] truncate max-w-[44px]">
              {classBadge}
            </span>
          ) : null}
        </div>

        {/* Stacked Horizontal HP (Red) & MP (Blue) Bars */}
        <div className="flex-1 min-w-0 space-y-1">
          <SmoothVitalBar
            label="HP"
            current={hp}
            max={maxHp}
            colorClass="bg-[#EF4444]"
            highlightClass="bg-[#FCA5A5]"
            ghostClass="bg-[#FDE68A]"
            labelColorClass="text-[#FB7185]"
            healFlashClass="bg-[#4ADE80]/45"
            barHeightClass="h-3 sm:h-[13px]"
          />
          <SmoothVitalBar
            label="MP"
            current={mp}
            max={maxMp}
            colorClass="bg-[#2563EB]"
            highlightClass="bg-[#60A5FA]"
            ghostClass="bg-[#7DD3FC]"
            labelColorClass="text-[#60A5FA]"
            healFlashClass="bg-[#7DD3FC]/45"
            barHeightClass="h-3 sm:h-[13px]"
          />
        </div>
      </div>
    </aside>
  );
});
