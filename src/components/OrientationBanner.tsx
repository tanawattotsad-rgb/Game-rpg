import {Maximize2, RotateCw, X} from 'lucide-react';
import {useEffect, useState} from 'react';

interface OrientationBannerProps {
  isMobilePortrait: boolean;
  onRequestLandscape?: () => Promise<{locked: boolean; message: string}>;
  fullOverlay?: boolean;
}

/**
 * Thai-primary Android Landscape recommendation.
 * - `fullOverlay` (used inside active Pixel World & Battle Arena gameplay on mobile portrait) displays a clean
 *   Royal Navy & Gold rotate screen that clears automatically when rotated to landscape,
 *   while still offering a non-blocking "เล่นต่อในแนวตั้งชั่วคราว" fallback if locking is unsupported.
 */
export function OrientationBanner({
  isMobilePortrait,
  onRequestLandscape,
  fullOverlay = false,
}: OrientationBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!isMobilePortrait) {
      setDismissed(false);
      setStatusMessage('');
    }
  }, [isMobilePortrait]);

  if (!isMobilePortrait || dismissed) {
    return null;
  }

  const handleTryLandscape = async () => {
    if (!onRequestLandscape) return;
    const result = await onRequestLandscape();
    setStatusMessage(result.message);
  };

  if (fullOverlay) {
    return (
      <div
        role="dialog"
        aria-modal="false"
        aria-label="แนะนำให้หมุนมือถือเป็นแนวนอน"
        className="fixed inset-0 z-[70] bg-[#0B0F21]/96 flex items-center justify-center p-5 safe-inset-hud"
      >
        <div className="pixel-modal-enter pixel-frame-gold bg-[#141A38] w-full max-w-sm p-5 text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-[#0D1021] border-2 border-[#F5B82E] flex items-center justify-center">
            <RotateCw className="w-8 h-8 text-[#F5B82E]" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-thai font-bold text-base text-[#F5B82E] leading-snug">
              กรุณาหมุนมือถือเป็นแนวนอน
            </h2>
            <p className="font-thai text-xs sm:text-sm text-[#E4E9FF] leading-relaxed">
              EduSpace RPG ออกแบบสำหรับหน้าจอ<strong>แนวนอน</strong> (16:9 – 20:9) เพื่อให้มองเห็นแผนที่กว้างขึ้นและกดจอยสติ๊กกับปุ่มโจมตีได้ถนัด เมื่อหมุนเครื่องเป็นแนวนอนระบบจะเข้าสู่หน้าเล่นให้อัตโนมัติ
            </p>
          </div>

          <div className="space-y-2">
            {onRequestLandscape && (
              <button
                type="button"
                onClick={handleTryLandscape}
                className="w-full pixel-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[48px] font-thai text-sm font-bold cursor-pointer"
              >
                <Maximize2 className="w-4 h-4 shrink-0" />
                <span>เปิดเต็มจอแนวนอน</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="w-full pixel-btn-secondary inline-flex items-center justify-center px-4 py-2 min-h-[44px] font-thai text-xs font-semibold text-[#C8D0F0] cursor-pointer"
            >
              เล่นต่อในแนวตั้งชั่วคราว
            </button>
          </div>

          {statusMessage && (
            <p className="font-thai text-[11px] text-[#FDE68A] leading-relaxed">
              {statusMessage}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="คำแนะนำการหมุนหน้าจอแนวนอน"
      className="safe-px pt-2"
    >
      <div className="max-w-7xl mx-auto p-3 bg-[#141A38] border-2 border-[#F5B82E] flex flex-col gap-2 shadow-lg">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 bg-[#0D1021] border border-[#F5B82E] flex items-center justify-center shrink-0 mt-0.5">
              <RotateCw className="w-4 h-4 text-[#F5B82E]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-thai font-bold text-xs text-[#F5B82E] leading-snug">
                แนะนำโหมดแนวนอนสำหรับมือถือ
              </p>
              <p className="font-thai text-xs text-[#E4E9FF] leading-relaxed mt-0.5">
                แนะนำให้หมุนมือถือเป็น<strong>แนวนอน (16:9 – 20:9)</strong> เพื่อมุมมองแผนที่กว้างขึ้นและควบคุมด้วยสองมือถนัดที่สุด
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="ซ่อนคำแนะนำการหมุนหน้าจอ"
            className="w-11 h-11 inline-flex items-center justify-center bg-[#0D1021] border border-[#3C4678] text-[#C8D0F0] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {onRequestLandscape && (
            <button
              type="button"
              onClick={handleTryLandscape}
              className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] font-thai text-xs font-semibold cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" />
              <span>ลองเปิดเต็มจอแนวนอน</span>
            </button>
          )}
          {statusMessage && (
            <span className="font-thai text-[11px] text-[#FDE68A] leading-snug">
              {statusMessage}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
