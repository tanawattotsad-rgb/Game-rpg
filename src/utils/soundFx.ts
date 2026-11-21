let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType = 'square',
  startDelaySec = 0,
  volume = 0.05,
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + startDelaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec);
  } catch {
    // Audio playback blocked or unavailable
  }
}

export function playClickSfx(enabled: boolean): void {
  if (!enabled) return;
  playTone(587.33, 0.06, 'square', 0, 0.04);
}

export function playSelectSfx(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.06, 'square', 0, 0.04);
  playTone(659.25, 0.08, 'square', 0.055, 0.04);
}

export function playLevelUpSfx(enabled: boolean): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, 0.12, 'square', idx * 0.08, 0.045);
  });
}

export function playErrorSfx(enabled: boolean): void {
  if (!enabled) return;
  playTone(220, 0.09, 'sawtooth', 0, 0.04);
  playTone(174.61, 0.14, 'sawtooth', 0.08, 0.04);
}
