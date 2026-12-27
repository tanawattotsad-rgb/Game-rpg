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
import {memo, useCallback, useEffect, useRef, useState} from 'react';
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

function getSectorVector(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  deadzoneRatio = 0.16,
): MovementVector {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dxRaw = clientX - cx;
  const dyRaw = clientY - cy;
  const distance = Math.hypot(dxRaw, dyRaw);
  const deadzone = Math.max(9, Math.min(rect.width, rect.height) * 0.5 * deadzoneRatio);

  if (distance < deadzone) {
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
      className={`min-w-[46px] min-h-[46px] sm:min-w-[52px] sm:min-h-[52px] flex items-center justify-center border-2 select-none pointer-events-none transition-colors ${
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

export const VirtualControls = memo(function VirtualControls({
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
  totalNpcCount = 5,
  variant = 'panel',
}: VirtualControlsProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const lastEmittedVecRef = useRef<MovementVector>({dx: 0, dy: 0});
  const knobRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const applyKnobTransform = useCallback((x: number, y: number) => {
    const el = knobRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${Math.round(x * 10) / 10}px, ${Math.round(y * 10) / 10}px, 0)`;
  }, []);

  const resetTouch = useCallback(() => {
    activePointerIdRef.current = null;
    setIsDragging(false);
    applyKnobTransform(0, 0);
    if (lastEmittedVecRef.current.dx !== 0 || lastEmittedVecRef.current.dy !== 0) {
      lastEmittedVecRef.current = {dx: 0, dy: 0};
      onVectorChange({dx: 0, dy: 0});
    }
  }, [applyKnobTransform, onVectorChange]);

  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      if (locked) return;
      const el = padRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nextVec = getSectorVector(
        clientX,
        clientY,
        rect,
        variant === 'landscape-overlay' ? 0.16 : 0.14,
      );
      const maxKnobRadius = variant === 'landscape-overlay' ? 30 : 26;
      const knob = getClampedKnobOffset(clientX, clientY, rect, maxKnobRadius);
      // Direct compositor transform keeps joystick buttery smooth during multi-touch drags
      applyKnobTransform(knob.x, knob.y);

      if (
        nextVec.dx !== lastEmittedVecRef.current.dx ||
        nextVec.dy !== lastEmittedVecRef.current.dy
      ) {
        lastEmittedVecRef.current = nextVec;
        onVectorChange(nextVec);
      }
    },
    [applyKnobTransform, locked, onVectorChange, variant],
  );

  // Sync knob snap when driven by keyboard instead of touch drag
  useEffect(() => {
    if (!isDragging && variant === 'landscape-overlay') {
      const mag = activeVector.dx !== 0 && activeVector.dy !== 0 ? Math.SQRT1_2 : 1;
      applyKnobTransform(activeVector.dx * 22 * mag, activeVector.dy * 22 * mag);
    }
  }, [activeVector.dx, activeVector.dy, applyKnobTransform, isDragging, variant]);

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
    // Strict multi-touch isolation: only track the finger that claimed the joystick
    if (activePointerIdRef.current !== null && activePointerIdRef.current !== e.pointerId) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    activePointerIdRef.current = e.pointerId;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events lacking pointer capture support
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
    const isActive = isDragging || isMoving;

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
        className={`touch-joystick-zone relative w-[112px] h-[112px] sm:w-[122px] sm:h-[122px] rounded-full border-2 flex items-center justify-center transition-opacity ${
          isActive
            ? 'bg-[#0D1021]/80 border-[#F5B82E] shadow-[0_0_0_3px_rgba(245,184,46,0.22)]'
            : 'bg-[#0D1021]/58 border-[#4B5896]/80 shadow-md'
        } ${locked ? 'opacity-35 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {/* Subtle Directional Guides */}
        <ArrowUp
          className={`w-3.5 h-3.5 absolute top-1.5 left-1/2 -translate-x-1/2 pointer-events-none transition-colors ${
            dy < 0 ? 'text-[#F5B82E]' : 'text-[#9AA6D6]/60'
          }`}
        />
        <ArrowDown
          className={`w-3.5 h-3.5 absolute bottom-1.5 left-1/2 -translate-x-1/2 pointer-events-none transition-colors ${
            dy > 0 ? 'text-[#F5B82E]' : 'text-[#9AA6D6]/60'
          }`}
        />
        <ArrowLeft
          className={`w-3.5 h-3.5 absolute left-1.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
            dx < 0 ? 'text-[#F5B82E]' : 'text-[#9AA6D6]/60'
          }`}
        />
        <ArrowRight
          className={`w-3.5 h-3.5 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
            dx > 0 ? 'text-[#F5B82E]' : 'text-[#9AA6D6]/60'
          }`}
        />

        {/* Inner Track Ring */}
        <div
          className={`w-[58px] h-[58px] rounded-full border pointer-events-none transition-colors ${
            isActive
              ? 'border-[#F5B82E]/55 bg-[#F5B82E]/8'
              : 'border-dashed border-[#3C4678]/80'
          }`}
        />

        {/* Dynamic Analog Thumb Knob (Direct DOM Transform) */}
        <div
          ref={knobRef}
          className={`absolute w-11 h-11 rounded-full border-2 flex items-center justify-center pointer-events-none will-change-transform transition-colors ${
            locked
              ? 'bg-[#2A1D2E] border-[#F5B82E]/70 text-[#F5B82E]'
              : isActive
                ? 'bg-[#F5B82E] border-[#FFF3C4] text-[#0D1021] shadow-lg'
                : 'bg-[#1D2448]/88 border-[#6C7CC7] text-[#F4F6FF]'
          }`}
        >
          <span className="font-thai text-[11px] font-bold leading-none">
            {locked ? 'ล็อก' : isActive ? 'เดิน' : 'โยก'}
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
        className={`touch-joystick-zone grid grid-cols-3 grid-rows-3 gap-1.5 p-2 bg-[#0D1021] border-2 border-[#3C4678] shrink-0 transition-opacity ${
          locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        }`}
      >
        <PadCell isActive={dx === -1 && dy === -1} label="เดินเฉียงซ้ายบน" subtle>
          <ArrowUpLeft className="w-4 h-4" />
        </PadCell>
        <PadCell isActive={dx === 0 && dy === -1} label="เดินขึ้น">
          <ArrowUp className="w-5 h-5" />
        </PadCell>
        <PadCell isActive={dx === 1 && dy === -1} label="เดินเฉียงขวาบน" subtle>
          <ArrowUpRight className="w-4 h-4" />
        </PadCell>

        <PadCell isActive={dx === -1 && dy === 0} label="เดินซ้าย">
          <ArrowLeft className="w-5 h-5" />
        </PadCell>
        <div
          className={`min-w-[46px] min-h-[46px] sm:min-w-[52px] sm:min-h-[52px] flex items-center justify-center border-2 pointer-events-none ${
            locked
              ? 'bg-[#2A1D2E] border-[#F5B82E] text-[#F5B82E]'
              : isMoving
                ? 'bg-[#1D284E] border-[#2EE59D] text-[#2EE59D]'
                : 'bg-[#12162E] border-[#232A52] text-[#7C8CD6]'
          }`}
        >
          <span className="font-thai text-[10px] font-bold leading-none">
            {locked ? 'หยุด' : isMoving ? 'เดิน' : 'นิ่ง'}
          </span>
        </div>
        <PadCell isActive={dx === 1 && dy === 0} label="เดินขวา">
          <ArrowRight className="w-5 h-5" />
        </PadCell>

        <PadCell isActive={dx === -1 && dy === 1} label="เดินเฉียงซ้ายล่าง" subtle>
          <ArrowDownLeft className="w-4 h-4" />
        </PadCell>
        <PadCell isActive={dx === 0 && dy === 1} label="เดินลง">
          <ArrowDown className="w-5 h-5" />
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

        <div className="p-3 bg-[#0D1021] border border-[#2C3566]">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-thai font-bold text-[#2EE59D]">
              {locked ? 'หยุดชั่วคราว' : isMoving ? 'กำลังเดิน' : 'พร้อมเดิน'}
            </span>
            <span className="font-pixel text-[#F5B82E] tabular-nums">
              X:{coords.x} Y:{coords.y}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-semibold text-white truncate">
              {zoneLabel}
            </div>
            {totalNpcCount > 0 && (
              <span className="font-pixel text-[9px] text-[#38BDF8] shrink-0 tabular-nums">
                NPC {talkedCount}/{totalNpcCount}
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-[#9AA6D6]">
            {locked
              ? 'ล็อกการเดินชั่วคราวระหว่างเปิดหน้าต่างสนทนาหรือสถานะ'
              : 'แตะค้างหรือลากบน D-Pad / Joystick เพื่อเดิน 8 ทิศทาง'}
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
          <span>กลับจุดเริ่มต้นแผนที่</span>
        </button>
      </div>
    </div>
  );
});
