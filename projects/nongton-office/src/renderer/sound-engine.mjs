export const DISPATCH_CHIME_NOTES = Object.freeze([392.0, 587.33]);
export const DONE_CHIME_NOTES = Object.freeze([523.25, 659.25, 783.99, 1046.5]);

function scheduleTone(audioCtx, freqHz, startOffsetSec, durationSec, peakGain, waveType = "triangle") {
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  const startAt = audioCtx.currentTime + startOffsetSec;
  osc.type = waveType;
  osc.frequency.setValueAtTime(freqHz, startAt);
  gainNode.gain.setValueAtTime(0.0001, startAt);
  gainNode.gain.exponentialRampToValueAtTime(peakGain, startAt + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSec);
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  osc.start(startAt);
  osc.stop(startAt + durationSec + 0.02);
}

export function createVillageSoundEngine() {
  let audioCtx = null;
  let soundEnabled = true;

  function ensureContext() {
    if (!soundEnabled || typeof window === "undefined") {
      return null;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) {
      return null;
    }
    if (!audioCtx) {
      audioCtx = new AudioCtor();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function unlockOnInteraction() {
    ensureContext();
  }

  function playNoteSequence(notes, stepSec, durationSec, peakGain) {
    const ctx = ensureContext();
    if (!ctx) {
      return false;
    }
    notes.forEach((freqHz, idx) => {
      scheduleTone(ctx, freqHz, idx * stepSec, durationSec, peakGain, "triangle");
    });
    return true;
  }

  return {
    unlockOnInteraction,
    isEnabled: () => soundEnabled,
    toggle: () => {
      soundEnabled = !soundEnabled;
      if (soundEnabled) {
        playNoteSequence([523.25], 0, 0.14, 0.05);
      }
      return soundEnabled;
    },
    playDispatchChime: () => playNoteSequence(DISPATCH_CHIME_NOTES, 0.09, 0.22, 0.065),
    playDoneChime: () => playNoteSequence(DONE_CHIME_NOTES, 0.09, 0.34, 0.085),
    playDoorClick: () => playNoteSequence([190, 130], 0.04, 0.08, 0.03)
  };
}
