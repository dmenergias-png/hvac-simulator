// HVAC Simulator — regras, interface e carreira.
import { LOGO } from './marca.js';
import * as S from './sim.js';
import * as D from './dados.js';
import { criarCena, ESTILOS, POS_INT, POS_EXT } from './cena.js';
import { som, acordar, ambiente, ligarSom } from './som.js';
import { porcas, nivel, furo, dreno, eletrica as jogoEletrica } from './oficios.js';

const $ = i => document.getElementById(i), A = S.AVARIAS, MOD = S.MODELOS;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const eur = v => Math.round(v).toLocaleString('pt-PT') + ' €', hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0');
const num = (v, n = 1) => v.toFixed(n).replace('.', ','), rnd = (a, b) => a + Math.random() * (b - a), um = a => a[Math.floor(Math.random() * a.length)];
const bar = a => a.map(x => x).sort(() => Math.random() - .5);
const DIF = { 1: { n: 'Aprendiz', d: 'Um colega dá dicas e diz os valores normais. Sem falência.', fixo: 25, pac: 1.5, din: 800 }, 2: { n: 'Técnico', d: 'Sem dicas automáticas. Falência abaixo de −800 €.', fixo: 45, pac: 1, din: 500, fal: -800 }, 3: { n: 'Mestre', d: 'Avarias duplas, clientes sem paciência e queixas pouco claras. Falência abaixo de −400 €.', fixo: 60, pac: .75, din: 300, fal: -400 } };
const CHAVE = 'hvac-sim-v1';
let G = null, T = null, C, aba = 'cham', ferr = 'mao', nuvem = null, sel = null;
const F = x => x === 'mao' || D.FERR[x]?.base || G.ferr[x];

// ---------- gravação ----------
function gravar() {
  if (!G) return; G.t = Date.now(); G.atual = T; const j = JSON.stringify(G);
  try { localStorage.setItem(CHAVE, j); } catch { }
  if (nuvem) { clearTimeout(gravar.h); gravar.h = setTimeout(async () => { if (gravar.oc) return gravar.de = 1; gravar.oc = 1; try { await nuvem.set({ json: JSON.stringify(G), t: G.t }); } catch { } gravar.oc = 0; if (gravar.de) { gravar.de = 0; gravar(); } }, 2500); }
}
function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } }
async function ligarNuvem() {
  try {
    const u = window.claude?.use; if (!u) return; const [db, us] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !us) return; const id = await us.id(); if (!id) return;
    const ref = db.doc(`data/users/${id}/carreira`), sn = await ref.get(); if (sn.metadata?.fromCache) return;
    const d = sn.exists ? sn.data() : null; nuvem = ref;
    const c = d && JSON.parse(d.json); // uma carreira acabada de abrir neste aparelho nunca apaga a que já estava guardada
    if (c && ((c.feitos > 0 && !G?.feitos && !G?.reinicio) || (d.t > (G?.t || 0) && !T))) { G = c; T = G.atual || null; fechar(); T ? entrar() : oficina(); } else if (G) gravar();
  } catch { }
}

// ---------- folhas ----------
let aoFechar = null;
const CONVITE = `<a class="dm" href="https://dmenergia.pt/" target="_blank" rel="noopener"><img src="${LOGO}" alt="" width="44" height="41"><span>Precisa de um técnico a sério?<b>dmenergia.pt</b></span></a>`;
function folha(t, html, o = {}) { $('ft').textContent = t; $('corpo').innerHTML = html; $('corpo').scrollTop = 0; $('fundo').hidden = false; $('fx').hidden = !!o.fixa; aoFechar = o.fechar || null; return $('corpo'); }
function fechar() { $('fundo').hidden = true; const f = aoFechar; aoFechar = null; if (f) f(); }
$('fx').onclick = () => fechar(); $('fundo').onclick = e => { if (e.target === $('fundo') && !$('fx').hidden) fechar(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('fundo').hidden && !$('fx').hidden) fechar(); });
let tH; function toast(t, ms = 3600) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(tH); tH = setTimeout(() => e.hidden = true, ms); }
const escolha = (t, txt, ops) => new Promise(r => { const c = folha(t, `<p>${txt}</p><div class="nb">${ops.map((o, i) => `<button data-i="${i}" class="${o[1] || ''}">${o[0]}</button>`).join('')}</div>`, { fechar: () => r(-1) }); c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { aoFechar = null; fechar(); r(+b.dataset.i); }); });

// ---------- carreira ----------
function novoJogo() {
  const c = folha('Nova carreira', `<p>Você abre uma empresa de ar condicionado com uma carrinha, as ferramentas básicas e pouco dinheiro.</p><label for="nm"><b>Nome da empresa</b></label><input type="text" id="nm" maxlength="24" value="Brisa Fresca">${Object.entries(DIF).map(([k, d]) => `<label class="op"><input type="radio" name="df" id="df${k}" value="${k}" ${k === '1' ? 'checked' : ''}><span><b>${d.n}</b><small>${d.d}</small></span></label>`).join('')}<button class="p g" id="ok">Abrir a empresa</button>`, { fixa: !G });
  c.querySelector('#ok').onclick = () => { const k = +c.querySelector('[name=df]:checked').value; G = { v: 1, nome: $('nm').value.trim() || 'Brisa Fresca', dif: k, din: DIF[k].din, rep: 2.5, dia: 1, hora: 540, ferr: {}, inst: [], hist: [], feitos: 0, certos: 0, cham: [], un: 'bar', som: G?.som ?? true, seq: 0, ...(G && { reinicio: 1 }) }; T = null; novosChamados(); gravar(); fechar(); oficina(); };
}
function sorteiaAv(calor, modelo, nivelMax) {
  const inv = MOD[modelo].inv, L = Object.entries(A).filter(([k, a]) => a.peso && (a.inv === undefined || a.inv === inv) && (!a.est || a.est === (calor ? 'calor' : 'frio')) && (nivelMax || !a.circ) && !(calor && ['excesso', 'ar', 'cond_sujo', 'motor_ext'].includes(k)) && !G.ult?.includes(k));
  let t = L.reduce((s, [, a]) => s + a.peso, 0) * Math.random(); for (const [k, a] of L) if ((t -= a.peso) <= 0) return k; return L[0][0];
}
function gerar(tipo, f = {}) {
  const calor = f.calor ?? (tipo === 'rep' && G.feitos > 2 && Math.random() < .22), modelo = f.modelo || um(Object.keys(MOD)), m = MOD[modelo];
  const j = { id: ++G.seq, tipo, cli: f.cli || um(D.CLIENTES), rua: um(D.RUAS) + ', ' + Math.ceil(rnd(1, 90)), est: f.est ?? Math.floor(rnd(0, 3)), modelo, modo: calor ? 'calor' : 'frio', xi: POS_INT[1], xe: POS_EXT[0], m: 4, extraG: 0, tI: calor ? rnd(14, 18) : rnd(26, 31), tE: calor ? rnd(3, 11) : rnd(29, 38), lim: 150 };
  if (tipo === 'rep') {
    j.avs = f.avs || [sorteiaAv(calor, modelo, G.feitos > 1)];
    if (!f.avs && G.dif === 3 && Math.random() < .35) { const b = sorteiaAv(calor, modelo, true); const grupo = x => A[x].circ ? 'c' : ['placa_ext', 'placa_int', 'fusivel', 'cabo', 'borne', 'sensor_amb', 'sensor_bat', 'motor_int'].includes(x) ? 'e' : x; if (grupo(b) !== grupo(j.avs[0])) j.avs.push(b); }
    G.ult = [...(G.ult || []), j.avs[0]].slice(-5);
    j.queixa = G.dif === 3 && Math.random() < .5 ? um(['Não está bom. Venha ver.', 'O meu cunhado diz que é gás.', 'Está esquisito desde ontem.']) : um(A[j.avs[0]].queixas);
    j.lim = j.avs.some(a => A[a].circ) ? 270 : 150; if (j.avs.length > 1) j.lim += 60; if (j.avs.includes('local_ext')) j.xe = POS_EXT[1];
  } else {
    const k = Math.random(); let kw = k < .4 ? rnd(1.7, 2.5) : k < .75 ? rnd(2.75, 3.4) : rnd(3.7, 5); const sol = Math.random() < .5, pes = Math.ceil(rnd(1, 5)); j.sala = { sol, pes, area: Math.round((kw * 1000 - Math.max(0, pes - 2) * 120) / (sol ? 140 : 115)) }; j.sala.kw = (j.sala.area * (sol ? 140 : 115) + Math.max(0, pes - 2) * 120) / 1000;
    j.m = Math.round(rnd(3, 9)); j.lim = 420; j.mo = 190 + j.m * 14; j.queixa = `Quero ar condicionado ${['na sala', 'no quarto', 'no escritório'][j.est]}, com ${j.sala.area} m².`; j.xi = POS_INT[1]; j.p = {}; }
  j.lim = Math.round(j.lim * DIF[G.dif].pac / 10) * 10; return j;
}
function novosChamados() {
  G.cham = G.cham.filter(c => c.garantia !== undefined && c.ate >= G.dia);
  if (!G.feitos && G.dia === 1) { G.cham = [gerar('rep', { avs: ['capacitor'], modelo: 'brisa12', calor: false }), gerar('rep', { avs: ['filtro'], calor: false }), gerar('inst')]; G.cham[0].queixa = A.capacitor.queixas[0]; return; }
  for (const it of G.inst) if (it.def.length && !it.aberto && Math.random() < .5) { const d = it.def.shift(); it.aberto = true; const c = gerar('rep', { avs: [d], modelo: it.modelo, cli: it.cli, est: it.est, calor: false }); c.garantia = it.id; c.ate = G.dia + 2; c.queixa = 'Foi você que mexeu nisto! ' + A[d].queixas[0]; G.cham.push(c); }
  while (G.cham.length < 4) G.cham.push(gerar(Math.random() < .3 ? 'inst' : 'rep'));
}
function fimDia() {
  const perd = G.cham.filter(c => c.garantia !== undefined && c.ate <= G.dia); if (perd.length) { G.rep = Math.max(0, G.rep - .4 * perd.length); }
  G.din -= DIF[G.dif].fixo; G.dia++; G.hora = 540; novosChamados(); gravar(); oficina();
  toast(`Dia ${G.dia}. Custos fixos: ${eur(DIF[G.dif].fixo)}.` + (perd.length ? ' Um cliente em garantia ficou sem resposta e a reputação caiu.' : ''));
  const f = DIF[G.dif].fal; if (f && G.din < f) { const g = G; folha('A empresa fechou', `<p>As dívidas passaram dos ${eur(-f)}. A ${esc(g.nome)} aguentou ${g.dia} dias e fez ${g.feitos} trabalhos, ${g.certos} bem resolvidos.</p><button class="p g" id="ok">Começar de novo</button>`, { fixa: true }).querySelector('#ok').onclick = () => { G = null; novoJogo(); }; }
}
function oficina() {
  $('job').hidden = true; $('ofi').hidden = false; $('fundo').hidden || fechar();
  C.montar({ estilo: 0, xi: POS_INT[1], xe: POS_EXT[0], nome: 'Alísio', gas: 'R32', inv: true, vis: TUDO }); C.mano(false); C.marcar(null); margMenu(); C.ver('menu', true); EQ0 = S.novoEq('alisio12'); S.esperar(EQ0, 6); ambiente(null);
  $('ofs').textContent = G.nome ? `${G.nome}, ${DIF[G.dif].n.toLowerCase()}` : '';
  $('num').innerHTML = `<div><b>${eur(G.din)}</b><small>Caixa</small></div><div><b>${num(G.rep)} / 5</b><small>Reputação</small></div><div><b>${hm(G.hora)}</b><small>Dia ${G.dia}</small></div>`;
  const tb = { cham: 'Chamados', loja: 'Loja', emp: 'Empresa' }; $('tb').innerHTML = Object.entries(tb).map(([k, n]) => `<button data-a="${k}" class="${aba === k ? 'on' : ''}">${n}</button>`).join(''); $('tb').querySelectorAll('button').forEach(b => b.onclick = () => { som.toque(); aba = b.dataset.a; oficina(); });
  const c = $('ofc'); c.scrollTop = 0;
  if (aba === 'cham') {
    c.innerHTML = G.cham.map(j => `<article class="ch"><h3>${j.tipo === 'inst' ? 'Instalação nova' : j.garantia !== undefined ? 'Garantia' : 'Reparação'} · ${esc(j.cli)}</h3><p>“${j.queixa}”</p><div class="ln"><span>${j.tipo === 'inst' ? `Mão de obra ${eur(j.mo)}, ${j.m} m de tubo` : j.garantia !== undefined ? `Sem pagamento. Responder até ao dia ${j.ate}` : 'Deslocação 35 € mais a reparação'}<br>${MOD[j.modelo] && j.tipo === 'rep' ? MOD[j.modelo].nome + ', ' : ''}prazo ${Math.floor(j.lim / 60)} h ${j.lim % 60 || ''}</span><button class="p" data-j="${j.id}">Aceitar</button></div></article>`).join('') + `<button class="g" id="fd" style="margin-top:16px">Encerrar o dia (custos fixos ${eur(DIF[G.dif].fixo)})</button>${CONVITE}`;
    c.querySelectorAll('[data-j]').forEach(b => b.onclick = () => aceitar(+b.dataset.j)); $('fd').onclick = fimDia;
  } else if (aba === 'loja') {
    const it = ([k, f]) => `<div class="it"><b>${f.nome}</b><small>${f.d}</small><button data-c="${k}" class="${G.ferr[k] ? '' : 'p'}" ${G.ferr[k] || G.din < f.preco ? 'disabled' : ''}>${G.ferr[k] ? 'Comprado' : eur(f.preco)}</button></div>`;
    c.innerHTML = '<h3>Ferramentas de diagnóstico</h3>' + Object.entries(D.FERR).filter(([, f]) => f.preco).map(it).join('') + '<h3>Equipamento de circuito</h3>' + Object.entries(D.EQUIP).map(it).join('');
    c.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const k = b.dataset.c, f = D.FERR[k] || D.EQUIP[k]; if (G.ferr[k] || G.din < f.preco) return; G.din -= f.preco; G.ferr[k] = 1; som.moeda(); gravar(); oficina(); toast(f.nome + ' na carrinha.'); });
  } else {
    c.innerHTML = `<h3>Resultados</h3><p>${G.feitos} trabalhos feitos, ${G.certos} bem resolvidos à primeira.</p>${G.hist.length ? `<table><tr><th>Dia</th><th>Trabalho</th><th>Saldo</th></tr>${G.hist.slice(-12).reverse().map(h => `<tr><td>${h.d}</td><td>${esc(h.c)}<br><span class="${h.ok ? 'bom' : 'mau'}">${h.t}</span></td><td>${eur(h.v)}</td></tr>`).join('')}</table>` : '<p class="mu">O histórico aparece depois do primeiro trabalho.</p>'}<h3>Opções</h3><div class="nb"><button id="un">Pressão em ${{ bar: 'bar', psi: 'PSI', kpa: 'kPa' }[G.un]}</button><button id="sm">Som ${G.som ? 'ligado' : 'desligado'}</button></div><div class="nb"><button id="aj">Como se joga</button><button id="nv">Reiniciar o jogo todo</button></div><p class="mu">Os aparelhos, marcas e códigos de erro deste jogo são inventados. Serve para treinar o raciocínio e não substitui a formação nem o manual do fabricante. Mexer em gás refrigerante exige certificação.</p>`;
    $('un').onclick = () => { G.un = { bar: 'psi', psi: 'kpa', kpa: 'bar' }[G.un]; gravar(); oficina(); }; $('sm').onclick = () => { G.som = !G.som; ligarSom(G.som); gravar(); oficina(); }; $('aj').onclick = ajuda; $('nv').onclick = reiniciarTudo;
  }
}
function ajuda() { folha('Como se joga', `<p><b>Ver.</b> Arraste para rodar e use dois dedos para aproximar. Os botões de cima levam à sala, às unidades e ao quadro elétrico.</p><p><b>Medir.</b> Escolha uma ferramenta em baixo. Os pontos amarelos mostram onde a pode usar. Os pontos lá dentro só aparecem com o painel ou a tampa abertos.</p><p><b>Pensar.</b> O jogo não diz qual é a avaria. Compare as leituras com o manual do aparelho. Trocar peças ao acaso sai do seu bolso.</p><p><b>Reparar.</b> Desligue o disjuntor antes de mexer. Em “Circuito” recolhe gás, ensaia com nitrogênio, faz vácuo e carrega.</p><p><b>Concluir.</b> Deixe o aparelho a trabalhar, indique a causa e receba. O que ficar mal feito volta em garantia.</p>`); }
const TUDO = { int: 1, ext: 1, tubos: 1, dreno: 1, cabo: 1, furo: 1, suporte: 1 }; let EQ0 = null;

// ---------- entrar no trabalho ----------
function aceitar(id) { const j = G.cham.find(c => c.id === id); if (!j) return; G.cham = G.cham.filter(c => c !== j); som.toque(); iniciar(j); }
async function recomecar() {
  if (await escolha('Recomeçar este cliente?', `Volta ao início do trabalho de ${esc(T.cli)}, com o mesmo problema. As medições, o tempo e os gastos deste trabalho são apagados. O resto da carreira fica igual.`, [['Recomeçar', 'r'], ['Cancelar']]) !== 0) return;
  if (T.ini) { const ini = T.ini; T = JSON.parse(ini); T.ini = ini; ferr = 'mao'; gravar(); entrar(); }
  else { for (const k of ['esc', 'cand', 'mauInt', 'mauExt', 'sub', 'sobre', 'torto', 'furoMau', 'fino', 'disjMau', 'vent', 'recolhido', 'vacT']) delete T[k]; if (T.p) { T.p = {}; T.extraG = 0; T.xi = POS_INT[1]; T.xe = POS_EXT[0]; } iniciar(T); } // trabalhos começados antes desta opção
  toast('Trabalho recomeçado do zero.');
}
async function reiniciarTudo() { if (await escolha('Reiniciar o jogo todo?', `A carreira da ${esc(G.nome)} acaba quando abrir a nova empresa: dinheiro, ferramentas, reputação e histórico voltam ao início. Não dá para desfazer.`, [['Reiniciar', 'r'], ['Cancelar']]) === 0) novoJogo(); }
function menu() {
  const c = folha('Menu', `<div class="it"><b>Recomeçar este cliente</b><small>O mesmo chamado, do zero.</small><button id="m1">Recomeçar</button></div><div class="it"><b>Reiniciar o jogo todo</b><small>Apaga a carreira e abre uma empresa nova.</small><button id="m2">Reiniciar</button></div><div class="it"><b>Chamado e caderno</b><small>A queixa do cliente e as suas medições.</small><button id="m3">Abrir</button></div><div class="it"><b>Som</b><small>${G.som ? 'Ligado' : 'Desligado'}</small><button id="m4">${G.som ? 'Desligar' : 'Ligar'}</button></div><div class="it"><b>Como se joga</b><small>As regras em poucas linhas.</small><button id="m5">Abrir</button></div>`);
  c.querySelector('#m1').onclick = recomecar; c.querySelector('#m2').onclick = reiniciarTudo; c.querySelector('#m3').onclick = chamado; c.querySelector('#m4').onclick = () => { G.som = !G.som; ligarSom(G.som); gravar(); menu(); }; c.querySelector('#m5').onclick = ajuda;
}
function iniciar(j) {
  T = Object.assign(j, { rel: 0, gasto: 0, log: [], pi: false, pe: false, mano: false, pin: {}, trocas: [], dica: 0, feitas: [], choques: 0, alug: {} });
  const eq = S.novoEq(j.modelo, { tInt: j.tI, tExt: j.tE, modo: j.modo });
  if (j.tipo === 'rep') { for (const a of j.avs) S.aplicarAvaria(eq, a); S.esperar(eq, 14); T.vis = { ...TUDO }; if (j.garantia !== undefined) G.inst.forEach(i => { if (i.id === j.garantia) i.aberto = false; }); }
  else { Object.assign(eq, { valv: false, disj: false, nc: 1, hum: .5, q: 0 }); T.vis = {}; }
  T.eq = eq; delete T.ini; T.ini = JSON.stringify(T); ferr = 'mao'; gravar(); entrar();
  folha(j.cli, `<p class="mu">${j.rua}</p><p>“${j.queixa}”</p>${j.tipo === 'inst' ? `<div class="cx">${j.sala.area} m², ${j.sala.sol ? 'com muito sol' : 'com pouca exposição solar'}, normalmente ${j.sala.pes} ${j.sala.pes > 1 ? 'pessoas' : 'pessoa'}. Distância entre unidades: ${j.m} m de tubo.</div><p>Siga as etapas. Pode saltar o ensaio ou o vácuo, mas o cliente vai dar por isso.</p>` : `<div class="cx">${MOD[j.modelo].nome}, de ${MOD[j.modelo].ano}. Hoje pedem ${j.modo === 'calor' ? 'aquecimento' : 'frio'}: na rua estão ${Math.round(j.tE)} °C.</div>`}<button class="p g" id="ok">Começar</button>`).querySelector('#ok').onclick = fechar;
}
function entrar() {
  $('ofi').hidden = true; $('job').hidden = false; const m = MOD[T.modelo];
  C.montar({ estilo: T.est, xi: T.xi, xe: T.xe, nome: m.nome, gas: m.gas, inv: m.inv, vis: T.vis }); C.est.tempF = p => S.temp(T.eq, p); C.est.fPainel = T.pi; C.est.fTampa = T.pe; C.mano(T.mano); C.marcar(T.esc || null);
  margens(); C.ver('sala', true); $('leit').hidden = true; hud();
}
const deitado = () => innerHeight <= 480 && innerWidth > innerHeight;
const margens = () => deitado() ? C.margem(100, 224, 0, 0) : C.margem(G.dif === 1 ? 170 : 116, 0, innerWidth >= 760 ? 130 : 200, 0);
addEventListener('resize', () => { if (C && G) T ? margens() : margMenu(); });
const margMenu = () => C.margem(...(innerWidth >= 760 ? [90, Math.min(460, innerWidth * .6), 0, 0] : [70, 0, innerHeight * .66, 0]));
const pendentes = () => S.verificar(T.eq, { extraG: T.extraG, modo: T.modo });
function conselho() {
  if (T.tipo === 'inst') { const n = passos().find(p => !p.ok); return n ? n.dica : 'Meça o ar insuflado, veja as pressões e conclua.'; }
  const e = T.eq, av = T.avs.find(a => e.av[a]); if (av) { const d = D.DICAS[av]; return d[Math.min(T.dica, d.length - 1)]; }
  const p = pendentes(); if (!p.length) return e.disj && e.ligado ? 'Parece resolvido. Confirme as leituras e conclua.' : 'Volte a ligar o disjuntor e confirme que trabalha bem.';
  const i = p[0].id; return i === 'ar' || i === 'hum' ? 'O circuito foi aberto: faça vácuo antes de carregar.' : i === 'carga' ? `Carregue pelo peso da etiqueta: ${MOD[T.modelo].carga} g.` : i === 'valv' ? 'Abra as válvulas de serviço.' : p[0].t + '.';
}
function gastar(min) { T.rel += min; for (let t = 0; t < min; t += .5) S.passo(T.eq, .5); hud(); }
const anotar = (n, v) => { T.log.push([Math.round(T.rel), n, v]); if (T.log.length > 60) T.log.shift(); };

// ---------- interface de trabalho ----------
function hud() {
  if (!T) return; const r = T.lim - T.rel, e = T.eq;
  $('topo').innerHTML = `<div role="button" tabindex="0" id="tc"><b>${esc(T.cli)}</b><small class="${r < 0 ? 'tarde' : ''}">${hm(G.hora + T.rel)} · ${r < 0 ? '−' : ''}${Math.abs(Math.round(r))} min</small></div><button id="tr" ${!T.vis.int ? 'disabled' : ''}>Comando</button><button id="tw">+5 min</button><button id="tm" aria-label="Menu"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>`; $('tm').onclick = menu;
  $('tc').onclick = chamado; $('tr').onclick = comando; $('tw').onclick = () => { gastar(5); toast('Passaram 5 minutos.', 1200); gravar(); };
  const vs = { sala: 'Sala', interior: 'Interior', exterior: 'Exterior', maquina: 'Máquina', quadro: 'Quadro' };
  $('abas').innerHTML = Object.entries(vs).map(([k, n]) => `<button data-v="${k}" class="${C.vista === k ? 'on' : ''}">${n}</button>`).join(''); $('abas').querySelectorAll('button').forEach(b => b.onclick = () => irA(b.dataset.v));
  const fl = Object.keys(D.FERR).filter(F); $('ferr').innerHTML = fl.map(k => `<button data-f="${k}" class="${(k === 'termica' ? C.est.termica : ferr === k) ? 'on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${D.ICO[k]}</svg>${D.FERR[k].nome}</button>`).join('');
  $('ferr').querySelectorAll('button').forEach(b => b.onclick = () => { som.toque(); const k = b.dataset.f; if (k === 'termica') C.termica(!C.est.termica); else { ferr = k; C.bolhar(null); if (k === 'mano' && C.vista !== 'maquina') irA('maquina'); } const x = $('ferr').scrollLeft; hud(); $('ferr').scrollLeft = x; });
  $('ac').innerHTML = `<button id="a1">${T.tipo === 'inst' ? 'Etapas' : 'Reparar'}</button><button id="a2">Circuito</button><button id="a3">Manual</button><button id="a4" class="p">Concluir</button>`;
  $('a1').onclick = T.tipo === 'inst' ? etapas : reparar; $('a2').onclick = circuito; $('a3').onclick = manual; $('a4').onclick = concluir;
  const d = $('dica'); d.hidden = G.dif !== 1; if (!d.hidden) { d.innerHTML = `<b>Colega:</b> ${conselho()} ${T.tipo === 'rep' && T.dica < 2 && T.avs.some(a => e.av[a]) ? '<button id="dm" style="min-height:36px;padding:4px 12px;margin-left:4px;background:var(--am)">Mais</button>' : ''}`; const b = $('dm'); if (b) b.onclick = () => { T.dica++; hud(); }; }
  pontos(); manif();
}
function irA(v) { som.toque(); C.ver(v); hud(); }
let pts = [];
function pontos() {
  let L; if (T.esc) L = [0, 1, 2].map(i => ['m' + i, 'ABC'[i]]);
  else L = (D.PONTOS[ferr]?.[C.vista] || []).filter(([p, c]) => (!c || T[c]) && (C.vista === 'quadro' || (C.vista === 'interior' ? T.vis.int : T.vis.ext)) && !(p === 'cap' && MOD[T.modelo].inv)).map(([p]) => [p, p === 'painel' ? (T.pi ? 'Fechar painel' : 'Abrir painel') : p === 'tampa' ? (T.pe ? 'Fechar tampa' : 'Abrir tampa') : p === 'toma' ? (T.mano ? 'Desligar manómetros' : 'Ligar manómetros') : p === 'disj' ? (ferr === 'pinca' ? 'Cabo do AC' : T.eq.disj ? 'Desligar disjuntor' : 'Ligar disjuntor') : D.PONTO[p]]);
  $('pts').innerHTML = L.map(([p, n]) => `<button data-p="${p}" class="${T.feitas.includes(ferr + p) ? 'f' : ''}"><i></i><span>${n}</span></button>`).join(''); pts = [...$('pts').children]; pts.forEach(b => b.onclick = () => { acordar(); T.esc ? escolherPos(+b.dataset.p[1]) : usar(b.dataset.p); });
}
function moverPts() {
  const W = innerWidth, us = []; for (const b of pts) { const p = C.projetar(b.dataset.p); if (!p || p[0] < 4 || p[0] > W - 4) { b.style.display = 'none'; continue; } b.style.display = ''; let y = p[1]; if (!T.esc) for (const u of us) if (Math.abs(u[1] - y) < 30 && Math.abs(u[0] - p[0]) < 130) y = u[1] + 31; us.push([p[0], y]); const q = p[0] > W * .58; b.className = b.className.replace(/ ?esq/, '') + (q ? ' esq' : ''); b.style.transform = `translate(${p[0] - 22}px,${y - 22}px)` + (q ? ` translateX(calc(44px - 100%))` : ''); }
}
function mostrar(n, v, nota, t) { const l = $('leit'); l.hidden = false; l.innerHTML = `<small>${n}</small><b class="${t ? 't' : ''}">${v}</b>${nota ? `<small>${nota}</small>` : ''}`; }
const UN = { bar: [1, 'bar', 1], psi: [14.504, 'PSI', 0], kpa: [100, 'kPa', 0] }, P = b => { const u = UN[G.un]; return num(b * u[0], u[2]) + ' ' + u[1]; };
function manif() {
  const m = $('man'); if (!T.mano) { m.hidden = true; return; } m.hidden = false; const e = T.eq, p = T.pr = S.pressao(e, performance.now() / 1000), u = UN[G.un], gas = MOD[T.modelo].gas; C.est.pressao = p; e.pressao = undefined;
  const a = -225 + S.clamp((p + 1) / 46, 0, 1) * 270, pt = (g, r) => [60 + Math.cos(g * Math.PI / 180) * r, 56 + Math.sin(g * Math.PI / 180) * r].map(x => x.toFixed(1)).join(' ');
  let s = ''; for (let i = 0; i <= 9; i++) { const g = -225 + (i * 5 + 1) / 46 * 270; if (i * 5 > 45) break; s += `<path d="M${pt(g, 46)}L${pt(g, 39)}" stroke="#14202c" stroke-width="2"/>` + (i % 2 ? '' : `<text x="${pt(g, 30).split(' ')[0]}" y="${+pt(g, 30).split(' ')[1] + 4}" text-anchor="middle" font-size="10.500" font-weight="700" fill="#14202c">${Math.round(i * 5 * u[0])}</text>`); }
  const ok = e.roda && p > 0, sat = S.tSat(gas, Math.max(0, p) + S.ATM), L = []; if (p > .3 && !e.n2) L.push(`Satur. <b>${num(sat)} °C</b>`);
  if (ok && T.pin.gas && !e.quente) L.push(`Superaq. <b>${num(Math.max(0, S.temp(e, 'gas') - sat))} K</b>`); if (ok && T.pin.cond && T.pin.saida) L.push(`Sub-resfr. <b>${num(Math.max(0, S.temp(e, 'cond') - S.temp(e, 'saida')))} K</b>`);
  m.innerHTML = `<svg viewBox="0 0 120 92" role="img" aria-label="Manómetro"><circle cx="60" cy="56" r="52" fill="#fff" stroke="${e.quente && e.roda ? '#d3281f' : '#0b54c4'}" stroke-width="6"/>${s}<path d="M60 56L${pt(a, 41)}" stroke="#d3281f" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="56" r="5" fill="#14202c"/></svg><div><b class="n">${P(p)}</b>${L.map(x => `<p>${x}</p>`).join('')}</div>`;
}
const NORMA = {
  fus: '0 a 1 Ω', saidaInt: '12 V', com: 'sinal a oscilar', sAmb: () => num(S.ntc(T.eq.tInt), 1) + ' kΩ à temperatura desta sala', sBat: () => num(S.ntc(S.temp(T.eq, 'retorno')), 1) + ' kΩ parado', mInt: 'valor finito, não OL', alimExt: '220 a 240 V', placaExt: '12 V', comp: 'valores finitos e massa > 2 MΩ', cap: () => MOD[T.modelo].uf + ' µF ± 5 %', mExt: 'valor finito, não OL', v4: '1200 a 1800 Ω', quadro: '220 a 240 V', insuf: () => T.eq.modo === 'calor' ? '15 °C acima do retorno' : '8 a 14 °C abaixo do retorno', cond: () => T.eq.quente ? '' : '8 a 15 °C acima do ar exterior', compAmp: () => num(MOD[T.modelo].p * 1000 / 218) + ' A', desc: '60 a 90 °C',
};
const norma = p => { if (G.dif !== 1) return ''; const n = NORMA[p], t = typeof n === 'function' ? n() : n; return t ? 'Normal: ' + t : ''; };
const limpo = (x, a, b, c) => x > .7 ? a : x > .3 ? b : c;
async function choque() {
  if (G.dif === 1) { toast('Pare! Desligue primeiro o disjuntor no quadro.'); som.errado(); return true; }
  som.choque(); const r = $('raio'); r.classList.remove('z'); void r.offsetWidth; r.classList.add('z'); T.choques++; gastar(20); toast('Apanhou um choque! Trabalhou com tensão. Perdeu 20 minutos e o cliente assustou-se.', 5000); return true;
}
function usar(p) {
  const e = T.eq, a = e.av, m = MOD[T.modelo], nome = D.PONTO[p]; if (!T.feitas.includes(ferr + p) && !['painel', 'tampa', 'disj', 'toma', 'valvGas'].includes(p)) T.feitas.push(ferr + p);
  const diz = (v, n = '') => { som.toque(); mostrar(nome, v, n, 1); anotar(nome, v); gastar(1); };
  if (ferr === 'mao') switch (p) {
    case 'painel': T.pi = C.est.fPainel = !T.pi; som.clique(); gastar(1); break;
    case 'tampa': T.pe = C.est.fTampa = !T.pe; som.clique(); setTimeout(C.sombras, 900); gastar(2); break;
    case 'disj': e.disj = !e.disj; som.clique(); if (e.disj) e.trip = 0; if (e.disj && T.ferida) T.ferida = 0; gastar(1); toast(e.disj ? 'Disjuntor ligado.' : 'Disjuntor desligado. Pode mexer em segurança.', 1800); break;
    case 'display': diz(!e.disj || a.fusivel || a.placa_int ? 'Apagado' : !e.ligado ? 'Em espera' : e.codigo ? 'Código ' + e.codigo : (e.modo === 'calor' ? 'Calor, pedido 22 °C' : 'Frio, pedido 20 °C'), e.codigo ? 'Veja o significado no manual' : ''); break;
    case 'filtros': diz(limpo(e.filtro, 'Tapados de pó', 'Com algum pó', 'Limpos')); break;
    case 'batInt': diz(e.gelo > .2 ? 'Coberta de gelo' : limpo(e.batInt, 'Muito suja', 'Suja, com bolor', 'Alhetas limpas')); break;
    case 'dreno': diz(a.dreno ? 'Bandeja cheia, tubo com lodo' : a.dreno_incl ? 'Limpo, mas a água fica parada: o tubo sobe' : 'Limpo, a água corre'); break;
    case 'porcaInt': diz(a.fuga_porca && T.tipo === 'rep' ? 'Há uma mancha de óleo' : 'Secas, sem óleo'); break;
    case 'porcaExt': diz(a.fuga_porca_ext && T.tipo === 'rep' ? 'Há uma mancha de óleo' : 'Secas, sem óleo'); break;
    case 'batExt': diz(a.local_ext ? 'Limpa, mas encostada ao armário' : limpo(e.batExt, 'Entupida com pelo e cotão', 'Com pó', 'Alhetas limpas')); break;
    case 'ext': diz(e.ve ? 'O ventilador roda bem' : e.roda ? 'Ventilador parado, compressor a trabalhar' : 'Ventilador parado'); break;
    case 'comp': diz(e.el?.comp === 'preso' && !e.trip ? 'Zumbe e não arranca' : e.roda ? (a.comp ? 'Trabalha com ruído metálico' : a.ar ? 'Trabalha aos soluços' : 'Trabalha com som normal') : e.trip ? 'Parado e muito quente (proteção)' : 'Parado'); break;
    case 'exp': diz(a.restricao && e.roda ? 'Gelo à volta da válvula' : 'Aspeto normal'); break;
    case 'alimExt': diz(a.borne ? 'Plástico derretido no borne' : 'Bornes bem apertados'); break;
    case 'valvGas': valvulas(); break;
  } else if (ferr === 'multi') {
    const r = S.eletrica(e, p); gastar(2); if (r.erro) { som.errado(); toast(r.erro); return; } som.bip(); const v = r.txt || num(r.v, r.n) + ' ' + r.u; mostrar(nome, v, norma(p) || (r.t !== undefined ? `Sonda a ${num(r.t, 0)} °C` : '')); anotar(nome, v);
  } else if (ferr === 'termo') { gastar(1); som.bip(); const v = num(S.temp(e, p)) + ' °C'; T.pin[p] = 1; mostrar(nome, v, norma(p) || (e.roda ? '' : 'Compressor parado')); anotar(nome, v); manif(); }
  else if (ferr === 'pinca') { gastar(1); som.bip(); const v = num(p === 'disj' ? (e.disj ? e.amp : 0) : Math.max(0, e.amp - .2)) + ' A'; mostrar(nome, v, norma('compAmp')); anotar(nome, v); }
  else if (ferr === 'mano') { T.mano = !T.mano; if (!T.mano) { T.pin = {}; if (e.n2 > 0) e.n2 = 0; } som.gas(); C.mano(T.mano); gastar(2); if (T.mano) anotar('Pressão', P(S.pressao(e))); }
  else if (ferr === 'sabao' || ferr === 'detetor') {
    const k = { porcaInt: 'fuga_porca', porcaExt: 'fuga_porca_ext', batFuga: 'fuga_bat' }[p], f = a[k]; gastar(ferr === 'sabao' ? 6 : 2); const gas = e.valv && e.g > 50; 
    if (ferr === 'detetor' ? !gas : !gas && e.n2 < 5) { toast(ferr === 'detetor' ? 'O detetor só sente refrigerante e o circuito está vazio.' : 'Sem pressão no circuito não há bolhas. Meta nitrogênio.'); return; }
    if (f) { C.bolhar(ferr === 'sabao' ? p : null); som.bip(); mostrar(nome, ferr === 'sabao' ? 'Bolhas a crescer: há fuga' : 'Apita forte: há fuga', '', 1); anotar(nome, 'FUGA'); } else { C.bolhar(null); mostrar(nome, 'Sem fuga', '', 1); anotar(nome, 'sem fuga'); }
  }
  gravar(); hud();
}
async function valvulas() {
  const e = T.eq;
  if (!e.valv) { const r = await escolha('Válvulas de serviço', 'Estão fechadas: o gás está guardado na unidade exterior.', [['Abrir as válvulas', 'p'], ['Deixar fechadas']]); if (r === 0) abrirValv(); return; }
  const r = await escolha('Válvulas de serviço', 'Estão abertas. Com o aparelho a trabalhar em frio, pode recolher o gás para a unidade exterior e abrir o resto do circuito sem o perder.', [['Recolher na exterior (10 min)', 'p'], ['Deixar abertas']]); if (r === 0) bombear();
}
async function abrirValv() {
  const e = T.eq; if (e.n2 > 0) return toast('Liberte primeiro o nitrogênio.');
  if (e.nc > .15 && G.dif === 1 && await escolha('Ainda há ar nos tubos', 'Se abrir agora, o ar mistura-se com o gás.', [['Voltar atrás', 'p'], ['Abrir mesmo assim']]) !== 1) return;
  e.valv = true; e.vac = false; som.gas(); if (T.p) T.p.abrir = 1; gastar(3); toast('Válvulas abertas. O gás passou para os tubos.'); gravar(); hud();
}
function bombear() {
  const e = T.eq; if (!T.mano) return toast('Ligue os manómetros para saber quando parar.'); if (!e.roda || e.quente) return toast('O compressor tem de estar a trabalhar em frio.'); if (e.av.comp) return toast('O compressor não consegue puxar o gás: a pressão não desce.');
  gastar(10); e.valv = false; e.ligado = false; som.gas(); toast('Gás guardado na unidade exterior e aparelho desligado. Pode abrir os tubos e a unidade interior.', 4500); anotar('Gás', 'recolhido na exterior'); gravar(); hud();
}
function comando() {
  const e = T.eq, c = folha('Comando', `<div class="cx"><span class="big">${e.disj && !e.av.fusivel && !e.av.placa_int ? e.ligado ? (e.modo === 'calor' ? '22 °C' : '20 °C') : 'Desligado' : '– –'}</span><p class="mu">${!e.disj ? 'A unidade não tem corrente.' : e.ligado ? 'Modo ' + e.modo + ', em teste à potência máxima' : 'Em espera'}</p></div><div class="nb"><button id="k1" class="p">${e.ligado ? 'Desligar' : 'Ligar'}</button><button id="k2">Passar para ${e.modo === 'frio' ? 'calor' : 'frio'}</button></div>`);
  c.querySelector('#k1').onclick = () => { e.ligado = !e.ligado; som.bip(); gastar(1); gravar(); comando(); }; c.querySelector('#k2').onclick = () => { e.modo = e.modo === 'frio' ? 'calor' : 'frio'; som.bip(); gastar(3); gravar(); comando(); };
}
function chamado() {
  const c = folha(T.cli, `<p>“${T.queixa}”</p><p class="mu">${T.tipo === 'inst' ? `${T.sala.area} m², ${T.sala.sol ? 'muito sol' : 'pouco sol'}, ${T.sala.pes} pessoa(s), ${T.m} m de tubo.` : MOD[T.modelo].nome + '. Pedem ' + (T.modo === 'calor' ? 'calor.' : 'frio.')} Gasto até agora: ${eur(T.gasto)}.</p>${G.dif > 1 && T.tipo === 'rep' ? '<button id="cl" class="g">Ligar a um colega (10 €)</button>' : ''}<h3>Caderno</h3>${T.log.length ? `<table>${T.log.slice().reverse().map(l => `<tr><td>${hm(G.hora + l[0])}</td><td>${l[1]}</td><td><b>${l[2]}</b></td></tr>`).join('')}</table>` : '<p class="mu">As suas medições ficam aqui.</p>'}<div class="nb"><button id="aj">Como se joga</button><button id="ab">Abandonar o trabalho</button></div>`);
  const cl = c.querySelector('#cl'); if (cl) cl.onclick = () => { T.gasto += 10; const t = conselho(); T.dica++; anotar('Colega', t); gastar(3); chamado(); toast(t, 6000); };
  c.querySelector('#aj').onclick = ajuda; c.querySelector('#ab').onclick = async () => { if (await escolha('Abandonar?', 'Paga o que gastou e a reputação cai.', [['Abandonar', 'r'], ['Ficar']]) === 0) { G.din -= T.gasto; G.rep = Math.max(0, G.rep - .4); fimTrabalho('Abandonado', false, -T.gasto); oficina(); } };
}
function manual() {
  const m = MOD[T.modelo], e = T.eq; let pt = ''; for (const t of [-10, -5, 0, 5, 7, 10, 20, 30, 40, 45, 50, 60]) pt += `<tr><td>${t} °C</td><td>${P(S.pSat(m.gas, t) - S.ATM)}</td></tr>`;
  let sn = ''; for (const t of [0, 5, 10, 15, 20, 25, 30, 35, 40]) sn += `<tr><td>${t} °C</td><td>${num(S.ntc(t), 1)} kΩ</td></tr>`;
  folha('Manual', T.tipo === 'inst' && !T.p.pot ? '<p>Escolha primeiro o aparelho nas etapas.</p>' : `<h3 style="margin-top:0!important">${m.nome}</h3><table><tr><td>Potência em frio</td><td><b>${num(m.q)} kW (${m.btu} BTU/h)</b></td></tr><tr><td>Gás e carga</td><td><b>${m.gas}, ${m.carga} g até 5 m</b><br>mais ${m.porM} g por metro extra</td></tr><tr><td>Corrente em teste</td><td><b>${num(m.p * 1000 / 218)} A</b></td></tr>${m.inv ? '' : `<tr><td>Capacitor do compressor</td><td><b>${m.uf} µF</b></td></tr>`}<tr><td>Cabo e disjuntor</td><td><b>${num(m.cabo)} mm², ${m.disj} A</b></td></tr><tr><td>Aperto das porcas</td><td>1/4": 14 a 18 Nm<br>3/8": 34 a 42 Nm<br>1/2": 49 a 61 Nm</td></tr></table>
  <h3>Códigos de erro</h3><table>${D.CODIGOS.map(c => `<tr><td><b>${c[0]}</b></td><td>${c[1]}</td></tr>`).join('')}</table>${m.inv ? '' : '<p class="mu">Este modelo não deteta falta de gás nem ventilador exterior parado.</p>'}
  <h3>Ler o circuito em frio</h3><p>Valores de um aparelho saudável: saturação de 4 a 10 °C, superaquecimento de 4 a 8 K, sub-resfriamento de 4 a 8 K, condensação 8 a 15 °C acima do ar exterior.</p><table><tr><th>Pressão</th><th>Superaq.</th><th>Sub-resfr.</th><th>Pensar em</th></tr><tr><td>Baixa</td><td>Alto</td><td>Baixo</td><td>Falta de gás</td></tr><tr><td>Baixa</td><td>Alto</td><td>Alto</td><td>Expansão obstruída</td></tr><tr><td>Baixa</td><td>Baixo</td><td>Normal</td><td>Pouco ar na interior</td></tr><tr><td>Normal</td><td>Baixo</td><td>Muito alto</td><td>Excesso de gás</td></tr><tr><td>Alta</td><td>Normal</td><td>Baixo</td><td>Compressor gasto</td></tr><tr><td>A tremer</td><td>Normal</td><td>Alto</td><td>Ar no circuito</td></tr></table><p>Para o superaquecimento: manómetros ligados e termómetro no tubo de gás. Para o sub-resfriamento: termómetro no meio da bateria e na saída do condensador. Em calor, a tomada lê a alta pressão.</p>
  <h3>Saturação do ${m.gas}</h3><table>${pt}</table><h3>Sensores (10 kΩ a 25 °C)</h3><table>${sn}</table>`);
}

// ---------- reparar ----------
function podeCirc(c) { const e = T.eq; return !c || e.g < 5 || (c === 'int' && !e.valv); }
function reparar() {
  const linha = ([k, x]) => x.soOnOff && MOD[T.modelo].inv ? '' : `<div class="it"><b>${x.nome}</b><small>${eur(x.custo)}, ${x.min} min${x.circ ? '. Abre o circuito de gás' : ''}</small><button data-k="${k}">${k.startsWith('s_') || x.jogo ? 'Fazer' : 'Trocar'}</button></div>`;
  const c = folha('Reparar', '<h3 style="margin-top:0!important">Serviços</h3>' + Object.entries(D.SERV).map(linha).join('') + '<h3>Peças na carrinha</h3>' + Object.entries(D.PECAS).map(linha).join(''));
  c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fazer(b.dataset.k));
}
async function fazer(k) {
  const x = D.PECAS[k] || D.SERV[k], e = T.eq; fechar();
  if (x.pi && !T.pi) { toast('Abra primeiro o painel da unidade interior.'); irA('interior'); return; } if (x.pe && !T.pe) { toast('Abra primeiro a tampa da máquina exterior.'); irA('maquina'); return; }
  if (x.off && e.disj) { await choque(); gravar(); return; }
  if (e.n2 > 0 && x.circ) return toast('O circuito está com nitrogênio. Liberte-o antes de abrir.');
  if (!podeCirc(x.circ)) { const r = await escolha('O circuito tem gás', 'Para abrir o circuito tem de recolher o gás' + (x.circ === 'int' ? ', ou guardá-lo na unidade exterior.' : '.') + ' Libertá-lo para a atmosfera é proibido.', [['Ir a Circuito', 'p'], ['Libertar para o ar', 'r']]); if (r === 0) return circuito(); if (r !== 1) return; e.g = 0; T.vent = true; som.gas(); gastar(3); delete e.av.excesso; }
  let q = 1; if (x.jogo) { const r = await porcas(fo, x.jogo === 'porcaInt' ? 'unidade interior' : 'unidade exterior', MOD[T.modelo].gasP, !!G.ferr.dinamo); if (!r) return; q = r.q; gastar(r.min); }
  T.gasto += x.custo; gastar(x.min); aplicar(k, q); som.chave(); toast(x.nome + (k.startsWith('s_') || x.jogo ? ': feito.' : ': trocado.')); anotar('Trabalho', x.nome); gravar(); hud();
}
function aplicar(k, q = 1) {
  const e = T.eq, x = D.PECAS[k] || D.SERV[k]; let util = false; for (const a of Object.keys(e.av)) if (A[a].peca === k) { delete e.av[a]; util = true; } if (T.tipo === 'rep' && !util) T.trocas.push(k);
  if (x.circ) { e.nc = 1; e.hum = Math.max(e.hum, .6); e.vac = false; e.micron = 760000; }
  if (k === 's_limpar_int') { e.filtro = e.batInt = e.gelo = 0; } if (k === 's_limpar_ext') e.batExt = 0; if (k === 's_dreno') e.agua = 0; if (k === 's_mudar_ext') { T.xe = C.est.xe = POS_EXT[0]; C.posicoes(); }
  if (x.jogo) { const f = x.jogo === 'porcaInt' ? 'fuga_porca' : 'fuga_porca_ext'; e[x.jogo] = q; if (q < .75) e.av[f] = Math.max(.25, 1 - q); } C.bolhar(null);
}
const fo = (t, h, o) => folha(t, h, o); fo.fechar = () => { aoFechar = null; fechar(); };

// ---------- circuito ----------
const aluga = (k, v) => { if (!G.ferr[k] && !T.alug[k]) { T.alug[k] = 1; T.gasto += v; toast(`Alugou o equipamento por ${eur(v)}.`); } };
function circuito() {
  const e = T.eq, vz = e.g < 5 || !e.valv, m = MOD[T.modelo];
  if (T.tipo === 'inst' && !(T.p.pint && T.p.pext)) return toast('Ligue primeiro os tubos às duas unidades.');
  const est = e.n2 > 0 ? `Com nitrogênio a ${P(e.n2)}` : e.vac ? 'Em vácuo' : !e.valv ? 'Gás guardado na exterior, tubos sem gás' : e.g < 5 ? 'Vazio' : 'Com gás';
  const L = [['mano', T.mano ? 'Desligar os manómetros' : 'Ligar os manómetros', 'A mangueira azul vai à tomada de serviço.', 1], ['bomb', 'Guardar o gás na exterior', 'Com o aparelho em frio, fecha o líquido e puxa o gás. 10 min.', e.valv && e.g > 5], ['rec', 'Recolher o gás', `Com a recuperadora${G.ferr.balanca ? ' e a balança: fica a saber quantos gramas havia' : '. Sem balança não sabe o peso'}. 15 min${G.ferr.recup ? '' : ', aluguer 35 €'}.`, e.valv && e.g > 5], ['n2', 'Ensaiar com nitrogênio', `Procura fugas antes do vácuo${G.ferr.n2 ? '' : '. Aluguer 20 €'}.`, vz], ['vac', 'Fazer vácuo', 'Tira o ar e a humidade.', vz], ['abr', 'Abrir as válvulas de serviço', 'Deixa passar o gás guardado na exterior.', !e.valv], ['car', 'Carregar gás', `${m.gas}. Etiqueta: ${m.carga} g até 5 m.`, e.valv]];
  const c = folha('Circuito', `<div class="cx"><b>${est}</b>${T.recolhido !== undefined ? `<br>Último gás recolhido: ${T.recolhido}` : ''}</div>` + L.map(([k, n, d, ok]) => `<div class="it"><b>${n}</b><small>${d}</small><button data-k="${k}" ${ok ? '' : 'disabled'}>${k === 'mano' ? (T.mano ? 'Tirar' : 'Pôr') : 'Fazer'}</button></div>`).join(''));
  c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k !== 'mano' && k !== 'abr' && !T.mano) return toast('Ligue primeiro os manómetros.'); fechar(); if (C.vista !== 'maquina' && C.vista !== 'exterior') C.ver('maquina'); ({ mano: () => { const f = ferr; ferr = 'mano'; usar('toma'); ferr = f; hud(); circuito(); }, bomb: bombear, rec: recolher, n2: azoto, vac: vacuo, abr: abrirValv, car: carregar })[k](); });
}
function recolher() {
  const e = T.eq; if (e.roda) return toast('Desligue o aparelho no comando antes de recolher.'); aluga('recup', 35); C.equip('rec'); const g = Math.round(e.g); gastar(15); e.g = 0; delete e.av.excesso; T.recolhido = G.ferr.balanca ? g + ' g' : 'peso desconhecido (sem balança)'; anotar('Gás recolhido', T.recolhido); som.gas(); gravar(); hud();
  folha('Gás recolhido', `<div class="cx"><span class="big">${G.ferr.balanca ? g + ' g' : '? g'}</span><p>${G.ferr.balanca ? `A etiqueta diz ${MOD[T.modelo].carga + T.extraG} g.` : 'Sem balança de carga não sabe se faltava gás.'}</p></div><button class="p g" id="ok">Continuar</button>`).querySelector('#ok').onclick = () => { fechar(); circuito(); };
}
function azoto() {
  const e = T.eq; aluga('n2', 20); e.vac = false; C.equip('n2'); let ini = null, tx = 'Suba por patamares: 10 bar para fugas grandes e 40 bar para o ensaio final.';
  const d = () => { const c = folha('Ensaio com nitrogênio', `<div class="cx"><span class="big">${G.un === 'bar' ? num(e.n2, 2) + ' bar' : P(e.n2)}</span><p>${tx}</p></div><div class="nb"><button data-k="10">Pôr 10 bar</button><button data-k="40">Pôr 40 bar</button></div><div class="nb"><button data-k="w" class="p" ${e.n2 > 1 ? '' : 'disabled'}>Esperar 15 min</button><button data-k="l" ${e.n2 > 0 ? '' : 'disabled'}>Libertar nitrogênio</button></div><p class="mu">Com pressão no circuito pode fechar esta folha e procurar a fuga com espuma.</p>`, { fechar: () => { gravar(); hud(); } });
    c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'w') { ini = e.n2; gastar(15); const q = ini - e.n2; anotar('Nitrogênio', `${P(ini)} → ${P(e.n2)}`); if (q < .1) { tx = 'A pressão não mexeu: estanque.'; if (T.p && ini > 30) T.p.n2 = 1; som.certo(); } else { tx = `Caiu ${num(q, 2)} bar em 15 minutos: há fuga.`; som.errado(); } } else if (k === 'l') { e.n2 = 0; som.gas(); gastar(2); tx = 'Circuito à pressão atmosférica.'; C.equip(null); } else { e.n2 = +k; som.gas(); gastar(3); tx = `Circuito a ${k} bar. Espere e veja se desce.`; C.equip('n2'); } d(); }); }; d();
}
function vacuo() {
  const e = T.eq, b2 = G.ferr.bomba2; if (e.n2 > 0) return toast('Liberte primeiro o nitrogênio.'); C.equip('bomba'); if (!e.vac) { e.vac = true; e.micron = 760000; } let tx = 'A bomba está ligada. Quanto mais tempo, mais humidade sai.', tot = T.vacT || 0;
  const passo = dt => { for (let t = 0; t < dt; t++) { const f = S.temFuga(e), fl = (b2 ? 120 : 330) + e.hum * 4200 + f * 6000; e.micron = fl + (e.micron - fl) * Math.exp(-1 / (b2 ? 2.4 : 4.6)); e.hum *= Math.exp(-1 / (e.micron < 7000 ? 9 : 70)); e.nc = Math.min(e.nc, e.micron / 15000); } tot += dt; T.vacT = tot; if (e.nc < .15) delete e.av.ar; gastar(dt); };
  const d = () => { const c = folha('Vácuo', `<div class="cx"><span class="big">${G.ferr.vacuometro ? Math.round(e.micron).toLocaleString('pt-PT') + ' µm' : e.micron < 30000 ? '−1 bar' : num(-1 + e.micron / 760000) + ' bar'}</span><p>${tx}</p><p class="mu">${Math.round(tot)} min de bomba. ${G.ferr.vacuometro ? 'Alvo: menos de 500 µm e estável.' : 'Só com o ponteiro não se vê a humidade: dê tempo à bomba.'}</p></div><div class="nb"><button data-k="5">Bomba 5 min</button><button data-k="15" class="p">Bomba 15 min</button></div><div class="nb"><button data-k="t">Fechar e vigiar 10 min</button><button data-k="f">Terminar o vácuo</button></div>`, { fechar: () => { C.equip(null); gravar(); hud(); } });
    c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'f') { if (T.p) T.p.vac = e.micron < 2000 ? 1 : 0; anotar('Vácuo', `${Math.round(tot)} min` + (G.ferr.vacuometro ? `, ${Math.round(e.micron)} µm` : '')); T.vacT = 0; fechar(); circuito(); return; } if (k === 't') { const a = e.micron, f = S.temFuga(e); gastar(10); e.micron = Math.min(760000, a + f * 26000 + e.hum * 4500 + 60); const s = e.micron - a; if (!G.ferr.vacuometro) tx = f > .5 ? 'O ponteiro mexeu um pouco: desconfie de fuga.' : 'O ponteiro não mexeu. Sem vacuómetro não tem a certeza.'; else tx = f ? `Subiu ${Math.round(s)} µm e não para: há fuga.` : s > 500 ? `Subiu ${Math.round(s)} µm e estabilizou: ainda há humidade.` : `Subiu só ${Math.round(s)} µm: seco e estanque.`; f || s > 500 ? som.errado() : som.certo(); } else { passo(+k); som.toque(); tx = 'A bomba continua a puxar.'; } d(); }); }; d();
}
function carregar() {
  const e = T.eq, m = MOD[T.modelo], al = m.carga + T.extraG, eu = m.gas === 'R32' ? .05 : .09; if (e.n2 > 0) return toast('Liberte primeiro o nitrogênio.'); C.equip('gas'); let bal = 0;
  const d = () => { const c = folha('Carregar ' + m.gas, `<div class="cx"><span class="big">${G.ferr.balanca ? '+' + Math.round(bal) + ' g' : P(Math.max(0, S.pressao(e)))}</span><p>${G.ferr.balanca ? 'Gás que saiu da garrafa nesta carga.' : 'Sem balança só tem a pressão. É fácil errar.'}</p><p class="mu">Etiqueta: ${m.carga} g até 5 m, mais ${m.porM} g por metro extra. Esta instalação tem ${T.m} m.</p></div>${e.g < 5 && e.nc > .15 && G.dif < 3 ? '<div class="cx v">O circuito ainda tem ar. Faça vácuo antes de carregar.</div>' : ''}<div class="nb"><button data-k="200">200 g</button><button data-k="50">50 g</button><button data-k="10">10 g</button></div><button class="p g" data-k="f">Fechar a garrafa</button>`, { fechar: () => { C.equip(null); gravar(); hud(); } });
    c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'f') { if (bal) anotar('Carga', G.ferr.balanca ? `+${bal} g` : 'sem peso'); if (T.p && T.extraG && bal) T.p.carga = 1; fechar(); return; } const g = +k; if (e.g + g > m.carga * 2.2) return toast('A garrafa não passa mais gás: a pressão igualou.'); e.g += G.ferr.balanca ? g : g * rnd(.8, 1.2); e.vac = false; bal += g; T.gasto += g * eu; som.gas(); gastar(g / 50); d(); }); }; d();
}

// ---------- instalação ----------
const LOC = {
  int: [['à esquerda, junto à cortina', 'O ar bate na cortina e volta logo ao retorno: o aparelho julga que a sala já está fresca.'], ['a meio da parede', ''], ['à direita', '']],
  ext: [['na varanda, com 30 cm livres', ''], ['no canto, encostada ao armário', 'Sem folga, a máquina aspira o próprio ar quente.'], ['por baixo da janela do vizinho', 'O ruído e o ar quente vão direitos ao vizinho.']],
};
function bomInt(i) { return T.est === 1 ? i === 2 : i === 1; }
const motivoInt = i => i === 0 ? LOC.int[0][1] : T.est === 1 ? 'O ar frio cai em cima de quem dorme.' : 'Fica sobre o móvel, sem folga para a manutenção.';
function passos() {
  const p = T.p, e = T.eq, seq = [
    ['pot', 'Escolher a potência', 'Conte 115 W por m² (140 W com muito sol) e 120 W por pessoa além de duas.', potencia], ['posi', 'Lugar da unidade interior', 'O ar deve correr livre pela divisão, sem bater em cortinas nem em quem dorme.', () => posicao('int')], ['pose', 'Lugar da unidade exterior', 'A máquina precisa de respirar e não deve incomodar o vizinho.', () => posicao('ext')],
    ['sup', 'Nivelar o suporte', 'Com o suporte torto a água corre para o lado errado.', jSup], ['furo', 'Furar a parede', 'O furo desce para a rua. Procure cabos e canos antes de furar.', jFuro], ['pint', 'Porcas da unidade interior', 'Corte limpo, rebarbado, abocardado na medida e aperto certo.', () => jPorca('pint')], ['pext', 'Porcas da unidade exterior', 'O mesmo cuidado do lado de fora.', () => jPorca('pext')], ['dre', 'Tubo do dreno', 'A água só corre se o tubo descer sempre.', jDreno], ['ele', 'Ligação elétrica', 'Secção do cabo, disjuntor e cada fio no seu borne: veja o manual.', jEle]];
  const L = seq.map(([k, n, d, f]) => ({ k, n, dica: d, f, ok: !!p[k] })); const m = MOD[T.modelo];
  L.push({ k: 'n2', n: 'Ensaio com nitrogênio', dica: 'Em “Circuito”: 40 bar durante 15 minutos, com as válvulas fechadas.', f: circuito, ok: !!p.n2 }, { k: 'vac', n: 'Vácuo', dica: 'Em “Circuito”: liberte o nitrogênio e faça vácuo.', f: circuito, ok: !!p.vac }, { k: 'abrir', n: 'Abrir as válvulas', dica: 'Abra as válvulas de serviço para o gás passar.', f: circuito, ok: !!e.valv });
  if (T.extraG) L.push({ k: 'carga', n: 'Carga adicional', dica: `São ${T.m} m de tubo: veja no manual quantos gramas a mais.`, f: circuito, ok: !!p.carga });
  L.push({ k: 'arr', n: 'Ligar e testar', dica: 'Ligue o disjuntor no quadro e veja se o aparelho gela.', f: () => { fechar(); irA('quadro'); }, ok: !!(e.roda && e.q > 1) }); return L;
}
function etapas() {
  const L = passos(), i0 = L.findIndex(x => !x.ok), c = folha('Etapas da instalação', L.map((x, i) => `<div class="it"><b class="${x.ok ? 'bom' : ''}">${x.ok ? '✓ ' : ''}${x.n}</b><small>${G.dif === 3 ? '' : x.dica}</small><button data-i="${i}" class="${i === i0 ? 'p' : ''}" ${i < 9 && i > i0 && i0 >= 0 && !x.ok ? 'disabled' : ''}>${x.ok ? 'Rever' : 'Fazer'}</button></div>`).join(''));
  c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const x = L[+b.dataset.i]; if (x.ok && ['pot', 'posi', 'pose', 'furo'].includes(x.k) && T.p.pint) return toast('Com os tubos ligados já não dá para mudar isto.'); if (['ele'].includes(x.k) && T.eq.disj) return choque(); fechar(); x.f(); });
}
const feito = (k, min, v) => { T.p[k] = 1; Object.assign(T.vis, v || {}); gastar(min); C.est.vis = T.vis; C.posicoes(); gravar(); hud(); const n = passos().find(x => !x.ok); if (n && G.dif < 3) toast('Feito. A seguir: ' + n.n.toLowerCase() + '.'); };
function potencia() {
  const s = T.sala, L = ['alisio9', 'alisio12', 'nortada18'], c = folha('Escolher a potência', `<div class="cx">${s.area} m², ${s.sol ? 'com muito sol' : 'com pouco sol'}, ${s.pes} pessoa(s).</div>${L.map((k, i) => `<label class="op"><input type="radio" name="pt" id="pt${i}" value="${k}"><span><b>${MOD[k].nome}</b><small>${num(MOD[k].q)} kW em frio, o cliente paga ${eur(MOD[k].preco * 1.25)}</small></span></label>`).join('')}<button class="p g" id="ok">Encomendar</button>`);
  c.querySelector('#ok').onclick = () => { const r = c.querySelector('[name=pt]:checked'); if (!r) return toast('Escolha um aparelho.'); T.modelo = r.value; const m = MOD[T.modelo], e = T.eq; T.eq = S.novoEq(T.modelo, { tInt: e.tInt, tExt: e.tExt, valv: false, disj: false, nc: 1, hum: .5 }); T.extraG = Math.max(0, T.m - 5) * m.porM; T.sub = m.q < s.kw - .05; T.sobre = L.some(k => MOD[k].q >= s.kw && MOD[k].q < m.q); C.montar({ xi: T.xi, xe: T.xe, nome: m.nome, gas: m.gas, inv: true, vis: T.vis }); fechar(); feito('pot', 5); };
}
function posicao(t) { T.esc = t; C.marcar(t); C.ver(t === 'int' ? 'escInt' : 'escExt'); hud(); toast('Toque em A, B ou C. Arraste para ver melhor.'); }
async function escolherPos(i) {
  const t = T.esc, L = LOC[t][i]; if (await escolha('Posição ' + 'ABC'[i], `Montar a unidade ${t === 'int' ? 'interior' : 'exterior'} ${L[0]}?`, [['Montar aqui', 'p'], ['Ver outra']]) !== 0) return;
  T.esc = null; C.marcar(null); const e = T.eq;
  if (t === 'int') { T.xi = C.est.xi = POS_INT[i]; T.mauInt = bomInt(i) ? '' : motivoInt(i); feito('posi', 5); } else { T.xe = C.est.xe = POS_EXT[i]; T.mauExt = L[1]; if (i === 1) e.av.local_ext = 1; else delete e.av.local_ext; feito('pose', 20, { ext: 1 }); } C.ver(t === 'int' ? 'interior' : 'exterior'); hud();
}
async function jSup() { const r = await nivel(fo); if (!r) return; T.torto = r.a; feito('sup', 15, { suporte: 1 }); }
async function jFuro() { const r = await furo(fo); if (!r) return; som.furar(); if (!r.det && Math.random() < .35) { T.gasto += 80; gastar(40); await escolha('Acertou num cabo', 'Não procurou antes de furar e cortou um cabo embutido. Reparação: 80 € e 40 minutos.', [['Continuar', 'p']]); } T.furoMau = !r.ok; feito('furo', r.det ? 23 : 20, { furo: 1, int: 1 }); C.ver('interior'); hud(); }
async function jPorca(k) { const e = T.eq, i = k === 'pint'; if (!podeCirc('int') || e.n2 > 0) return toast('O circuito tem pressão. Liberte ou recolha antes de abrir.'); const r = await porcas(fo, i ? 'unidade interior' : 'unidade exterior', MOD[T.modelo].gasP, !!G.ferr.dinamo); if (!r) return; const f = i ? 'fuga_porca' : 'fuga_porca_ext'; if (r.q < .75) e.av[f] = Math.max(.25, 1 - r.q); else delete e.av[f]; e.nc = 1; e.vac = false; T.p.n2 = T.p.vac = 0; som.chave(); feito(k, 15 + r.min, i ? {} : { tubos: 1 }); C.bolhar(null); C.ver(i ? 'interior' : 'maquina'); hud(); }
async function jDreno() { const r = await dreno(fo); if (!r) return; if (r.ok && !T.furoMau && Math.abs(T.torto) < 1.6) delete T.eq.av.dreno_incl; else T.eq.av.dreno_incl = 1; feito('dre', 15, { dreno: 1 }); }
async function jEle() { const m = MOD[T.modelo], r = await jogoEletrica(fo, m); if (!r) return; if (r.fios) delete T.eq.av.cabo; else T.eq.av.cabo = 1; T.fino = r.cabo < m.cabo; T.disjMau = r.disj !== m.disj ? r.disj : 0; feito('ele', 30, { cabo: 1 }); }

// ---------- concluir ----------
async function concluir() {
  const e = T.eq; if (T.tipo === 'inst') { const f = passos().filter(x => !x.ok); if (await escolha('Entregar a obra?', f.length ? 'Por fazer ou confirmar: ' + f.map(x => x.n.toLowerCase()).join(', ') + '.' : 'Todas as etapas estão feitas.', [['Entregar', 'p'], ['Ainda não']]) === 0) fechoInst(); return; }
  const cand = T.cand || (T.cand = bar([T.avs[0], ...bar(Object.keys(A).filter(a => !T.avs.includes(a) && A[a].peso && (A[a].inv === undefined || A[a].inv === MOD[T.modelo].inv))).slice(0, 5)]));
  const c = folha('Concluir', `<p>${!e.disj || !e.ligado ? '<b class="mau">O aparelho está desligado.</b> ' : ''}Qual era a causa principal? Um relatório certo vale mais 25 €.</p>${cand.map((a, i) => `<label class="op"><input type="radio" name="dg" id="dg${i}" value="${a}"><span><b>${A[a].nome}</b></span></label>`).join('')}<button class="p g" id="ok">Entregar e receber</button>`);
  c.querySelector('#ok').onclick = () => { const r = c.querySelector('[name=dg]:checked'); if (!r) return toast('Indique a causa.'); fechoRep(r.value); };
}
const fimTrabalho = (t, ok, v) => { G.hist.push({ d: G.dia, c: T.cli, t, ok, v: Math.round(v) }); if (G.hist.length > 40) G.hist.shift(); G.feitos++; if (ok) G.certos++; G.hora += T.rel + 30; T = null; C.termica(false); if (G.hora >= 1020) { G.cedo = 1; } gravar(); };
function resultado(tit, ok, L, tot, extra, txt) {
  som[ok ? 'certo' : 'errado'](); folha(tit, `<div class="cx ${ok ? 'b' : 'v'}"><span class="big">${eur(tot)}</span><p>${txt}</p></div><table>${L.filter(x => x[1]).map(([n, v]) => `<tr><td>${n}</td><td style="text-align:right;white-space:nowrap"><b>${v > 0 ? '+' : '−'}${eur(Math.abs(v))}</b></td></tr>`).join('')}</table>${extra}<button class="p g" id="ok" style="margin-top:14px">Voltar à oficina</button>${CONVITE}`, { fixa: true }).querySelector('#ok').onclick = () => { fechar(); if (G.hora >= 1020) { G.cedo = 0; fimDia(); } else { if (G.cham.length < 2) novosChamados(); gravar(); oficina(); } };
}
function comuns(L) { let r = 0; const at = T.rel - T.lim; if (T.vent) { L.push(['Coima por libertar gás', -150]); r -= .3; } if (at > 0) { L.push(['Desconto pelo atraso', -Math.min(60, Math.round(at / 3))]); r -= .12; } if (T.choques) r -= .1 * T.choques; return r; }
function fechoRep(diag) {
  const e = T.eq, pr = pendentes(), desl = !e.disj || !e.ligado, L = [], gar = T.garantia !== undefined, certo = diag === T.avs[0]; if (desl) pr.push({ t: 'O aparelho ficou desligado' }); const ok = !pr.length; let dr = 0;
  const val = T.avs.reduce((s, a) => { const x = D.PECAS[A[a].peca] || D.SERV[A[a].peca] || { custo: 20, min: 45 }; return s + x.custo * 1.45 + x.min * .8 + (A[a].circ ? 130 : 25); }, 0);
  if (!gar) { if (ok) { L.push(['Deslocação', 35]); L.push(['Reparação paga pelo cliente', Math.round(val)]); if (certo) L.push(['Relatório certo', 25]); } }
  L.push(['Peças, gás e alugueres', -Math.round(T.gasto)]); dr += comuns(L); dr += ok ? (certo ? .25 : .12) + (gar ? .1 : 0) : -.45; if (T.trocas.length) dr -= .03 * T.trocas.length;
  const tot = L.reduce((s, x) => s + x[1], 0); G.din += tot; G.rep = S.clamp(G.rep + dr, 0, 5);
  const ex = `${pr.length ? '<h3>O que ficou mal</h3><p>' + pr.map(p => p.t + '.').join('<br>') + '</p>' : ''}<h3>O que aconteceu</h3>${T.avs.map(a => `<p><b>${A[a].nome}.</b> ${A[a].exp}</p>`).join('')}${certo ? '' : `<p class="mau">No relatório indicou: ${A[diag].nome.toLowerCase()}.</p>`}${T.trocas.length ? `<p class="mu">Sem necessidade: ${T.trocas.map(k => (D.PECAS[k] || D.SERV[k]).nome.toLowerCase()).join(', ')}. Ficou por sua conta.</p>` : ''}<p class="mu">Reputação ${dr >= 0 ? '+' : '−'}${num(Math.abs(dr), 2)}</p>`;
  const nm = A[T.avs[0]].nome; if (ok) { const lat = []; if (e.hum > .15) lat.push('restricao'); if (lat.length) G.inst.push({ id: T.id, cli: T.cli, modelo: T.modelo, est: T.est, def: lat }); }
  fimTrabalho(ok ? nm : 'Mal resolvido', ok, tot); resultado(ok ? 'Trabalho pago' : 'O cliente não ficou satisfeito', ok, L, tot, ex, ok ? 'O aparelho ficou a trabalhar bem.' : 'O aparelho não ficou em condições e o cliente não paga.');
}
function fechoInst() {
  const e = T.eq, m = MOD[T.modelo], feita = T.p.pot && T.vis.int && T.vis.ext && T.vis.tubos && T.p.ele, pr = feita ? pendentes() : [{ t: 'A instalação não está acabada' }], L = [], nt = [], lat = [];
  if (feita && !e.disj) pr.push({ t: 'O aparelho ficou sem corrente' });
  // fugas pequenas não se notam no dia: voltam em garantia
  const ocul = ['fuga_porca', 'fuga_porca_ext', 'local_ext', 'dreno_incl']; const grave = pr.filter(p => !ocul.includes(p.id)); for (const p of pr) if (ocul.includes(p.id)) lat.push(p.id);
  if (e.nc > .15 && e.valv) { lat.push('ar'); } else if (e.hum > .2) lat.push('restricao'); if (T.fino) lat.push('borne'); const gr = grave.filter(p => !['ar', 'hum'].includes(p.id)), ok = !gr.length; let dr = 0;
  if (T.mauInt) { nt.push(T.mauInt); dr -= .1; } if (T.mauExt && !e.av.local_ext) { nt.push(T.mauExt); dr -= .1; } if (T.sub) { nt.push('O aparelho é pequeno para esta divisão: nos dias quentes não chega.'); dr -= .25; } if (T.sobre) { nt.push('O aparelho é grande demais: liga e desliga, gasta mais e desumidifica pouco.'); dr -= .08; } if (Math.abs(T.torto || 0) > .7) { nt.push('A unidade interior ficou torta e vê-se a olho nu.'); dr -= .08; } if (T.disjMau) { nt.push(`O disjuntor de ${T.disjMau} A não é o indicado (${m.disj} A).`); dr -= .08; } if (!T.p.n2 && feita) nt.push('Não fez o ensaio com nitrogênio: qualquer fuga só se descobre mais tarde.');
  if (ok) { L.push(['Mão de obra', T.mo], ['Aparelho pago pelo cliente', Math.round(m.preco * 1.25)], ['Custo do aparelho', -m.preco]); } L.push(['Tubos, suportes e cabo', -(35 + T.m * 6)], ['Gás, alugueres e danos', -Math.round(T.gasto)]); dr += comuns(L) + (ok ? .3 : -.5); const tot = L.reduce((s, x) => s + x[1], 0); G.din += tot; G.rep = S.clamp(G.rep + dr, 0, 5);
  const ex = `${gr.length ? '<h3>O que ficou mal</h3><p>' + gr.map(p => p.t + '.').join('<br>') + '</p>' : ''}${nt.length ? '<h3>A melhorar</h3><p>' + nt.join('<br>') + '</p>' : ok ? '<p>Instalação limpa, sem reparos.</p>' : ''}${G.dif === 1 && lat.length ? `<div class="cx v">Há defeitos escondidos que podem voltar em garantia: ${[...new Set(lat)].map(a => A[a].nome.toLowerCase()).join(', ')}.</div>` : ''}<p class="mu">Reputação ${dr >= 0 ? '+' : '−'}${num(Math.abs(dr), 2)}</p>`;
  if (ok && lat.length) G.inst.push({ id: T.id, cli: T.cli, modelo: T.modelo, est: T.est, def: [...new Set(lat)] });
  fimTrabalho(ok ? 'Instalação ' + m.nome : 'Instalação recusada', ok && !lat.length, tot); resultado(ok ? 'Obra entregue' : 'O cliente recusou a obra', ok, L, tot, ex, ok ? 'O cliente experimentou e pagou.' : 'O aparelho não trabalha como devia.');
}

// ---------- arranque ----------
function ciclo(t) {
  const dt = Math.min(.1, (t - (ciclo.a || t)) / 1000); ciclo.a = t; requestAnimationFrame(ciclo); if (!C || document.hidden) return;
  const e = T ? T.eq : EQ0; if (T) { ciclo.s = (ciclo.s || 0) + dt; if (ciclo.s > .1) { S.passo(e, ciclo.s * .25); ciclo.s = 0; ambiente(e, C.vista); } ciclo.m = (ciclo.m || 0) + dt; if (ciclo.m > .15 && T.mano) { ciclo.m = 0; manif(); } }
  C.quadro(dt, e); if (T) moverPts();
}
addEventListener('pointerdown', acordar, true); addEventListener('pagehide', gravar); document.addEventListener('visibilitychange', () => { if (document.hidden) { gravar(); ambiente(null); } });
function arrancar(d) {
  try { C = criarCena($('c')); } catch (e) { $('cm').textContent = 'Este navegador não consegue mostrar 3D (WebGL). Experimente outro navegador ou aparelho.'; return; }
  const s = ler(), h = d && d.G; G = h && (!s || h.t > s.t) ? h : s; if (G && G.v !== 1) G = null; T = G?.atual || null; if (G) { ligarSom(G.som); T ? entrar() : oficina(); } else { G = { nome: '', dif: 1, din: 800, rep: 2.5, dia: 1, hora: 540, cham: [], ferr: {}, hist: [], inst: [], feitos: 0, certos: 0, un: 'bar', som: true }; oficina(); G = null; novoJogo(); }
  $('carga').remove(); requestAnimationFrame(ciclo); ligarNuvem(); window.claude?.hot?.snapshot?.(() => ({ G }));
}
window.__hvac = { fimDia, S, D, get G() { return G; }, get T() { return T; }, get C() { return C; }, usar, fazer, aplicar, aceitar, gerar, hud, irA, set ferr(f) { ferr = f; }, pendentes, entrar };
window.claude?.hot?.ready ? window.claude.hot.ready(arrancar) : arrancar(window.claude?.hot?.data);
