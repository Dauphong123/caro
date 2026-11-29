// Simple generated tones (Web Audio), no sound files.
(function (root) {
  function createSound(storage) {
    let ctx = null;
    let muted = storage ? storage.getItem('caro.muted') === '1' : false;

    function audio() {
      if (!ctx) {
        const AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function tone(freq, start, dur, type = 'triangle', gain = 0.18, endFreq) {
      const a = audio();
      if (!a || muted) return;
      const t = a.currentTime + start;
      const osc = a.createOscillator();
      const g = a.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(a.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    return {
      get muted() {
        return muted;
      },
      toggleMute() {
        muted = !muted;
        if (storage) storage.setItem('caro.muted', muted ? '1' : '0');
        return muted;
      },
      place(side) {
        tone(side === 'cross' ? 880 : 587, 0, 0.09);
      },
      takeBack() {
        tone(330, 0, 0.16, 'sine', 0.16, 165);
      },
      win() {
        [523, 659, 784].forEach((f, i) => tone(f, i * 0.12, i === 2 ? 0.4 : 0.14, 'triangle', 0.2));
      },
      nope() {
        tone(140, 0, 0.08, 'square', 0.05);
      },
    };
  }

  root.Caro = Object.assign(root.Caro || {}, { createSound });
})(typeof globalThis !== 'undefined' ? globalThis : this);
