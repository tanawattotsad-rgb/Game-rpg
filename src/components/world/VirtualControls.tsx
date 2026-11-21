import {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  MessageSquare,
  RotateCcw,
} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import type {MovementVector, NpcDefinition} from '../../types/rpg';

interface VirtualControlsProps {
  activeVector: MovementVector;
  onVectorChange: (vector: MovementVector) => void;
  onResetPosition: () => void;
  coords: {x: number; y: number};
  zoneLabel: string;
  isMoving: boolean;
  locked?: boolean;
  nearbyNpc?: NpcDefinition | null;
  onTalkNpc?: (npc: NpcDefinition) => void;
  talkedCount?: number;
  totalNpcCount?: number;
  variant?: 'panel' | 'landscape-overlay';
}

function getSectorVector(clientX: number, clientY: number, rect: DOMRect): MovementVector {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dxRaw = clientX - cx;
  const dyRaw = clientY - cy;
  const distance = Math.hypot(dxRaw, dyRaw);

  // Small center deadzone (~11px)
  if (distance < 11) {
    return {dx: 0, dy: 0};
  }

  const angleDeg = (Math.atan2(dyRaw, dxRaw) * 180) / Math.PI; // -180..180, 0 = Right, 90 = Down
  if (angleDeg >= -22.5 && angleDeg < 22.5) return {dx: 1, dy: 0};
  if (angleDeg >= 22.5 && angleDeg < 67.5) return {dx: 1, dy: 1};
  if (angleDeg >= 67.5 && angleDeg < 112.5) return {dx: 0, dy: 1};
  if (angleDeg >= 112.5 && angleDeg < 157.5) return {dx: -1, dy: 1};
  if (angleDeg >= 157.5 || angleDeg < -157.5) return {dx: -1, dy: 0};
  if (angleDeg >= -157.5 && angleDeg < -112.5) return {dx: -1, dy: -1};
  if (angleDeg >= -112.5 && angleDeg < -67.5) return {dx: 0, dy: -1};
  return {dx: 1, dy: -1};
}

function getClampedKnobOffset(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  maxRadius: number,
): {x: number; y: number} {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist <= 0.001) return {x: 0, y: 0};
  if (dist <= maxRadius) return {x: dx, y: dy};
  const scale = maxRadius / dist;
  return {x: dx * scale, y: dy * scale};
}

interface PadCellProps {
  isActive: boolean;
  label: string;
  subtle?: boolean;
  children: React.ReactNode;
}

function PadCell({isActive, label, subtle = false, children}: PadCellProps) {
  return (
    <div
      aria-label={label}
      className={`min-w-[48px] min-h-[48px] sm:min-w-[54px] sm:min-h-[54px] flex items-center justify-center border-2 select-none pointer-events-none transition-colors ${
        isActive
          ? 'bg-[#F5B82E] text-[#0D1021] border-[#FFE48F]'
          : subtle
            ? 'bg-[#12162E] text-[#8E9BD0] border-[#262E59]'
            : 'bg-[#1D2448] text-[#F4F6FF] border-[#4B5896]'
      }`}
    >
      {children}
    </div>
  );
}

export function VirtualControls({
  activeVector,
  onVectorChange,
  onResetPosition,
  coords,
  zoneLabel,
  isMoving,
  locked = false,
  nearbyNpc = null,
  onTalkNpc,
  talkedCount = 0,
  totalNpcCount = 3,
  variant = 'panel',
}: VirtualControlsProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{x: number; y: number}>({x: 0, y: 0});
  const [isDragging, setIsDragging] = useState(false);

  const resetTouch = useCallback(() => {
    activePointerIdRef.current = null;
    setIsDragging(false);
    setKnobOffset({x: 0, y: 0});
    onVectorChange({dx: 0, dy: 0});
  }, [onVectorChange]);

  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      if (locked) return;
      const el = padRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nextVec = getSectorVector(clientX, clientY, rect);
      const maxKnobRadius = variant === 'landscape-overlay' ? 32 : 28;
      setKnobOffset(getClampedKnobOffset(clientX, clientY, rect, maxKnobRadius));
      onVectorChange(nextVec);
    },
    [locked, onVectorChange, variant],
  );

  // Reset immediately when dialogue/modal locks controls or tab loses focus
  useEffect(() => {
    if (locked && activePointerIdRef.current !== null) {
      resetTouch();
    }
  }, [locked, resetTouch]);

  useEffect(() => {
    const handleVisibilityOrBlur = () => {
      if (activePointerIdRef.current !== null || isDragging) {
        resetTouch();
      }
    };
    window.addEventListener('blur', handleVisibilityOrBlur);
    document.addEventListener('visibilitychange', handleVisibilityOrBlur);
    return () => {
      window.removeEventListener('blur', handleVisibilityOrBlur);
      document.removeEventListener('visibilitychange', handleVisibilityOrBlur);
    };
  }, [isDragging, resetTouch]);

  const {dx, dy} = locked ? {dx: 0, dy: 0} : activeVector;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (locked) return;
    // Track a single finger for movement so simultaneous button taps never steal/break walking
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== e.pointerId) {
      return;
    }
    e.preventDefault();
    activePointerIdRef.current = e.pointerId;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events that lack pointer capture support
    }
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (locked || activePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerRelease = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    resetTouch();
  };

  // Dedicated Bottom-Left Floating Virtual Joystick for Android Landscape Cockpit
  if (variant === 'landscape-overlay') {
    const thumbX = isDragging ? knobOffset.x : dx * 26;
    const thumbY = isDragging ? knobOffset.y : dy * 26;

    return (
      <div
        ref={padRef}
        role="application"
        aria-label="จอยสติ๊กควบคุมการเดิน 8 ทิศทาง"
        aria-disabled={locked}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerRelease}
        onPointerCancel={handlePointerRelease}
        onLostPointerCapture={handlePointerRelease}
        onContextMenu={(e) => e.preventDefault()}
        className={`touch-joystick-zone relative w-[124px] h-[124px] rounded-full bg-[#0D1021]/80 border-[3px] ${
          isDragging || isMoving
            ? 'border-[#F5B82E] shadow-[0_0_0_2px_rgba(245,184,46,0.28)]'
            : 'border-[#4B5896]/90 shadow-lg'
        } flex items-center justify-center transition-opacity ${
          locked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
        }`}
      >
        {/* Subtle Directional Guides (Non-interactive) */}
        <ArrowUp
          className={`w-4 h-4 absolute top-1.5 left-1/2 -translate-x-1/2 pointer-events-none ${
            dy < 0 ? 'text-[#F5B82E]' : 'text-[#7C8CD6]/70'
          }`}
        />
        <ArrowDown
          className={`w-4 h-4 absolute bottom-1.5 left-1/2 -translate-x-1/2 pointer-events-none ${
            dy > 0 ? 'text-[#F5B82E]' : 'text-[#7C8CD6]/70'
          }`}
        />
        <ArrowLeft
          className={`w-4 h-4 absolute left-1.5 top-1/2 -translate-y-1/2 pointer-events-none ${
            dx < 0 ? 'text-[#F5B82E]' : 'text-[#7C8CD6]/70'
          }`}
        />
        <ArrowRight
          className={`w-4 h-4 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none ${
            dx > 0 ? 'text-[#F5B82E]' : 'text-[#7C8CD6]/70'
          }`}
        />

        {/* Inner Track Ring */}
        <div className="w-[62px] h-[62px] rounded-full border border-dashed border-[#3C4678] pointer-events-none" />

        {/* Dynamic Thumb Knob */}
        <div
          style={{
            transform: `translate3d(${thumbX}px, ${thumbY}px, 0)`,
          }}
          className={`w-12 h-12 rounded-full border-2 flex items-center justify-center pointer-events-none transition-transform duration-75 ${
            locked
              ? 'bg-[#2A1D2E] border-[#F5B82E] text-[#F5B82E]'
              : isDragging || isMoving
                ? 'bg-[#F5B82E] border-[#FFF3C4] text-[#0D1021] shadow-md'
                : 'bg-[#1D2448]/95 border-[#6C7CC7] text-[#F4F6FF]'
          }`}
        >
          <span className="font-pixel text-[8px] font-bold">
            {locked ? 'LOCK' : isMoving ? 'MOVE' : 'PAD'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-row lg:flex-col items-center justify-between gap-3 sm:gap-4 w-full">
      {/* 8-Way Continuous Touch Virtual D-Pad */}
      <div
        ref={padRef}
        role="application"
        aria-label="ปุ่มควบคุมทิศทาง 8 ทิศทางสำหรับมือถือ"
        aria-disabled={locked}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerRelease}
        onPointerCancel={handlePointerRelease}
        onLostPointerCapture={handlePointerRelease}
        onContextMenu={(e) => e.preventDefault()}
        className={`touch-joystick-zone grid grid-cols-3 grid-rows-3 gap-1.5 p-2 bg-[#0D1021] border-[3px] border-[#3C4678] shrink-0 transition-opacity ${
          locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        }`}
      >
        <PadCell isActive={dx === -1 && dy === -1} label="เดินเฉียงซ้ายบน" subtle>
          <ArrowUpLeft className="w-4 h-4" />
        </PadCell>
        <PadCell isActive={dx === 0 && dy === -1} label="เดินขึ้น">
          <ArrowUp className="w-6 h-6" />
        </PadCell>
        <PadCell isActive={dx === 1 && dy === -1} label="เดินเฉียงขวาบน" subtle>
          <ArrowUpRight className="w-4 h-4" />
        </PadCell>

        <PadCell isActive={dx === -1 && dy === 0} label="เดินซ้าย">
          <ArrowLeft className="w-6 h-6" />
        </PadCell>
        <div
          className={`min-w-[48px] min-h-[48px] sm:min-w-[54px] sm:min-h-[54px] flex items-center justify-center border-2 pointer-events-none ${
            locked
              ? 'bg-[#2A1D2E] border-[#F5B82E] text-[#F5B82E]'
              : isMoving
                ? 'bg-[#1D284E] border-[#2EE59D] text-[#2EE59D]'
                : 'bg-[#12162E] border-[#232A52] text-[#7C8CD6]'
          }`}
        >
          <span className="font-pixel text-[9px]">
            {locked ? 'PAUSE' : isMoving ? 'WALK' : 'IDLE'}
          </span>
        </div>
        <PadCell isActive={dx === 1 && dy === 0} label="เดินขวา">
          <ArrowRight className="w-6 h-6" />
        </PadCell>

        <PadCell isActive={dx === -1 && dy === 1} label="เดินเฉียงซ้ายล่าง" subtle>
          <ArrowDownLeft className="w-4 h-4" />
        </PadCell>
        <PadCell isActive={dx === 0 && dy === 1} label="เดินลง">
          <ArrowDown className="w-6 h-6" />
        </PadCell>
        <PadCell isActive={dx === 1 && dy === 1} label="เดินเฉียงขวาล่าง" subtle>
          <ArrowDownRight className="w-4 h-4" />
        </PadCell>
      </div>

      {/* Location Info, NPC Talk Action & Reset Spawn Action */}
      <div className="flex-1 w-full space-y-2.5 min-w-0">
        {nearbyNpc && onTalkNpc && !locked && (
          <button
            type="button"
            onClick={() => onTalkNpc(nearbyNpc)}
            className="w-full pixel-btn-primary inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-bold px-3 py-2.5 min-h-[44px] cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 shrink-0" />
            <span className="truncate">พูดคุย · {nearbyNpc.name}</span>
          </button>
        )}

        <div className="p-3 bg-[#0D1021] border-2 border-[#2C3566]">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-pixel text-[#2EE59D]">
              {locked ? 'PAUSED' : isMoving ? 'MOVING' : 'IDLE'}
            </span>
            <span className="font-pixel text-[#F5B82E] tabular-nums">
              X:{coords.x} Y:{coords.y}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-semibold text-white truncate">
              {zoneLabel}
            </div>
            <span className="font-pixel text-[9px] text-[#38BDF8] shrink-0 tabular-nums">
              NPC {talkedCount}/{totalNpcCount}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[#9AA6D6]">
            {locked
              ? 'ล็อกการเดินชั่วคราวระหว่างเปิดหน้าต่างสนทนาหรือสถานะ'
              : 'แตะค้างหรือลากบน D-Pad เพื่อเดิน 8 ทิศทาง (กด E/Enter เมื่อใกล้ NPC)'}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetPosition}
          disabled={locked}
          className={`w-full pixel-btn-secondary inline-flex items-center justify-center gap-2 text-xs font-semibold px-3 py-2.5 min-h-[44px] ${
            locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
          }`}
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>กลับจุดเริ่มต้นกลางหมู่บ้าน</span>
        </button>
      </div>
    </div>
  );
}
