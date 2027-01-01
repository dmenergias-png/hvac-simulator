import * as S from '../sim.js';
const f=(x,n=1)=>x.toFixed(n).padStart(6);
for(const [md,modo,ti,te] of [['alisio12','frio',27,34],['brisa12','frio',27,34],['alisio12','calor',18,6]]){
 console.log('\n'+md,modo,'\nid              bar    te    tc    sh    sc    td   ins   amp  gelo cod  roda');
 for(const id of ['ok',...Object.keys(S.AVARIAS)]){ const a=S.AVARIAS[id]; if(a&&a.inv!==undefined&&a.inv!==S.MODELOS[md].inv)continue;
  const e=S.novoEq(md,{modo,tInt:ti,tExt:te}); if(a)S.aplicarAvaria(e,id,()=>.5); S.esperar(e,12);
  console.log(id.padEnd(14),f(S.pressao(e)),f(e.te),f(e.tc),f(e.sh),f(e.sc),f(e.td),f(e.ins),f(e.amp),f(e.gelo,2),e.codigo||'--',e.roda, S.verificar(e).length);
 }}
