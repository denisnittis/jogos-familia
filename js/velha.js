const JOGO = "velha";

const LINHAS_VENCEDORAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

/* ========================================================================
   PEÇAS, ROBÔ E SONS
   ======================================================================== */

// X e O desenhados em SVG; a peça nova aparece "sendo desenhada".
const PECA_X =
  '<svg class="peca peca-x" viewBox="0 0 100 100" aria-hidden="true"><path d="M27 27L73 73"/><path d="M73 27L27 73"/></svg>';
const PECA_O =
  '<svg class="peca peca-o" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="25"/></svg>';
const NOME_PECA = { X: "xis", O: "bola" };

// A adversária (Agnes, Cícera ou Pitty, desenhadas no Google Flow) muda de cara conforme o jogo.
const EXPRESSOES_ROBO = ["neutro", "pensando", "feliz", "triste", "surpreso", "bravo"];
let timerRobo = null;
function rostoRobo(expressao, duracaoMs) {
  const img = document.querySelector("#avatarO .robo");
  if (!img) return;
  const mudou = img.dataset.expr !== expressao;
  img.dataset.expr = expressao;
  img.src = imgBicho(bichoEscolhido(), expressao);
  if (mudou && expressao !== "neutro") {
    img.classList.remove("reage");
    void img.offsetWidth; // reinicia a animação
    img.classList.add("reage");
  }
  img.alt = nomeBicho() + " " + expressao;
  clearTimeout(timerRobo);
  if (duracaoMs) timerRobo = setTimeout(() => rostoRobo(jogadorAtual === "O" && !fimDeJogoLocal ? "pensando" : "neutro"), duracaoMs);
}
// pré-carrega as caras para não piscar na troca
preCarregarBicho(bichoEscolhido());

const som = criarSons("velha-som", "btnSom");
function somPeca(valor) {
  som.tocar((c, t) => {
    if (valor === "X") {
      som.nota(c, t, 0.12, "triangle", 740, 0.3, 980);
      som.nota(c, t + 0.06, 0.14, "triangle", 980, 0.22, 740);
    } else {
      som.nota(c, t, 0.22, "sine", 520, 0.4, 660);
      som.nota(c, t, 0.22, "triangle", 1040, 0.08);
    }
  });
}

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// Preenche as 9 casas de um tabuleiro. "nova" é a casa da última jogada (anima).
function desenharCasas(el, valorDe, nova, linha, podeJogar, aoJogar) {
  el.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const valor = valorDe(i);
    const btn = document.createElement("button");
    btn.className = "velha-cel";
    if (valor) btn.classList.add(valor === "X" ? "simbolo-x" : "simbolo-o");
    if (valor && i === nova) btn.classList.add("nova");
    if (linha && linha.includes(i)) btn.classList.add("vencedora");
    btn.innerHTML = valor === "X" ? PECA_X : valor === "O" ? PECA_O : "";
    btn.setAttribute("aria-label", valor ? NOME_PECA[valor] : "casa vazia " + (i + 1));
    btn.disabled = !!valor || !podeJogar;
    if (!valor && podeJogar) btn.addEventListener("click", () => aoJogar(i));
    el.appendChild(btn);
  }
}

// Risco por cima das 3 casas vencedoras.
function desenharLinhaVitoria(svg, linha, vencedor) {
  if (!linha) {
    svg.innerHTML = "";
    svg.dataset.linha = "";
    return;
  }
  const chave = linha.join("");
  if (svg.dataset.linha === chave) return;
  svg.dataset.linha = chave;
  const centro = (i) => [(i % 3) * 110 + 50, Math.floor(i / 3) * 110 + 50];
  let [x1, y1] = centro(linha[0]);
  let [x2, y2] = centro(linha[2]);
  const dx = (x2 - x1) * 0.14;
  const dy = (y2 - y1) * 0.14;
  x1 -= dx; y1 -= dy; x2 += dx; y2 += dy;
  svg.innerHTML =
    '<line class="risco ' + (vencedor === "X" ? "risco-x" : "risco-o") + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
}

function htmlAvatar(simbolo) {
  return simbolo === "X" ? PECA_X : PECA_O;
}

/* ========================================================================
   MODOS LOCAL (2 jogadores no mesmo aparelho) e CONTRA O COMPUTADOR
   ======================================================================== */

let tabuleiro = Array(9).fill(null);
let jogadorAtual = "X";
let modoCpu = false;
let fimDeJogoLocal = false;
let placarLocal = { X: 0, O: 0, empate: 0 };
let quemComecaLocal = "X"; // alterna a cada partida
let partidaLocalId = 0; // invalida jogadas do computador agendadas para uma partida que já acabou
let nivelCpu = lerNivelSalvo();
let ultimaJogadaLocal = -1;

const elBoard = document.getElementById("board");
const elStatus = document.getElementById("status");
const btnNovo = document.getElementById("btnNovo");

function lerNivelSalvo() {
  try {
    const nivel = localStorage.getItem("velha-nivel");
    return ["facil", "medio", "impossivel"].includes(nivel) ? nivel : "medio";
  } catch (e) {
    return "medio";
  }
}

function montarTabuleiro() {
  const linha = fimDeJogoLocal ? linhaVencedora(tabuleiro) : null;
  const vezDoCpu = modoCpu && jogadorAtual === "O";
  desenharCasas(
    elBoard,
    (i) => tabuleiro[i],
    ultimaJogadaLocal,
    linha,
    !fimDeJogoLocal && !vezDoCpu,
    (i) => {
      if (modoCpu && jogadorAtual === "O") return; // vez do computador
      jogarLocal(i);
    }
  );
  desenharLinhaVitoria(document.getElementById("linhaLocal"), linha, linha ? tabuleiro[linha[0]] : null);
  // destaca de quem é a vez (ou quem ganhou)
  const vencedor = linha ? tabuleiro[linha[0]] : null;
  ["X", "O"].forEach((simbolo) => {
    const card = document.getElementById("card" + simbolo);
    card.classList.toggle("vez", !fimDeJogoLocal && jogadorAtual === simbolo);
    card.classList.toggle("venceu", vencedor === simbolo);
  });
}

function jogarLocal(indice) {
  if (fimDeJogoLocal || tabuleiro[indice]) return;

  // o jogador tirou do robô uma vitória certa? o robô fica bravo
  const bloqueouRobo = modoCpu && jogadorAtual === "X" && encontrarJogadaDecisiva("O") === indice;

  tabuleiro[indice] = jogadorAtual;
  ultimaJogadaLocal = indice;
  somPeca(jogadorAtual);

  const vencedor = checarVencedorArray(tabuleiro);
  if (vencedor) {
    return finalizarLocal(vencedor);
  }
  if (tabuleiro.every((c) => c)) {
    return finalizarLocal("empate");
  }

  jogadorAtual = jogadorAtual === "X" ? "O" : "X";
  montarTabuleiro();
  atualizarStatusLocal();
  if (modoCpu) {
    if (bloqueouRobo) rostoRobo("bravo", 1300);
    else rostoRobo(jogadorAtual === "O" ? "pensando" : "neutro");
  }
  agendarCpuSeForAVez();
}

function agendarCpuSeForAVez() {
  if (modoCpu && jogadorAtual === "O" && !fimDeJogoLocal) {
    const partida = partidaLocalId;
    setTimeout(() => {
      if (partida === partidaLocalId) jogadaCpu();
    }, 700);
  }
}

function jogadaCpu() {
  if (fimDeJogoLocal || jogadorAtual !== "O") return;
  const indice = escolherJogadaCpu();
  if (indice !== -1) jogarLocal(indice);
}

function casasLivres(t) {
  return t.map((v, i) => (v ? null : i)).filter((i) => i !== null);
}

function sortear(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

function escolherJogadaCpu() {
  if (nivelCpu === "facil") {
    // Fácil: na maioria das vezes joga em qualquer lugar; às vezes aproveita
    // uma vitória óbvia.
    const vitoria = encontrarJogadaDecisiva("O");
    if (vitoria !== -1 && Math.random() < 0.5) return vitoria;
    const livres = casasLivres(tabuleiro);
    return livres.length ? sortear(livres) : -1;
  }
  if (nivelCpu === "impossivel") {
    return melhorJogadaMinimax();
  }
  return jogadaMedia();
}

// Médio: ganha se puder, bloqueia se precisar, senão centro e cantos.
function jogadaMedia() {
  let jogada = encontrarJogadaDecisiva("O");
  if (jogada !== -1) return jogada;

  jogada = encontrarJogadaDecisiva("X");
  if (jogada !== -1) return jogada;

  if (!tabuleiro[4]) return 4;

  const cantos = [0, 2, 6, 8].filter((i) => !tabuleiro[i]);
  if (cantos.length) return sortear(cantos);

  const livres = casasLivres(tabuleiro);
  return livres.length ? sortear(livres) : -1;
}

// Impossível: minimax completo (o tabuleiro é pequeno, dá pra olhar tudo).
// Entre jogadas igualmente boas, sorteia uma, pra não ficar sempre igual.
function melhorJogadaMinimax() {
  const t = tabuleiro.slice();
  let melhorNota = -Infinity;
  let melhores = [];
  casasLivres(t).forEach((i) => {
    t[i] = "O";
    const nota = minimax(t, "X", 1);
    t[i] = null;
    if (nota > melhorNota) {
      melhorNota = nota;
      melhores = [i];
    } else if (nota === melhorNota) {
      melhores.push(i);
    }
  });
  return melhores.length ? sortear(melhores) : -1;
}

function minimax(t, vez, profundidade) {
  const vencedor = checarVencedorArray(t);
  if (vencedor === "O") return 10 - profundidade;
  if (vencedor === "X") return profundidade - 10;
  const livres = casasLivres(t);
  if (!livres.length) return 0;

  let melhor = vez === "O" ? -Infinity : Infinity;
  livres.forEach((i) => {
    t[i] = vez;
    const nota = minimax(t, vez === "O" ? "X" : "O", profundidade + 1);
    t[i] = null;
    melhor = vez === "O" ? Math.max(melhor, nota) : Math.min(melhor, nota);
  });
  return melhor;
}

function encontrarJogadaDecisiva(jogador) {
  for (const linha of LINHAS_VENCEDORAS) {
    const valores = linha.map((i) => tabuleiro[i]);
    const vazios = linha.filter((i) => !tabuleiro[i]);
    const ocupadasPeloJogador = valores.filter((v) => v === jogador).length;
    if (ocupadasPeloJogador === 2 && vazios.length === 1) {
      return vazios[0];
    }
  }
  return -1;
}

function linhaVencedora(t) {
  for (const linha of LINHAS_VENCEDORAS) {
    const [a, b, c] = linha;
    if (t[a] && t[a] === t[b] && t[a] === t[c]) {
      return linha;
    }
  }
  return null;
}

function checarVencedorArray(t) {
  const linha = linhaVencedora(t);
  return linha ? t[linha[0]] : null;
}

function finalizarLocal(resultado) {
  fimDeJogoLocal = true;
  montarTabuleiro();
  if (resultado === "empate") {
    placarLocal.empate++;
    elStatus.textContent = "Deu velha! Empate.";
    elStatus.className = "status-msg empate";
    som.tocar(som.comuns.empate);
    if (modoCpu) rostoRobo("surpreso");
  } else {
    placarLocal[resultado]++;
    if (modoCpu) {
      const voceGanhou = resultado === "X";
      elStatus.textContent = voceGanhou ? `🎉 Você venceu a ${nomeBicho()}!` : `🐾 A ${nomeBicho()} venceu!`;
      elStatus.className = "status-msg " + (voceGanhou ? "win" : "lose");
      som.tocar(voceGanhou ? som.comuns.vitoria : som.comuns.derrota);
      rostoRobo(voceGanhou ? "triste" : "feliz");
    } else {
      elStatus.textContent = `🎉 ${resultado === "X" ? "Xis" : "Bola"} venceu!`;
      elStatus.className = "status-msg win";
      som.tocar(som.comuns.vitoria);
    }
  }
  atualizarPlacarLocal();
}

function atualizarStatusLocal() {
  if (fimDeJogoLocal) return;
  elStatus.className = "status-msg";
  if (modoCpu) {
    elStatus.textContent = jogadorAtual === "X" ? "Sua vez!" : `A ${nomeBicho()} está pensando...`;
  } else {
    elStatus.textContent = `Vez do ${jogadorAtual === "X" ? "Xis" : "Bola"}`;
  }
}

function atualizarPlacarLocal() {
  document.getElementById("placarX").textContent = placarLocal.X;
  document.getElementById("placarO").textContent = placarLocal.O;
  document.getElementById("placarEmpate").textContent = placarLocal.empate;
}

function novaPartidaLocal() {
  partidaLocalId++;
  ultimaJogadaLocal = -1;
  tabuleiro = Array(9).fill(null);
  jogadorAtual = quemComecaLocal;
  quemComecaLocal = quemComecaLocal === "X" ? "O" : "X";
  fimDeJogoLocal = false;
  montarTabuleiro();
  atualizarStatusLocal();
  if (modoCpu) rostoRobo(jogadorAtual === "O" ? "pensando" : "neutro");
  agendarCpuSeForAVez();
}

function definirModoLocal(cpu) {
  modoCpu = cpu;
  btnModoCpu.classList.toggle("btn-primary", cpu);
  btnModoCpu.classList.toggle("btn-secondary", !cpu);
  btnModo2p.classList.toggle("btn-primary", !cpu);
  btnModo2p.classList.toggle("btn-secondary", cpu);
  document.getElementById("nivelCpu").style.display = cpu ? "flex" : "none";
  document.getElementById("rotuloPlacarX").textContent = cpu ? "Você" : "Xis";
  document.getElementById("rotuloPlacarO").textContent = cpu ? nomeBicho() : "Bola";
  document.getElementById("avatarX").innerHTML = htmlAvatar("X");
  document.getElementById("avatarO").innerHTML = cpu
    ? `<img class="robo" src="${imgBicho(bichoEscolhido(), "neutro")}" alt="${nomeBicho()}" /><span class="mini-peca">${PECA_O}</span>`
    : htmlAvatar("O");
  document.getElementById("escolhaBicho").style.display = cpu ? "" : "none";
  document.getElementById("cardO").classList.toggle("com-robo", cpu);
  placarLocal = { X: 0, O: 0, empate: 0 };
  atualizarPlacarLocal();
  quemComecaLocal = "X";
  novaPartidaLocal();
}

function definirNivelCpu(nivel) {
  nivelCpu = nivel;
  try {
    localStorage.setItem("velha-nivel", nivel);
  } catch (e) {}
  document.querySelectorAll("#nivelCpu button").forEach((b) => {
    b.classList.toggle("selecionado", b.dataset.nivel === nivel);
  });
  // placar novo para o nível novo
  placarLocal = { X: 0, O: 0, empate: 0 };
  atualizarPlacarLocal();
  quemComecaLocal = "X";
  novaPartidaLocal();
}

// trocar de adversária no meio do placar só troca a cara e o nome
montarEscolhaBicho(document.getElementById("escolhaBicho"), "Jogar contra", () => {
  if (!modoCpu) return;
  document.getElementById("rotuloPlacarO").textContent = nomeBicho();
  rostoRobo(jogadorAtual === "O" && !fimDeJogoLocal ? "pensando" : "feliz", jogadorAtual === "O" ? 0 : 1200);
  atualizarStatusLocal();
});

document.querySelectorAll("#nivelCpu button").forEach((b) => {
  b.classList.toggle("selecionado", b.dataset.nivel === nivelCpu);
  b.addEventListener("click", () => definirNivelCpu(b.dataset.nivel));
});

btnNovo.addEventListener("click", novaPartidaLocal);

/* ========================================================================
   SELETOR DE MODO PRINCIPAL (local/cpu x online)
   ======================================================================== */

const btnModo2p = document.getElementById("btnModo2p");
const btnModoCpu = document.getElementById("btnModoCpu");
const btnModoOnline = document.getElementById("btnModoOnline");
const areaLocal = document.getElementById("areaLocal");
const areaOnlineLobby = document.getElementById("areaOnlineLobby");
const areaOnlineJogo = document.getElementById("areaOnlineJogo");

let modoPrincipal = "local";
let salaAtual = null;

function irParaModoLocal(cpu) {
  if (modoPrincipal === "online") {
    pararDeEscutarConvites(JOGO);
    if (salaAtual) {
      sairDaSala(JOGO, salaAtual.id);
      salaAtual = null;
    }
    areaOnlineLobby.style.display = "none";
    areaOnlineJogo.style.display = "none";
  }
  modoPrincipal = "local";
  areaLocal.style.display = "block";
  btnModoOnline.classList.remove("btn-primary");
  btnModoOnline.classList.add("btn-secondary");
  definirModoLocal(cpu);
}

function irParaModoOnline() {
  if (modoPrincipal !== "online") {
    // cancela uma jogada do robô que estivesse agendada (som e rosto não vazam para o online)
    partidaLocalId++;
    clearTimeout(timerRobo);
    areaLocal.style.display = "none";
    montarSelectOponentes();
    escutarConvites(JOGO, renderizarConvites);
  }
  modoPrincipal = "online";
  btnModo2p.classList.remove("btn-primary");
  btnModo2p.classList.add("btn-secondary");
  btnModoCpu.classList.remove("btn-primary");
  btnModoCpu.classList.add("btn-secondary");
  btnModoOnline.classList.remove("btn-secondary");
  btnModoOnline.classList.add("btn-primary");

  if (!salaAtual) {
    const salaSalva = lerSalaLocal(JOGO);
    if (salaSalva) {
      salaAtual = { id: salaSalva };
      escutarSala(salaSalva);
    }
  }

  areaOnlineLobby.style.display = salaAtual ? "none" : "block";
  areaOnlineJogo.style.display = salaAtual ? "block" : "none";
}

btnModo2p.addEventListener("click", () => irParaModoLocal(false));
btnModoCpu.addEventListener("click", () => irParaModoLocal(true));
btnModoOnline.addEventListener("click", irParaModoOnline);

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
    texto.textContent = `${c.de} te chamou para jogar Jogo da Velha`;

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
    jogadores: { X: eu, O: oponente },
    tabuleiro: {},
    vez: "X",
    comecou: "X",
    vencedor: "",
    placar: { [eu]: 0, [oponente]: 0, empates: 0 },
    status: "aguardando",
    criadoEm: firebase.database.ServerValue.TIMESTAMP,
  };

  criarSalaEConvidar(JOGO, oponente, dadosIniciais, (salaId) => {
    salaAtual = { id: salaId };
    escutarSala(salaId);
  });
});

function aceitarConvite(conviteId, salaId) {
  removerConvite(JOGO, conviteId);
  refSala(JOGO, salaId)
    .update({ status: "jogando" })
    .then(() => {
      salaAtual = { id: salaId };
      escutarSala(salaId);
    });
}

function escutarSala(salaId) {
  salvarSalaLocal(JOGO, salaId);
  refSala(JOGO, salaId).on("value", (snap) => {
    const sala = snap.val();
    if (!sala) {
      salaAtual = null;
      limparSalaLocal(JOGO);
      areaOnlineJogo.style.display = "none";
      areaOnlineLobby.style.display = "block";
      document.getElementById("painelAguardando").style.display = "none";
      return;
    }
    renderizarSalaVelha(sala);
  });
}

function renderizarSalaVelha(sala) {
  const eu = getUser();

  if (sala.status === "aguardando") {
    areaOnlineLobby.style.display = "block";
    areaOnlineJogo.style.display = "none";
    document.getElementById("painelAguardando").style.display = "block";
    document.getElementById("textoAguardando").textContent =
      `Aguardando ${sala.jogadores.O} aceitar...`;
    return;
  }

  areaOnlineLobby.style.display = "none";
  areaOnlineJogo.style.display = "block";

  const meuSimbolo = sala.jogadores.X === eu ? "X" : "O";

  const placar = sala.placar || {};
  const vencedorSala = sala.vencedor === "X" || sala.vencedor === "O" ? sala.vencedor : null;
  const cardOnline = (simbolo) => {
    const nome = sala.jogadores[simbolo];
    const classes = ["duelo-jogador", "lado-" + simbolo.toLowerCase()];
    if (!sala.vencedor && sala.vez === simbolo) classes.push("vez");
    if (vencedorSala === simbolo) classes.push("venceu");
    return (
      '<div class="' + classes.join(" ") + '"><div class="duelo-avatar">' + htmlAvatar(simbolo) + "</div>" +
      '<div class="duelo-nome">' + escaparHtml(nome) + (simbolo === meuSimbolo ? " (você)" : "") + "</div>" +
      '<div class="duelo-pontos">' + (placar[nome] || 0) + "</div></div>"
    );
  };
  document.getElementById("dueloOnline").innerHTML =
    cardOnline("X") +
    '<div class="duelo-meio"><span class="duelo-vs">VS</span><span class="duelo-empates"><b>' +
    (placar.empates || 0) + "</b> empates</span></div>" +
    cardOnline("O");
  tocarSomOnline(sala, meuSimbolo);

  const elStatusOnline = document.getElementById("statusOnline");
  const btnNovaOnline = document.getElementById("btnNovaOnline");

  if (sala.vencedor === "empate") {
    elStatusOnline.textContent = "Deu velha! Empate.";
    elStatusOnline.className = "status-msg empate";
    btnNovaOnline.style.display = "inline-block";
  } else if (sala.vencedor === "X" || sala.vencedor === "O") {
    const nomeVencedor = sala.jogadores[sala.vencedor];
    const souVencedor = nomeVencedor === eu;
    elStatusOnline.textContent = souVencedor ? "🎉 Você venceu!" : `😢 ${nomeVencedor} venceu!`;
    elStatusOnline.className = souVencedor ? "status-msg win" : "status-msg lose";
    btnNovaOnline.style.display = "inline-block";
  } else {
    const minhaVez = sala.vez === meuSimbolo;
    elStatusOnline.textContent = minhaVez ? "Sua vez!" : `Vez de ${sala.jogadores[sala.vez]}...`;
    elStatusOnline.className = "status-msg";
    btnNovaOnline.style.display = "none";
  }

  renderizarBoardOnline(sala, meuSimbolo);
}

// Toca o som do que mudou desde a última vez que a sala foi desenhada.
let ultimoTabOnline = null;
let ultimaJogadaOnline = -1;
function tocarSomOnline(sala, meuSimbolo) {
  const tab = sala.tabuleiro || {};
  const atual = Array.from({ length: 9 }, (_, i) => tab[i] || "");
  const antes = ultimoTabOnline;
  ultimoTabOnline = atual;
  ultimaJogadaOnline = -1;
  if (!antes) return;
  const nova = atual.findIndex((v, i) => v && !antes[i]);
  if (nova === -1) return;
  ultimaJogadaOnline = nova;
  if (sala.vencedor === "empate") som.tocar(som.comuns.empate);
  else if (sala.vencedor) som.tocar(sala.vencedor === meuSimbolo ? som.comuns.vitoria : som.comuns.derrota);
  else somPeca(atual[nova]);
}

function renderizarBoardOnline(sala, meuSimbolo) {
  const tab = sala.tabuleiro || {};
  const fimDeJogoOnline = !!sala.vencedor;
  const minhaVez = sala.vez === meuSimbolo && !fimDeJogoOnline;
  const linha = fimDeJogoOnline ? linhaVencedora(tab) : null;
  desenharCasas(document.getElementById("boardOnline"), (i) => tab[i] || "", ultimaJogadaOnline, linha, minhaVez, jogarOnline);
  desenharLinhaVitoria(document.getElementById("linhaOnline"), linha, linha ? tab[linha[0]] : null);
}

function jogarOnline(indice) {
  if (!salaAtual) return;
  const salaRef = refSala(JOGO, salaAtual.id);

  salaRef.once("value").then((snap) => {
    const sala = snap.val();
    if (!sala || sala.vencedor) return;
    const eu = getUser();
    const meuSimbolo = sala.jogadores.X === eu ? "X" : "O";
    if (sala.vez !== meuSimbolo) return;
    const tab = sala.tabuleiro || {};
    if (tab[indice]) return;
    tab[indice] = meuSimbolo;

    const vencedor = checarVencedorArray(tab);
    const cheio = Object.keys(tab).length === 9;
    const atualizacoes = { tabuleiro: tab };
    if (vencedor) {
      atualizacoes.vencedor = vencedor;
    } else if (cheio) {
      atualizacoes.vencedor = "empate";
    } else {
      atualizacoes.vez = meuSimbolo === "X" ? "O" : "X";
    }

    salaRef.update(atualizacoes).then(() => {
      if (vencedor) {
        const nomeVencedor = sala.jogadores[vencedor];
        salaRef.child(`placar/${nomeVencedor}`).transaction((v) => (v || 0) + 1);
      } else if (cheio) {
        salaRef.child("placar/empates").transaction((v) => (v || 0) + 1);
      }
    });
  });
}

document.getElementById("btnNovaOnline").addEventListener("click", () => {
  if (!salaAtual) return;
  // Quem começa alterna a cada partida. Usa transaction para que, se os dois
  // clicarem em "Nova partida" juntos, a troca aconteça uma vez só.
  refSala(JOGO, salaAtual.id).transaction((sala) => {
    if (!sala || !sala.vencedor) return sala;
    const comecou = sala.comecou === "O" ? "X" : "O";
    sala.tabuleiro = {};
    sala.vencedor = "";
    sala.comecou = comecou;
    sala.vez = comecou;
    return sala;
  });
});

function sairDaSalaClique() {
  if (salaAtual) sairDaSala(JOGO, salaAtual.id);
  salaAtual = null;
  areaOnlineJogo.style.display = "none";
  areaOnlineLobby.style.display = "block";
  document.getElementById("painelAguardando").style.display = "none";
}

document.getElementById("btnSairSala").addEventListener("click", sairDaSalaClique);
document.getElementById("btnCancelarConvite").addEventListener("click", sairDaSalaClique);

/* ========================================================================
   INÍCIO
   ======================================================================== */

if (lerSalaLocal(JOGO)) {
  irParaModoOnline();
} else {
  definirModoLocal(false);
  refConvitesDe(JOGO, getUser())
    .once("value")
    .then((snap) => {
      if (snap.exists()) irParaModoOnline();
    });
}
