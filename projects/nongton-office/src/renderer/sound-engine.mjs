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

function createSoftRainNodes(audioCtx) {
  const sampleCount = Math.floor(audioCtx.sampleRate * 2);
  const noiseBuffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
  const channel = noiseBuffer.getChannelData(0);
  let lastOut = 0;
  for (let idx = 0; idx < sampleCount; idx += 1) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.06 * white) / 1.06;
    channel[idx] = lastOut * 2.4;
  }
  const source = audioCtx.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 720;
  const gainNode = audioCtx.createGain();
  gainNode.gain.value = 0.028;
  source.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  source.start();
  return { source, filter, gainNode };
}

export function createVillageSoundEngine() {
  let audioCtx = null;
  let soundEnabled = true;
  let rainDesired = false;
  let rainNodes = null;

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

  function stopRainNodes() {
    if (!rainNodes) {
      return;
    }
    try {
      rainNodes.source.stop();
      rainNodes.source.disconnect();
    } catch (_err) {
      // Ignore already-stopped audio source
    }
    rainNodes = null;
  }

  function syncRainAmbient() {
    if (!soundEnabled || !rainDesired) {
      stopRainNodes();
      return false;
    }
    const ctx = ensureContext();
    if (!ctx) {
      return false;
    }
    if (!rainNodes) {
      rainNodes = createSoftRainNodes(ctx);
    }
    return true;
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
    unlockOnInteraction: () => {
      ensureContext();
      syncRainAmbient();
    },
    isEnabled: () => soundEnabled,
    isRainPlaying: () => Boolean(rainNodes),
    setRainAmbient: (shouldPlay) => {
      rainDesired = Boolean(shouldPlay);
      return syncRainAmbient();
    },
    toggle: () => {
      soundEnabled = !soundEnabled;
      syncRainAmbient();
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
