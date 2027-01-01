// HVAC Simulator — cena 3D (casa, unidades, ferramentas). Tudo modelado por código.
import * as T from 'three';
import { desenharAutocolante } from './marca.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
function tela(w, h, f, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
let semente = 7; const R = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const texMadeira = (c1, c2) => tela(512, 512, (g, w, h) => {
  for (let l = 0; l < 8; l++) { let x = -R() * 200; while (x < w) { const L = 170 + R() * 120; g.fillStyle = R() > .5 ? c1 : c2; g.fillRect(x, l * 64, L, 64);
    for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(60,30,10,${.04 + R() * .07})`; g.beginPath(); const y = l * 64 + R() * 64; g.moveTo(x, y); g.bezierCurveTo(x + L / 3, y + R() * 8 - 4, x + L * .6, y + R() * 8 - 4, x + L, y); g.stroke(); }
    g.fillStyle = 'rgba(30,15,5,.45)'; g.fillRect(x, l * 64, 1.5, 64); x += L; } g.fillStyle = 'rgba(30,15,5,.45)'; g.fillRect(0, l * 64, w, 1.5); }
}, 2.2, 3);
const texReboco = c => tela(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,0,0'},.025)`; g.fillRect(R() * w, R() * h, 2, 2); } }, 3, 2);
const texLadrilho = (c, j) => tela(256, 256, (g, w, h) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = c; g.fillRect(x * 128, y * 128, 128, 128); g.fillStyle = `rgba(80,40,20,${R() * .12})`; g.fillRect(x * 128, y * 128, 128, 128); } for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${R() * .06})`; g.fillRect(R() * w, R() * h, 2, 2); } g.strokeStyle = j; g.lineWidth = 5; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); g.strokeRect(0, 0, 256, 256); }, 5, 2);
const texAzulejo = () => tela(256, 256, (g, w, h) => { g.fillStyle = '#eef1ee'; g.fillRect(0, 0, w, h); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.save(); g.translate(x * 128 + 64, y * 128 + 64); g.strokeStyle = '#2f66a8'; g.fillStyle = '#2f66a8'; g.lineWidth = 5; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -30, 9, 20, 0, 0, 7); g.fill(); g.beginPath(); g.arc(64, 64, 34, Math.PI, Math.PI * 1.5); g.stroke(); } g.fillStyle = '#e9b93a'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#c9cfca'; g.lineWidth = 2; g.strokeRect(x * 128, y * 128, 128, 128); } }, 27, 3.8);
const texAlhetas = c => tela(64, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 4) { g.fillStyle = 'rgba(20,25,30,.55)'; g.fillRect(x, 0, 1.6, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 1.6, 0, 1, h); } }, 14, 1);
const texRede = () => { const t = tela(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#3d474d'; g.lineWidth = 2; for (let i = 0; i <= 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, 10, 6); return t; };
const texPo = (seed) => tela(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); semente = seed; for (let i = 0; i < 1100; i++) { const x = R() * w, y = R() * h, r = 4 + R() * 11; const k = g.createRadialGradient(x, y, 0, x, y, r); const c = R() > .5 ? '122,110,92' : '96,88,76'; k.addColorStop(0, `rgba(${c},.34)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(70,62,52,.5)'; g.beginPath(); const x = R() * w, y = R() * h; g.moveTo(x, y); g.quadraticCurveTo(x + R() * 20 - 10, y + R() * 20 - 10, x + R() * 30 - 15, y + R() * 30 - 15); g.stroke(); } });
const texPlaca = () => tela(256, 160, (g, w, h) => { g.fillStyle = '#0f6a3f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3fa673'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { if (k % 2) x += R() * 80 - 40; else y += R() * 60 - 30; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 40; i++) { g.fillStyle = ['#d9dde0', '#16181b', '#c9a24a'][i % 3]; g.fillRect(R() * w, R() * h, 5 + R() * 9, 4 + R() * 6); } });
const texTexto = (txt, cor, fundo, w = 256, h = 64, f = 34) => tela(w, h, g => { if (fundo) { g.fillStyle = fundo; g.fillRect(0, 0, w, h); } g.fillStyle = cor; g.font = `700 ${f}px "Barlow Condensed",Arial Narrow,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2); });

const M = (c, r = .6, m = 0, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o));
function rbox(w, h, d, r = .01, mat) {
  r = Math.min(r, w / 2.01, h / 2.01, d / 2.01);
  const k = 2, N = 2 * k + 1, g = new T.BoxGeometry(w, h, d, N, N, N), p = g.attributes.position, n = g.attributes.normal, D = [w, h, d], a = [0, 0, 0], c = [0, 0, 0], q = new T.Vector3();
  for (let i = 0; i < p.count; i++) { const o = [p.getX(i), p.getY(i), p.getZ(i)];
    for (let e = 0; e < 3; e++) { const u = Math.round((o[e] / D[e] + .5) * N), m = D[e] / 2; a[e] = u <= k ? -m + r * u / k : m - r * (N - u) / k; c[e] = Math.max(-m + r, Math.min(m - r, a[e])); }
    q.set(a[0] - c[0], a[1] - c[1], a[2] - c[2]); if (q.lengthSq() < 1e-12) q.set(n.getX(i), n.getY(i), n.getZ(i)); else q.normalize();
    p.setXYZ(i, c[0] + q.x * r, c[1] + q.y * r, c[2] + q.z * r); n.setXYZ(i, q.x, q.y, q.z); }
  return new T.Mesh(g, mat);
}
const box = (w, h, d, mat) => new T.Mesh(new T.BoxGeometry(w, h, d), mat);
const cil = (r1, r2, h, mat, n = 24) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, n), mat);
const tubo = (pts, r, mat, n = 40, k = 10) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', .15), n, r, k), mat);
const por = (o, x, y, z, pai) => { o.position.set(x, y, z); if (pai) pai.add(o); return o; };

export const ESTILOS = [
  { nome: 'sala', parede: '#e9e2d4', chao: ['#b98552', '#a87343'], tecido: '#4d6a63', tapete: '#b59f7c', movel: '#7a4f30', quadro: ['#d9532f', '#f0b64a', '#234b6b'] },
  { nome: 'quarto', parede: '#d8dfe0', chao: ['#9b7350', '#8a6342'], tecido: '#8c3f35', tapete: '#7f9496', movel: '#c7a67c', quadro: ['#2c5f7c', '#e6d5b0', '#8c3f35'] },
  { nome: 'escritorio', parede: '#eceae4', chao: ['#8d8a84', '#7f7c77'], tecido: '#2b3a52', tapete: '#5d6a74', movel: '#3b3f45', quadro: ['#1d2b3f', '#d8dfe4', '#d94f3a'] },
];
export const POS_INT = [-2.05, .35, 2.1], POS_EXT = [.5, 2.3, -1.9];

export function criarCena(canvas) {
  const ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .04, 120);
  { // reflexos: um estúdio simples
    const s = new T.Scene(); s.background = new T.Color('#8e9aa3');
    const l = (x, y, z, w, h, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    l(0, 5, 0, 6, 6, '#ffffff', 5); l(5, 1, -2, 3, 5, '#dcecff', 4); l(-5, 1, 2, 2, 5, '#fff0da', 3); l(0, -5, 0, 10, 10, '#6a5a48', .8); l(0, 1, 6, 5, 2, '#ffffff', 2);
    const p = new T.PMREMGenerator(ren); cena.environment = p.fromScene(s, .04).texture; cena.environmentIntensity = .55; p.dispose();
  }
  const sol = new T.DirectionalLight('#fff1d8', 3.1); sol.position.set(-3.6, 6.5, -6.5); sol.target.position.set(0, .8, .3); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 22 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .02;
  const ceu = new T.HemisphereLight('#dfeeff', '#a58a6c', .75), lamp = new T.PointLight('#ffe3bd', 5, 9, 1.6); lamp.position.set(.2, 1.9, 3.4);
  cena.add(sol, sol.target, ceu, lamp);

  // céu e vila ao longe
  const domo = new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: tela(8, 256, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#2f78c4'); k.addColorStop(.42, '#9fd0ee'); k.addColorStop(.52, '#fbe9cf'); k.addColorStop(1, '#c8b394'); g.fillStyle = k; g.fillRect(0, 0, w, h); }) })); cena.add(domo);
  const vila = new T.Group(); cena.add(vila);
  { const pw = [M('#f6f1e6', .9), M('#f3d9b0', .9), M('#e9b9a0', .9), M('#dfe7ea', .9)], tel = M('#b9532f', .85), jan = M('#33495a', .3);
    semente = 99;
    for (let i = 0; i < 46; i++) { const x = (R() - .5) * 46, z = -11 - R() * 24, w = 2 + R() * 2.4, h = 2.4 + R() * 3.5, y0 = -8.3 + (-z - 11) * .18; const b = box(w, h, w, pw[i % 4]); por(b, x, y0 + h / 2, z, vila);
      const t = new T.Mesh(new T.ConeGeometry(w * .8, .9, 4), tel); t.rotation.y = Math.PI / 4; por(t, x, y0 + h + .44, z, vila); for (let k = 0; k < 4; k++) por(box(.42, .6, .05, jan), x + (k % 2 - .5) * w * .5, y0 + h * .35 + (k >> 1) * 1.2, z + w / 2, vila); }
    const mar = new T.Mesh(new T.PlaneGeometry(140, 40), M('#2f7fa6', .25, .1)); mar.rotation.x = -Math.PI / 2; por(mar, 0, -3.2, -58, vila);
    const chaoV = new T.Mesh(new T.PlaneGeometry(90, 40), M('#8a9a5b', 1)); chaoV.rotation.x = -Math.PI / 2.06; por(chaoV, 0, -6.6, -24, vila); }

  const mat = { branco: M('#f4f5f3', .34), branco2: M('#e4e7e6', .45), cobre: M('#c9713d', .28, 1), latao: M('#c9a34a', .3, 1), isol: M('#f1f1ec', .85), preto: M('#17191c', .45), cinza: M('#8b9297', .5, .5), inox: M('#c9ced2', .28, .9), escuro: M('#22282c', .8), borr: M('#2a2d30', .9), azul: M('#1463c9', .45), verm: M('#d3281f', .45), amar: M('#f2b90c', .45), verde: M('#2c8a4b', .5), vidro: new T.MeshPhysicalMaterial({ color: '#cfe6ee', roughness: .05, metalness: 0, transparent: true, opacity: .22 }), gelo: M('#f3fbff', .55, 0, { transparent: true, opacity: 0 }) };
  const alh = M('#ffffff', .4, .55, { map: texAlhetas('#b9c3c8') }), alhE = M('#ffffff', .45, .5, { map: texAlhetas('#9db4bd') });

  const cvAuto = document.createElement('canvas'), tAuto = new T.CanvasTexture(cvAuto); tAuto.colorSpace = T.SRGBColorSpace; tAuto.anisotropy = 16; desenharAutocolante(cvAuto, () => tAuto.needsUpdate = true);
  const mAuto = new T.MeshStandardMaterial({ map: tAuto, transparent: true, roughness: .3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), autocolante = w => { const m = new T.Mesh(new T.PlaneGeometry(w, w / 2), mAuto); m.receiveShadow = true; return m; };
  const ancoras = {}; const anc = (nome, pai, x, y, z) => { const o = new T.Object3D(); por(o, x, y, z, pai); ancoras[nome] = o; return o; };
  const term = (o, k) => { o.traverse(m => { if (m.isMesh) m.userData.term = k; }); return o; };
  const sombra = (o, c = true, r = true) => { o.traverse(m => { if (m.isMesh && !m.material.transparent) { m.castShadow = c; m.receiveShadow = r; } }); return o; };

  // ---------- casa ----------
  const casa = new T.Group(); cena.add(casa); let mob = null;
  function montarCasa(est, jan) {
    if (mob) { casa.remove(mob); mob.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
    mob = new T.Group(); casa.add(mob);
    const e = ESTILOS[est], par = M('#ffffff', .92, 0, { map: texReboco(e.parede) }), fach = M('#ffffff', .95, 0, { map: texReboco('#f3ede0') }), chao = M('#ffffff', .5, 0, { map: texMadeira(...e.chao) });
    const pf = box(6.2, .1, 8.2, chao); por(pf, 0, -.05, 4, mob);
    por(box(6.4, .12, 8.2, M('#f7f5f0', .95)), 0, 2.76, 4, mob);
    por(box(.15, 2.8, 8.2, par), -3.075, 1.35, 4, mob); por(box(.15, 2.8, 8.2, par), 3.075, 1.35, 4, mob);
    // parede da fachada com janela; dentro e fora com acabamentos diferentes
    const J = { x0: -.68, x1: .68, y0: .95, y1: 1.72 }; J.x0 += jan; J.x1 += jan;
    const pedaco = (x0, x1, y0, y1) => { if (x1 <= x0) return; por(box(x1 - x0, y1 - y0, .125, par), (x0 + x1) / 2, (y0 + y1) / 2, -.0625, mob); por(box(x1 - x0, y1 - y0, .125, fach), (x0 + x1) / 2, (y0 + y1) / 2, -.1875, mob); };
    pedaco(-3, J.x0, 0, 2.7); pedaco(J.x1, 3, 0, 2.7); pedaco(J.x0, J.x1, 0, J.y0); pedaco(J.x0, J.x1, J.y1, 2.7);
    const cx = (J.x0 + J.x1) / 2, cy = (J.y0 + J.y1) / 2, jw = J.x1 - J.x0, jh = J.y1 - J.y0, cx2 = M('#fbfbf8', .4);
    for (const [w, h, x, y] of [[jw, .05, cx, J.y0], [jw, .05, cx, J.y1], [.05, jh, J.x0, cy], [.05, jh, J.x1, cy], [.05, jh, cx, cy]]) por(box(w, h, .09, cx2), x, y, -.12, mob);
    por(box(jw, jh, .01, mat.vidro), cx, cy, -.12, mob); por(box(jw + .16, .04, .2, M('#d9d3c6', .5)), cx, J.y0 - .03, -.3, mob); por(box(jw + .1, .03, .16, cx2), cx, J.y0 - .03, .06, mob);
    for (const s of [-1, 1]) { const cort = new T.Group(); for (let i = 0; i < 6; i++) por(cil(.035, .04, 1.05, M('#efe7d6', .95), 8), i * .055 * -s, 0, (i % 2) * .02, cort); por(cort, cx + s * (jw / 2 + .17), 1.28, .09, mob); }
    const var_ = cil(.012, .012, jw + .85, mat.latao, 10); var_.rotation.z = Math.PI / 2; por(var_, cx, 1.83, .09, mob);
    por(box(6, .1, .02, cx2), 0, .05, .01, mob);
    for (const s of [-1, 1]) por(box(.02, .1, 8, cx2), s * 2.99, .05, 4, mob);
    // fachada: faixa de azulejo, varanda
    por(box(6.5, .9, .02, M('#ffffff', .22, 0, { map: texAzulejo() })), 0, .45, -.262, mob);
    por(box(6.5, .04, .035, M('#d9d3c6', .6)), 0, .91, -.266, mob);
    por(box(6.6, .14, 2.5, M('#ffffff', .75, 0, { map: texLadrilho('#a4644c', '#cdbba6') })), 0, -.08, -1.5, mob);
    const gr = M('#2c3a44', .4, .6); for (let i = 0; i <= 22; i++) por(cil(.011, .011, .95, gr, 8), -3.2 + i * .29, .48, -2.68, mob);
    por(box(6.5, .05, .06, gr), 0, .97, -2.68, mob); por(box(6.5, .03, .03, gr), 0, .08, -2.68, mob);
    por(box(6.8, .14, .55, M('#efe8da', .9)), 0, 2.86, -.45, mob);
    { const b = por(box(6.8, .05, .6, M('#b9532f', .85)), 0, 2.95, -.48, mob); b.rotation.x = -.1; }
    const vaso = (x, z, g) => { por(cil(.15, .11, .26, M('#b65d38', .8)), x, .13, z, g); for (let i = 0; i < 13; i++) { const f = new T.Mesh(new T.SphereGeometry(.1, 8, 5), M(i % 3 ? '#4c7f3e' : '#6a9a4a', .8)); f.scale.set(.32, 1.9, .13); const a = i * 2.4; f.rotation.set(Math.sin(a) * .7, a, Math.cos(a) * .7); por(f, x + Math.cos(a) * .1, .42 + (i % 4) * .06, z + Math.sin(a) * .1, g); } };
    por(rbox(.3, 1.5, .5, .015, M('#c9b08a', .7)), 2.93, .74, -.56, mob); vaso(-2.85, -2.3, mob); vaso(2.9, -2.35, mob);
    // mobília
    const tec = M(e.tecido, .95), mv = M(e.movel, .55), cl = M('#f2ead9', .95);
    const tap = por(rbox(2.5, 1.7, .016, .006, M(e.tapete, 1)), .2, .009, 2.3, mob); tap.rotation.x = -Math.PI / 2;
    if (est === 0) {
      const s = new T.Group(); por(rbox(1.9, .2, .8, .05, tec), 0, .3, 0, s); por(rbox(1.9, .5, .2, .07, tec), 0, .55, -.36, s); for (const k of [-1, 1]) { por(rbox(.2, .36, .84, .06, tec), k * .98, .42, 0, s); por(rbox(.84, .15, .64, .06, tec), k * .44, .45, .06, s); const al = por(rbox(.38, .38, .12, .055, k > 0 ? M(e.quadro[1], .95) : cl), k * .62, .66, -.18, s); al.rotation.x = -.3; } por(s, .2, 0, .62, mob);
      por(rbox(.9, .045, .5, .015, mv), .25, .36, 2.1, mob); for (const a of [-1, 1]) for (const b of [-1, 1]) por(cil(.018, .014, .34, mv, 8), .25 + a * .38, .17, 2.1 + b * .18, mob);
      por(rbox(.24, .03, .17, .006, M(e.quadro[0], .6)), .05, .398, 2.05, mob); por(cil(.04, .032, .08, M('#fff', .3)), .5, .42, 2.2, mob);
      por(rbox(.5, 1.7, .32, .01, mv), 2.66, .85, .3, mob); for (let i = 0; i < 4; i++) { por(box(.42, .34, .02, mat.escuro), 2.66, .28 + i * .4, .455, mob); for (let k = 0; k < 7; k++) por(box(.034, .2 + R() * .08, .02, M(['#b5482f', '#264f70', '#d8b04b', '#5b7c65', '#e8e0cf'][Math.floor(R() * 5)], .8)), 2.5 + k * .052, .24 + i * .4, .47, mob); }
    } else if (est === 1) {
      const c = new T.Group(); por(rbox(1.7, .22, 2, .03, mv), 0, .2, 1, c); por(rbox(1.64, .2, 1.94, .08, cl), 0, .4, 1, c); por(rbox(1.72, .12, 1.25, .055, tec), 0, .49, 1.36, c); por(rbox(1.75, .9, .09, .03, mv), 0, .48, -.02, c); for (const k of [-1, 1]) { const a = por(rbox(.68, .17, .4, .08, M('#fff', .95)), k * .4, .56, .28, c); a.rotation.x = -.2; } por(c, .25, 0, .12, mob);
      for (const k of [-1, 1]) { por(rbox(.42, .42, .36, .015, mv), .25 + k * 1.2, .22, .26, mob); por(cil(.04, .06, .2, mat.latao), .25 + k * 1.2, .53, .26, mob); por(cil(.08, .13, .17, M('#fff0cf', .8, 0, { emissive: '#ffcf8a', emissiveIntensity: .55 })), .25 + k * 1.2, .7, .26, mob); }
    } else {
      por(rbox(1.7, .04, .75, .012, M('#d9c19b', .5)), .25, .74, .75, mob); for (const k of [-1, 1]) por(box(.05, .72, .65, mv), .25 + k * .78, .36, .75, mob);
      for (const k of [-.35, .35]) { por(rbox(.6, .36, .03, .008, mat.preto), .25 + k, 1.06, .6, mob); por(box(.56, .32, .004, M('#16324a', .2, 0, { emissive: '#3b86b8', emissiveIntensity: .5 })), .25 + k, 1.06, .618, mob); por(box(.05, .16, .04, mat.cinza), .25 + k, .83, .59, mob); }
      por(rbox(.44, .015, .14, .005, mat.branco2), .25, .768, .92, mob);
      por(rbox(.5, .08, .48, .035, tec), .3, .47, 1.5, mob); por(rbox(.48, .6, .07, .03, tec), .3, .84, 1.74, mob); por(cil(.03, .03, .35, mat.cinza), .3, .26, 1.5, mob); for (let i = 0; i < 5; i++) { const p = por(box(.3, .035, .05, mat.preto), .3 + Math.cos(i * 1.257) * .14, .06, 1.5 + Math.sin(i * 1.257) * .14, mob); p.rotation.y = -i * 1.257; }
      por(rbox(.5, 1.2, .4, .01, M('#c9ced2', .4, .4)), 2.66, .6, .32, mob); for (let i = 0; i < 3; i++) por(box(.14, .02, .02, mat.preto), 2.66, .3 + i * .36, .53, mob);
    }
    { const q = new T.Group(); por(rbox(.9, .64, .03, .006, mat.preto), 0, 0, 0, q); por(box(.8, .54, .006, M('#fff', .9, 0, { map: tela(256, 172, (g, w, h) => { g.fillStyle = '#f3ecdd'; g.fillRect(0, 0, w, h); g.fillStyle = e.quadro[2]; g.fillRect(0, h * .62, w, h * .4); g.fillStyle = e.quadro[0]; g.beginPath(); g.arc(w * .66, h * .55, 40, 0, 7); g.fill(); g.fillStyle = e.quadro[1]; g.beginPath(); g.moveTo(20, h * .8); g.quadraticCurveTo(w * .3, h * .3, w * .6, h * .82); g.fill(); }) })), 0, 0, .017, q); q.rotation.y = -Math.PI / 2; por(q, 2.98, 1.55, 2.3, mob); }
    vaso(-2.6, .55, mob);
    sombra(mob); term(mob, 'amb'); ren.shadowMap.needsUpdate = true;
  }

  // ---------- quadro elétrico ----------
  const quadro = new T.Group(); quadro.rotation.y = Math.PI / 2; por(quadro, -2.99, 1.5, 2, cena);
  const alav = []; {
    por(rbox(.46, .34, .05, .012, mat.branco), 0, 0, .025, quadro); por(box(.4, .2, .01, mat.branco2), 0, 0, .052, quadro);
    const nomes = ['GERAL', 'LUZES', 'TOMADAS', 'COZINHA', 'AR COND.'];
    nomes.forEach((n, i) => { const x = -.15 + i * .075; por(rbox(.068, .15, .03, .005, i === 4 ? M('#dfeaf7', .4) : mat.branco), x, 0, .068, quadro); const l = new T.Group(); por(rbox(.03, .045, .03, .006, i === 4 ? mat.azul : mat.preto), 0, 0, .012, l); por(l, x, 0, .082, quadro); l.rotation.x = -.45; alav.push(l); por(new T.Mesh(new T.PlaneGeometry(.07, .018), new T.MeshBasicMaterial({ map: texTexto(n, '#15202b', '#f4f5f3', 256, 64, 46) })), x, -.095, .059, quadro); });
    sombra(quadro); term(quadro, 'amb'); anc('disj', quadro, .15, .01, .11); anc('quadro', quadro, -.15, .055, .09);
  }

  // ---------- unidade interior ----------
  const int = new T.Group(); cena.add(int); const I = {};
  {
    por(rbox(.84, .295, .02, .006, mat.branco2), 0, 0, .011, int);
    const perfil = new T.Shape(); perfil.moveTo(0, -.147); perfil.lineTo(.13, -.147); perfil.quadraticCurveTo(.2, -.13, .207, -.06); perfil.lineTo(.212, .1); perfil.quadraticCurveTo(.212, .147, .165, .147); perfil.lineTo(0, .147);
    for (const s of [-1, 1]) { const g = new T.ExtrudeGeometry(perfil, { depth: .014, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2 }); g.rotateY(-Math.PI / 2); const p = new T.Mesh(g, mat.branco); por(p, s * .42 + (s > 0 ? .002 : .012), 0, 0, int); }
    const top = por(box(.83, .01, .16, mat.branco), 0, .142, .085, int); top; for (let i = 0; i < 9; i++) por(box(.79, .004, .004, mat.escuro), 0, .1478, .025 + i * .015, int);
    const ev = new T.Group(); const a = por(box(.64, .15, .03, alhE), 0, .045, .125, ev); a.rotation.x = .12; const b = por(box(.64, .1, .03, alhE), 0, .09, .07, ev); b.rotation.x = -.95; por(ev, -.075, 0, 0, int); term(ev, 'evap'); I.ev = ev;
    for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.TorusGeometry(.011, .0035, 6, 12, Math.PI), mat.cobre); c.rotation.z = -Math.PI / 2; por(c, .248, -.015 + i * .024, .128 - i * .003, int); term(c, 'evap'); }
    I.gelo = por(box(.645, .16, .036, mat.gelo), -.075, .045, .13, int); I.gelo.rotation.x = .12; I.gelo.material = mat.gelo.clone();
    por(box(.68, .02, .07, mat.branco2), -.07, -.05, .13, int);
    I.rolo = new T.Group(); for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2, p = por(box(.64, .012, .002, mat.escuro), 0, Math.cos(an) * .038, Math.sin(an) * .038, I.rolo); p.rotation.x = an + .5; } const ex = cil(.03, .03, .64, mat.preto); ex.rotation.z = Math.PI / 2; I.rolo.add(ex); por(I.rolo, -.075, -.078, .098, int);
    por(box(.7, .004, .1, mat.escuro), -.06, -.142, .1, int);
    I.leme = por(rbox(.7, .005, .06, .002, mat.branco), -.06, -.118, .178, int); I.leme.rotation.x = .7;
    por(rbox(.84, .035, .045, .012, mat.branco), 0, -.085, .185, int);
    por(rbox(.13, .05, .05, .008, mat.branco), .352, -.122, .183, int); por(box(.15, .004, .17, mat.branco), .345, -.146, .09, int);
    const pcb = new T.Group(); por(box(.12, .17, .05, mat.branco2), 0, 0, 0, pcb); por(box(.108, .13, .004, M('#fff', .5, .1, { map: texPlaca() })), 0, .015, .028, pcb); I.fus = por(cil(.005, .005, .026, mat.vidro), -.03, .05, .036, pcb); I.fus.rotation.z = Math.PI / 2; por(rbox(.03, .024, .02, .003, mat.azul), .03, .045, .038, pcb); por(cil(.011, .011, .026, mat.preto), .032, 0, .042, pcb).rotation.x = Math.PI / 2; por(rbox(.075, .022, .018, .003, M('#3b4247', .5)), 0, -.062, .034, pcb); for (let i = 0; i < 4; i++) por(cil(.005, .005, .006, mat.latao, 10), -.027 + i * .018, -.062, .045, pcb).rotation.x = Math.PI / 2; por(pcb, .335, .02, .125, int);
    const mot = cil(.04, .04, .05, mat.cinza); mot.rotation.z = Math.PI / 2; por(mot, .275, -.07, .095, int);
    I.filtros = new T.Group(); const rede = new T.MeshStandardMaterial({ map: texRede(), transparent: true, roughness: .8, side: 2 }); I.po = new T.MeshStandardMaterial({ map: texPo(31), transparent: true, opacity: 0, roughness: 1, side: 2 });
    for (const s of [-1, 1]) { const f = new T.Group(); por(new T.Mesh(new T.PlaneGeometry(.3, .19), rede), 0, 0, 0, f); por(new T.Mesh(new T.PlaneGeometry(.3, .19), I.po), 0, 0, .0015, f); for (const [w, h, x, y] of [[.31, .008, 0, .096], [.31, .008, 0, -.096], [.008, .2, .152, 0], [.008, .2, -.152, 0], [.31, .004, 0, 0]]) por(box(w, h, .006, mat.branco2), x, y, 0, f); por(rbox(.05, .014, .012, .003, mat.azul), 0, -.1, .006, f); f.position.set(-.075 + s * .158, .04, .165); I.filtros.add(f); } int.add(I.filtros);
    I.painel = new T.Group(); const sp = new T.Shape(); sp.moveTo(0, 0); sp.quadraticCurveTo(.014, -.02, .013, -.1); sp.quadraticCurveTo(.012, -.19, -.002, -.212); sp.lineTo(-.008, -.212); sp.lineTo(-.006, 0); const gp = new T.ExtrudeGeometry(sp, { depth: .806, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2 }); gp.rotateY(-Math.PI / 2); gp.translate(.403, 0, 0); I.painel.add(new T.Mesh(gp, mat.branco));
    I.logo = por(new T.Mesh(new T.PlaneGeometry(.12, .03), new T.MeshBasicMaterial({ transparent: true })), -.3, -.18, .0135, I.painel); por(autocolante(.15), .29, -.085, .0165, I.painel); por(I.painel, 0, .142, .205, int);
    I.disp = por(new T.Mesh(new T.PlaneGeometry(.06, .03), new T.MeshBasicMaterial({ transparent: true })), .32, -.085, .2086, int);
    I.nc = null; sombra(int, true, true);
    anc('painel', int, -.2, .03, .225); anc('filtros', int, -.24, .045, .185); anc('batInt', int, .02, .06, .175); anc('display', int, .32, -.085, .22); anc('fus', int, .29, .075, .17); anc('saidaInt', int, .375, .06, .17); anc('com', int, .345, -.045, .17); anc('sAmb', int, .225, .105, .17); anc('sBat', int, .225, .0, .16); anc('mInt', int, .25, -.1, .15); anc('porcaInt', int, .28, -.155, .04); anc('dreno', int, -.34, -.13, .14); anc('retorno', int, -.1, .17, .09); anc('insuf', int, -.15, -.15, .19); anc('batFuga', int, .245, .05, .16); anc('borne', int, .375, -.11, .15);
  }

  // ---------- unidade exterior ----------
  const ext = new T.Group(); ext.rotation.y = Math.PI; cena.add(ext); const X = {};
  {
    for (const k of [-.27, .27]) { por(rbox(.06, .06, .36, .01, mat.borr), k, .03, 0, ext); por(box(.045, .03, .34, mat.cinza), k, .075, 0, ext); }
    const c = new T.Group(); por(c, 0, .09, 0, ext);
    por(rbox(.8, .03, .3, .008, mat.branco2), 0, .015, 0, c);
    const s = new T.Shape(); s.moveTo(-.4, .03); s.lineTo(.155, .03); s.lineTo(.155, .54); s.lineTo(-.4, .54); const h = new T.Path(); h.absarc(-.125, .285, .222, 0, Math.PI * 2, true); s.holes.push(h);
    const fr = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2, curveSegments: 40 }), mat.branco); por(fr, 0, 0, .135, c);
    const ar = new T.Mesh(new T.TorusGeometry(.224, .01, 8, 48), mat.branco); por(ar, -.125, .285, .148, c); const fio = M('#3b4349', .4, .5);
    for (let i = 1; i < 11; i++) por(new T.Mesh(new T.TorusGeometry(.021 * i, .0021, 4, 40), fio), -.125, .285, .153 + .004 * (1 - i / 11), c); for (let i = 0; i < 8; i++) { const b = box(.44, .004, .004, fio); b.rotation.z = i * Math.PI / 8; por(b, -.125, .285, .151, c); } por(cil(.035, .035, .006, mat.branco), -.125, .285, .16, c).rotation.x = Math.PI / 2;
    X.pas = new T.Group(); for (let i = 0; i < 3; i++) { const g = new T.Shape(); g.moveTo(.03, -.02); g.bezierCurveTo(.08, -.09, .17, -.1, .205, -.05); g.bezierCurveTo(.215, 0, .2, .06, .17, .085); g.bezierCurveTo(.12, .07, .07, .05, .03, .03); const p = new T.Mesh(new T.ExtrudeGeometry(g, { depth: .004, bevelEnabled: false }), mat.borr); const u = new T.Group(); u.add(p); p.rotation.x = .28; u.rotation.z = i * Math.PI * 2 / 3; X.pas.add(u); } por(cil(.042, .042, .05, mat.borr), 0, 0, 0, X.pas).rotation.x = Math.PI / 2; por(X.pas, -.125, .285, .09, c);
    const mot = cil(.045, .045, .09, mat.cinza); mot.rotation.x = Math.PI / 2; por(mot, -.125, .285, .01, c); por(box(.03, .5, .02, mat.cinza), -.125, .28, -.04, c);
    const bt = por(box(.56, .49, .025, alh), -.12, .28, -.118, c), bl = por(box(.24, .49, .025, alh), -.385, .28, 0, c); bl.rotation.y = Math.PI / 2; term(bt, 'cond'); term(bl, 'cond'); X.po = new T.MeshStandardMaterial({ map: texPo(77), transparent: true, opacity: 0, roughness: 1, side: 2 }); por(new T.Mesh(new T.PlaneGeometry(.56, .49), X.po), -.12, .28, -.103, c); { const q = new T.Mesh(new T.PlaneGeometry(.25, .49), X.po); q.rotation.y = -Math.PI / 2; por(q, -.4, .28, 0, c); } { const q = new T.Mesh(new T.PlaneGeometry(.56, .49), X.po); q.rotation.y = Math.PI; por(q, -.12, .28, -.133, c); }
    por(box(.008, .5, .26, mat.cinza), .155, .28, 0, c);
    for (const [x, z] of [[.39, -.135], [-.39, -.135], [.39, .135]]) por(box(.015, .52, .015, mat.branco2), x, .28, z, c);
    // casa das máquinas
    const comp = new T.Group(); por(cil(.068, .068, .17, mat.preto, 32), 0, .1, 0, comp); const dm = new T.Mesh(new T.SphereGeometry(.068, 32, 12, 0, 7, 0, Math.PI / 2), mat.preto); dm.scale.y = .5; por(dm, 0, .185, 0, comp); por(cil(.074, .074, .012, mat.cinza, 32), 0, .02, 0, comp); por(rbox(.03, .03, .03, .006, mat.borr), 0, .225, .01, comp); por(new T.Mesh(new T.PlaneGeometry(.07, .05), new T.MeshBasicMaterial({ map: texTexto('R32', '#15202b', '#f2b90c', 128, 90, 56) })), 0, .11, .0685, comp); X.etq = comp.children.at(-1); por(comp, .255, .03, .03, c); term(comp, 'desc'); X.comp = comp;
    const ac = cil(.026, .026, .12, mat.preto); por(ac, .345, .14, .07, c); term(ac, 'gas');
    const q = mat.cobre; const t1 = tubo([V(.255, .25, .0), V(.255, .33, -.02), V(.3, .345, -.05), V(.31, .31, -.07)], .006, q), t2 = tubo([V(.345, .2, .07), V(.345, .28, .05), V(.33, .33, -.03), V(.325, .31, -.07)], .007, q), t3 = tubo([V(.285, .29, -.07), V(.28, .24, -.1), V(.2, .2, -.11), V(.16, .24, -.11)], .006, q), t4 = tubo([V(.34, .29, -.07), V(.37, .22, -.09), V(.375, .15, -.08), V(.4, .1, -.06)], .007, q), t5 = tubo([V(.16, .1, -.11), V(.21, .09, -.11), V(.23, .13, -.1), V(.25, .18, -.1)], .005, q), t6 = tubo([V(.25, .2, -.1), V(.3, .22, -.11), V(.35, .12, -.1), V(.4, .055, -.06)], .004, q), t7 = tubo([V(.255, .07, .1), V(.3, .07, .115), V(.345, .05, .1), V(.345, .09, .07)], .006, q);
    [[t1, 'desc'], [t2, 'gas'], [t3, 'cond'], [t4, 'gas'], [t5, 'saida'], [t6, 'liq'], [t7, 'gas']].forEach(([t, k]) => { c.add(t); term(t, k); });
    const v4 = cil(.016, .016, .085, mat.latao); v4.rotation.z = Math.PI / 2; por(v4, .312, .3, -.07, c); por(rbox(.03, .03, .03, .005, mat.preto), .312, .328, -.06, c); term(v4, 'gas');
    const xv = cil(.012, .012, .035, mat.latao); por(xv, .25, .19, -.1, c); por(cil(.018, .018, .022, mat.azul), .25, .217, -.1, c); term(xv, 'exp');
    X.geloX = por(new T.Mesh(new T.SphereGeometry(.024, 12, 8), mat.gelo.clone()), .252, .185, -.098, c);
    const pe = new T.Group(); por(box(.22, .012, .2, mat.cinza), 0, 0, 0, pe); const pl = por(box(.2, .004, .17, M('#fff', .5, .1, { map: texPlaca() })), 0, .01, 0, pe); pl; for (const [x, z, r] of [[-.05, -.03, .015], [-.015, -.03, .015], [-.05, .01, .015]]) por(cil(r, r, .04, mat.preto), x, .032, z, pe); por(box(.05, .03, .07, mat.inox), .055, .027, -.03, pe); por(rbox(.07, .02, .025, .003, M('#3b4247', .5)), .05, .022, .065, pe); for (let i = 0; i < 4; i++) por(cil(.004, .004, .005, mat.latao, 8), .026 + i * .016, .034, .065, pe); por(pe, .275, .385, .02, c);
    X.cap = cil(.022, .022, .085, mat.inox); por(X.cap, .195, .44, .085, c);
    // tampas
    X.tampa = new T.Group(); por(rbox(.24, .505, .012, .004, mat.branco), .28, .288, .143, X.tampa); por(rbox(.012, .4, .29, .004, mat.branco), .4, .34, 0, X.tampa); por(new T.Mesh(new T.PlaneGeometry(.14, .035), new T.MeshBasicMaterial({ transparent: true })), .28, .48, .1505, X.tampa); X.logo = X.tampa.children.at(-1); por(new T.Mesh(new T.PlaneGeometry(.11, .11), new T.MeshBasicMaterial({ map: tela(128, 128, g => { g.fillStyle = '#eceeed'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#39444c'; for (let i = 0; i < 9; i++) g.fillRect(10, 12 + i * 12, 50 + (i * 37) % 55, 4); }) })), .28, .16, .1505, X.tampa); por(autocolante(.2), .28, .335, .1508, X.tampa); c.add(X.tampa);
    X.topo = por(rbox(.815, .022, .305, .008, mat.branco), 0, .55, 0, c);
    // válvulas de serviço
    por(box(.008, .13, .2, mat.branco2), .4, .07, -.03, c);
    const valv = (y, z, r) => { const g = new T.Group(); const b = cil(r, r, .05, mat.latao); b.rotation.z = Math.PI / 2; g.add(b); por(cil(r * .8, r * .8, .022, mat.latao, 6), .02, 0, r * 1.5, g).rotation.x = Math.PI / 2; por(cil(r * 1.25, r * 1.25, .026, mat.latao, 6), .018, -r * 1.7, 0, g); return por(g, .428, y, z, c); };
    valv(.1, -.06, .014); valv(.045, -.06, .011); const sv = cil(.006, .006, .025, mat.latao); sv.rotation.z = Math.PI / 2; por(sv, .465, .115, -.06, c);
    sombra(ext);
    const A = (n, x, y, z) => anc(n, c, x, y, z);
    A('tampa', .28, .428, .16); A('valvGas', .44, .1, -.035); A('valvLiq', .44, .045, -.03); A('toma', .48, .115, -.06); A('comp', .255, .16, .11); A('compAmp', .255, .275, .06); A('cap', .195, .45, .115); A('placaExt', .235, .42, .02); A('alimExt', .345, .42, .1); A('mExt', -.125, .285, .17); A('v4', .312, .33, -.03); A('exp', .25, .2, -.07); A('porcaExt', .45, .07, -.05); A('desc', .265, .33, .01); A('cond', -.02, .5, .0); A('saida', .2, .09, -.08); A('batExt', -.41, .33, .05); A('ext', -.3, .62, .1); A('liq', .45, .03, -.1); A('gas', .46, .09, -.11);
  }

  // ---------- ligações e equipamento de trabalho ----------
  const lig = new T.Group(); cena.add(lig); const L = {};
  const trab = new T.Group(); cena.add(trab); const W = {};
  {
    W.mano = new T.Group(); por(rbox(.2, .07, .035, .01, mat.preto), 0, 0, 0, W.mano); for (const [s, m] of [[-1, mat.azul], [1, mat.verm]]) { const d = cil(.05, .05, .03, m, 32); d.rotation.x = Math.PI / 2; por(d, s * .055, .07, 0, W.mano); por(new T.Mesh(new T.CircleGeometry(.043, 32), new T.MeshBasicMaterial({ map: tela(128, 128, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#1b242c'; g.lineWidth = 4; for (let i = 0; i <= 20; i++) { const a = (-225 + i * 13.5) * Math.PI / 180, r = i % 5 ? 46 : 38; g.beginPath(); g.moveTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); g.stroke(); } }) })), s * .055, .07, .0165, W.mano); const ag = new T.Group(); por(box(.004, .036, .002, mat.verm), 0, .014, 0, ag); por(ag, s * .055, .07, .019, W.mano); if (s < 0) W.ag = ag; const k = cil(.02, .02, .03, m, 12); k.rotation.z = Math.PI / 2; por(k, s * .115, 0, 0, W.mano); }
    const garr = (c, h, r) => { const g = new T.Group(); por(cil(r, r, h, c, 28), 0, h / 2 + .01, 0, g); const t = new T.Mesh(new T.SphereGeometry(r, 28, 10, 0, 7, 0, Math.PI / 2), c); t.scale.y = .7; por(t, 0, h + .01, 0, g); por(cil(.018, .022, .06, mat.latao), 0, h + r * .7 + .03, 0, g); return g; };
    W.n2 = garr(M('#23282c', .4, .3), .62, .08); por(cil(.081, .081, .1, mat.branco, 28), 0, .57, 0, W.n2);
    W.gas = new T.Group(); por(garr(M('#d9d2c0', .4, .2), .3, .11), 0, .05, 0, W.gas); por(rbox(.3, .045, .3, .01, mat.preto), 0, .024, 0, W.gas); por(box(.1, .02, .004, M('#9fd18b', .4, 0, { emissive: '#9fd18b', emissiveIntensity: .4 })), 0, .026, .151, W.gas);
    W.bomba = new T.Group(); por(rbox(.3, .09, .15, .02, mat.azul), 0, .07, 0, W.bomba); const mb = cil(.055, .055, .17, mat.preto); mb.rotation.z = Math.PI / 2; por(mb, -.06, .15, 0, W.bomba); por(rbox(.1, .12, .11, .01, mat.inox), .1, .15, 0, W.bomba); por(box(.05, .035, .004, M('#e7c75a', .2)), .1, .15, .057, W.bomba); const al = new T.Mesh(new T.TorusGeometry(.06, .009, 8, 16, Math.PI), mat.preto); por(al, 0, .2, 0, W.bomba);
    W.rec = new T.Group(); por(rbox(.3, .28, .22, .03, M('#e2661b', .5)), 0, .15, 0, W.rec); por(box(.2, .1, .01, mat.preto), 0, .2, .112, W.rec); por(garr(M('#8d9498', .4, .4), .26, .09), .3, 0, 0, W.rec);
    for (const k in W) if (W[k].isGroup && k !== 'ag') { trab.add(W[k]); sombra(W[k]); term(W[k], 'amb'); W[k].visible = false; }
  }
  const bolhas = new T.Group(); cena.add(bolhas); const bm = new T.MeshPhysicalMaterial({ color: '#fff', roughness: .1, transparent: true, opacity: .75 }); for (let i = 0; i < 16; i++) { const b = new T.Mesh(new T.SphereGeometry(.007, 10, 8), bm); b.userData.f = R() * 6; bolhas.add(b); } bolhas.visible = false;
  const gotas = new T.Group(); cena.add(gotas); for (let i = 0; i < 7; i++) { const g = new T.Mesh(new T.SphereGeometry(.007, 8, 6), new T.MeshStandardMaterial({ color: '#bfe2ef', roughness: .05, transparent: true, opacity: .85 })); g.scale.y = 1.7; g.userData.f = i / 7; gotas.add(g); } gotas.visible = false;
  const mancha = new T.Mesh(new T.PlaneGeometry(.35, .9), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tela(128, 256, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(110,95,70,.5)'); k.addColorStop(1, 'rgba(110,95,70,0)'); g.fillStyle = k; for (const x of [18, 45, 74, 100]) { g.beginPath(); g.ellipse(x, 60, 13 + x % 9, 90 + x, 0, 0, 7); g.fill(); } }) })); cena.add(mancha); mancha.visible = false;
  const arG = new T.Group(); cena.add(arG); const tAr = tela(32, 128, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(255,255,255,0)'); k.addColorStop(.5, 'rgba(255,255,255,.8)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(8, 0, 16, h); }); const mAr = new T.MeshBasicMaterial({ map: tAr, transparent: true, opacity: .3, depthWrite: false, side: 2 }); for (let i = 0; i < 14; i++) { const p = new T.Mesh(new T.PlaneGeometry(.018, .34), mAr); p.userData = { f: R(), x: (R() - .5) * .6 }; arG.add(p); }
  // marcas de instalação
  const marcas = new T.Group(); cena.add(marcas);

  const est = { xi: .35, yi: 2.13, xe: .5, painel: 0, tampa: 0, termica: false, vis: {} };
  function ligacoes() {
    lig.traverse(m => m.geometry && m.geometry.dispose()); lig.clear();
    const { xi, yi, xe } = est, fx = xi + .28, fy = yi - .155, vx = xe - .43, ze = -.43, r = (o, k, n) => { lig.add(o); if (k) term(o, k); if (n) L[n] = o; sombra(o); };
    const lado = Math.sign(vx - fx) || 1;
    if (est.vis.furo) { const f = cil(.036, .036, .3, mat.escuro); f.rotation.x = Math.PI / 2 + .06; por(f, fx, fy, -.145, lig); por(cil(.046, .046, .012, mat.branco), fx, fy, .006, lig).rotation.x = Math.PI / 2; const a = new T.Mesh(new T.TorusGeometry(.037, .006, 8, 24), mat.branco2); por(a, fx, fy, -.262, lig); }
    if (est.vis.tubos) {
      const cai = (d, zz) => [V(fx - d, fy + .01, .04), V(fx - d, fy, -.1), V(fx - d * .6, fy - .01, -.29), V(fx - d * .6, fy - .12, -.305 - zz), V(fx - d * .6, .75, -.305 - zz), V(fx - d * .6 + lado * .06, .6, -.305 - zz), V(vx - .07, .42, -.32 - zz), V(vx - .09, .32, ze + .06)];
      r(tubo([...cai(.012, 0), V(vx - .07, .16, ze + .07)], .016, mat.isol, 90, 10), 'gas'); r(tubo([...cai(-.014, .012), V(vx - .05, .11, ze + .06)], .011, mat.isol, 90, 8), 'liq');
      r(tubo([V(vx - .07, .17, ze + .07), V(vx - .055, .15, ze + .05), V(vx - .02, .16, ze + .06), V(vx, .165, ze + .06)], .0065, mat.cobre, 16), 'gas'); r(tubo([V(vx - .05, .115, ze + .06), V(vx - .02, .105, ze + .06), V(vx, .11, ze + .06)], .0045, mat.cobre, 12), 'liq');
      L.geloG = tubo([V(vx - .07, .18, ze + .07), V(vx - .055, .152, ze + .05), V(vx - .02, .162, ze + .06), V(vx + .01, .165, ze + .06)], .0095, mat.gelo.clone(), 16); lig.add(L.geloG);
      for (let i = 0; i < 3; i++) por(box(.07, .012, .05, mat.branco2), fx, fy - .3 - i * .36, -.29, lig);
    }
    if (est.vis.dreno) r(tubo([V(fx - .03, fy - .02, .03), V(fx - .03, fy - .03, -.28), V(fx - .06, fy - .15, -.3), V(fx - .06, .5, -.3), V(fx - .07, .12, -.31), V(fx - .1, .04, -.36)], .0085, M('#b9bec0', .7), 60, 8), 'amb');
    if (est.vis.cabo) r(tubo([V(fx + .02, fy - .02, .03), V(fx + .03, fy - .03, -.28), V(fx + .05, fy - .2, -.3), V(fx + .05, .72, -.3), V(vx + .02, .58, -.31), V(vx + .03, .5, ze + .05)], .006, mat.preto, 60, 6), 'amb');
    if (est.vis.suporte && !est.vis.int) { por(box(.72, .2, .008, mat.inox), xi, yi, .006, lig); for (let i = 0; i < 4; i++) por(cil(.008, .008, .006, mat.escuro, 10), xi - .3 + i * .2, yi + .06, .012, lig).rotation.x = Math.PI / 2; }
    lig.children.forEach(m => m.userData.term || (m.userData.term = 'amb'));
    W.mano.position.set(vx - .05, .72, -.5); W.mano.rotation.y = Math.PI; W.n2.position.set(vx - .6, 0, -.62); W.gas.position.set(vx - .55, 0, -.95); W.bomba.position.set(vx - .5, 0, -.8); W.rec.position.set(vx - .55, 0, -.85); for (const k of ['gas', 'bomba', 'rec']) W[k].rotation.y = Math.PI;
    mang(); reTerm(); ren.shadowMap.needsUpdate = true;
  }
  const mangs = new T.Group(); trab.add(mangs);
  function mang() {
    mangs.clear(); if (!W.mano.visible) return; const vx = est.xe - .43, ze = -.43, m = W.mano.position;
    mangs.add(tubo([V(m.x + .06, m.y - .04, m.z), V(m.x + .1, m.y - .25, m.z - .1), V(vx - .1, .3, ze - .05), V(vx - .045, .205, ze + .06)], .007, mat.azul, 40, 8));
    const alvo = W.n2.visible ? V(W.n2.position.x, .72, W.n2.position.z) : W.gas.visible ? V(W.gas.position.x, .47, W.gas.position.z) : W.bomba.visible ? V(W.bomba.position.x - .1, .22, W.bomba.position.z) : W.rec.visible ? V(W.rec.position.x, .28, W.rec.position.z) : null;
    if (alvo) mangs.add(tubo([V(m.x, m.y - .04, m.z), V(m.x - .05, m.y - .3, m.z - .15), V((m.x + alvo.x) / 2, .3, alvo.z), V(alvo.x, alvo.y + .06, alvo.z + .04), alvo], .007, mat.amar, 44, 8));
    term(mangs, 'amb'); sombra(mangs);
  }

  // ---------- câmara ----------
  const cv = { alvo: V(0, 1.4, 0), yaw: 0, pit: .05, d: 5, fAlvo: V(0, 1.4, 0), fy: 0, fp: .05, fd: 5, lim: .9, dmin: .5, dmax: 7, base: 0 };
  let vista = 'sala';
  const VISTAS = {
    sala: () => ({ a: [est.xi * .55, 1.35, .2], y: .0, p: .04, d: 5.2, l: .55, mn: 2, mx: 6.5 }),
    interior: () => ({ a: [est.xi, est.yi - .02, .1], y: .16, p: -.1, d: 1.7, l: .9, mn: .45, mx: 2.6 }),
    exterior: () => ({ a: [est.xe - .1, .62, -.45], y: Math.PI + .5, p: .2, d: 2, l: .75, mn: .8, mx: 2.3 }),
    maquina: () => ({ a: [est.xe - .28, .36, -.45], y: Math.PI + .62, p: .3, d: 1.05, l: 1, mn: .45, mx: 1.9 }),
    quadro: () => ({ a: [-2.95, 1.5, 2], y: Math.PI / 2 - .25, p: .05, d: .95, l: .7, mn: .5, mx: 2 }),
    escInt: () => ({ a: [.05, 1.55, .1], y: 0, p: .02, d: cam.aspect > 1 ? 6 : 10, l: .3, mn: 4, mx: 10 }),
    escExt: () => ({ a: [.2, .9, -.5], y: Math.PI, p: .2, d: cam.aspect > 1 ? 6 : 11, l: .4, mn: 3, mx: 12 }),
    menu: () => ({ a: [est.xe - .05, .42, -.45], y: Math.PI + .42, p: .12, d: cam.aspect > 1 ? 2.4 : 2.5, l: 0, mn: 1, mx: 3 }),
  };
  function ver(n, ja) { vista = n; const v = VISTAS[n](); const largo = cam.aspect > 1; cv.fAlvo.set(...v.a); cv.fy = v.y; cv.fp = v.p; cv.fd = v.d * (n === 'sala' ? 1 : largo ? .84 : 1.06); cv.base = v.y; cv.lim = v.l; cv.dmin = v.mn; cv.dmax = v.mx; if (ja || Math.abs(cv.yaw - cv.fy) > 1.5) { cv.alvo.copy(cv.fAlvo); cv.yaw = cv.fy; cv.pit = cv.fp; cv.d = cv.fd; } }
  const dedos = new Map(); let pin = 0;
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); pin = 0; });
  canvas.addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d || vista === 'menu') return; const dx = e.clientX - d[0], dy = e.clientY - d[1]; d[0] = e.clientX; d[1] = e.clientY;
    if (dedos.size === 1) { cv.fy = T.MathUtils.clamp(cv.fy - dx * .005, cv.base - cv.lim, cv.base + cv.lim); cv.fp = T.MathUtils.clamp(cv.fp + dy * .004, vista === 'interior' ? -.75 : -.12, .95); }
    else { const [a, b] = [...dedos.values()], D = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) cv.fd = T.MathUtils.clamp(cv.fd * pin / D, cv.dmin, cv.dmax); pin = D; } });
  const fim = e => { dedos.delete(e.pointerId); pin = 0; }; canvas.addEventListener('pointerup', fim); canvas.addEventListener('pointercancel', fim);
  canvas.addEventListener('wheel', e => { e.preventDefault(); if (vista !== 'menu') cv.fd = T.MathUtils.clamp(cv.fd * (1 + Math.sign(e.deltaY) * .1), cv.dmin, cv.dmax); }, { passive: false });

  // ---------- câmara térmica ----------
  const tm = {}; const ferro = [[0, '#14063f'], [.25, '#6a0f8f'], [.45, '#c42a5b'], [.65, '#f2761b'], [.83, '#fbc62b'], [1, '#fffbe0']].map(([p, c]) => [p, new T.Color(c)]);
  const corT = (t, o) => { const x = T.MathUtils.clamp((t + 5) / 85, 0, 1); let i = 0; while (i < ferro.length - 2 && x > ferro[i + 1][0]) i++; return o.copy(ferro[i][1]).lerp(ferro[i + 1][1], (x - ferro[i][0]) / (ferro[i + 1][0] - ferro[i][0])); };
  function reTerm() { if (est.termica) { est.termica = false; termica(true); } }
  function termica(on) {
    if (on === est.termica) return; est.termica = on;
    cena.traverse(m => { if (!m.isMesh || m === domo) return; if (on) { if (m.userData.mo) return; if (m.material.transparent) { m.userData.esc = m.visible; } m.userData.mo = m.material; const k = m.userData.term || 'amb'; m.material = tm[k] || (tm[k] = new T.MeshLambertMaterial({ color: '#333' })); if (m.userData.mo.transparent) m.material = tm.nada || (tm.nada = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); } else if (m.userData.mo) { m.material = m.userData.mo; delete m.userData.mo; } });
    domo.material.color.set(on ? '#3a1060' : '#ffffff'); vila.visible = !on;
  }

  // ---------- atualização ----------
  let asp = 0, txt = '', ql = 0, qn = 0, pr = Math.min(window.devicePixelRatio || 1, 2), larg = 0, alt = 0, tt = 0;
  function tamanho() { const w = canvas.clientWidth, h = canvas.clientHeight; if (w === larg && h === alt) return; if (!w || !h) return; larg = w; alt = h; ren.setPixelRatio(pr); ren.setSize(w, h, false); cam.aspect = w / h; cam.fov = w > h ? 42 : 56; enq(); if (Math.abs(cam.aspect - asp) > .01) { asp = cam.aspect; ver(vista); } }
  let mg = [0, 0, 0, 0]; const enq = () => larg && cam.setViewOffset(larg, alt, (mg[1] - mg[3]) / 2, (mg[2] - mg[0]) / 2, larg, alt);
  const margem = (...a) => { mg = a; enq(); };
  const aux = V(0, 0, 0);
  function quadroAnim(dt, e, leit) {
    tamanho(); tt += dt; const k = 1 - Math.exp(-dt * 6);
    cv.alvo.lerp(cv.fAlvo, k); cv.yaw += (cv.fy - cv.yaw) * k; cv.pit += (cv.fp - cv.pit) * k; cv.d += (cv.fd - cv.d) * k;
    const y = cv.yaw + (vista === 'menu' ? Math.sin(tt * .15) * .16 : 0);
    cam.position.set(cv.alvo.x + Math.sin(y) * Math.cos(cv.pit) * cv.d, cv.alvo.y + Math.sin(cv.pit) * cv.d, cv.alvo.z + Math.cos(y) * Math.cos(cv.pit) * cv.d); cam.position.y = Math.max(.08, cam.position.y); cam.lookAt(cv.alvo);
    // no exterior não há razão para ver a sala e vice-versa
    est.painel += ((est.fPainel ? 1 : 0) - est.painel) * k; I.painel.rotation.x = -est.painel * 1.75;
    est.tampa += ((est.fTampa ? 1 : 0) - est.tampa) * k; X.tampa.position.set(est.tampa * .25, 0, est.tampa * .3); X.tampa.visible = est.tampa < .93; X.topo.position.y = .55 + est.tampa * .25; X.topo.visible = est.tampa < .93;
    if (e) {
      I.rolo.rotation.x += dt * 16 * e.vi; X.pas.rotation.z -= dt * 17 * e.ve; I.leme.rotation.x += ((e.disj && e.ligado && e.vi ? .55 : 1.25) - I.leme.rotation.x) * k;
      I.po.opacity = e.filtro; X.po.opacity = e.batExt; I.gelo.material.opacity = e.gelo * .95; I.gelo.visible = e.gelo > .03; alhE.color.setScalar(1 - .5 * e.batInt);
      const fr = e.roda && !e.quente ? T.MathUtils.clamp((-e.te) / 6, 0, 1) : 0; if (L.geloG) { const m = L.geloG.material; m.opacity += (fr * .9 - m.opacity) * k * .2; L.geloG.visible = m.opacity > .02; }
      { const m = X.geloX.material, f = e.roda && (e.av.restricao) ? .95 : 0; m.opacity += (f - m.opacity) * k * .2; X.geloX.visible = m.opacity > .02; }
      if (e.roda) X.comp.position.x = .255 + Math.sin(tt * 90) * .0006;
      alav[4].rotation.x += ((e.disj ? -.45 : .45) - alav[4].rotation.x) * k;
      const pinga = (e.av.dreno || e.av.dreno_incl) && !e.quente && e.agua > .3 && est.vis.int; gotas.visible = mancha.visible = !!pinga; if (pinga) { mancha.position.set(est.xi - .25, est.yi - .58, .012); gotas.children.forEach((g, i) => { const f = (tt * .9 + g.userData.f) % 1; g.position.set(est.xi - .36 + (i % 3) * .09, est.yi - .15 - f * f * 1.9, .15); }); }
      const sopra = e.vi && est.vis.int && !est.termica; arG.visible = !!sopra; if (sopra) { mAr.color.set(e.ins < e.tInt - 4 ? '#a9dcff' : e.ins > e.tInt + 4 ? '#ffb27a' : '#ffffff'); arG.children.forEach(p => { const f = (tt * .7 * (1 - .7 * e.filtro) + p.userData.f) % 1; p.position.set(est.xi - .06 + p.userData.x, est.yi - .16 - f * .5, .2 + f * .75); p.rotation.x = -.95; p.scale.setScalar(.5 + f); }); mAr.opacity = .26 * (1 - .6 * e.filtro); }
      const t = !est.vis.int ? '' : !e.disj || e.av.fusivel || e.av.placa_int ? '' : !e.ligado ? '·' : e.codigo && leit !== false ? e.codigo : e.modo === 'calor' ? '22' : '20'; if (t !== txt) { txt = t; I.disp.material.map?.dispose(); I.disp.material.map = texTexto(t, /E/.test(t) ? '#ff4a36' : '#8fe3ff', null, 128, 64, 52); I.disp.material.needsUpdate = true; } I.disp.visible = !!t && !est.termica;
      if (W.mano.visible) W.ag.rotation.z = T.MathUtils.degToRad(135 - T.MathUtils.clamp((est.pressao || 0) + 1, 0, 42) / 42 * 270);
      if (est.termica) { const P = est.tempF; for (const q in tm) if (q !== 'nada') { const v = q === 'amb' ? 24 : q === 'evap' ? (e.quente ? e.tc : e.te) : P(q); corT(v, aux2); tm[q].color.copy(aux2).multiplyScalar(.45); tm[q].emissive.copy(aux2).multiplyScalar(.62); } }
    }
    if (bolhas.visible) bolhas.children.forEach((b, i) => { const s = .4 + 1.1 * ((tt * .8 + b.userData.f) % 1); b.scale.setScalar(s); });
    ren.render(cena, cam);
    // baixa a resolução se o aparelho não acompanhar
    ql += dt; qn++; if (ql > 2.5) { const fps = qn / ql; if (fps < 32 && pr > .9) { pr = Math.max(.85, pr * .8); larg = 0; } ql = qn = 0; }
  }
  const aux2 = new T.Color(), pj = V(0, 0, 0);
  function projetar(n) { const a = ancoras[n] || marcas.getObjectByName(n); if (!a) return null; a.getWorldPosition(pj).project(cam); if (pj.z > 1) return null; return [(pj.x * .5 + .5) * larg, (-pj.y * .5 + .5) * alt]; }
  function bolhar(nome) { bolhas.visible = !!nome; if (nome) { ancoras[nome].getWorldPosition(pj); bolhas.children.forEach((b, i) => b.position.set(pj.x + Math.cos(i * 2.4) * .018 * (i % 3) / 2, pj.y + Math.sin(i * 2.4) * .014, pj.z + (i % 4) * .003 * (nome === 'porcaExt' ? -1 : 1))); } }
  function marcar(tipo) { marcas.clear(); if (!tipo) return; const g = new T.MeshBasicMaterial({ color: '#1f7af0', transparent: true, opacity: .32 }); (tipo === 'int' ? POS_INT : POS_EXT).forEach((x, i) => { const b = tipo === 'int' ? box(.84, .3, .21, g) : box(.8, .55, .3, g); b.name = 'm' + i; por(b, x, tipo === 'int' ? 2.13 : .37, tipo === 'int' ? .1 : -.52, marcas); const l = new T.LineSegments(new T.EdgesGeometry(b.geometry), new T.LineBasicMaterial({ color: '#0b4bb0' })); b.add(l); }); }
  function montar(o) { // {estilo, xi, xe, modelo, vis}
    Object.assign(est, { xi: o.xi, xe: o.xe, fPainel: false, fTampa: false }); est.vis = o.vis; termica(false); bolhar(null);
    if (o.estilo !== undefined) montarCasa(o.estilo, o.jan ?? -.76); posicoes();
    const nm = (o.nome || '').split(' ')[0].toUpperCase(); for (const l of [I.logo, X.logo]) { l.material.map?.dispose(); l.material.map = texTexto(nm, '#5a666e', null, 256, 64, 44); l.material.needsUpdate = true; } X.etq.material.map?.dispose(); X.etq.material.map = texTexto(o.gas || 'R32', '#15202b', '#f2b90c', 160, 110, 52); X.etq.material.needsUpdate = true; X.cap.visible = !o.inv;
  }
  function posicoes() { por(int, est.xi, est.yi, 0); por(ext, est.xe, 0, -.53); int.visible = !!est.vis.int; ext.visible = !!est.vis.ext; ligacoes(); }
  const equip = n => { for (const k of ['n2', 'gas', 'bomba', 'rec']) W[k].visible = k === n; mang(); reTerm(); ren.shadowMap.needsUpdate = true; };
  const mano = on => { W.mano.visible = on; if (!on) equip(null); mang(); reTerm(); ren.shadowMap.needsUpdate = true; };
  return { est, ver, margem, quadro: quadroAnim, projetar, bolhar, marcar, montar, posicoes, equip, mano, termica, get vista() { return vista; }, sombras: () => ren.shadowMap.needsUpdate = true, info: () => ren.info.render };
}
