// HVAC Simulator — motor da simulação. Sem interface: corre também no Node (ferramentas/robos.js).
// Pressões internas em bar absolutos; temperaturas em °C; cargas em gramas; potências em kW.

// Saturação aproximada (bar abs) de -50 a 70 °C, de 10 em 10.
const SAT = {
  R32:   [1.10, 1.77, 2.73, 4.06, 5.83, 8.13, 11.07, 14.75, 19.28, 24.78, 31.41, 39.33, 48.77],
  R410A: [1.09, 1.75, 2.69, 3.99, 5.72, 7.98, 10.85, 14.43, 18.83, 24.17, 30.60, 38.30, 47.60],
};
export const ATM = 1.013;
export function pSat(gas, t) {
  const a = SAT[gas], x = Math.max(0, Math.min(11.999, (t + 50) / 10)), i = Math.floor(x), f = x - i;
  return Math.exp(Math.log(a[i]) * (1 - f) + Math.log(a[i + 1]) * f);
}
export function tSat(gas, p) {
  const a = SAT[gas]; if (p <= a[0]) return -50;
  for (let i = 0; i < 12; i++) if (p <= a[i + 1]) return -50 + 10 * (i + Math.log(p / a[i]) / Math.log(a[i + 1] / a[i]));
  return 70;
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Sensor NTC 10 kΩ a 25 °C
export const ntc = t => 10 * Math.exp(3950 * (1 / (t + 273.15) - 1 / 298.15));

// Aparelhos inventados. q = frio nominal kW, p = consumo kW
export const MODELOS = {
  brisa9:   { nome: 'Brisa On/Off 9', btu: 9000,  q: 2.6, p: 0.86, gas: 'R410A', carga: 780,  inv: false, uf: 30, ufv: 2,   preco: 290, porM: 20, disj: 10, cabo: 1.5, gasP: '3/8"', ano: 2013 },
  brisa12:  { nome: 'Brisa On/Off 12', btu: 12000, q: 3.5, p: 1.16, gas: 'R410A', carga: 960,  inv: false, uf: 35, ufv: 2.5, preco: 350, porM: 20, disj: 16, cabo: 2.5, gasP: '1/2"', ano: 2015 },
  alisio9:  { nome: 'Alísio Inverter 9', btu: 9000, q: 2.6, p: 0.68, gas: 'R32', carga: 600,  inv: true,  uf: 0,  ufv: 0,   preco: 420, porM: 15, disj: 10, cabo: 1.5, gasP: '3/8"', ano: 2021 },
  alisio12: { nome: 'Alísio Inverter 12', btu: 12000, q: 3.5, p: 0.95, gas: 'R32', carga: 750, inv: true,  uf: 0,  ufv: 0,   preco: 510, porM: 15, disj: 16, cabo: 2.5, gasP: '3/8"', ano: 2022 },
  nortada18:{ nome: 'Nortada Inverter 18', btu: 18000, q: 5.2, p: 1.5, gas: 'R32', carga: 1050, inv: true, uf: 0, ufv: 0,  preco: 830, porM: 20, disj: 16, cabo: 2.5, gasP: '1/2"', ano: 2023 },
};

// Estado de um aparelho instalado.
export function novoEq(modelo, o = {}) {
  const m = MODELOS[modelo];
  return Object.assign({
    modelo, g: m.carga, av: {}, nc: 0, hum: 0, n2: 0, vac: false, micron: 760000,
    disj: true, ligado: true, modo: 'frio', teste: true, valv: true,
    tInt: 27, tExt: 34, gelo: 0, agua: 0, calorT: 0, trip: 0, codigo: null,
    minON: 0, filtro: 0, batInt: 0, batExt: 0,      // sujidade 0–1
    te: 20, tc: 34, q: 0, sh: 0, sc: 0, td: 40, amp: 0, rot: 0, vi: 0, ve: 0, ins: 27, lin: 30,
    porcaInt: 1, porcaExt: 1,                        // qualidade das porcas 0–1
  }, o);
}

export const temFuga = e => e.av.fuga_porca || e.av.fuga_porca_ext || e.av.fuga_bat || 0;

// Parte elétrica: o que está de facto a receber ordem e energia.
export function eletrico(e) {
  const a = e.av, m = MODELOS[e.modelo], r = { int: false, comm: false, ext: false, pede: false, comp: false, vi: 0, ve: 0, cod: null, v: 0 };
  if (!e.disj) return r;
  r.v = 231;
  r.int = !a.fusivel && !a.placa_int;
  if (!r.int) return r;
  if (!e.ligado) return r;
  r.vi = a.motor_int ? 0 : 1;
  if (a.sensor_bat) { r.cod = 'E3'; r.vi = a.motor_int ? 0 : 1; return r; }
  if (a.motor_int) { r.cod = 'E6'; return r; }
  r.comm = !a.cabo && !a.placa_ext && !a.borne;
  if (!r.comm) { r.cod = 'E1'; return r; }
  r.ext = true;
  // O sensor de ambiente descalibrado mostra uma sala já na temperatura pedida.
  r.pede = !a.sensor_amb;
  if (e.trip > 0) { r.cod = 'E5'; r.ve = a.motor_ext ? 0 : 1; return r; }
  if (!r.pede) return r;
  r.ve = a.motor_ext ? 0 : 1;
  r.comp = true;
  if (!m.inv && a.capacitor) r.comp = 'preso';   // zumbe e não arranca
  return r;
}

// Regime permanente para as condições atuais.
export function regime(e, el) {
  const m = MODELOS[e.modelo], a = e.av;
  const quente = e.modo === 'calor' && !a.valv4;
  const limpoI = (1 - 0.72 * e.filtro) * (1 - 0.5 * e.batInt) * (1 - 0.8 * (quente ? 0 : e.gelo));
  const limpoE = (1 - 0.78 * e.batExt) * (a.local_ext ? 0.5 : 1);
  const fI = (el.vi ? limpoI : 0.07), fE = (el.ve ? limpoE : 0.10);
  const fEv = quente ? fE : fI, fCo = quente ? fI : fE;
  const aE = quente ? e.tExt : e.tInt, aC = quente ? e.tInt : e.tExt;
  const c = e.g / m.carga, n = a.comp ? 0.38 : 1, rest = a.restricao || 0;
  const falta = clamp((0.93 - c) / 0.93, 0, 1), exc = clamp((c - 1.08) / 0.5, 0, 1);
  const u = clamp(1 - 1.12 * Math.max(falta, rest * 0.8), 0.03, 1);
  const UE = m.q / 20 * Math.pow(fEv, 0.65) * Math.pow(u, 0.8), UC = m.q * (quente ? 0.6 : 1) * 1.27 / 12.5 * Math.pow(fCo, 0.7) * (1 - 0.45 * exc);
  const ncP = e.nc;                                           // incondensáveis
  let te = aE - 18, tc = aC + 12, q = m.q, w = m.p;
  for (let i = 0; i < 160; i++) {
    const cap = m.q * n * clamp(Math.exp(0.034 * (te - 7)) * (1 - 0.0095 * (tc - 47)), 0.02, 1.6);
    w = m.p * (0.35 + 0.65 * n) * clamp(0.28 + 0.72 * (tc - te) / 40, 0.2, 2.2) * clamp(0.45 + 0.55 * Math.exp(0.03 * (te - 7)), 0.35, 1.35);
    const teN = clamp(aE - cap / UE, -48, aE), tcN = clamp(aC + (cap + w) / UC * (quente ? 1.05 : 1) + ncP * 9, aC, 80);
    te += (teN - te) * 0.15; tc += (tcN - tc) * 0.15; q = cap;
  }
  let sh = 6 + 42 * Math.max(falta, rest * 0.85) - 5 * exc - 5 * (1 - Math.min(1, fEv * 1.35)) ;
  sh = clamp(sh, 0.5, Math.max(1, aE - te - 0.5));
  let sc = clamp(6 - 16 * falta + 9 * exc + 9 * rest - 3 * (1 - n) , 0, Math.max(0.5, tc - aC - 1));
  if (ncP > 0.1) sc += 3 * ncP;
  const td = tc + 22 + 0.9 * sh + (a.comp ? 14 : 0);
  return { te, tc, q, w, sh, sc, td, quente, fI };
}

// Avança dt minutos de jogo.
export function passo(e, dt) {
  const m = MODELOS[e.modelo], a = e.av, el = eletrico(e);
  const roda = el.comp === true && e.valv && e.g > 20 && e.n2 === 0;
  const k = 1 - Math.exp(-dt / 1.3), kL = 1 - Math.exp(-dt / 40);
  e.vi = el.vi; e.ve = el.ve;
  if (e.trip > 0) e.trip = Math.max(0, e.trip - dt);
  // fuga com pressão
  const f = temFuga(e);
  if (f && e.n2 > 0) e.n2 = Math.max(0, e.n2 - f * dt * 0.22 * (e.n2 / 40));
  if (f && e.valv && e.g > 0) e.g = Math.max(0, e.g - f * dt * 0.05);
  if (roda) {
    const r = regime(e, el);
    e.te += (r.te - e.te) * k; e.tc += (r.tc - e.tc) * k; e.q += (r.q - e.q) * k;
    e.sh += (r.sh - e.sh) * k; e.sc += (r.sc - e.sc) * k; e.td += (r.td - e.td) * k;
    e.w = r.w; e.amp = r.w * 1000 / (230 * 0.95) + (el.vi ? 0.2 : 0); e.rot += (1 - e.rot) * k; e.quente = r.quente;
    e.minON += dt;
    const ins = r.quente ? e.tInt + r.q * 1.2 / (m.q) * 15 / Math.max(0.3, r.fI) * (el.vi ? 1 : 0)
                         : Math.max(e.te + 3, e.tInt - r.q / m.q * 12.5 / Math.max(0.35, Math.pow(r.fI, 0.55)) * (el.vi ? 1 : 0));
    e.ins += (Math.min(62, ins) - e.ins) * k;
    // gelo na bateria interior
    if (!r.quente && e.te < -1.5) e.gelo = Math.min(1, e.gelo + dt * 0.018 * Math.min(3, -e.te / 3));
    else e.gelo = Math.max(0, e.gelo - dt * 0.03);
    if (!r.quente) e.agua = Math.min(1, e.agua + dt * 0.05);
    // proteção
    if (e.tc > 65 || e.td > 128) { e.calorT += dt; if (e.calorT > 7) { e.trip = 14; e.calorT = 0; } } else e.calorT = Math.max(0, e.calorT - dt);
    const alvo = r.quente ? 21 : 24;
    const dir = r.quente ? 1 : -1;
    if (el.vi && (alvo - e.tInt) * dir > 0) e.tInt += dir * e.q / m.q * dt * 0.018;
  } else {
    const amb = (e.tExt + e.tInt) / 2;
    e.te += (amb - e.te) * k * 0.6; e.tc += (amb - e.tc) * k * 0.6; e.q += (0 - e.q) * k; e.sh += (0 - e.sh) * k; e.sc += (0 - e.sc) * k;
    e.td += (e.tExt + 3 - e.td) * kL; e.rot += (0 - e.rot) * k; e.ins += (e.tInt - e.ins) * k;
    e.amp = (el.vi ? 0.2 : 0) + (el.comp === 'preso' ? m.p * 1000 / 230 * 3.6 : 0) + (el.ve ? 0.2 : 0);
    e.gelo = Math.max(0, e.gelo - dt * 0.05); e.minON = 0;
    if (el.comp === 'preso') { e.calorT += dt; if (e.calorT > 3) { e.trip = 6; e.calorT = 0; } }
  }
  e.codigo = eletrico(e).cod;
  if (!e.codigo && m.inv && roda && e.minON > 10 && e.g / m.carga < 0.6) e.codigo = 'E8';
  if (!e.codigo && a.motor_ext && el.pede && m.inv) e.codigo = 'E7';
  e.roda = roda; e.el = el;
  return e;
}
export function esperar(e, min) { for (let t = 0; t < min; t += 0.5) passo(e, 0.5); return e; }

// Pressão manométrica (bar) na única tomada de serviço, na linha de gás.
export function pressao(e, t = 0) {
  const gas = MODELOS[e.modelo].gas, c = e.g / MODELOS[e.modelo].carga;
  if (e.n2 > 0) return e.n2;
  if (e.vac) return e.micron < 50000 ? -1 : -1 + e.micron / 760000;
  if (!e.valv || e.g < 5) return 0;
  const osc = e.nc > 0.2 && e.roda ? Math.sin(t * 5) * e.nc * 0.7 : 0;
  if (!e.roda) { // parado: saturação, se houver líquido; senão gás
    const amb = (e.tInt + e.tExt) / 2, p = pSat(gas, Math.abs(e.te - e.tc) > 3 ? (e.te + e.tc) / 2 : amb);
    return Math.max(0, Math.min(p, p * c / 0.16) - ATM + e.nc * 2.2);
  }
  return Math.max(0, pSat(gas, e.quente ? e.tc : e.te) - ATM + osc);
}

// Temperaturas nos pontos de medida.
export function temp(e, ponto) {
  const r = e.roda, q = e.quente;
  switch (ponto) {
    case 'retorno': return e.tInt;
    case 'insuf': return e.ins;
    case 'gas': return r ? (q ? e.td - 14 : Math.min(e.tInt - 0.5, e.te + e.sh)) : (e.tInt + e.tExt) / 2;
    case 'liq': return r ? (q ? e.tc - e.sc : Math.max(e.te + 1, e.te + (e.av.restricao ? 2 : 3))) : (e.tInt + e.tExt) / 2;
    case 'cond': return r ? (q ? e.te : e.tc - e.nc * 6) : e.tExt;
    case 'saida': return r ? (q ? e.te + 1 : e.tc - e.nc * 6 - e.sc) : e.tExt;
    case 'desc': return r ? e.td : Math.max(e.tExt, e.td);
    case 'ext': return e.tExt;
    case 'exp': return r ? (q ? e.tc - e.sc : e.te + (e.av.restricao ? -8 : 1)) : e.tExt;
    case 'borne': return e.av.borne ? 58 + 20 * e.av.borne : e.tInt + 4;
  }
}

// O que o multímetro lê em cada ponto.
export function eletrica(e, ponto) {
  const a = e.av, m = MODELOS[e.modelo], el = eletrico(e), j = (v, p = 0.01) => v * (1 + (Math.random() - 0.5) * 2 * p);
  const V = v => ({ v: j(v), u: 'V', n: v > 50 ? 0 : 1 });
  switch (ponto) {
    case 'quadro': return V(e.disj ? 231 : 0);
    case 'alim': return V(e.disj && !a.borne ? 230 : e.disj ? 148 : 0);
    case 'fus': return e.disj ? { erro: 'Desligue o disjuntor antes de medir continuidade.' } : a.fusivel ? { txt: 'OL (aberto)' } : { v: j(0.3), u: 'Ω', n: 1 };
    case 'saidaInt': return V(el.int ? 12 : 0);
    case 'com': return !e.disj || !el.int ? V(0) : a.cabo ? { txt: '0 V na exterior, 24 V na interior' } : a.placa_ext ? { txt: '24 V fixos (sem resposta)' } : { txt: 'oscila entre 8 e 24 V' };
    case 'alimExt': return V(!e.disj || !el.int ? 0 : a.borne ? 148 : 230);
    case 'placaExt': return V(!e.disj || !el.int || a.borne ? 0 : a.placa_ext ? 0 : 12);
    case 'sAmb': { const t = a.sensor_amb ? e.tInt + (e.modo === 'calor' ? 1 : -1) * 9 : e.tInt; return { v: j(ntc(t), 0.004), u: 'kΩ', n: 2, t: e.tInt }; }
    case 'sBat': return a.sensor_bat ? { txt: 'OL (aberto)' } : { v: j(ntc(e.roda ? (e.quente ? e.tc : e.te) : e.tInt), 0.004), u: 'kΩ', n: 2, t: e.roda ? (e.quente ? e.tc : e.te) : e.tInt };
    case 'mInt': return a.motor_int ? { txt: 'OL (enrolamento aberto)' } : { v: j(m.inv ? 42 : 285), u: 'Ω', n: 0 };
    case 'mExt': return a.motor_ext ? { txt: 'OL (enrolamento aberto)' } : { v: j(m.inv ? 36 : 210), u: 'Ω', n: 0 };
    case 'cap': if (m.inv) return { erro: 'Este aparelho é inverter: não tem capacitor de arranque.' };
      return e.disj ? { erro: 'Desligue o disjuntor e descarregue o capacitor antes de medir.' } : { v: j(a.capacitor ? m.uf * (1 - a.capacitor) : m.uf * 0.98), u: 'µF', n: 1 };
    case 'comp': return e.disj ? { erro: 'Desligue o disjuntor antes de medir enrolamentos.' } : { txt: m.inv ? '1,1 / 1,1 / 1,1 Ω · massa > 200 MΩ' : '2,8 / 4,1 / 6,9 Ω · massa > 200 MΩ' };
    case 'v4': return a.valv4 ? { txt: 'OL (bobina aberta)' } : { v: j(1450), u: 'Ω', n: 0 };
  }
}

// ---------- Avarias ----------
// peca: o que resolve. est: estação em que aparece. inv: só inverter (true) ou só on/off (false).
export const AVARIAS = {
  fuga_porca:    { nome: 'Fuga na porca da unidade interior', peca: 'porca_int', circ: true, peso: 3, queixas: ['Já não gela como antes. Piorou aos poucos.', 'Fica horas ligado e a sala não refresca.'], exp: 'A porca vertia refrigerante. Com menos gás a evaporação acontece só no início da bateria: a pressão baixa e o superaquecimento sobe.' },
  fuga_porca_ext:{ nome: 'Fuga na porca da unidade exterior', peca: 'porca_ext', circ: true, peso: 2, queixas: ['Perdeu força de um mês para o outro.', 'Carregaram gás no ano passado e voltou ao mesmo.'], exp: 'Repor gás sem reparar a fuga só adia o problema. A porca exterior tinha o abocardado marcado.' },
  fuga_bat:      { nome: 'Bateria interior furada', peca: 'bat_int', circ: true, peso: 1, queixas: ['Gela pouco e já puseram gás duas vezes.'], exp: 'O cobre da bateria interior tinha corrosão. Só se vê com detetor ou espuma nas curvas da bateria.' },
  capacitor:     { nome: 'Capacitor do compressor sem capacidade', peca: 'capacitor', peso: 3, inv: false, queixas: ['Sopra, mas não gela. Lá fora ouve-se um zumbido.', 'Às vezes o disjuntor dispara quando arranca.'], exp: 'Com poucos µF o compressor não tem binário para arrancar: fica a zumbir com corrente alta até a proteção abrir.' },
  placa_ext:     { nome: 'Placa exterior avariada', peca: 'placa_ext', peso: 2, queixas: ['Depois da trovoada deixou de trabalhar.', 'Liga, pisca e não faz mais nada.'], exp: 'Chegavam 230 V à placa exterior, mas ela não gerava os 12 V nem respondia à comunicação.' },
  placa_int:     { nome: 'Placa interior avariada', peca: 'placa_int', peso: 1, queixas: ['Está morto. O comando não faz nada.'], exp: 'O fusível estava bom e chegavam 230 V, mas a placa interior não gerava os 12 V.' },
  fusivel:       { nome: 'Fusível da placa interior queimado', peca: 'fusivel', peso: 2, queixas: ['Não dá sinal nenhum.', 'Faltou a luz e nunca mais ligou.'], exp: 'Um fusível de poucos euros. Trocar a placa inteira teria sido caro e desnecessário.' },
  sensor_amb:    { nome: 'Sensor de ambiente descalibrado', peca: 'sensor_amb', peso: 2, queixas: ['Liga, sopra, mas nunca chega a gelar.', 'O motor lá de fora quase nunca arranca.'], exp: 'O sensor dizia à placa que a sala já estava na temperatura pedida, por isso o compressor nunca recebia ordem.' },
  sensor_bat:    { nome: 'Sensor da bateria aberto', peca: 'sensor_bat', peso: 1, queixas: ['Aparece um erro e para.'], exp: 'Sem leitura da bateria a placa bloqueia o arranque, para não congelar nem sobreaquecer.' },
  motor_ext:     { nome: 'Motor do ventilador exterior avariado', peca: 'motor_ext', peso: 2, queixas: ['Gela uns minutos e depois para.', 'A máquina de fora fica a ferver.'], exp: 'Sem ar na bateria exterior o calor não sai: a condensação dispara e a proteção para o compressor.' },
  motor_int:     { nome: 'Motor do ventilador interior avariado', peca: 'motor_int', peso: 1, queixas: ['Liga, mas não sai ar nenhum.'], exp: 'O enrolamento do motor interior estava aberto.' },
  dreno:         { nome: 'Dreno entupido', peca: 's_dreno', peso: 3, est: 'frio', queixas: ['Está a pingar água pela parede abaixo!', 'De noite pinga em cima do móvel.'], exp: 'Lodo e pó taparam o tubo dos condensados e a bandeja transbordou.' },
  dreno_incl:    { nome: 'Dreno com a inclinação errada', peca: 's_dreno_incl', peso: 1, est: 'frio', queixas: ['Pinga desde que foi instalado.'], exp: 'O tubo subia antes de sair para a rua. A água só corre se descer sempre.' },
  filtro:        { nome: 'Filtros e bateria interior sujos', peca: 's_limpar_int', peso: 3, queixas: ['Sai pouco ar e cheira mal.', 'Ao fim de umas horas aparece gelo lá dentro.'], exp: 'Com pouco ar a bateria arrefece demasiado e congela. A pressão baixa parece falta de gás, mas o superaquecimento fica baixo.' },
  cond_sujo:     { nome: 'Bateria exterior entupida', peca: 's_limpar_ext', peso: 2, queixas: ['Nos dias quentes para sozinho.', 'Gasta muita luz e gela pouco.'], exp: 'Pelo, pó e cotão tapavam as alhetas. A condensação subia e a corrente também.' },
  comp:          { nome: 'Compressor gasto', peca: 'compressor', circ: true, peso: 1, queixas: ['Trabalha sem parar e quase não gela.'], exp: 'O compressor já não comprimia: baixa pressão alta, alta pressão baixa e corrente fraca, com a carga certa.' },
  restricao:     { nome: 'Expansão obstruída', peca: 'expansao', circ: true, peso: 1, queixas: ['Gela pouco e há gelo num tubinho lá fora.'], exp: 'A carga pesada estava certa. A válvula de expansão é que não deixava passar o líquido: pressão baixa, superaquecimento alto e sub-resfriamento alto.' },
  cabo:          { nome: 'Cabo de comunicação interrompido', peca: 'cabo', peso: 2, queixas: ['Dá erro e a máquina de fora não arranca.', 'Houve obras na varanda e deixou de trabalhar.'], exp: 'Havia sinal na unidade interior, mas não chegava à exterior.' },
  borne:         { nome: 'Borne de alimentação solto e queimado', peca: 's_borne', peso: 1, queixas: ['Ora trabalha, ora não. Cheira a queimado.'], exp: 'Um aperto mal dado aquece, queima e faz cair a tensão. Podia ter acabado em incêndio.' },
  valv4:         { nome: 'Válvula de 4 vias presa em frio', peca: 'v4', peso: 4, est: 'calor', queixas: ['Peço calor e sai ar frio!'], exp: 'A bobina da válvula de 4 vias estava aberta, por isso o ciclo nunca invertia.' },
  excesso:       { nome: 'Excesso de gás', peca: 'carga', circ: true, peso: 1, queixas: ['Puseram gás a semana passada e ficou pior.'], exp: 'O técnico anterior carregou “a olho”. O líquido a mais encheu a bateria exterior e fez subir a condensação.' },
  ar:            { nome: 'Ar e humidade no circuito', peca: 'vacuo', circ: true, peso: 1, queixas: ['É novo e nunca trabalhou bem. Faz barulho.'], exp: 'A instalação foi feita sem vácuo. O ar não condensa: ocupa a bateria exterior, sobe a alta e o ponteiro treme.' },
  local_ext:     { nome: 'Unidade exterior sem espaço para respirar', peca: 's_mudar_ext', circ: true, peso: 0, queixas: ['Nos dias quentes para sozinho.'], exp: 'A unidade exterior aspirava o próprio ar quente.' },
};

export function aplicarAvaria(e, id, rnd = Math.random) {
  const m = MODELOS[e.modelo], r = (a, b) => a + (b - a) * rnd();
  switch (id) {
    case 'fuga_porca': case 'fuga_porca_ext': case 'fuga_bat': e.av[id] = r(0.6, 1); e.g = m.carga * r(0.38, 0.62); break;
    case 'capacitor': e.av[id] = r(0.45, 0.85); break;
    case 'filtro': e.filtro = r(0.85, 1); e.batInt = r(0.5, 0.8); e.av[id] = 1; break;
    case 'cond_sujo': e.batExt = r(0.86, 1); e.av[id] = 1; break;
    case 'restricao': e.av[id] = r(0.6, 0.8); break;
    case 'borne': e.av[id] = r(0.5, 1); break;
    case 'excesso': e.g = m.carga * r(1.4, 1.65); e.av[id] = 1; break;
    case 'ar': e.nc = r(0.7, 1); e.hum = 1; e.av[id] = 1; break;
    default: e.av[id] = 1;
  }
  return e;
}

// Verifica o estado final. Devolve lista de problemas; vazia = tudo bem.
export function verificar(e, x = {}) {
  const m = MODELOS[e.modelo], p = [], alvo = m.carga + (x.extraG || 0), c = e.g / alvo;
  const t = JSON.parse(JSON.stringify(e)); t.disj = t.ligado = true; t.trip = 0; t.calorT = 0; t.gelo = 0; if (x.modo) t.modo = x.modo;
  esperar(t, 40);
  for (const id of Object.keys(e.av)) if (!['excesso', 'ar'].includes(id)) p.push({ id, t: 'Ficou por resolver: ' + AVARIAS[id].nome.toLowerCase() });
  if (!e.valv) p.push({ id: 'valv', t: 'As válvulas de serviço ficaram fechadas' });
  if (e.n2 > 0) p.push({ id: 'n2', t: 'Ficou nitrogênio no circuito' });
  if (c < 0.9) p.push({ id: 'carga', t: `Falta gás: ${Math.round(e.g)} g em vez de ${alvo} g` });
  if (c > 1.1) p.push({ id: 'carga', t: `Gás a mais: ${Math.round(e.g)} g em vez de ${alvo} g` });
  if (e.nc > 0.15) p.push({ id: 'ar', t: 'Ficou ar no circuito (vácuo insuficiente)' });
  else if (e.hum > 0.25) p.push({ id: 'hum', t: 'Ficou humidade no circuito (vácuo curto)' });
  if (e.filtro > 0.5 && !e.av.filtro) p.push({ id: 'filtro', t: 'Os filtros continuam sujos' });
  if (!p.length && !t.roda) p.push({ id: 'para', t: 'O compressor não se mantém a trabalhar' });
  return p;
}
