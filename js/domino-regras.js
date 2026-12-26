// Regras do dominó (jogo de 28 peças, do 0-0 ao 6-6), sem nada de tela.
// O mesmo "estado" serve para o jogo contra o computador e para o online
// (no online ele vai inteiro para o Firebase como texto JSON).
//
// Peça = texto de 2 dígitos com o menor primeiro: "06", "33"...
// Mesa  = { centro: {id, v:[esq, dir]}, dir: [{id, v:[perto, longe]}], esq: [...] }
//         "perto" é o número que encosta na peça anterior; "longe" fica na ponta.

const DOMINO_ALVO = 6; // partida até 6 pontos

const TIPOS_BATIDA = {
  simples: { pontos: 1, nome: "Batida" },
  carroca: { pontos: 2, nome: "Batida de carroça" },
  laelo: { pontos: 3, nome: "Lá e lô" },
  cruzada: { pontos: 4, nome: "Batida cruzada" },
  trancado: { pontos: 1, nome: "Jogo trancado" },
};

function pecaVal(id) {
  return [Number(id[0]), Number(id[1])];
}
function pecaId(a, b) {
  return a <= b ? `${a}${b}` : `${b}${a}`;
}
function ehCarroca(id) {
  return id[0] === id[1];
}
function pontosPeca(id) {
  return Number(id[0]) + Number(id[1]);
}
function todasAsPecas() {
  const lista = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) lista.push(`${a}${b}`);
  return lista;
}
function embaralhar(lista) {
  const l = lista.slice();
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

// Time de cada lugar: com 4 jogadores são duplas (0 e 2 contra 1 e 3).
function timeDe(estado, lugar) {
  return estado.duplas ? lugar % 2 : lugar;
}
function numTimes(estado) {
  return estado.duplas ? 2 : estado.n;
}

function pontas(mesa) {
  if (!mesa) return null;
  const e = mesa.esq.length ? mesa.esq[mesa.esq.length - 1].v[1] : mesa.centro.v[0];
  const d = mesa.dir.length ? mesa.dir[mesa.dir.length - 1].v[1] : mesa.centro.v[1];
  return { e, d };
}

function novaPartida(nomes) {
  const n = nomes.length;
  const estado = {
    n,
    nomes: nomes.slice(),
    duplas: n === 4,
    placar: [],
    alvo: DOMINO_ALVO,
    rodada: 0,
    seq: 0,
    proximoInicio: null, // null = começa quem tem a maior carroça
  };
  for (let t = 0; t < numTimes(estado); t++) estado.placar.push(0);
  return novaRodada(estado);
}

function novaRodada(anterior) {
  const estado = JSON.parse(JSON.stringify(anterior));
  const pecas = embaralhar(todasAsPecas());
  estado.maos = [];
  for (let i = 0; i < estado.n; i++) estado.maos.push(pecas.splice(0, 7));
  estado.monte = pecas; // com 4 jogadores fica vazio
  estado.mesa = null;
  estado.passes = 0;
  estado.fim = null;
  estado.rodada = (estado.rodada || 0) + 1;
  estado.seq = (estado.seq || 0) + 1;
  estado.obrigatoria = null;
  estado.ultima = { tipo: "rodada", seq: estado.seq };

  if (estado.proximoInicio === null || estado.proximoInicio === undefined) {
    // Primeira rodada: sai quem tem a maior carroça (ou a peça mais alta).
    let melhor = null;
    estado.maos.forEach((mao, lugar) => {
      mao.forEach((id) => {
        const nota = (ehCarroca(id) ? 100 : 0) + pontosPeca(id);
        if (!melhor || nota > melhor.nota) melhor = { nota, lugar, id };
      });
    });
    estado.vez = melhor.lugar;
    estado.obrigatoria = melhor.id;
  } else {
    estado.vez = estado.proximoInicio;
  }
  return estado;
}

// Lados onde a peça encaixa: "c" (mesa vazia), "e" e/ou "d".
function ladosPossiveis(estado, id) {
  if (!estado.mesa) {
    if (estado.obrigatoria && estado.obrigatoria !== id) return [];
    return ["c"];
  }
  const [a, b] = pecaVal(id);
  const p = pontas(estado.mesa);
  const lados = [];
  if (a === p.e || b === p.e) lados.push("e");
  if (a === p.d || b === p.d) lados.push("d");
  // pontas iguais e peça igual dos dois lados: dá no mesmo, oferece um só
  if (lados.length === 2 && p.e === p.d) return ["d"];
  return lados;
}

function jogadasDe(estado, lugar) {
  const lista = [];
  estado.maos[lugar].forEach((id) => {
    ladosPossiveis(estado, id).forEach((lado) => lista.push({ id, lado }));
  });
  return lista;
}

function podeJogar(estado, lugar) {
  return jogadasDe(estado, lugar).length > 0;
}

// O que o jogador da vez precisa fazer: "jogar", "comprar" ou "passar".
function acaoNecessaria(estado) {
  if (estado.fim) return null;
  if (podeJogar(estado, estado.vez)) return "jogar";
  if (estado.monte.length) return "comprar";
  return "passar";
}

function proximo(estado, lugar) {
  return (lugar + 1) % estado.n;
}

function jogar(anterior, lugar, id, lado) {
  if (anterior.fim || anterior.vez !== lugar) return null;
  const lados = ladosPossiveis(anterior, id);
  if (!anterior.maos[lugar].includes(id) || !lados.includes(lado)) return null;

  const estado = JSON.parse(JSON.stringify(anterior));
  const [a, b] = pecaVal(id);
  const antes = pontas(estado.mesa);

  if (!estado.mesa) {
    estado.mesa = { centro: { id, v: [a, b] }, esq: [], dir: [] };
  } else {
    const ponta = lado === "e" ? antes.e : antes.d;
    const v = a === ponta ? [a, b] : [b, a];
    estado.mesa[lado === "e" ? "esq" : "dir"].push({ id, v });
  }
  estado.maos[lugar] = estado.maos[lugar].filter((x) => x !== id);
  estado.obrigatoria = null;
  estado.passes = 0;
  estado.seq++;
  estado.ultima = { tipo: "jogou", lugar, id, lado, seq: estado.seq };

  if (!estado.maos[lugar].length) {
    // Bateu! Vê que tipo de batida foi.
    let tipo = "simples";
    if (antes) {
      const encaixaNosDois = (a === antes.e && b === antes.d) || (b === antes.e && a === antes.d);
      if (ehCarroca(id)) tipo = encaixaNosDois ? "cruzada" : "carroca";
      else if (encaixaNosDois && antes.e !== antes.d) tipo = "laelo";
    }
    terminarRodada(estado, { tipo, lugar });
  } else {
    estado.vez = proximo(estado, lugar);
  }
  return estado;
}

function comprar(anterior, lugar) {
  if (anterior.fim || anterior.vez !== lugar) return null;
  if (!anterior.monte.length || podeJogar(anterior, lugar)) return null;
  const estado = JSON.parse(JSON.stringify(anterior));
  const id = estado.monte.pop();
  estado.maos[lugar].push(id);
  estado.seq++;
  estado.ultima = { tipo: "comprou", lugar, id, seq: estado.seq };
  return estado;
}

function passar(anterior, lugar) {
  if (anterior.fim || anterior.vez !== lugar) return null;
  if (podeJogar(anterior, lugar) || anterior.monte.length) return null;
  const estado = JSON.parse(JSON.stringify(anterior));
  estado.passes++;
  estado.seq++;
  estado.ultima = { tipo: "passou", lugar, seq: estado.seq };
  if (estado.passes >= estado.n) {
    terminarTrancado(estado);
  } else {
    estado.vez = proximo(estado, lugar);
  }
  return estado;
}

function somaMao(estado, lugar) {
  return estado.maos[lugar].reduce((s, id) => s + pontosPeca(id), 0);
}

// Ninguém consegue jogar: ganha quem (ou a dupla que) tem menos pontos na mão.
function terminarTrancado(estado) {
  const somas = [];
  for (let t = 0; t < numTimes(estado); t++) somas.push(0);
  for (let l = 0; l < estado.n; l++) somas[timeDe(estado, l)] += somaMao(estado, l);
  const menor = Math.min(...somas);
  const ganhadores = somas.map((s, t) => (s === menor ? t : -1)).filter((t) => t >= 0);
  if (ganhadores.length > 1) {
    estado.fim = { tipo: "empate", somas, pontos: 0 };
    estado.vez = null;
    // empate: começa de novo quem começou esta rodada
    return;
  }
  const time = ganhadores[0];
  // quem da dupla vencedora tem menos pontos começa a próxima
  let lugar = null;
  for (let l = 0; l < estado.n; l++) {
    if (timeDe(estado, l) !== time) continue;
    if (lugar === null || somaMao(estado, l) < somaMao(estado, lugar)) lugar = l;
  }
  terminarRodada(estado, { tipo: "trancado", lugar, somas });
}

function terminarRodada(estado, info) {
  const pontos = TIPOS_BATIDA[info.tipo].pontos;
  const time = timeDe(estado, info.lugar);
  estado.placar[time] += pontos;
  estado.fim = {
    tipo: info.tipo,
    lugar: info.lugar,
    time,
    pontos,
    somas: info.somas || null,
    campeao: estado.placar[time] >= estado.alvo ? time : null,
  };
  estado.vez = null;
  estado.proximoInicio = info.lugar;
}

function proximaRodada(anterior) {
  if (!anterior.fim) return null;
  if (anterior.fim.campeao !== null && anterior.fim.campeao !== undefined) return null;
  return novaRodada(anterior);
}

function revanche(anterior) {
  const base = {
    n: anterior.n,
    nomes: anterior.nomes,
    duplas: anterior.duplas,
    placar: anterior.placar.map(() => 0),
    alvo: anterior.alvo,
    rodada: 0,
    seq: anterior.seq,
    proximoInicio: anterior.fim ? anterior.fim.lugar : null,
  };
  return novaRodada(base);
}

/* ------------------------------------------------------------------------
   Computador: escolhe a jogada com um pouco de estratégia
   ------------------------------------------------------------------------ */
function escolherJogadaCpu(estado, lugar) {
  const jogadas = jogadasDe(estado, lugar);
  if (!jogadas.length) return null;
  const mao = estado.maos[lugar];
  let melhor = null;
  jogadas.forEach((j) => {
    const [a, b] = pecaVal(j.id);
    let nota = pontosPeca(j.id); // livra as peças pesadas
    if (ehCarroca(j.id)) nota += 7; // carroça é difícil de encaixar depois
    if (mao.length === 1) nota += 1000;
    // depois da jogada, quantas peças minhas ainda encaixam nas pontas?
    const teste = jogar(estado, lugar, j.id, j.lado);
    if (teste && teste.mesa && !teste.fim) {
      const p = pontas(teste.mesa);
      const resto = teste.maos[lugar];
      const encaixam = resto.filter((id) => {
        const [x, y] = pecaVal(id);
        return x === p.e || y === p.e || x === p.d || y === p.d;
      }).length;
      nota += encaixam * 2.5;
      // pontas com número que eu tenho muito = controle do jogo
      const contar = (n) => resto.filter((id) => id.includes(String(n))).length;
      nota += (contar(p.e) + contar(p.d)) * 0.8;
      // dupla: evita fechar a ponta que o parceiro acabou de abrir
    }
    nota += Math.random() * 2;
    if (!melhor || nota > melhor.nota) melhor = { ...j, nota };
  });
  return { id: melhor.id, lado: melhor.lado };
}

if (typeof module !== "undefined") {
  module.exports = {
    novaPartida, novaRodada, jogar, comprar, passar, proximaRodada, revanche,
    jogadasDe, ladosPossiveis, acaoNecessaria, pontas, escolherJogadaCpu,
    timeDe, numTimes, somaMao, pecaVal, ehCarroca, TIPOS_BATIDA,
  };
}
