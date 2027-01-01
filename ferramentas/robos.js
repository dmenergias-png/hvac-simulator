// Técnico automático: cria cada avaria em cada modelo e estação, aplica a reparação certa e confirma que fica resolvida.
// Também confirma que nenhuma outra peça resolve a avaria.  Correr: node ferramentas/robos.js
import * as S from '../sim.js'; import * as D from '../dados.js';
let n = 0, mal = [];
const faz = (e, k) => { const x = D.PECAS[k] || D.SERV[k]; for (const a of Object.keys(e.av)) if (S.AVARIAS[a].peca === k) delete e.av[a]; if (k === 's_limpar_int') e.filtro = e.batInt = 0; if (k === 's_limpar_ext') e.batExt = 0; if (k === 'porca_int' || x?.circ) { e.nc = 1; e.hum = .6; } };
const recarga = e => { e.g = S.MODELOS[e.modelo].carga; e.nc = e.hum = 0; delete e.av.ar; delete e.av.excesso; };
for (const md in S.MODELOS) for (const modo of ['frio', 'calor']) for (const id in S.AVARIAS) for (let k = 0; k < 20; k++) {
  const a = S.AVARIAS[id]; if (a.inv !== undefined && a.inv !== S.MODELOS[md].inv) continue; if (a.est && a.est !== modo) continue; n++;
  const e = S.novoEq(md, { modo, tInt: modo === 'frio' ? 26 + k / 4 : 14 + k / 5, tExt: modo === 'frio' ? 29 + k / 2 : 3 + k / 3 }); S.aplicarAvaria(e, id); S.esperar(e, 20);
  for (const v of ['te', 'tc', 'q', 'sh', 'sc', 'td', 'amp', 'ins', 'tInt']) if (!Number.isFinite(e[v])) mal.push(md + modo + id + ' NaN ' + v);
  if (!S.verificar(e, { modo }).length) mal.push(md + ' ' + modo + ' ' + id + ': dá-se por boa com a avaria');
  const errado = JSON.parse(JSON.stringify(e)); for (const p of [...Object.keys(D.PECAS), ...Object.keys(D.SERV)]) if (p !== a.peca) faz(errado, p); recarga(errado); if (!['excesso', 'ar'].includes(id) && !S.verificar(errado, { modo }).length) mal.push(id + ': resolve-se com a peça errada');
  faz(e, a.peca); if (a.circ) recarga(e); const v = S.verificar(e, { modo }); if (v.length) mal.push(md + ' ' + modo + ' ' + id + ': ' + v.map(x => x.t));
}
for (const md in S.MODELOS) for (let t = 26; t <= 38; t += 3) { const e = S.novoEq(md, { tExt: t }); S.esperar(e, 240); if (!e.roda || e.codigo) mal.push(md + ' saudável parou a ' + t); }
console.log(n + ' casos,', mal.length, 'problemas'); console.log([...new Set(mal)].slice(0, 20).join('\n')); process.exit(mal.length ? 1 : 0);
