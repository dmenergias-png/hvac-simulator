// Sons gerados pelo navegador, sem ficheiros.
let C = null, mot = null, ven = null, zum = null, on = true;
export function ligarSom(v) { on = v; if (C) C.master.gain.value = v ? .5 : 0; }
export function acordar() {
  if (C) { if (C.ctx.state === 'suspended') C.ctx.resume().catch(() => {}); return; }
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)(), master = ctx.createGain(); master.gain.value = on ? .5 : 0; master.connect(ctx.destination);
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); let u = 0; for (let i = 0; i < d.length; i++) { u = u * .97 + (Math.random() * 2 - 1) * .03; d[i] = u * 6; }
    C = { ctx, master, ruido: b };
    const fonte = (f, q) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(master); s.start(); return g; };
    ven = fonte(900, .4);
    const osc = (fs, tipo, corte) => { const g = ctx.createGain(); g.gain.value = 0; const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = corte; fl.connect(g).connect(master); for (const [f, a] of fs) { const o = ctx.createOscillator(), h = ctx.createGain(); o.type = tipo; o.frequency.value = f; h.gain.value = a; o.connect(h).connect(fl); o.start(); } return g; };
    mot = osc([[50, .5], [100, .3], [149, .12]], 'triangle', 500); zum = osc([[100, .5], [200, .25]], 'sawtooth', 700);
  } catch { C = null; }
}
export function ambiente(e, vista) {
  if (!C) return; const f = vista === 'maquina' || vista === 'exterior' ? 1 : .18, i = vista === 'interior' ? 1 : vista === 'sala' ? .5 : .15, t = C.ctx.currentTime;
  ven.gain.setTargetAtTime(e ? e.vi * i * .16 * (1 - .5 * e.filtro) + e.ve * f * .22 : 0, t, .3);
  mot.gain.setTargetAtTime(e && e.roda ? f * .3 : 0, t, .4); zum.gain.setTargetAtTime(e && e.el && e.el.comp === 'preso' ? f * .22 : 0, t, .08);
}
function nota(f, d, tipo = 'sine', v = .2, a = 0) { if (!C) return; const t = C.ctx.currentTime + a, o = C.ctx.createOscillator(), g = C.ctx.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(C.master); o.start(t); o.stop(t + d); }
function sopro(f, d, v) { if (!C) return; const s = C.ctx.createBufferSource(), l = C.ctx.createBiquadFilter(), g = C.ctx.createGain(), t = C.ctx.currentTime; s.buffer = C.ruido; l.type = 'bandpass'; l.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(l).connect(g).connect(C.master); s.start(t); s.stop(t + d); }
export const som = {
  toque: () => sopro(2200, .05, .5), bip: () => nota(1900, .09, 'square', .05), clique: () => { sopro(1500, .07, 1.2); nota(160, .06, 'square', .12); }, choque: () => { for (let i = 0; i < 6; i++) nota(90 + Math.random() * 1500, .07, 'sawtooth', .25, i * .05); },
  gas: () => sopro(4200, .8, 2), chave: () => { for (let i = 0; i < 3; i++) sopro(3000, .04, .8 + i * .1); }, certo: () => [523, 659, 784].forEach((f, i) => nota(f, .25, 'triangle', .22, i * .1)), errado: () => [300, 220].forEach((f, i) => nota(f, .3, 'triangle', .22, i * .15)), moeda: () => [988, 1319].forEach((f, i) => nota(f, .3, 'square', .06, i * .08)), furar: () => sopro(700, .5, 2.5),
};
