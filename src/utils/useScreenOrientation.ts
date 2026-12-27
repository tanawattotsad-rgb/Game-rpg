import {useCallback, useEffect, useState} from 'react';

export interface ScreenOrientationState {
  width: number;
  height: number;
  isLandscape: boolean;
  isMobileLandscape: boolean;
  isShortLandscape: boolean;
  isMobilePortrait: boolean;
  aspectBucket: '16:9' | '18:9' | '19.5:9' | '20:9' | 'portrait' | 'standard';
}

function readOrientationState(): ScreenOrientationState {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 720,
      isLandscape: true,
      isMobileLandscape: false,
      isShortLandscape: false,
      isMobilePortrait: false,
      aspectBucket: '16:9',
    };
  }

  const vvHeight = window.visualViewport?.height;
  const vvWidth = window.visualViewport?.width;
  const width = Math.max(1, Math.round(vvWidth || window.innerWidth || 360));
  const height = Math.max(1, Math.round(vvHeight || window.innerHeight || 640));
  const mediaLandscape =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(orientation: landscape)').matches
      : width > height;
  const isLandscape = mediaLandscape || width > height;
  const isMobileLandscape = isLandscape && height <= 560 && width <= 1100;
  const isShortLandscape = isMobileLandscape && height <= 430;
  const isMobilePortrait = !isLandscape && width <= 767;

  let aspectBucket: ScreenOrientationState['aspectBucket'] = 'standard';
  if (!isLandscape) {
    aspectBucket = 'portrait';
  } else {
    const ratio = width / height;
    if (ratio >= 2.2) {
      aspectBucket = '20:9';
    } else if (ratio >= 2.08) {
      aspectBucket = '19.5:9';
    } else if (ratio >= 1.9) {
      aspectBucket = '18:9';
    } else if (ratio >= 1.65) {
      aspectBucket = '16:9';
    }
  }

  return {
    width,
    height,
    isLandscape,
    isMobileLandscape,
    isShortLandscape,
    isMobilePortrait,
    aspectBucket,
  };
}

export function useScreenOrientation() {
  const [state, setState] = useState<ScreenOrientationState>(() => readOrientationState());

  useEffect(() => {
    const update = () => {
      const next = readOrientationState();
      setState((prev) =>
        prev.width === next.width &&
        prev.height === next.height &&
        prev.isLandscape === next.isLandscape &&
        prev.isMobileLandscape === next.isMobileLandscape &&
        prev.isShortLandscape === next.isShortLandscape &&
        prev.isMobilePortrait === next.isMobilePortrait &&
        prev.aspectBucket === next.aspectBucket
          ? prev
          : next,
      );
    };
    update();

    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    window.visualViewport?.addEventListener('resize', update);
    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(orientation: landscape)')
        : null;
    mql?.addEventListener?.('change', update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.visualViewport?.removeEventListener('resize', update);
      mql?.removeEventListener?.('change', update);
    };
  }, []);

  /**
   * Attempts Fullscreen + Orientation Lock where allowed by browser/OS.
   * Returns honest status feedback if blocked (e.g., iFrame or browser security restriction).
   */
  const requestLandscapeMode = useCallback(async (): Promise<{
    locked: boolean;
    message: string;
  }> => {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      return {
        locked: false,
        message: 'อุปกรณ์นี้ไม่รองรับการตรวจจับหน้าจอ กรุณาหมุนเครื่องด้วยตนเอง',
      };
    }

    try {
      const rootEl = document.documentElement;
      if (!document.fullscreenElement && rootEl.requestFullscreen) {
        await rootEl.requestFullscreen();
      }
      const orientationApi = window.screen?.orientation as
        | (ScreenOrientation & {lock?: (mode: string) => Promise<void>})
        | undefined;
      if (orientationApi?.lock) {
        await orientationApi.lock('landscape');
        return {
          locked: true,
          message: 'เข้าสู่โหมดเต็มจอแนวนอนแล้ว',
        };
      }
      return {
        locked: false,
        message:
          'เบราว์เซอร์นี้อนุญาตเฉพาะโหมดเต็มจอ กรุณาหมุนมือถือเป็นแนวนอนด้วยตนเอง',
      };
    } catch {
      return {
        locked: false,
        message:
          'เบราว์เซอร์หรือ iFrame ปัจจุบันไม่อนุญาตให้บังคับหมุนจออัตโนมัติ กรุณาหมุนมือถือเป็นแนวนอน',
      };
    }
  }, []);

  return {
    ...state,
    requestLandscapeMode,
  };
}
