"use strict";
/* Lanternfall sound: tiny WebAudio synth, no audio files. */
const Snd = (() => {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + (delay || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, delay) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + (delay || 0);
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const g = ctx.createGain(); g.gain.value = vol || 0.1;
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1400;
    src.connect(f).connect(g).connect(ctx.destination); src.start(t);
  }
  return {
    get muted() { return muted; },
    toggle() { muted = !muted; if (!muted) tone(660, 0.12, "sine", 0.1); return muted; },
    click() { tone(520, 0.07, "triangle", 0.07, 700); },
    draw() { noise(0.09, 0.05); tone(880, 0.08, "sine", 0.04, 1180, 0.02); },
    play() { tone(392, 0.14, "triangle", 0.1, 587); tone(784, 0.16, "sine", 0.07, null, 0.05); },
    hit() { noise(0.14, 0.16); tone(150, 0.18, "sawtooth", 0.09, 60); },
    hurt() { tone(220, 0.22, "sawtooth", 0.1, 110); noise(0.1, 0.08); },
    block() { tone(320, 0.16, "square", 0.05, 240); tone(640, 0.12, "sine", 0.06, null, 0.03); },
    burn() { noise(0.3, 0.09); tone(980, 0.25, "sawtooth", 0.03, 420); },
    heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, "sine", 0.08, null, i * 0.09)); },
    coin() { tone(988, 0.1, "square", 0.05); tone(1319, 0.18, "square", 0.05, null, 0.08); },
    power() { [262, 392, 523, 784].forEach((f, i) => tone(f, 0.3, "triangle", 0.09, null, i * 0.08)); },
    turn() { tone(440, 0.12, "triangle", 0.08, 554); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.34, "triangle", 0.11, null, i * 0.14)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "triangle", 0.1, null, i * 0.18)); }
  };
})();
