const JOGO = "batalha";

// "alt" é a altura do desenho do navio em relação à casa (as ilustrações
// foram feitas no Google Flow, vistas de cima, com a proa para a direita).
const FROTA = [
  { id: "porta", nome: "Porta-Aviões", tamanho: 5, alt: 0.9 },
  { id: "encouracado", nome: "Encouraçado", tamanho: 4, alt: 0.86 },
  { id: "cruzador", nome: "Cruzador", tamanho: 3, alt: 0.84 },
  { id: "submarino", nome: "Submarino", tamanho: 3, alt: 0.78 },
  { id: "destroyer", nome: "Contratorpedeiro", tamanho: 2, alt: 0.78 },
];

const TAM_TABULEIRO = 10;
const LETRAS = "ABCDEFGHIJ";
const V_IMG = "?v=3";

function imgNavio(id) {
  return "img/batalha/navio-" + id + ".webp" + V_IMG;
}

/* ========================================================================
   SONS (gerados na hora com Web Audio, sem arquivos de áudio)
   ======================================================================== */

const som = criarSons("batalha-som", "btnSom");

// Ruído branco que passa por um filtro: é a base do "splash" e da explosão.
function tocarRuido(ctx, inicio, duracao, filtro, freqDe, freqPara, volume) {
  const tamanho = Math.ceil(ctx.sampleRate * duracao);
  const buffer = ctx.createBuffer(1, tamanho, ctx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < tamanho; i++) dados[i] = Math.random() * 2 - 1;

  const fonte = ctx.createBufferSource();
  fonte.buffer = buffer;
  const f = ctx.createBiquadFilter();
  f.type = filtro;
  f.frequency.setValueAtTime(freqDe, inicio);
  f.frequency.exponentialRampToValueAtTime(freqPara, inicio + duracao);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, inicio);
  g.gain.exponentialRampToValueAtTime(volume, inicio + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  fonte.connect(f).connect(g).connect(ctx.destination);
  fonte.start(inicio);
  fonte.stop(inicio + duracao);
}

// Tom que desce de frequência: o "bum" grave e o navio afundando.
function tocarTom(ctx, inicio, duracao, tipo, freqDe, freqPara, volume) {
  const osc = ctx.createOscillator();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freqDe, inicio);
  osc.frequency.exponentialRampToValueAtTime(freqPara, inicio + duracao);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, inicio);
  g.gain.exponentialRampToValueAtTime(volume, inicio + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  osc.connect(g).connect(ctx.destination);
  osc.start(inicio);
  osc.stop(inicio + duracao);
}

const SONS_BATALHA = {
  // tchibum: ruído agudo que vai ficando abafado, mais umas gotinhas
  agua: (ctx, t) => {
    tocarRuido(ctx, t, 0.6, "lowpass", 3500, 300, 0.5);
    tocarTom(ctx, t + 0.05, 0.12, "sine", 900, 400, 0.15);
    tocarTom(ctx, t + 0.18, 0.1, "sine", 1100, 500, 0.08);
  },
  // explosão: estalo + estrondo grave
  acerto: (ctx, t) => {
    tocarRuido(ctx, t, 0.5, "lowpass", 2500, 120, 0.9);
    tocarTom(ctx, t, 0.45, "sine", 140, 40, 0.9);
  },
  // explosão maior e o navio indo pro fundo
  afundou: (ctx, t) => {
    tocarRuido(ctx, t, 0.9, "lowpass", 3000, 80, 1);
    tocarTom(ctx, t, 0.7, "sine", 160, 35, 1);
    tocarTom(ctx, t + 0.5, 1.3, "triangle", 420, 60, 0.25);
    tocarRuido(ctx, t + 0.6, 1.2, "bandpass", 900, 200, 0.25);
  },
  // navio encaixado no mar durante o posicionamento
  colocar: (ctx, t) => {
    tocarRuido(ctx, t, 0.25, "lowpass", 1400, 200, 0.3);
    som.nota(ctx, t, 0.12, "triangle", 330, 0.25, 220);
  },
  girar: (ctx, t) => som.nota(ctx, t, 0.08, "triangle", 660, 0.18, 880),
  erro: (ctx, t) => som.nota(ctx, t, 0.18, "square", 180, 0.12, 140, 900),
  // corneta do almirante no começo da batalha
  corneta: (ctx, t) => {
    [392, 523, 659, 784].forEach((f, i) => som.nota(ctx, t + i * 0.12, 0.16, "sawtooth", f, 0.1, null, 2200));
    som.nota(ctx, t + 0.48, 0.45, "sawtooth", 784, 0.12, null, 2200);
  },
};

function tocarSom(tipo) {
  if (SONS_BATALHA[tipo]) som.tocar(SONS_BATALHA[tipo]);
}

function somDoTiro(resultado, afundou) {
  tocarSom(afundou ? "afundou" : resultado === "acerto" ? "acerto" : "agua");
}

/* ========================================================================
   HELPERS GERAIS (usados tanto no modo CPU quanto Online)
   ======================================================================== */

function calcularCelulasNavio(r, c, tamanho, orientacao) {
  const celulas = [];
  for (let i = 0; i < tamanho; i++) {
    const rr = orientacao === "V" ? r + i : r;
    const cc = orientacao === "H" ? c + i : c;
    if (rr < 0 || rr >= TAM_TABULEIRO || cc < 0 || cc >= TAM_TABULEIRO) return null;
    celulas.push(`${rr}_${cc}`);
  }
  return celulas;
}

function gerarFrotaAleatoria() {
  const mapa = {};
  FROTA.forEach((navio) => {
    let colocado = false;
    let tentativas = 0;
    while (!colocado && tentativas < 300) {
      tentativas++;
      const orientacao = Math.random() < 0.5 ? "H" : "V";
      const r = Math.floor(Math.random() * TAM_TABULEIRO);
      const c = Math.floor(Math.random() * TAM_TABULEIRO);
      const celulas = calcularCelulasNavio(r, c, navio.tamanho, orientacao);
      if (celulas && celulas.every((cel) => !mapa[cel])) {
        celulas.forEach((cel) => (mapa[cel] = navio.id));
        colocado = true;
      }
    }
  });
  return mapa;
}

// Cada célula de "navios" guarda o id do navio que está nela (ex.:
// "cruzador"), assim dois navios encostados continuam sendo navios
// diferentes. Salas online antigas guardavam só "true" em cada célula; para
// essas, os navios são reconstruídos como grupos de células vizinhas.
function agruparNavios(navios) {
  const grupos = {};
  const visitado = new Set();
  let anonimos = 0;

  Object.keys(navios).forEach((inicio) => {
    const valor = navios[inicio];
    if (typeof valor === "string") {
      if (!grupos[valor]) grupos[valor] = [];
      grupos[valor].push(inicio);
      return;
    }
    if (visitado.has(inicio)) return;
    const componente = [];
    const fila = [inicio];
    visitado.add(inicio);
    while (fila.length) {
      const atual = fila.shift();
      componente.push(atual);
      const [r, c] = atual.split("_").map(Number);
      [`${r - 1}_${c}`, `${r + 1}_${c}`, `${r}_${c - 1}`, `${r}_${c + 1}`].forEach((viz) => {
        if (navios[viz] === true && !visitado.has(viz)) {
          visitado.add(viz);
          fila.push(viz);
        }
      });
    }
    grupos[`_${anonimos++}`] = componente;
  });

  return grupos;
}

// Ids dos navios que já têm todas as células atingidas.
function idsNaviosAfundados(navios, tiros) {
  const grupos = agruparNavios(navios);
  return Object.keys(grupos).filter((id) => grupos[id].every((cel) => tiros[cel] === "acerto"));
}

function calcularCelulasAfundadas(navios, tiros) {
  const grupos = agruparNavios(navios);
  const afundadas = new Set();
  idsNaviosAfundados(navios, tiros).forEach((id) => grupos[id].forEach((cel) => afundadas.add(cel)));
  return afundadas;
}

function nomeNavio(id) {
  const navio = FROTA.find((n) => n.id === id);
  return navio ? navio.nome : "navio";
}

// Texto curto sobre o último tiro: "Água!", "Acertou!" ou "Afundou o X!".
// "afundou" é o id do navio que esse tiro afundou (ou "" / null).
function descreverTiro(quem, resultado, afundou) {
  if (afundou) {
    const artigo = quem === "Você" ? "Você afundou" : `${quem} afundou`;
    return `🔥 ${artigo} o ${nomeNavio(afundou)}!`;
  }
  if (resultado === "acerto") return `💥 ${quem === "Você" ? "Você acertou" : quem + " acertou"} um navio!`;
  return `🌊 ${quem === "Você" ? "Você errou" : quem + " errou"}: água!`;
}


/* ========================================================================
   DESENHO DO MAR (tabuleiros, navios e marcas de tiro)
   ======================================================================== */

// Efeitos ilustrados no Google Flow: respingo, fogo, fumaça e explosão.
const IMG_EFEITO = (nome) => "img/batalha/" + nome + ".webp" + V_IMG;
const MARCA_AGUA = `<img class="marca marca-agua" src="${IMG_EFEITO("respingo")}" alt="" draggable="false" />`;
const MARCA_FOGO =
  `<span class="marca marca-fogo"><img class="fumaca" src="${IMG_EFEITO("fumaca")}" alt="" draggable="false" />` +
  `<img class="fogo" src="${IMG_EFEITO("fogo")}" alt="" draggable="false" /></span>`;
const EXPLOSAO = `<img class="explosao" src="${IMG_EFEITO("explosao")}" alt="" draggable="false" />`;
["respingo", "fogo", "fumaca", "explosao", "mar", "mar-onda"].forEach((n) => (new Image().src = IMG_EFEITO(n)));

document.querySelectorAll(".marca-legenda").forEach((el) => {
  el.innerHTML = el.dataset.marca === "agua" ? MARCA_AGUA : MARCA_FOGO;
});

// Os navios de um mapa {celula: id}, com posição e orientação.
function naviosDoMapa(navios) {
  const grupos = agruparNavios(navios);
  return Object.keys(grupos).map((id) => {
    const cels = grupos[id].map((k) => k.split("_").map(Number));
    const r0 = Math.min(...cels.map((x) => x[0]));
    const c0 = Math.min(...cels.map((x) => x[1]));
    const vertical = cels.length > 1 && cels.every((x) => x[1] === cels[0][1]);
    const tipo = FROTA.find((n) => n.id === id) || FROTA.find((n) => n.tamanho === cels.length) || FROTA[4];
    return { id, tipo, r0, c0, tam: cels.length, vertical, celulas: grupos[id] };
  });
}

function htmlNavioSprite(n, classe) {
  const area = n.vertical
    ? `grid-row:${n.r0 + 1} / span ${n.tam};grid-column:${n.c0 + 1}`
    : `grid-row:${n.r0 + 1};grid-column:${n.c0 + 1} / span ${n.tam}`;
  return (
    `<div class="navio-sprite ${n.vertical ? "v" : "h"} ${classe || ""}" style="${area};--tam:${n.tam};--alt:${n.tipo.alt}">` +
    `<img src="${imgNavio(n.tipo.id)}" alt="${n.tipo.nome}" draggable="false" /></div>`
  );
}

// Monta um tabuleiro: água, letras/números, navios (os que devem aparecer),
// marcas de tiro e as casas clicáveis.
// opcoes: { navios, tiros, mostrar: "todos" | "afundados", revelar, novo,
//           podeClicar, aoClicar, aoPassar, aoSair }
function desenharMar(elId, opcoes) {
  const el = document.getElementById(elId);
  const navios = opcoes.navios || {};
  const tiros = opcoes.tiros || {};
  const afundadosIds = new Set(idsNaviosAfundados(navios, tiros));
  const celsAfundadas = calcularCelulasAfundadas(navios, tiros);

  let sprites = "";
  naviosDoMapa(navios).forEach((n) => {
    const afundado = afundadosIds.has(n.id);
    if (opcoes.mostrar === "todos" || afundado) sprites += htmlNavioSprite(n, afundado ? "afundado" : "");
    else if (opcoes.revelar) sprites += htmlNavioSprite(n, "revelado");
  });

  let letras = "";
  for (let i = 0; i < TAM_TABULEIRO; i++) letras += `<span>${LETRAS[i]}</span>`;
  let numeros = "";
  for (let i = 1; i <= TAM_TABULEIRO; i++) numeros += `<span>${i}</span>`;

  el.innerHTML =
    `<div class="mar-letras">${letras}</div><div class="mar-numeros">${numeros}</div>` +
    `<div class="mar-agua"><div class="mar-navios">${sprites}</div><div class="naval-grid"></div></div>`;

  const grid = el.querySelector(".naval-grid");
  for (let r = 0; r < TAM_TABULEIRO; r++) {
    for (let c = 0; c < TAM_TABULEIRO; c++) {
      const key = `${r}_${c}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "naval-cel";
      btn.dataset.key = key;
      btn.setAttribute("aria-label", LETRAS[c] + (r + 1));
      const tiro = tiros[key];
      if (tiro === "agua") {
        btn.classList.add("agua");
        btn.innerHTML = MARCA_AGUA;
      } else if (tiro === "acerto") {
        btn.classList.add("acerto");
        btn.innerHTML = MARCA_FOGO;
        btn.style.setProperty("--atraso", -((r * 7 + c * 3) % 10) / 10 + "s");
      }
      if (celsAfundadas.has(key)) btn.classList.add("afundada");
      if (opcoes.novo === key) {
        btn.classList.add("novo");
        if (tiro === "acerto") btn.insertAdjacentHTML("beforeend", EXPLOSAO);
      }
      const podeClicar = opcoes.podeClicar && !tiro;
      btn.disabled = !podeClicar && !opcoes.aoPassar;
      if (podeClicar && opcoes.aoClicar) btn.addEventListener("click", () => opcoes.aoClicar(r, c));
      if (opcoes.aoPassar) {
        btn.addEventListener("mouseenter", () => opcoes.aoPassar(r, c));
        btn.addEventListener("focus", () => opcoes.aoPassar(r, c));
      }
      grid.appendChild(btn);
    }
  }
  if (opcoes.aoSair) grid.addEventListener("mouseleave", opcoes.aoSair);
  el.classList.toggle("pode-atirar", !!opcoes.podeClicar);
}

// Treme o tabuleiro quando um tiro acerta.
function tremerMar(elId, forte) {
  const el = document.getElementById(elId);
  el.classList.remove("tremer", "tremer-forte");
  void el.offsetWidth;
  el.classList.add(forte ? "tremer-forte" : "tremer");
}

// Lista da frota: desenho de cada navio, riscado quando afundado.
function renderizarStatusFrota(elId, navios, tiros) {
  const el = document.getElementById(elId);
  const temIds = Object.values(navios).some((v) => typeof v === "string");
  if (!temIds) {
    el.innerHTML = "";
    return;
  }
  const afundados = new Set(idsNaviosAfundados(navios, tiros));
  el.innerHTML = FROTA.map(
    (n) =>
      `<span class="frota-item${afundados.has(n.id) ? " afundado" : ""}" title="${n.nome}${afundados.has(n.id) ? " (afundado)" : ""}">` +
      `<img src="${imgNavio(n.id)}" alt="${n.nome}" style="height:11px" /></span>`
  ).join("");
}

function navios_restantes(navios, tiros) {
  const total = Object.keys(agruparNavios(navios)).length || FROTA.length;
  return total - idsNaviosAfundados(navios, tiros).length;
}

function mostrarAvisoTiro(texto, tipo) {
  const el = document.getElementById("avisoTiro");
  el.textContent = texto || "";
  el.style.display = texto ? "" : "none";
  el.className = "naval-aviso" + (tipo ? " " + tipo : "");
}

function tipoAviso(resultado, afundou) {
  return afundou ? "afundou" : resultado === "acerto" ? "acerto" : "agua";
}

/* ========================================================================
   PLACAR EM DUELO (os dois lados, com quantos navios ainda flutuam)
   ======================================================================== */

const ICONE_ANCORA =
  '<svg class="naval-emblema" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="currentColor"/><g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="12.5" r="3.5"/><path d="M24 16v21M17 21h14M11.5 27.5c1 6 6.2 9.5 12.5 9.5s11.5-3.5 12.5-9.5"/><path d="M9 30l2.5-3 3 2.5M39 30l-2.5-3-3 2.5"/></g></svg>';

const EXPRESSOES_ALMIRANTE = ["neutro", "pensando", "feliz", "bravo", "assustado", "triste"];
// o almirante deu lugar às bichas do Denis; "assustado" vira "surpreso"
const POSE_BICHO_BATALHA = { assustado: "surpreso" };
function imgAdversaria(expr) {
  return imgBicho(bichoEscolhido(), POSE_BICHO_BATALHA[expr] || expr, "marujo");
}
preCarregarBicho(bichoEscolhido(), "marujo");

function htmlPips(restantes, total) {
  let s = "";
  for (let i = 0; i < total; i++) s += `<i class="${i < restantes ? "vivo" : ""}"></i>`;
  return `<span class="duelo-pips" title="${restantes} de ${total} navios">${s}</span>`;
}

// lado: { nome, avatar ("eu" | "outro" | "almirante"), restantes, vez, venceu }
function htmlCardDuelo(lado) {
  const classes = ["duelo-jogador"];
  if (lado.vez) classes.push("vez");
  if (lado.venceu) classes.push("venceu");
  if (lado.avatar === "almirante") classes.push("com-almirante");
  const avatar =
    lado.avatar === "almirante"
      ? `<img class="almirante" id="imgAlmirante" src="${imgAdversaria(exprAlmirante)}" alt="${nomeBicho()}" />`
      : `<span class="naval-emblema-wrap ${lado.avatar}">${ICONE_ANCORA}</span>`;
  return (
    `<div class="${classes.join(" ")}"><div class="duelo-avatar">${avatar}</div>` +
    `<div class="duelo-nome">${escaparHtml(lado.nome)}</div>` +
    htmlPips(lado.restantes, FROTA.length) +
    `<div class="duelo-restam">${lado.restantes} ${lado.restantes === 1 ? "navio" : "navios"}</div></div>`
  );
}

function renderizarDuelo(eu, outro, meio) {
  document.getElementById("dueloBatalha").innerHTML =
    htmlCardDuelo(eu) +
    `<div class="duelo-meio"><span class="duelo-vs">VS</span>${meio ? `<span class="duelo-empates">${meio}</span>` : ""}</div>` +
    htmlCardDuelo(outro);
}

function escaparHtml(texto) {
  const d = document.createElement("div");
  d.textContent = texto == null ? "" : String(texto);
  return d.innerHTML;
}

/* ========================================================================
   O ALMIRANTE (adversário do modo contra o computador; não aparece no online)
   ======================================================================== */

let exprAlmirante = "neutro";
let timerAlmirante = null;

// Falas de cada adversária. {navio} vira o nome do navio.
const FALAS_BICHOS = {
  agnes: {
    inicio: ["Au au! Capitã Agnes no comando!", "Minha frota é guardada com muito latido!"],
    voceErrou: ["Errou! Só molhou meu rabo!", "Au! Água pura!", "Hahaha, farejei que você ia errar!"],
    voceAcertou: ["Ai! Bem no meu barco!", "Grrr... isso doeu!", "Au! Sorte sua!"],
    voceAfundou: ["Auuuu! Meu {navio}!", "Lá se foi meu {navio}... quero colo!"],
    eleAcertou: ["Au au! Acertei!", "Bum! Farejei seu navio!", "Pega! Na mosca!"],
    eleAfundou: ["Afundei seu {navio}! Cadê meu biscoito?", "Seu {navio} foi pro fundo, au au!"],
    eleErrou: ["Hmm... só água.", "Errei? Foi culpa do passarinho!"],
    voceVenceu: ["Você venceu... tô toda molhada!", "Minha frota afundou. Me dá um carinho?"],
    eleVenceu: ["Vitória da Agnes! Au au au!", "Ganhei! Mereço um petisco!"],
  },
  cicera: {
    inicio: ["Miau. Vamos acabar logo com isso.", "Minha frota é tão elegante quanto eu."],
    voceErrou: ["Errou. Previsível.", "Água. Eu sabia.", "Hmpf. Tente de novo, humano."],
    voceAcertou: ["Isso foi... sorte.", "Grrr. Não gostei.", "Hmpf. Acertou."],
    voceAfundou: ["Meu {navio}? Que deselegante.", "Afundou meu {navio}. Vou fingir que não vi."],
    eleAcertou: ["Calculado.", "Miau. Bem no alvo.", "Como eu planejei."],
    eleAfundou: ["Seu {navio} afundou. Óbvio.", "Adeus, {navio}. Miau."],
    eleErrou: ["Errei de propósito.", "Hmpf. A água estava no caminho."],
    voceVenceu: ["Você venceu. Não conte pra ninguém.", "Hmpf. Vou tirar um cochilo."],
    eleVenceu: ["Venci. Podem aplaudir.", "Gatos sempre vencem. Miau."],
  },
  pitty: {
    inicio: ["Au! Sou pequena, mas minha frota é grande!", "Pronta pra batalha! Já arrumei a presilha!"],
    voceErrou: ["Errou! Hihi!", "Só acertou os peixinhos!", "Au au! Água!"],
    voceAcertou: ["Ai! Meu barquinho!", "Ei! Isso não vale!", "Buá, acertou!"],
    voceAfundou: ["Nãããão! Meu {navio}!", "Meu {navio} afundou... faz carinho?"],
    eleAcertou: ["Acertei! Au au au!", "Hihi! Na mosca!", "Bum! Viu como eu sou esperta?"],
    eleAfundou: ["Afundei seu {navio}! Hihi!", "Tchau, {navio}!"],
    eleErrou: ["Ops, só água.", "Errei... foi o vento!"],
    voceVenceu: ["Você venceu... me dá um biscoito pra consolar?", "Minha frota toda afundou, buá!"],
    eleVenceu: ["Ganhei! Quem é a mais esperta?", "Vitória da Pitty! Au au!"],
  },
};

function falaAleatoria(tipo, navioId) {
  const lista = FALAS_BICHOS[bichoEscolhido()][tipo];
  return lista[Math.floor(Math.random() * lista.length)].replace("{navio}", navioId ? nomeNavio(navioId) : "navio");
}

function almirante(expressao, fala, duracaoMs) {
  exprAlmirante = expressao;
  const img = document.getElementById("imgAlmirante");
  if (img) {
    img.src = imgAdversaria(expressao);
    img.classList.remove("reage");
    void img.offsetWidth;
    if (expressao !== "neutro") img.classList.add("reage");
  }
  const elFala = document.getElementById("falaAlmirante");
  if (fala) {
    elFala.textContent = fala;
    elFala.style.display = "block";
    elFala.classList.remove("nova");
    void elFala.offsetWidth;
    elFala.classList.add("nova");
  }
  clearTimeout(timerAlmirante);
  if (duracaoMs) {
    timerAlmirante = setTimeout(() => {
      if (faseCpu === "jogando" && modoBatalha === "cpu") almirante(turnoCpu === "cpu" ? "pensando" : "neutro");
    }, duracaoMs);
  }
}

function esconderAlmirante() {
  clearTimeout(timerAlmirante);
  document.getElementById("falaAlmirante").style.display = "none";
}

/* ========================================================================
   POSICIONAMENTO DOS NAVIOS (compartilhado entre os modos CPU e Online)
   ======================================================================== */

let meusNavios = {};
let naviosColocados = {}; // { navioId: [celulas...] }
let navioSelecionado = null;
let orientacaoAtual = "H";

function montarBotoesFrota() {
  const container = document.getElementById("frotaBotoes");
  container.innerHTML = "";
  FROTA.forEach((navio) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "naval-navio-btn";
    btn.dataset.navioId = navio.id;
    let pips = "";
    for (let i = 0; i < navio.tamanho; i++) pips += "<i></i>";
    btn.innerHTML =
      `<img src="${imgNavio(navio.id)}" alt="" draggable="false" />` +
      `<span class="navio-btn-nome">${navio.nome}</span><span class="navio-btn-tam">${pips}</span>` +
      `<span class="navio-btn-ok" aria-hidden="true">✓</span>`;
    btn.addEventListener("click", () => {
      if (naviosColocados[navio.id]) {
        // tocar num navio já colocado tira ele do mar para reposicionar
        naviosColocados[navio.id].forEach((cel) => delete meusNavios[cel]);
        delete naviosColocados[navio.id];
        renderizarTabuleiroPosicionamento();
      }
      navioSelecionado = navio.id;
      atualizarBotoesFrota();
    });
    container.appendChild(btn);
  });
  navioSelecionado = FROTA[0].id;
  atualizarBotoesFrota();
}

function atualizarBotoesFrota() {
  document.querySelectorAll(".naval-navio-btn").forEach((btn) => {
    const id = btn.dataset.navioId;
    btn.classList.toggle("colocado", !!naviosColocados[id]);
    btn.classList.toggle("selecionado", navioSelecionado === id);
  });
  const prontos = Object.keys(naviosColocados).length;
  const btnPronto = document.getElementById("btnPosPronto");
  btnPronto.disabled = prontos < FROTA.length;
  const navio = FROTA.find((n) => n.id === navioSelecionado);
  document.getElementById("dicaPosicionamento").textContent =
    prontos >= FROTA.length
      ? "Frota pronta! Toque num navio da lista para mudar de lugar."
      : navio
        ? `Toque no mar para colocar o ${navio.nome} (${navio.tamanho} casas).`
        : "";
}

function selecionarProximoNavioDisponivel() {
  const proximo = FROTA.find((n) => !naviosColocados[n.id]);
  navioSelecionado = proximo ? proximo.id : null;
  atualizarBotoesFrota();
}

function atualizarBotaoGirar() {
  const btn = document.getElementById("btnGirar");
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4.5h-4.5"/></svg>' +
    (orientacaoAtual === "H" ? "Deitado ↔" : "Em pé ↕");
}

function limparPreview() {
  document
    .querySelectorAll("#gridPosicionamento .preview, #gridPosicionamento .preview-invalido")
    .forEach((b) => b.classList.remove("preview", "preview-invalido"));
}

function mostrarPreview(r, c) {
  limparPreview();
  const navio = FROTA.find((n) => n.id === navioSelecionado);
  if (!navio) return;
  const celulas = calcularCelulasNavio(r, c, navio.tamanho, orientacaoAtual);
  const valido = celulas && celulas.every((cel) => !meusNavios[cel]);
  const alvo = celulas || [];
  // fora do tabuleiro: pinta só o que cabe
  if (!celulas) {
    for (let i = 0; i < navio.tamanho; i++) {
      const rr = orientacaoAtual === "V" ? r + i : r;
      const cc = orientacaoAtual === "H" ? c + i : c;
      if (rr < TAM_TABULEIRO && cc < TAM_TABULEIRO) alvo.push(`${rr}_${cc}`);
    }
  }
  alvo.forEach((cel) => {
    const b = document.querySelector(`#gridPosicionamento [data-key="${cel}"]`);
    if (b) b.classList.add(valido ? "preview" : "preview-invalido");
  });
}

function renderizarTabuleiroPosicionamento() {
  desenharMar("gridPosicionamento", {
    navios: meusNavios,
    tiros: {},
    mostrar: "todos",
    podeClicar: true,
    aoClicar: clicarPosicionamento,
    aoPassar: mostrarPreview,
    aoSair: limparPreview,
  });
}

let timerErroPos = null;
function mostrarErroPosicionamento(texto) {
  const el = document.getElementById("erroPosicionamento");
  el.textContent = texto;
  el.classList.add("visivel");
  clearTimeout(timerErroPos);
  timerErroPos = setTimeout(() => el.classList.remove("visivel"), 2200);
}

function clicarPosicionamento(r, c) {
  if (!navioSelecionado) {
    mostrarErroPosicionamento("Todos os navios já estão no mar. Toque num navio da lista para mudar de lugar.");
    return;
  }
  const navio = FROTA.find((n) => n.id === navioSelecionado);
  if (!navio || naviosColocados[navio.id]) return;

  const celulas = calcularCelulasNavio(r, c, navio.tamanho, orientacaoAtual);
  if (!celulas || !celulas.every((cel) => !meusNavios[cel])) {
    tocarSom("erro");
    tremerMar("gridPosicionamento");
    mostrarErroPosicionamento(
      !celulas ? `O ${navio.nome} não cabe aí. Tente mais para dentro do mar.` : "Já tem um navio aí!"
    );
    return;
  }

  celulas.forEach((cel) => (meusNavios[cel] = navio.id));
  naviosColocados[navio.id] = celulas;
  tocarSom("colocar");
  renderizarTabuleiroPosicionamento();
  selecionarProximoNavioDisponivel();
}

document.getElementById("btnGirar").addEventListener("click", () => {
  orientacaoAtual = orientacaoAtual === "H" ? "V" : "H";
  atualizarBotaoGirar();
  tocarSom("girar");
});

document.getElementById("btnAleatorio").addEventListener("click", () => {
  FROTA.forEach((navio) => {
    if (naviosColocados[navio.id]) return;
    let colocado = false;
    let tentativas = 0;
    while (!colocado && tentativas < 300) {
      tentativas++;
      const orientacao = Math.random() < 0.5 ? "H" : "V";
      const r = Math.floor(Math.random() * TAM_TABULEIRO);
      const c = Math.floor(Math.random() * TAM_TABULEIRO);
      const celulas = calcularCelulasNavio(r, c, navio.tamanho, orientacao);
      if (celulas && celulas.every((cel) => !meusNavios[cel])) {
        celulas.forEach((cel) => (meusNavios[cel] = navio.id));
        naviosColocados[navio.id] = celulas;
        colocado = true;
      }
    }
  });
  tocarSom("colocar");
  renderizarTabuleiroPosicionamento();
  selecionarProximoNavioDisponivel();
});

function reiniciarPosicionamento() {
  meusNavios = {};
  naviosColocados = {};
  orientacaoAtual = "H";
  atualizarBotaoGirar();
  montarBotoesFrota();
  renderizarTabuleiroPosicionamento();
}

document.getElementById("btnReiniciarPosicionamento").addEventListener("click", reiniciarPosicionamento);

document.getElementById("btnPosPronto").addEventListener("click", () => {
  if (Object.keys(naviosColocados).length < FROTA.length) return;
  if (modoBatalha === "cpu") {
    iniciarBatalhaCpu();
  } else {
    ficarProntoOnline();
  }
});

/* ========================================================================
   MODO CONTRA O COMPUTADOR (o Almirante)
   ======================================================================== */

let naviosCpu = {};
let meusTirosCpu = {}; // tiros que EU dei no tabuleiro do CPU
let tirosDoCpu = {}; // tiros que o CPU deu no MEU tabuleiro
let faseCpu = "posicionando";
let turnoCpu = null;
let partidaCpuId = 0; // invalida jogadas do almirante agendadas para outra partida
let ultimoNoInimigo = null;
let ultimoNoMeu = null;
let vencedorCpu = null;

function iniciarBatalhaCpu() {
  naviosCpu = gerarFrotaAleatoria();
  meusTirosCpu = {};
  tirosDoCpu = {};
  faseCpu = "jogando";
  turnoCpu = "voce";
  vencedorCpu = null;
  ultimoNoInimigo = ultimoNoMeu = null;
  partidaCpuId++;

  areaPosicionamento.style.display = "none";
  areaBatalha.style.display = "block";
  document.getElementById("btnSairSalaBatalha").style.display = "none";
  document.getElementById("btnBatalhaNova").style.display = "none";
  document.getElementById("tituloInimigo").textContent = `Mar da ${nomeBicho()}`;
  mostrarAvisoTiro("");

  exprAlmirante = "neutro";
  renderizarBatalhaCpu();
  almirante("neutro", falaAleatoria("inicio"));
  tocarSom("corneta");
}

function renderizarBatalhaCpu() {
  const fim = faseCpu === "finalizado";
  renderizarDuelo(
    {
      nome: "Você",
      avatar: "eu",
      restantes: navios_restantes(meusNavios, tirosDoCpu),
      vez: !fim && turnoCpu === "voce",
      venceu: vencedorCpu === "voce",
    },
    {
      nome: nomeBicho(),
      avatar: "almirante",
      restantes: navios_restantes(naviosCpu, meusTirosCpu),
      vez: !fim && turnoCpu === "cpu",
      venceu: vencedorCpu === "cpu",
    }
  );

  const podeAtirar = turnoCpu === "voce" && !fim;
  desenharMar("gridInimigo", {
    navios: naviosCpu,
    tiros: meusTirosCpu,
    mostrar: "afundados",
    revelar: fim,
    novo: ultimoNoInimigo,
    podeClicar: podeAtirar,
    aoClicar: atirarCpu,
  });
  desenharMar("gridMeu", { navios: meusNavios, tiros: tirosDoCpu, mostrar: "todos", novo: ultimoNoMeu });
  renderizarStatusFrota("frotaStatusMeu", meusNavios, tirosDoCpu);
  renderizarStatusFrota("frotaStatusInimigo", naviosCpu, meusTirosCpu);

  if (!fim) {
    const elStatus = document.getElementById("statusBatalha");
    elStatus.textContent = turnoCpu === "voce" ? `Sua vez! Toque no mar da ${nomeBicho()} para atirar.` : `A ${nomeBicho()} está mirando...`;
    elStatus.className = "status-msg" + (turnoCpu === "voce" ? " sua-vez" : "");
  }
}

function atirarCpu(r, c) {
  if (turnoCpu !== "voce" || faseCpu === "finalizado") return;
  const key = `${r}_${c}`;
  if (meusTirosCpu[key]) return;

  const antes = idsNaviosAfundados(naviosCpu, meusTirosCpu);
  meusTirosCpu[key] = naviosCpu[key] ? "acerto" : "agua";
  const afundou = idsNaviosAfundados(naviosCpu, meusTirosCpu).find((id) => !antes.includes(id));
  ultimoNoInimigo = key;
  const resultado = meusTirosCpu[key];
  mostrarAvisoTiro(descreverTiro("Você", resultado, afundou), tipoAviso(resultado, afundou));
  somDoTiro(resultado, afundou);

  const totalCpu = Object.keys(naviosCpu).length;
  const acertosCpu = Object.values(meusTirosCpu).filter((v) => v === "acerto").length;
  if (acertosCpu >= totalCpu) {
    return finalizarBatalhaCpu("voce");
  }

  turnoCpu = "cpu";
  renderizarBatalhaCpu();
  if (resultado === "acerto") tremerMar("gridInimigo", !!afundou);
  if (afundou) almirante("assustado", falaAleatoria("voceAfundou", afundou), 1500);
  else if (resultado === "acerto") almirante("bravo", falaAleatoria("voceAcertou"), 1300);
  else almirante("feliz", falaAleatoria("voceErrou"), 700);

  const partida = partidaCpuId;
  setTimeout(() => {
    if (partida === partidaCpuId && modoBatalha === "cpu") jogadaCpuBatalha();
  }, afundou ? 2200 : resultado === "acerto" ? 1900 : 1400);
}

function jogadaCpuBatalha() {
  if (faseCpu !== "jogando" || turnoCpu !== "cpu") return;
  const key = escolherTiroCpu();
  const antes = idsNaviosAfundados(meusNavios, tirosDoCpu);
  tirosDoCpu[key] = meusNavios[key] ? "acerto" : "agua";
  const afundou = idsNaviosAfundados(meusNavios, tirosDoCpu).find((id) => !antes.includes(id));
  ultimoNoMeu = key;
  const resultado = tirosDoCpu[key];
  mostrarAvisoTiro(descreverTiro(`A ${nomeBicho()}`, resultado, afundou), tipoAviso(resultado, afundou));
  somDoTiro(resultado, afundou);

  const totalMeu = Object.keys(meusNavios).length;
  const acertosMeu = Object.values(tirosDoCpu).filter((v) => v === "acerto").length;
  if (acertosMeu >= totalMeu) {
    return finalizarBatalhaCpu("cpu");
  }

  turnoCpu = "voce";
  renderizarBatalhaCpu();
  if (resultado === "acerto") tremerMar("gridMeu", !!afundou);
  if (afundou) almirante("feliz", falaAleatoria("eleAfundou", afundou), 1800);
  else if (resultado === "acerto") almirante("feliz", falaAleatoria("eleAcertou"), 1400);
  else almirante("neutro", falaAleatoria("eleErrou"));
}


function escolherTiroCpu() {
  const afundadas = calcularCelulasAfundadas(meusNavios, tirosDoCpu);
  const dentro = (r, c) => r >= 0 && r < TAM_TABULEIRO && c >= 0 && c < TAM_TABULEIRO;
  const livre = (r, c) => dentro(r, c) && !tirosDoCpu[`${r}_${c}`];
  const acertosAbertos = Object.keys(tirosDoCpu).filter(
    (key) => tirosDoCpu[key] === "acerto" && !afundadas.has(key)
  );
  const temAcerto = (r, c) => acertosAbertos.includes(`${r}_${c}`);

  // 1) Dois acertos vizinhos formam uma linha: continua nas pontas dela.
  const naLinha = [];
  acertosAbertos.forEach((key) => {
    const [r, c] = key.split("_").map(Number);
    [[0, 1], [1, 0]].forEach(([dr, dc]) => {
      if (!temAcerto(r + dr, c + dc)) return;
      let r1 = r, c1 = c;
      while (temAcerto(r1 - dr, c1 - dc)) { r1 -= dr; c1 -= dc; }
      let r2 = r + dr, c2 = c + dc;
      while (temAcerto(r2 + dr, c2 + dc)) { r2 += dr; c2 += dc; }
      if (livre(r1 - dr, c1 - dc)) naLinha.push(`${r1 - dr}_${c1 - dc}`);
      if (livre(r2 + dr, c2 + dc)) naLinha.push(`${r2 + dr}_${c2 + dc}`);
    });
  });
  if (naLinha.length) return naLinha[Math.floor(Math.random() * naLinha.length)];

  // 2) Um acerto solto: tenta os vizinhos.
  const vizinhos = [];
  acertosAbertos.forEach((key) => {
    const [r, c] = key.split("_").map(Number);
    [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([rr, cc]) => {
      if (livre(rr, cc)) vizinhos.push(`${rr}_${cc}`);
    });
  });
  if (vizinhos.length) return vizinhos[Math.floor(Math.random() * vizinhos.length)];

  // 3) Nada em vista: tiro aleatório.
  let key;
  do {
    key = `${Math.floor(Math.random() * TAM_TABULEIRO)}_${Math.floor(Math.random() * TAM_TABULEIRO)}`;
  } while (tirosDoCpu[key]);
  return key;
}


function finalizarBatalhaCpu(vencedor) {
  faseCpu = "finalizado";
  turnoCpu = null;
  vencedorCpu = vencedor;

  const elStatus = document.getElementById("statusBatalha");
  if (vencedor === "voce") {
    elStatus.textContent = `🎉 Você afundou toda a frota da ${nomeBicho()}!`;
    elStatus.className = "status-msg win";
  } else {
    elStatus.textContent = `A ${nomeBicho()} afundou sua frota!`;
    elStatus.className = "status-msg lose";
  }
  document.getElementById("btnBatalhaNova").style.display = "inline-block";
  renderizarBatalhaCpu();
  if (vencedor === "voce") {
    tremerMar("gridInimigo", true);
    almirante("triste", falaAleatoria("voceVenceu"));
    setTimeout(() => som.tocar(som.comuns.vitoria), 700);
  } else {
    tremerMar("gridMeu", true);
    almirante("feliz", falaAleatoria("eleVenceu"));
    setTimeout(() => som.tocar(som.comuns.derrota), 700);
  }
}

/* ========================================================================
   SELETOR DE MODO PRINCIPAL (cpu x online)
   ======================================================================== */

const btnModoCpuBatalha = document.getElementById("btnModoCpuBatalha");
const btnModoOnlineBatalha = document.getElementById("btnModoOnlineBatalha");
const areaOnlineLobby = document.getElementById("areaOnlineLobby");
const areaPosicionamento = document.getElementById("areaPosicionamento");
const areaBatalha = document.getElementById("areaBatalha");

let modoBatalha = "cpu";
let salaAtual = null;
let papelAtual = null; // "A" ou "B" na sala online atual
let ultimoTiroComSom = null; // último tiro online que já tocou som

function irParaModoCpuBatalha() {
  if (modoBatalha === "online") {
    pararDeEscutarConvites(JOGO);
    if (salaAtual) {
      sairDaSala(JOGO, salaAtual.id);
      salaAtual = null;
    }
    areaOnlineLobby.style.display = "none";
  }
  modoBatalha = "cpu";
  btnModoCpuBatalha.classList.add("btn-primary");
  btnModoCpuBatalha.classList.remove("btn-secondary");
  btnModoOnlineBatalha.classList.add("btn-secondary");
  btnModoOnlineBatalha.classList.remove("btn-primary");

  faseCpu = "posicionando";
  partidaCpuId++;
  esconderAlmirante();
  reiniciarPosicionamento();
  areaBatalha.style.display = "none";
  areaPosicionamento.style.display = "block";
  document.getElementById("falaPosicionamento").style.display = "";
  document.getElementById("escolhaBicho").style.display = "";
  document.getElementById("painelEsperaPosicionamento").style.display = "none";
  document.getElementById("gridPosicionamento").style.pointerEvents = "auto";
}

function irParaModoOnlineBatalha() {
  // o Almirante é só do modo contra o computador: cancela a jogada dele e some
  partidaCpuId++;
  faseCpu = "posicionando";
  esconderAlmirante();
  document.getElementById("falaPosicionamento").style.display = "none";
  document.getElementById("escolhaBicho").style.display = "none";
  if (modoBatalha !== "online") {
    areaPosicionamento.style.display = "none";
    areaBatalha.style.display = "none";
    montarSelectOponentes();
    escutarConvites(JOGO, renderizarConvites);
  }
  modoBatalha = "online";
  btnModoOnlineBatalha.classList.add("btn-primary");
  btnModoOnlineBatalha.classList.remove("btn-secondary");
  btnModoCpuBatalha.classList.add("btn-secondary");
  btnModoCpuBatalha.classList.remove("btn-primary");

  if (!salaAtual) {
    const salaSalva = lerSalaLocal(JOGO);
    if (salaSalva) {
      salaAtual = { id: salaSalva };
      reiniciarPosicionamento();
      escutarSala(salaSalva);
    }
  }

  areaOnlineLobby.style.display = salaAtual ? "none" : "block";
}

btnModoCpuBatalha.addEventListener("click", irParaModoCpuBatalha);
btnModoOnlineBatalha.addEventListener("click", irParaModoOnlineBatalha);

/* ========================================================================
   MODO ONLINE (1 x 1)
   ======================================================================== */

function montarSelectOponentes() {
  const sel = document.getElementById("selecionarOponente");
  sel.innerHTML = "";
  outrosNomes().forEach((nome) => {
    const opt = document.createElement("option");
    opt.value = nome;
    opt.textContent = nome;
    sel.appendChild(opt);
  });
}

function renderizarConvites(convites) {
  const painel = document.getElementById("painelConvitesRecebidos");
  const lista = document.getElementById("listaConvites");
  const ids = Object.keys(convites);
  painel.style.display = ids.length ? "block" : "none";
  lista.innerHTML = "";

  ids.forEach((id) => {
    const c = convites[id];
    const div = document.createElement("div");
    div.className = "convite-item";

    const texto = document.createElement("span");
    texto.textContent = `${c.de} te chamou para jogar Batalha Naval`;

    const acoes = document.createElement("div");
    acoes.className = "convite-acoes";

    const btnAceitar = document.createElement("button");
    btnAceitar.className = "btn btn-primary";
    btnAceitar.textContent = "Aceitar";
    btnAceitar.addEventListener("click", () => aceitarConvite(id, c.salaId));

    const btnRecusar = document.createElement("button");
    btnRecusar.className = "btn btn-secondary";
    btnRecusar.textContent = "Recusar";
    btnRecusar.addEventListener("click", () => recusarConvite(JOGO, id, c.salaId));

    acoes.appendChild(btnAceitar);
    acoes.appendChild(btnRecusar);
    div.appendChild(texto);
    div.appendChild(acoes);
    lista.appendChild(div);
  });
}

document.getElementById("btnConvidar").addEventListener("click", () => {
  const oponente = document.getElementById("selecionarOponente").value;
  if (!oponente) return;
  const eu = getUser();

  const dadosIniciais = {
    criadoPor: eu,
    jogadores: { A: eu, B: oponente },
    fase: "posicionando",
    navios: {},
    prontos: { A: false, B: false },
    tiros: {},
    vez: "A",
    vencedor: "",
    placar: { [eu]: 0, [oponente]: 0 },
    status: "aguardando",
    criadoEm: firebase.database.ServerValue.TIMESTAMP,
  };

  criarSalaEConvidar(JOGO, oponente, dadosIniciais, (salaId) => {
    salaAtual = { id: salaId };
    reiniciarPosicionamento();
    escutarSala(salaId);
  });
});

function aceitarConvite(conviteId, salaId) {
  removerConvite(JOGO, conviteId);
  refSala(JOGO, salaId)
    .update({ status: "jogando" })
    .then(() => {
      salaAtual = { id: salaId };
      reiniciarPosicionamento();
      escutarSala(salaId);
    });
}

function escutarSala(salaId) {
  salvarSalaLocal(JOGO, salaId);
  refSala(JOGO, salaId).on("value", (snap) => {
    const sala = snap.val();
    if (!sala) {
      salaAtual = null;
      papelAtual = null;
      limparSalaLocal(JOGO);
      areaPosicionamento.style.display = "none";
      areaBatalha.style.display = "none";
      areaOnlineLobby.style.display = "block";
      document.getElementById("painelAguardando").style.display = "none";
      return;
    }
    renderizarSalaBatalha(sala);
  });
}

function renderizarSalaBatalha(sala) {
  const eu = getUser();

  if (sala.status === "aguardando") {
    areaOnlineLobby.style.display = "block";
    areaPosicionamento.style.display = "none";
    areaBatalha.style.display = "none";
    document.getElementById("painelAguardando").style.display = "block";
    document.getElementById("textoAguardando").textContent = `Aguardando ${sala.jogadores.B} aceitar...`;
    return;
  }

  areaOnlineLobby.style.display = "none";
  papelAtual = sala.jogadores.A === eu ? "A" : "B";
  const papelInimigo = papelAtual === "A" ? "B" : "A";
  const prontos = sala.prontos || {};

  if (sala.fase === "posicionando") {
    areaPosicionamento.style.display = "block";
    areaBatalha.style.display = "none";

    const painelEspera = document.getElementById("painelEsperaPosicionamento");
    const grid = document.getElementById("gridPosicionamento");
    if (prontos[papelAtual]) {
      painelEspera.style.display = "block";
      painelEspera.textContent = `Aguardando ${sala.jogadores[papelInimigo]} terminar de posicionar os navios...`;
      grid.style.pointerEvents = "none";
    } else {
      painelEspera.style.display = "none";
      grid.style.pointerEvents = "auto";
    }

    if (prontos.A && prontos.B) {
      refSala(JOGO, salaAtual.id).update({ fase: "jogando" });
    }
    return;
  }

  areaPosicionamento.style.display = "none";
  areaBatalha.style.display = "block";

  const navios = sala.navios || {};
  const tiros = sala.tiros || {};
  const meusNaviosSala = navios[papelAtual] || {};
  const naviosInimigoSala = navios[papelInimigo] || {};
  const meusTirosSala = tiros[papelAtual] || {};
  const tirosInimigoSala = tiros[papelInimigo] || {};

  document.getElementById("btnSairSalaBatalha").style.display = "inline-block";
  document.getElementById("falaAlmirante").style.display = "none";
  const nomeInimigo = sala.jogadores[papelInimigo];
  document.getElementById("tituloInimigo").textContent = "Mar de " + nomeInimigo;

  const placar = sala.placar || {};
  const meuNome = sala.jogadores[papelAtual];
  renderizarDuelo(
    {
      nome: meuNome + " (você)",
      avatar: "eu",
      restantes: navios_restantes(meusNaviosSala, tirosInimigoSala),
      vez: !sala.vencedor && sala.vez === papelAtual,
      venceu: sala.vencedor === papelAtual,
    },
    {
      nome: nomeInimigo,
      avatar: "outro",
      restantes: navios_restantes(naviosInimigoSala, meusTirosSala),
      vez: !sala.vencedor && sala.vez === papelInimigo,
      venceu: sala.vencedor === papelInimigo,
    },
    `Placar <b>${placar[meuNome] || 0} × ${placar[nomeInimigo] || 0}</b>`
  );

  const elStatus = document.getElementById("statusBatalha");
  const btnNova = document.getElementById("btnBatalhaNova");

  if (sala.vencedor) {
    const nomeVencedor = sala.jogadores[sala.vencedor];
    const souVencedor = sala.vencedor === papelAtual;
    elStatus.textContent = souVencedor ? "🎉 Você venceu!" : `${nomeVencedor} venceu!`;
    elStatus.className = souVencedor ? "status-msg win" : "status-msg lose";
    btnNova.style.display = "inline-block";
  } else {
    const minhaVez = sala.vez === papelAtual;
    elStatus.textContent = minhaVez
      ? `Sua vez! Toque no mar de ${nomeInimigo} para atirar.`
      : `Vez de ${sala.jogadores[sala.vez]}...`;
    elStatus.className = "status-msg" + (minhaVez ? " sua-vez" : "");
    btnNova.style.display = "none";
  }

  const ultimo = sala.ultimoTiro;
  const keyUltimo = ultimo && ultimo.key;
  const podeAtirar = sala.vez === papelAtual && !sala.vencedor;
  desenharMar("gridInimigo", {
    navios: naviosInimigoSala,
    tiros: meusTirosSala,
    mostrar: "afundados",
    revelar: !!sala.vencedor,
    novo: ultimo && ultimo.papel === papelAtual ? keyUltimo : null,
    podeClicar: podeAtirar,
    aoClicar: atirarOnline,
  });
  desenharMar("gridMeu", {
    navios: meusNaviosSala,
    tiros: tirosInimigoSala,
    mostrar: "todos",
    novo: ultimo && ultimo.papel === papelInimigo ? keyUltimo : null,
  });
  renderizarStatusFrota("frotaStatusMeu", meusNaviosSala, tirosInimigoSala);
  renderizarStatusFrota("frotaStatusInimigo", naviosInimigoSala, meusTirosSala);

  if (ultimo && ultimo.papel) {
    const quem = ultimo.papel === papelAtual ? "Você" : sala.jogadores[ultimo.papel];
    mostrarAvisoTiro(descreverTiro(quem, ultimo.resultado, ultimo.afundou), tipoAviso(ultimo.resultado, ultimo.afundouAlgum));
    // Toca o som só quando chega um tiro novo (não ao abrir a página).
    const idTiro = `${salaAtual.id}:${ultimo.n || 0}`;
    if (ultimoTiroComSom !== null && idTiro !== ultimoTiroComSom) {
      somDoTiro(ultimo.resultado, ultimo.afundou || ultimo.afundouAlgum);
      if (ultimo.resultado === "acerto") tremerMar(ultimo.papel === papelAtual ? "gridInimigo" : "gridMeu", ultimo.afundouAlgum);
      if (sala.vencedor) setTimeout(() => som.tocar(sala.vencedor === papelAtual ? som.comuns.vitoria : som.comuns.derrota), 700);
    }
    ultimoTiroComSom = idTiro;
  } else {
    mostrarAvisoTiro("");
    if (salaAtual) ultimoTiroComSom = `${salaAtual.id}:0`; // partida nova: o 1º tiro já toca
  }
}

function ficarProntoOnline() {
  if (!salaAtual || !papelAtual) return;
  refSala(JOGO, salaAtual.id).update({
    [`navios/${papelAtual}`]: meusNavios,
    [`prontos/${papelAtual}`]: true,
  });
}

function atirarOnline(r, c) {
  if (!salaAtual) return;
  const key = `${r}_${c}`;
  const salaRef = refSala(JOGO, salaAtual.id);

  salaRef.once("value").then((snap) => {
    const sala = snap.val();
    if (!sala || sala.fase !== "jogando" || sala.vencedor) return;
    const eu = getUser();
    const meuPapel = sala.jogadores.A === eu ? "A" : "B";
    if (sala.vez !== meuPapel) return;

    const tiros = (sala.tiros && sala.tiros[meuPapel]) || {};
    if (tiros[key]) return;

    const papelInimigo = meuPapel === "A" ? "B" : "A";
    const naviosInimigo = (sala.navios && sala.navios[papelInimigo]) || {};
    const antes = idsNaviosAfundados(naviosInimigo, tiros);
    tiros[key] = naviosInimigo[key] ? "acerto" : "agua";
    const afundou = idsNaviosAfundados(naviosInimigo, tiros).find((id) => !antes.includes(id));

    const totalNavios = Object.keys(naviosInimigo).length;
    const totalAcertos = Object.values(tiros).filter((v) => v === "acerto").length;
    const venceu = totalNavios > 0 && totalAcertos >= totalNavios;

    const atualizacoes = {
      [`tiros/${meuPapel}`]: tiros,
      ultimoTiro: {
        papel: meuPapel,
        resultado: tiros[key],
        afundou: afundou && !afundou.startsWith("_") ? afundou : "",
        afundouAlgum: !!afundou,
        key,
        n: ((sala.ultimoTiro && sala.ultimoTiro.n) || 0) + 1,
      },
    };
    if (venceu) {
      atualizacoes.vencedor = meuPapel;
      atualizacoes.fase = "finalizado";
    } else {
      atualizacoes.vez = papelInimigo;
    }

    salaRef.update(atualizacoes).then(() => {
      if (venceu) {
        const nomeVencedor = sala.jogadores[meuPapel];
        salaRef.child(`placar/${nomeVencedor}`).transaction((v) => (v || 0) + 1);
      }
    });
  });
}

document.getElementById("btnBatalhaNova").addEventListener("click", () => {
  if (modoBatalha === "cpu") {
    faseCpu = "posicionando";
    partidaCpuId++;
    esconderAlmirante();
    reiniciarPosicionamento();
    areaBatalha.style.display = "none";
    areaPosicionamento.style.display = "block";
    return;
  }

  if (!salaAtual) return;
  reiniciarPosicionamento();
  refSala(JOGO, salaAtual.id).update({
    fase: "posicionando",
    navios: {},
    prontos: { A: false, B: false },
    tiros: {},
    ultimoTiro: null,
    vencedor: "",
    vez: "A",
  });
});

function sairDaSalaBatalhaClique() {
  if (salaAtual) sairDaSala(JOGO, salaAtual.id);
  salaAtual = null;
  papelAtual = null;
  areaPosicionamento.style.display = "none";
  areaBatalha.style.display = "none";
  areaOnlineLobby.style.display = "block";
  document.getElementById("painelAguardando").style.display = "none";
}

document.getElementById("btnSairSalaBatalha").addEventListener("click", sairDaSalaBatalhaClique);
document.getElementById("btnCancelarConvite").addEventListener("click", sairDaSalaBatalhaClique);

/* ========================================================================
   INÍCIO
   ======================================================================== */

montarBotoesFrota();
renderizarTabuleiroPosicionamento();

if (lerSalaLocal(JOGO)) {
  irParaModoOnlineBatalha();
} else {
  irParaModoCpuBatalha();
  refConvitesDe(JOGO, getUser())
    .once("value")
    .then((snap) => {
      if (snap.exists()) irParaModoOnlineBatalha();
    });
}

// escolha da adversária (só no modo contra o computador, antes da batalha)
function atualizarBichoPosicionamento() {
  const mini = document.querySelector("#falaPosicionamento .almirante-mini");
  if (mini) mini.src = imgBicho(bichoEscolhido(), "feliz", "marujo");
}
montarEscolhaBicho(document.getElementById("escolhaBicho"), "Jogar contra", atualizarBichoPosicionamento, "marujo");
atualizarBichoPosicionamento();
