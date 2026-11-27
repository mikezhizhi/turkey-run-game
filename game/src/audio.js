// All sound is synthesised with WebAudio: no audio files, no network.
// A cheerful banjo-ish pluck loop carries the run; short blips mark jumps,
// corn, hits, the farmer's shouts and the escape fanfare.

const MELODY = [
  // An autumn hoe-down in G major, two bars that loop.
  [392, 0.5], [494, 0.5], [587, 0.5], [494, 0.5],
  [440, 0.5], [392, 0.5], [330, 1.0], [0, 0.5],
  [392, 0.5], [494, 0.5], [587, 0.5], [659, 0.5],
  [587, 0.5], [494, 0.5], [440, 1.0], [0, 0.5],
];
const BEAT = 0.22;

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let noteIndex = 0;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
    } catch {
      return false;
    }
    return true;
  }

  /** Call from any user gesture so the browser unlocks audio. */
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function pluck(freq, dur, vol = 0.5) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, t0);
    filter.frequency.exponentialRampToValueAtTime(500, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(musicGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function startMusic() {
    if (!ensure() || musicTimer) return;
    const step = () => {
      if (muted) return;
      const [freq, beats] = MELODY[noteIndex % MELODY.length];
      if (freq) pluck(freq, BEAT * beats * 1.8, 0.42);
      noteIndex += 1;
      musicTimer = window.setTimeout(step, BEAT * beats * 1000);
    };
    step();
  }

  function stopMusic() {
    if (musicTimer) {
      window.clearTimeout(musicTimer);
      musicTimer = null;
    }
  }

  return {
    unlock,
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      if (muted) stopMusic();
      else startMusic();
      return muted;
    },
    startMusic,
    stopMusic,
    click() {
      unlock();
      tone(660, 0.07, 'square', 0.12);
    },
    jump() {
      unlock();
      tone(320, 0.16, 'sine', 0.22, 0, 640);
    },
    doubleJump() {
      unlock();
      tone(480, 0.14, 'sine', 0.2, 0, 880);
      tone(960, 0.1, 'triangle', 0.12, 0.05);
    },
    land() {
      tone(140, 0.08, 'sine', 0.14, 0, 90);
    },
    corn() {
      tone(880, 0.09, 'triangle', 0.22);
      tone(1318, 0.12, 'triangle', 0.18, 0.06);
    },
    pie() {
      tone(784, 0.1, 'triangle', 0.22);
      tone(988, 0.1, 'triangle', 0.2, 0.07);
      tone(1175, 0.16, 'triangle', 0.2, 0.14);
    },
    feather() {
      [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.14, 'sine', 0.18, i * 0.06));
    },
    hit() {
      tone(180, 0.22, 'sawtooth', 0.3, 0, 60);
      tone(90, 0.3, 'square', 0.22, 0.02, 40);
    },
    gobble() {
      // Two quick descending gobbles, the turkey's signature.
      tone(300, 0.09, 'square', 0.16, 0, 180);
      tone(260, 0.09, 'square', 0.16, 0.11, 150);
      tone(300, 0.12, 'square', 0.16, 0.24, 170);
    },
    farmerShout() {
      tone(220, 0.12, 'sawtooth', 0.2, 0, 320);
      tone(280, 0.14, 'sawtooth', 0.2, 0.13, 380);
    },
    win() {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.22, i * 0.13));
    },
    lose() {
      [392, 370, 349, 311].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.16, i * 0.18));
    },
  };
}
