import {Component, type ErrorInfo, type ReactNode} from 'react';

interface ChunkErrorBoundaryProps {
  children: ReactNode;
  label?: string;
  onReset?: () => void;
}

interface ChunkErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

function isChunkLoadError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('failed to fetch dynamically imported module') ||
    lower.includes('loading chunk') ||
    lower.includes('importing a module script failed')
  );
}

export class ChunkErrorBoundary extends Component<
  ChunkErrorBoundaryProps,
  ChunkErrorBoundaryState
> {
  state: ChunkErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ChunkErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message ?? 'Unknown error',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error is rendered cleanly in fallback UI without crashing the entire app.
  }

  private handleRetry = (): void => {
    this.setState({hasError: false, errorMessage: ''});
    this.props.onReset?.();
  };

  private handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const chunkError = isChunkLoadError(this.state.errorMessage);
    return (
      <div className="min-h-[50dvh] flex items-center justify-center p-4">
        <div className="pixel-frame-gold bg-[#12162F] max-w-md w-full p-5 text-center space-y-3">
          <div className="font-pixel text-xs text-[#F5B82E]">
            {chunkError ? 'MODULE LOAD ERROR' : 'VIEW ERROR'}
          </div>
          <p className="text-sm text-[#F4F6FF]">
            {chunkError
              ? `โหลด${this.props.label ?? 'หน้าเกม'}ไม่สำเร็จชั่วคราว (ข้อมูลเซฟของคุณยังปลอดภัยครบถ้วน)`
              : `เกิดข้อผิดพลาดในการแสดง${this.props.label ?? 'หน้าเกม'}`}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="px-4 py-2 min-h-[40px] bg-[#2EE59D] text-[#0D1021] font-pixel text-[11px] border-2 border-[#0D1021] cursor-pointer"
            >
              ลองอีกครั้ง
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-4 py-2 min-h-[40px] bg-[#1E254B] text-[#F4F6FF] font-pixel text-[11px] border-2 border-[#F5B82E] cursor-pointer"
            >
              รีโหลดหน้า
            </button>
          </div>
        </div>
      </div>
    );
  }
}
