// The Last Lighthouse — sound, synthesized with WebAudio: no audio files, no
// network. A click blip, a two-note pickup chime, a talk murmur, and a little
// arpeggio when the lamp catches. Everything is quiet and short.

/** Create the sound board. Nothing plays until the first user gesture. */
export function createAudio() {
  let ctx = null;
  let master = null;

  function ensure() {
    if (ctx) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, start, duration, type, volume) {
    if (!ensure() || ctx.state === 'suspended') {
      ctx?.resume().catch(() => {});
      if (!ctx || ctx.state === 'suspended') return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ctx.currentTime + start);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + duration + 0.05);
  }

  return {
    click() {
      tone(660, 0, 0.07, 'triangle', 0.5);
    },
    pickup() {
      tone(523, 0, 0.12, 'sine', 0.6);
      tone(784, 0.09, 0.16, 'sine', 0.6);
    },
    talk() {
      tone(330, 0, 0.09, 'sine', 0.35);
      tone(392, 0.08, 0.09, 'sine', 0.35);
    },
    win() {
      tone(523, 0, 0.16, 'sine', 0.6);
      tone(659, 0.12, 0.16, 'sine', 0.6);
      tone(784, 0.24, 0.2, 'sine', 0.6);
      tone(1047, 0.36, 0.34, 'sine', 0.6);
    },
  };
}
