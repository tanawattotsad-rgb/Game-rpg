import {Maximize2, RotateCw, X} from 'lucide-react';
import {useState} from 'react';

interface OrientationBannerProps {
  isMobilePortrait: boolean;
  onRequestLandscape?: () => Promise<{locked: boolean; message: string}>;
}

/**
 * Non-blocking recommendation banner shown on Android Portrait game screens
 * so players know Landscape mode is optimal, while respecting browser lock limits.
 */
export function OrientationBanner({
  isMobilePortrait,
  onRequestLandscape,
}: OrientationBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  if (!isMobilePortrait || dismissed) {
    return null;
  }

  const handleTryLandscape = async () => {
    if (!onRequestLandscape) return;
    const result = await onRequestLandscape();
    setStatusMessage(result.message);
  };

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
              <p className="font-pixel text-[10px] text-[#F5B82E]">
                ANDROID LANDSCAPE RECOMMENDED
              </p>
              <p className="text-xs text-[#E4E9FF] leading-relaxed mt-0.5">
                แนะนำให้หมุนมือถือเป็น<strong>แนวนอน (Landscape 16:9 – 20:9)</strong> เพื่อมุมมองแผนที่กว้างขึ้นและควบคุมด้วยสองมือถนัดที่สุด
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
              className="pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs font-semibold cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#2EE59D] shrink-0" />
              <span>ลองเปิดเต็มจอแนวนอน</span>
            </button>
          )}
          {statusMessage && (
            <span className="text-[11px] text-[#FDE68A] leading-snug">
              {statusMessage}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
