// HVAC Simulator — textos, peças, ferramentas e clientes.
export const FERR = {
  mao:     { nome: 'Mão', base: 1, d: 'Abrir tampas, ver, ouvir e mexer em válvulas.' },
  multi:   { nome: 'Multímetro', base: 1, d: 'Tensão, resistência e capacidade.' },
  termo:   { nome: 'Termómetro', base: 1, d: 'Temperatura do ar e dos tubos.' },
  mano:    { nome: 'Manómetros', base: 1, d: 'Pressão na tomada de serviço.' },
  sabao:   { nome: 'Espuma', base: 1, d: 'Mostra bolhas onde há fuga.' },
  pinca:   { nome: 'Pinça', preco: 95, d: 'Alicate amperimétrico: corrente do compressor e total.' },
  detetor: { nome: 'Detetor', preco: 190, d: 'Detetor eletrónico de fugas. Mais rápido e sensível do que a espuma.' },
  termica: { nome: 'Térmica', preco: 480, d: 'Câmara térmica: vê o calor de tudo de uma vez.' },
};
export const EQUIP = {
  balanca:    { nome: 'Balança de carga', preco: 95, d: 'Sem balança não sabe quantos gramas carregou ou recolheu.' },
  dinamo:     { nome: 'Chave dinamométrica', preco: 120, d: 'Mostra o aperto em Nm. Sem ela, aperta pela sensação.' },
  vacuometro: { nome: 'Vacuómetro digital', preco: 160, d: 'Lê o vácuo em mícrons e revela humidade.' },
  n2:         { nome: 'Kit de nitrogênio', preco: 180, d: 'Ensaio de pressão sem pagar 20 € de aluguer por obra.' },
  bomba2:     { nome: 'Bomba de duplo estágio', preco: 320, d: 'Vácuo mais fundo em metade do tempo.' },
  recup:      { nome: 'Recuperadora de gás', preco: 560, d: 'Recolhe gás sem pagar 35 € de aluguer por obra.' },
};
// custo: €; min: minutos; off: exige disjuntor desligado; pi/pe: painel aberto; circ: exige circuito sem gás ('int' aceita gás recolhido na unidade exterior)
export const PECAS = {
  fusivel:    { nome: 'Fusível da placa interior', custo: 3, min: 5, off: 1, pi: 1 },
  capacitor:  { nome: 'Capacitor do compressor', custo: 14, min: 10, off: 1, pe: 1, soOnOff: 1 },
  sensor_amb: { nome: 'Sensor de ambiente', custo: 9, min: 10, off: 1, pi: 1 },
  sensor_bat: { nome: 'Sensor da bateria', custo: 9, min: 10, off: 1, pi: 1 },
  cabo:       { nome: 'Cabo de interligação', custo: 24, min: 35, off: 1, pi: 1, pe: 1 },
  v4:         { nome: 'Bobina da válvula de 4 vias', custo: 32, min: 15, off: 1, pe: 1 },
  motor_int:  { nome: 'Motor do ventilador interior', custo: 62, min: 45, off: 1, pi: 1 },
  motor_ext:  { nome: 'Motor do ventilador exterior', custo: 78, min: 30, off: 1, pe: 1 },
  placa_int:  { nome: 'Placa interior', custo: 96, min: 25, off: 1, pi: 1 },
  placa_ext:  { nome: 'Placa exterior', custo: 210, min: 30, off: 1, pe: 1 },
  porca_int:  { nome: 'Refazer porcas da interior', custo: 4, min: 15, off: 1, circ: 'int', jogo: 'porcaInt' },
  porca_ext:  { nome: 'Refazer porcas da exterior', custo: 4, min: 15, off: 1, circ: 'int', jogo: 'porcaExt' },
  expansao:   { nome: 'Válvula de expansão e filtro', custo: 88, min: 60, off: 1, pe: 1, circ: 1 },
  bat_int:    { nome: 'Bateria interior', custo: 185, min: 80, off: 1, pi: 1, circ: 'int' },
  compressor: { nome: 'Compressor', custo: 290, min: 110, off: 1, pe: 1, circ: 1 },
};
export const SERV = {
  s_limpar_int: { nome: 'Lavar filtros e bateria interior', custo: 6, min: 40, off: 1, pi: 1 },
  s_limpar_ext: { nome: 'Lavar a bateria exterior', custo: 6, min: 35, off: 1 },
  s_dreno:      { nome: 'Desentupir e lavar o dreno', custo: 3, min: 20, pi: 1 },
  s_dreno_incl: { nome: 'Corrigir a inclinação do dreno', custo: 8, min: 40 },
  s_borne:      { nome: 'Refazer o borne de alimentação', custo: 5, min: 15, off: 1, pe: 1 },
  s_mudar_ext:  { nome: 'Mudar a unidade exterior de sítio', custo: 35, min: 120, off: 1, circ: 'int' },
};
export const PONTO = {
  painel: 'Painel frontal', display: 'Mostrador', filtros: 'Filtros', batInt: 'Bateria', dreno: 'Dreno', porcaInt: 'Porcas', batFuga: 'Curvas da bateria', tampa: 'Tampa', valvGas: 'Válvulas de serviço', comp: 'Compressor', exp: 'Expansão', alimExt: 'Alimentação', porcaExt: 'Porcas', batExt: 'Bateria exterior', ext: 'Ar exterior', disj: 'Disjuntor do AC', quadro: 'Barramento',
  fus: 'Fusível', saidaInt: '12 V da placa', com: 'Comunicação', sAmb: 'Sensor ambiente', sBat: 'Sensor bateria', mInt: 'Motor interior', placaExt: '12 V da placa', cap: 'Capacitor', mExt: 'Motor do ventilador', v4: 'Válvula 4 vias', retorno: 'Ar de retorno', insuf: 'Ar insuflado', gas: 'Tubo de gás', liq: 'Tubo de líquido', desc: 'Descarga', saida: 'Saída do condensador', cond: 'Meio da bateria', toma: 'Tomada de serviço', compAmp: 'Cabo do compressor', borne: 'Borne',
};
// [ponto, condição]: pi = painel interior aberto; pe = tampa exterior aberta
export const PONTOS = {
  mao:     { interior: [['painel'], ['display'], ['filtros', 'pi'], ['batInt', 'pi'], ['dreno', 'pi'], ['porcaInt']], exterior: [['batExt'], ['ext']], maquina: [['tampa'], ['valvGas'], ['porcaExt'], ['comp', 'pe'], ['exp', 'pe'], ['alimExt', 'pe']], quadro: [['disj']] },
  multi:   { interior: [['fus', 'pi'], ['saidaInt', 'pi'], ['com', 'pi'], ['sAmb', 'pi'], ['sBat', 'pi'], ['mInt', 'pi']], maquina: [['alimExt', 'pe'], ['placaExt', 'pe'], ['comp', 'pe'], ['cap', 'pe'], ['mExt', 'pe'], ['v4', 'pe']], quadro: [['quadro']] },
  termo:   { interior: [['retorno'], ['insuf']], exterior: [['ext'], ['cond']], maquina: [['gas'], ['liq'], ['desc', 'pe'], ['saida', 'pe'], ['exp', 'pe']] },
  mano:    { maquina: [['toma']] },
  sabao:   { interior: [['porcaInt'], ['batFuga', 'pi']], maquina: [['porcaExt']] },
  detetor: { interior: [['porcaInt'], ['batFuga', 'pi']], maquina: [['porcaExt']] },
  pinca:   { maquina: [['compAmp', 'pe']], quadro: [['disj']] },
  termica: {},
};
export const DICAS = {
  fuga_porca: ['Ligue os manómetros e veja a pressão com o compressor a trabalhar. Junte a temperatura do tubo de gás para ter o superaquecimento.', 'Superaquecimento alto com pressão baixa: falta gás. Gás não se gasta, procure a fuga com espuma ou detetor nas porcas e na bateria.', 'A fuga está nas porcas da unidade interior.'],
  fuga_porca_ext: ['Ligue os manómetros e calcule o superaquecimento.', 'Falta gás. Procure a fuga com espuma: porcas interiores, exteriores e bateria.', 'A fuga está nas porcas da unidade exterior.'],
  fuga_bat: ['Ligue os manómetros e calcule o superaquecimento.', 'Falta gás e as porcas podem estar boas. Abra o painel e teste as curvas da bateria.', 'A bateria interior está furada.'],
  capacitor: ['Abra a tampa da máquina e ouça o compressor.', 'Zumbe e não arranca. Com o disjuntor desligado, meça o capacitor e compare com a etiqueta.', 'O capacitor perdeu capacidade.'],
  placa_ext: ['Veja o código no mostrador e procure no manual.', 'Erro de comunicação: meça na exterior, primeiro os 230 V da alimentação, depois os 12 V da placa.', 'Chegam 230 V e não há 12 V: é a placa exterior.'],
  placa_int: ['Sem vida nenhuma: comece pelo quadro e siga a tensão.', 'Com o disjuntor desligado meça o fusível. Depois, ligado, meça os 12 V da placa interior.', 'Fusível bom e sem 12 V: placa interior.'],
  fusivel: ['Sem vida nenhuma: comece pelo quadro e siga a tensão.', 'Desligue o disjuntor, abra o painel e meça o fusível.', 'O fusível está aberto.'],
  sensor_amb: ['O ventilador sopra mas o compressor não recebe ordem. Quem decide isso?', 'Meça a temperatura do ar de retorno e a resistência do sensor de ambiente. Compare com a tabela do manual.', 'O sensor de ambiente está descalibrado.'],
  sensor_bat: ['Veja o código no mostrador e procure no manual.', 'Meça a resistência do sensor da bateria.', 'O sensor da bateria está aberto.'],
  motor_ext: ['Vá à unidade exterior e observe o ventilador.', 'O compressor trabalha e o ventilador não roda. Meça o enrolamento do motor.', 'O motor do ventilador exterior está aberto.'],
  motor_int: ['Veja o código no mostrador e procure no manual.', 'Meça o enrolamento do motor interior.', 'O motor do ventilador interior está aberto.'],
  dreno: ['A máquina gela bem? Então o problema é só a água.', 'Abra o painel e veja a bandeja e o tubo do dreno.', 'O dreno está entupido: é preciso lavá-lo.'],
  dreno_incl: ['A máquina gela bem? Então o problema é só a água.', 'O dreno está limpo? Veja para que lado corre a água.', 'O tubo do dreno sobe antes de sair. Corrija a inclinação.'],
  filtro: ['Abra o painel e olhe antes de medir.', 'Pouco ar e superaquecimento baixo apontam para sujidade, não para falta de gás.', 'Lave os filtros e a bateria interior.'],
  cond_sujo: ['Meça a temperatura a meio da bateria exterior e compare com o ar da rua.', 'Mais de 20 °C de diferença: o calor não sai. Olhe para a bateria.', 'Lave a bateria exterior.'],
  comp: ['Ligue os manómetros. A pressão está baixa ou alta demais?', 'Pressão de aspiração alta, condensação baixa e pouca corrente: o que é que não está a comprimir? Confirme a carga com a balança.', 'O compressor está gasto.'],
  restricao: ['Ligue os manómetros e calcule superaquecimento e sub-resfriamento.', 'Parece falta de gás, mas há sub-resfriamento e gelo na expansão. Recolha o gás e pese: se a carga estiver certa, não é fuga.', 'A válvula de expansão está obstruída.'],
  cabo: ['Veja o código no mostrador e procure no manual.', 'Meça a comunicação: há sinal na interior e chega à exterior?', 'O cabo de interligação está interrompido.'],
  borne: ['Erro de comunicação: meça a alimentação da unidade exterior.', 'Chegam só 148 V. Olhe para o borne da unidade exterior.', 'O borne está queimado: desligue e refaça-o.'],
  valv4: ['Ponha em calor e sinta o ar que sai.', 'Sai frio em modo calor. Quem inverte o ciclo? Meça a bobina.', 'A bobina da válvula de 4 vias está aberta.'],
  excesso: ['Calcule o superaquecimento e o sub-resfriamento.', 'Sub-resfriamento alto e superaquecimento quase zero: há líquido a mais. Recolha e pese.', 'Recolha tudo, faça vácuo e carregue o peso da etiqueta.'],
  ar: ['Olhe para o ponteiro do manómetro com a máquina a trabalhar.', 'Ponteiro a tremer e pressão parada acima do normal: há ar no circuito.', 'Recolha o gás, faça vácuo e carregue gás novo.'],
  local_ext: ['Meça a temperatura da bateria exterior.', 'A bateria está limpa, mas a máquina não respira.', 'Mude a unidade exterior de sítio.'],
};
export const CODIGOS = [['E1', 'Sem comunicação entre unidades: alimentação da exterior, cabo ou placas'], ['E2', 'Reservado'], ['E3', 'Sensor da bateria fora de gama'], ['E5', 'Proteção do compressor: condensação alta, descarga quente ou corrente alta'], ['E6', 'Ventilador interior sem rotação'], ['E7', 'Ventilador exterior sem rotação'], ['E8', 'Rendimento baixo: possível falta de gás']].filter(c => c[0] !== 'E2');
export const CLIENTES = ['Marta Vilela', 'Café Alvorada', 'Rui Tavares', 'Dona Amélia', 'Inês Prata', 'Barbearia Central', 'Joaquim Serra', 'Carla Nobre', 'Pensão Miramar', 'Tiago Falcão', 'Beatriz Lopes', 'Senhor Albano', 'Papelaria Lápis', 'Sofia Reis', 'Nuno Guerra', 'Ateliê da Vera', 'Helena Matos', 'Padaria Trigal'];
export const RUAS = ['Rua das Laranjeiras', 'Largo da Fonte', 'Travessa do Forno', 'Avenida do Mar', 'Rua do Poço Novo', 'Beco da Oliveira', 'Rua da Estação'];
export const ICO = {
  mao: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v6m0-3a1.5 1.5 0 0 1 3 0v6c0 4-2.5 6.500-6.500 6.500-3 0-4.500-1.500-6-4L5 14c-.8-1.600 1-2.600 2-1.500l1 1.500"/>',
  multi: '<rect x="6" y="2.500" width="12" height="19" rx="2"/><rect x="8.500" y="5" width="7" height="4"/><circle cx="12" cy="14" r="2.800"/><path d="M12 14l1.500-1.800M9 19h.01M15 19h.01"/>',
  termo: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v8"/><path d="M17 6h3M17 10h3"/>',
  mano: '<circle cx="7" cy="8" r="4.500"/><circle cx="17" cy="8" r="4.500"/><path d="M7 8L5 6M17 8l2-2M3 15h18M7 15v6M12 15v6M17 15v6"/>',
  sabao: '<path d="M9 9h6v11a1.500 1.500 0 0 1-1.500 1.500h-3A1.500 1.500 0 0 1 9 20zM10 9V5h5l2 2M10 5H7"/><circle cx="19" cy="12" r="1.500"/><circle cx="5" cy="14" r="1.500"/><circle cx="19" cy="17" r="1"/>',
  pinca: '<path d="M12 2.500a5 5 0 0 0-3 9M12 2.500a5 5 0 0 1 3 9"/><rect x="8" y="11" width="8" height="10.500" rx="2"/><path d="M10 14h4"/>',
  detetor: '<path d="M4 20l7-7M11 13l2-2"/><rect x="12" y="5" width="6" height="8" rx="2" transform="rotate(45 15 9)"/><path d="M3 15a6 6 0 0 1 0-6M21 15v4M18 18h6" /><circle cx="4" cy="20" r="1"/>',
  termica: '<rect x="3" y="6" width="18" height="13" rx="2"/><circle cx="12" cy="12.500" r="3.500"/><path d="M8 6l1.500-2.500h5L16 6"/>',
};
