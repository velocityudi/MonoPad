// Retro piezo keypad & LCD audio synthesizer (Web Audio API, zero external assets)
window.SP_AUDIO = (() => {
  let ctx = null;
  function ensure() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function enabled() {
    return window.SP_STATE ? window.SP_STATE.get().sound : true;
  }

  function tone(freq = 880, dur = 0.045, type = 'square', vol = 0.035, delay = 0) {
    if (!enabled()) return;
    const c = ensure();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime + delay);
      g.gain.setValueAtTime(0.0001, c.currentTime + delay);
      g.gain.linearRampToValueAtTime(vol, c.currentTime + delay + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(c.currentTime + delay);
      osc.stop(c.currentTime + delay + dur + 0.01);
    } catch (_) {}
  }

  return {
    click: () => tone(940, 0.028, 'square', 0.025),
    key: (n = 0) => tone(520 + (Number(n) || 0) * 35, 0.038, 'square', 0.028),
    ok: () => { tone(660, 0.05, 'square', 0.03, 0); tone(990, 0.08, 'square', 0.03, 0.06); },
    err: () => { tone(240, 0.09, 'sawtooth', 0.03, 0); tone(180, 0.11, 'sawtooth', 0.03, 0.09); },
    chime: () => { tone(523, 0.12, 'square', 0.03, 0); tone(659, 0.12, 'square', 0.03, 0.13); tone(784, 0.22, 'square', 0.03, 0.26); },
    score: () => tone(1046, 0.05, 'triangle', 0.04)
  };
})();
