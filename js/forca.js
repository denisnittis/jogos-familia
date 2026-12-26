const JOGO = "forca";

const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const TEMPO_LETRA_MS = 60 * 1000;

// Mostra a palavra em quadradinhos, uma linha por palavra.
// "acertou(letra)" diz se a letra (sem acento) já foi descoberta;
// "revelar" mostra as que faltam no fim da rodada.
function renderizarPalavra(el, palavra, base, acertou, revelar) {
  const antes = el._palavra === palavra ? el._mostradas : new Set();
  let pos = 0;
  let maior = 0;
  const mostradas = new Set();
  const grupos = palavra.split(" ").map((trecho) => {
    maior = Math.max(maior, trecho.length);
    const letras = trecho
      .split("")
      .map((ch) => {
        const b = base[pos];
        const i = pos++;
        if (!ehLetra(b)) return '<span class="letra simbolo">' + ch + "</span>";
        if (acertou(b)) {
          mostradas.add(i);
          const nova = el._palavra === palavra && !antes.has(i);
          return '<span class="letra certa' + (nova ? " nova" : "") + '">' + ch + "</span>";
        }
        if (revelar) return '<span class="letra revelada">' + ch + "</span>";
        return '<span class="letra"></span>';
      })
      .join("");
    pos++; // o espaço entre as palavras
    return '<span class="palavra-grupo">' + letras + "</span>";
  });
  el._palavra = palavra;
  el._mostradas = mostradas;
  el.style.setProperty("--n", Math.max(maior, 6));
  el.innerHTML = grupos.join("");
}

// Tira acento e cedilha: "JACARÉ" vira "JACARE", "ONÇA" vira "ONCA".
function semAcento(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/* ========================================================================
   SONS (feitos no próprio navegador, sem arquivos)
   ======================================================================== */

let audioCtx = null;
let somLigado = lerLocal("forca-som", "1") !== "0";

// O celular só libera o áudio depois de um toque, então o AudioContext
// é criado (ou destravado) no primeiro toque na tela.
function prepararAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
document.addEventListener("pointerdown", prepararAudio);
document.addEventListener("keydown", prepararAudio);

// Uma nota com envelope curto. "freqPara" faz a nota escorregar.
function nota(ctx, inicio, duracao, tipo, freq, volume, freqPara, filtro) {
  const osc = ctx.createOscillator();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, inicio);
  if (freqPara) osc.frequency.exponentialRampToValueAtTime(freqPara, inicio + duracao);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, inicio);
  g.gain.exponentialRampToValueAtTime(volume, inicio + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  let saida = osc;
  if (filtro) {
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = filtro;
    saida = osc.connect(f);
  }
  saida.connect(g).connect(ctx.destination);
  osc.start(inicio);
  osc.stop(inicio + duracao + 0.02);
}

// tipo: "acerto", "erro", "ganhou" ou "perdeu"
function tocarSom(tipo) {
  if (!somLigado) return;
  const ctx = prepararAudio();
  if (!ctx) return;
  const t = ctx.currentTime + 0.01;

  if (tipo === "acerto") {
    // plim-plim: duas notas alegres subindo
    nota(ctx, t, 0.18, "triangle", 880, 0.35);
    nota(ctx, t + 0.08, 0.28, "triangle", 1320, 0.3);
    nota(ctx, t + 0.08, 0.28, "sine", 2640, 0.05);
  } else if (tipo === "erro") {
    // bonk: nota grave que despenca
    nota(ctx, t, 0.28, "square", 240, 0.16, 90, 900);
    nota(ctx, t, 0.2, "sine", 120, 0.35, 60);
  } else if (tipo === "ganhou") {
    // fanfarra: dó-mi-sol-dó, com brilho no final
    [523, 659, 784].forEach((f, i) => nota(ctx, t + i * 0.11, 0.2, "triangle", f, 0.3));
    nota(ctx, t + 0.33, 0.6, "triangle", 1047, 0.32);
    nota(ctx, t + 0.33, 0.6, "sine", 2093, 0.06);
    nota(ctx, t + 0.45, 0.4, "sine", 1568, 0.08);
  } else if (tipo === "perdeu") {
    // "uó-uó-uó-uóóó" de trombone triste
    [392, 370, 349].forEach((f, i) => nota(ctx, t + i * 0.32, 0.3, "sawtooth", f, 0.14, null, 1200));
    nota(ctx, t + 0.96, 0.9, "sawtooth", 330, 0.14, 300, 1000);
  }
}

const ICONE_SOM_LIGADO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const ICONE_SOM_DESLIGADO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';

function atualizarBotaoSom() {
  const btn = document.getElementById("btnSom");
  btn.innerHTML = somLigado ? ICONE_SOM_LIGADO : ICONE_SOM_DESLIGADO;
  btn.title = somLigado ? "Desligar som" : "Ligar som";
  btn.setAttribute("aria-label", btn.title);
}

document.getElementById("btnSom").addEventListener("click", () => {
  somLigado = !somLigado;
  salvarLocal("forca-som", somLigado ? "1" : "0");
  atualizarBotaoSom();
  if (somLigado) tocarSom("acerto");
});
atualizarBotaoSom();

/* ========================================================================
   MODO SOLO
   ======================================================================== */

const CATEGORIAS_FORCA = Object.keys(PALAVRAS_POR_CATEGORIA);

let categoriaEscolhida = lerLocal("forca-categoria", "Todas");
if (categoriaEscolhida !== "Todas" && !PALAVRAS_POR_CATEGORIA[categoriaEscolhida]) categoriaEscolhida = "Todas";
let sacola = []; // palavras ainda não sorteadas, pra não repetir logo
let palavraAtual = ""; // como é escrita, ex.: "JACARÉ"
let palavraBase = ""; // sem acento, ex.: "JACARE"
let categoriaAtual = "";
let letrasCertas = new Set();
let letrasErradas = new Set();
let fimDeJogoSolo = false;
let sequencia = Number(lerLocal("forca-sequencia", "0")) || 0;
let recorde = Number(lerLocal("forca-recorde", "0")) || 0;

const elFigura = document.getElementById("figura");
const elPalavra = document.getElementById("palavra");
const elStatus = document.getElementById("status");
const elTeclado = document.getElementById("teclado");
const btnNovo = document.getElementById("btnNovo");

function lerLocal(chave, padrao) {
  try {
    const v = localStorage.getItem(chave);
    return v === null ? padrao : v;
  } catch (e) {
    return padrao;
  }
}

function salvarLocal(chave, valor) {
  try {
    localStorage.setItem(chave, String(valor));
  } catch (e) {}
}

function montarCategorias() {
  const el = document.getElementById("categoriasForca");
  el.innerHTML = "";
  ["Todas", ...CATEGORIAS_FORCA].forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = cat;
    btn.classList.toggle("selecionado", cat === categoriaEscolhida);
    btn.addEventListener("click", () => {
      categoriaEscolhida = cat;
      salvarLocal("forca-categoria", cat);
      sacola = [];
      montarCategorias();
      novaPalavra();
    });
    el.appendChild(btn);
  });
}

function encherSacola() {
  const cats = categoriaEscolhida === "Todas" ? CATEGORIAS_FORCA : [categoriaEscolhida];
  sacola = [];
  cats.forEach((cat) => PALAVRAS_POR_CATEGORIA[cat].forEach((palavra) => sacola.push({ palavra, cat })));
  for (let i = sacola.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [sacola[i], sacola[j]] = [sacola[j], sacola[i]];
  }
}

function novaPalavra() {
  if (!sacola.length) encherSacola();
  const sorteada = sacola.pop();
  palavraAtual = sorteada.palavra;
  palavraBase = semAcento(palavraAtual);
  categoriaAtual = sorteada.cat;
  letrasCertas = new Set();
  letrasErradas = new Set();
  fimDeJogoSolo = false;
  elStatus.textContent = "";
  elStatus.className = "status-msg";
  document.getElementById("categoriaAtual").innerHTML = "<small>Categoria</small>" + categoriaAtual;
  montarTecladoSolo();
  renderSolo();
}

function montarTecladoSolo() {
  elTeclado.innerHTML = "";
  for (const letra of ALFABETO) {
    const btn = document.createElement("button");
    btn.className = "tecla";
    btn.textContent = letra;
    btn.addEventListener("click", () => chutarSolo(letra));
    elTeclado.appendChild(btn);
  }
}

function chutarSolo(letra) {
  if (fimDeJogoSolo || letrasCertas.has(letra) || letrasErradas.has(letra)) return;

  const botoes = elTeclado.querySelectorAll(".tecla");
  const botao = Array.from(botoes).find((b) => b.textContent === letra);

  const acertou = palavraBase.includes(letra);
  if (acertou) {
    letrasCertas.add(letra);
    if (botao) botao.classList.add("certa");
  } else {
    letrasErradas.add(letra);
    if (botao) botao.classList.add("errada");
  }
  if (botao) botao.disabled = true;

  verificarFimSolo();
  if (fimDeJogoSolo) tocarSom(acertou ? "ganhou" : "perdeu");
  else tocarSom(acertou ? "acerto" : "erro");
  renderSolo();
  if (!fimDeJogoSolo) reagirForca(elFigura, acertou ? "acerto" : "erro");
}

function ehLetra(ch) {
  return ch >= "A" && ch <= "Z";
}

function verificarFimSolo() {
  const ganhou = palavraBase.split("").every((letra) => !ehLetra(letra) || letrasCertas.has(letra));

  if (ganhou) {
    fimDeJogoSolo = true;
    sequencia++;
    if (sequencia > recorde) recorde = sequencia;
    elStatus.textContent = sequencia > 1 ? `🎉 Acertou! ${sequencia} seguidas!` : "🎉 Você ganhou!";
    elStatus.className = "status-msg win";
    desabilitarTecladoSolo();
  } else if (letrasErradas.size >= MAX_ERROS) {
    fimDeJogoSolo = true;
    sequencia = 0;
    elStatus.textContent = "💀 Você perdeu! A palavra era " + palavraAtual;
    elStatus.className = "status-msg lose";
    desabilitarTecladoSolo();
  }
  salvarLocal("forca-sequencia", sequencia);
  salvarLocal("forca-recorde", recorde);
}

function desabilitarTecladoSolo() {
  elTeclado.querySelectorAll(".tecla").forEach((b) => (b.disabled = true));
}

function renderSolo() {
  const estadoSolo = !fimDeJogoSolo ? "jogando" : letrasErradas.size >= MAX_ERROS ? "perdeu" : "ganhou";
  desenharForca(elFigura, letrasErradas.size, estadoSolo);
  // Mostra a letra com acento assim que a letra sem acento for descoberta;
  // no fim do jogo mostra a palavra inteira.
  renderizarPalavra(elPalavra, palavraAtual, palavraBase, (l) => letrasCertas.has(l), fimDeJogoSolo);
  document.getElementById("sequenciaForca").innerHTML =
    `<span class="forca-stat">🔥 Sequência <b>${sequencia}</b></span>` +
    `<span class="forca-stat">🏆 Recorde <b>${recorde}</b></span>`;
  btnNovo.textContent = fimDeJogoSolo ? "Próxima palavra →" : "Pular palavra";
  btnNovo.className = fimDeJogoSolo ? "btn btn-primary" : "btn btn-secondary";
}

btnNovo.addEventListener("click", () => {
  // pular uma palavra no meio conta como derrota pra sequência
  if (!fimDeJogoSolo && (letrasCertas.size || letrasErradas.size)) {
    sequencia = 0;
    salvarLocal("forca-sequencia", 0);
  }
  novaPalavra();
});

// Teclado do computador também funciona no modo Sozinho.
document.addEventListener("keydown", (e) => {
  if (areaSolo.style.display === "none" || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const letra = semAcento(e.key || "").toUpperCase();
  if (letra.length === 1 && ALFABETO.includes(letra)) chutarSolo(letra);
  else if (e.key === "Enter" && fimDeJogoSolo) novaPalavra();
});

/* ========================================================================
   MODO ONLINE (1 x 1)
   ======================================================================== */

let salaAtual = null; // { id }

const areaSolo = document.getElementById("areaSolo");
const areaOnlineLobby = document.getElementById("areaOnlineLobby");
const areaOnlineJogo = document.getElementById("areaOnlineJogo");
const btnModoSolo = document.getElementById("btnModoSolo");
const btnModoOnline = document.getElementById("btnModoOnline");

function definirModoJogo(modo) {
  if (modo === "solo" && salaAtual) {
    pararTimerProximaLetra();
    sairDaSala(JOGO, salaAtual.id);
    salaAtual = null;
  }
  if (modo !== "online") {
    pararDeEscutarConvites(JOGO);
  }

  btnModoSolo.classList.toggle("btn-primary", modo === "solo");
  btnModoSolo.classList.toggle("btn-secondary", modo !== "solo");
  btnModoOnline.classList.toggle("btn-primary", modo === "online");
  btnModoOnline.classList.toggle("btn-secondary", modo !== "online");

  areaSolo.style.display = modo === "solo" ? "block" : "none";
  areaOnlineLobby.style.display = modo === "online" && !salaAtual ? "block" : "none";
  areaOnlineJogo.style.display = modo === "online" && salaAtual ? "block" : "none";

  if (modo === "online") {
    montarSelectOponentes();
    escutarConvites(JOGO, renderizarConvites);

    if (!salaAtual) {
      const salaSalva = lerSalaLocal(JOGO);
      if (salaSalva) {
        salaAtual = { id: salaSalva };
        escutarSala(salaSalva);
      }
    }
  }
}

btnModoSolo.addEventListener("click", () => definirModoJogo("solo"));
btnModoOnline.addEventListener("click", () => definirModoJogo("online"));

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
    texto.textContent = `${c.de} te chamou para jogar Forca`;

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
    jogadores: { escolhedor: eu, adivinhador: oponente },
    placar: { [eu]: 0, [oponente]: 0 },
    rodada: { palavra: "", dica: "", dicaUsada: false, letrasCertas: {}, letrasErradas: {}, status: "escolhendo" },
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
    renderizarSala(sala);
  });
}

function renderizarSala(sala) {
  const eu = getUser();

  if (sala.status === "aguardando") {
    areaOnlineLobby.style.display = "block";
    areaOnlineJogo.style.display = "none";
    document.getElementById("painelAguardando").style.display = "block";
    document.getElementById("textoAguardando").textContent =
      `Aguardando ${sala.jogadores.adivinhador} aceitar...`;
    return;
  }

  areaOnlineLobby.style.display = "none";
  areaOnlineJogo.style.display = "block";

  const souEscolhedor = sala.jogadores.escolhedor === eu;

  document.getElementById("onlineJogadores").innerHTML =
    `<span class="${souEscolhedor ? "voce" : ""}">${sala.jogadores.escolhedor} <span class="badge-papel">Escolhe</span></span>` +
    `<span class="${!souEscolhedor ? "voce" : ""}">${sala.jogadores.adivinhador} <span class="badge-papel">Adivinha</span></span>`;

  const placar = sala.placar || {};
  document.getElementById("onlinePlacar").innerHTML = Object.keys(placar)
    .map((nome) => `<span>${nome}: ${placar[nome]}</span>`)
    .join("");

  const rodada = sala.rodada || {};
  const elEscolhendo = document.getElementById("onlineEscolhendo");
  const elJogando = document.getElementById("onlineJogando");
  const btnProxima = document.getElementById("btnProximaRodada");

  if (rodada.status === "escolhendo") {
    pararTimerProximaLetra();
    elJogando.style.display = "none";
    btnProxima.style.display = "none";
    elEscolhendo.style.display = "block";

    if (souEscolhedor) {
      document.getElementById("textoEscolhendo").textContent =
        "Digite uma palavra para o adversário adivinhar:";
      document.getElementById("formPalavra").style.display = "flex";
    } else {
      document.getElementById("textoEscolhendo").textContent =
        `${sala.jogadores.escolhedor} está escolhendo a palavra...`;
      document.getElementById("formPalavra").style.display = "none";
    }
    return;
  }

  elEscolhendo.style.display = "none";
  elJogando.style.display = "block";
  renderizarJogoOnline(sala, rodada, souEscolhedor);
  btnProxima.style.display =
    rodada.status === "venceu" || rodada.status === "perdeu" ? "inline-block" : "none";
}

// Toca o som do que mudou desde a última vez que a rodada foi desenhada
// (as mudanças chegam do Firebase para os dois jogadores).
let ultimoSomOnline = null;
let reacaoOnlinePendente = null;
function tocarSomOnline(rodada, numCertas, numErradas, souEscolhedor) {
  const atual = { palavra: rodada.palavra, numCertas, numErradas, status: rodada.status };
  const antes = ultimoSomOnline;
  ultimoSomOnline = atual;
  if (!antes || antes.palavra !== atual.palavra) return; // rodada nova ou primeira vez
  if (atual.status !== antes.status && (atual.status === "venceu" || atual.status === "perdeu")) {
    const adivinhadorGanhou = atual.status === "venceu";
    tocarSom(adivinhadorGanhou !== souEscolhedor ? "ganhou" : "perdeu");
  } else if (atual.numCertas > antes.numCertas) {
    tocarSom("acerto");
    reacaoOnlinePendente = "acerto";
  } else if (atual.numErradas > antes.numErradas) {
    tocarSom("erro");
    reacaoOnlinePendente = "erro";
  }
}

function renderizarJogoOnline(sala, rodada, souEscolhedor) {
  const certas = rodada.letrasCertas || {};
  const erradas = rodada.letrasErradas || {};
  const numErradas =
    Object.keys(erradas).length + (rodada.dicaUsada ? 1 : 0) + (rodada.temposEsgotados || 0);
  const fimDeRodada = rodada.status === "venceu" || rodada.status === "perdeu";
  tocarSomOnline(rodada, Object.keys(certas).length, numErradas, souEscolhedor);

  if (fimDeRodada) {
    pararTimerProximaLetra();
  } else {
    proximaLetraTerminaEmAtual = rodada.proximaLetraTerminaEm || null;
    document.getElementById("legendaTempoLetra").style.display = "block";
    iniciarTimerProximaLetra();
  }

  desenharForca(
    document.getElementById("figuraOnline"),
    numErradas,
    rodada.status === "venceu" ? "ganhou" : rodada.status === "perdeu" ? "perdeu" : "jogando"
  );
  if (reacaoOnlinePendente) {
    reagirForca(document.getElementById("figuraOnline"), reacaoOnlinePendente);
    reacaoOnlinePendente = null;
  }
  renderizarPalavra(
    document.getElementById("palavraOnline"),
    rodada.palavra,
    rodada.palavra,
    (l) => !!certas[l],
    fimDeRodada
  );

  const elStatusOnline = document.getElementById("statusOnline");
  if (rodada.status === "venceu") {
    elStatusOnline.textContent = souEscolhedor
      ? `😢 ${sala.jogadores.adivinhador} acertou a palavra!`
      : "🎉 Você acertou!";
    elStatusOnline.className = souEscolhedor ? "status-msg lose" : "status-msg win";
  } else if (rodada.status === "perdeu") {
    elStatusOnline.textContent = souEscolhedor
      ? `🎉 ${sala.jogadores.adivinhador} não conseguiu! A palavra era ${rodada.palavra}.`
      : `💀 Você perdeu! A palavra era ${rodada.palavra}.`;
    elStatusOnline.className = souEscolhedor ? "status-msg win" : "status-msg lose";
  } else {
    elStatusOnline.textContent = souEscolhedor ? "Aguardando o adversário tentar..." : "";
    elStatusOnline.className = "status-msg";
  }

  const areaDica = document.getElementById("areaDica");
  const btnVerDica = document.getElementById("btnVerDica");
  const textoDicaRevelada = document.getElementById("textoDicaRevelada");
  if (!souEscolhedor && rodada.dica) {
    areaDica.style.display = "block";
    if (rodada.dicaUsada || fimDeRodada) {
      btnVerDica.style.display = "none";
      textoDicaRevelada.style.display = "block";
      textoDicaRevelada.textContent = `💡 Dica: ${rodada.dica}`;
    } else {
      btnVerDica.style.display = "inline-block";
      textoDicaRevelada.style.display = "none";
    }
  } else {
    areaDica.style.display = "none";
  }

  const teclado = document.getElementById("tecladoOnline");
  teclado.innerHTML = "";
  for (const letra of ALFABETO) {
    const btn = document.createElement("button");
    btn.className = "tecla";
    btn.textContent = letra;
    if (certas[letra]) btn.classList.add("certa");
    if (erradas[letra]) btn.classList.add("errada");

    const podeClicar = !souEscolhedor && !fimDeRodada && !certas[letra] && !erradas[letra];
    btn.disabled = !podeClicar;
    if (podeClicar) btn.addEventListener("click", () => chutarOnline(letra));
    teclado.appendChild(btn);
  }
}

document.getElementById("formPalavra").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!salaAtual) return;
  const inputPalavra = document.getElementById("inputPalavra");
  const inputDica = document.getElementById("inputDica");
  const palavra = inputPalavra.value
    .normalize("NFD")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
  if (!palavra) return;
  const dica = inputDica.value.trim().slice(0, 80);

  refSala(JOGO, salaAtual.id).update({
    rodada: {
      palavra,
      dica,
      dicaUsada: false,
      letrasCertas: {},
      letrasErradas: {},
      temposEsgotados: 0,
      proximaLetraTerminaEm: Date.now() + TEMPO_LETRA_MS,
      status: "jogando",
    },
  });
  inputPalavra.value = "";
  inputDica.value = "";
});

// Usa transaction() em vez de once()+update(): se o jogador clicar em duas
// letras rapidamente (ou clicar numa letra logo depois de ver a dica), as
// duas ações competem pelo mesmo dado no Firebase. Com once()+update() a
// segunda leitura pode pegar o valor desatualizado e sobrescrever a
// primeira jogada. transaction() resolve isso tentando de novo
// automaticamente com o valor mais recente do servidor até conseguir.
function chutarOnline(letra) {
  if (!salaAtual) return;
  const rodadaRef = refSala(JOGO, salaAtual.id).child("rodada");

  rodadaRef.transaction((rodada) => {
    if (!rodada || rodada.status !== "jogando") return rodada;
    const certas = rodada.letrasCertas || {};
    const erradas = rodada.letrasErradas || {};
    if (certas[letra] || erradas[letra]) return rodada;

    if (rodada.palavra.includes(letra)) {
      certas[letra] = true;
    } else {
      erradas[letra] = true;
    }

    const ganhou = rodada.palavra.split("").every((l) => certas[l]);
    const totalErros =
      Object.keys(erradas).length + (rodada.dicaUsada ? 1 : 0) + (rodada.temposEsgotados || 0);
    const perdeu = totalErros >= MAX_ERROS;

    rodada.letrasCertas = certas;
    rodada.letrasErradas = erradas;
    if (ganhou) rodada.status = "venceu";
    else if (perdeu) rodada.status = "perdeu";
    else rodada.proximaLetraTerminaEm = Date.now() + TEMPO_LETRA_MS; // nova chance, novo minuto
    return rodada;
  }, (erro, sucesso, snapshot) => {
    if (sucesso && snapshot.val() && snapshot.val().status === "venceu") {
      const eu = getUser();
      refSala(JOGO, salaAtual.id)
        .child(`placar/${eu}`)
        .transaction((v) => (v || 0) + 1);
    }
  });
}

function verDicaOnline() {
  if (!salaAtual) return;
  const rodadaRef = refSala(JOGO, salaAtual.id).child("rodada");

  rodadaRef.transaction((rodada) => {
    if (!rodada || rodada.status !== "jogando" || rodada.dicaUsada || !rodada.dica) return rodada;

    const erradas = rodada.letrasErradas || {};
    const totalErros = Object.keys(erradas).length + 1 + (rodada.temposEsgotados || 0);

    rodada.dicaUsada = true;
    if (totalErros >= MAX_ERROS) rodada.status = "perdeu";
    else rodada.proximaLetraTerminaEm = Date.now() + TEMPO_LETRA_MS; // viu a dica, novo minuto pra chutar
    return rodada;
  });
}

document.getElementById("btnVerDica").addEventListener("click", verDicaOnline);

// Se o adivinhador demorar mais de 1 minuto sem escolher uma letra, conta
// como se tivesse errado uma (mesma penalidade da dica). Mesmo padrão de
// transaction: só quem "pegar" o prazo já vencido aplica a penalidade, e a
// checagem "Date.now() < proximaLetraTerminaEm" evita duplicar se dois
// clientes tentarem ao mesmo tempo.
function aplicarTimeoutLetra() {
  if (!salaAtual) return;
  const rodadaRef = refSala(JOGO, salaAtual.id).child("rodada");

  rodadaRef.transaction((rodada) => {
    if (!rodada || rodada.status !== "jogando") return rodada;
    if (!rodada.proximaLetraTerminaEm || Date.now() < rodada.proximaLetraTerminaEm) return rodada;

    const erradas = rodada.letrasErradas || {};
    const temposEsgotados = (rodada.temposEsgotados || 0) + 1;
    const totalErros = Object.keys(erradas).length + (rodada.dicaUsada ? 1 : 0) + temposEsgotados;

    rodada.temposEsgotados = temposEsgotados;
    if (totalErros >= MAX_ERROS) {
      rodada.status = "perdeu";
    } else {
      rodada.proximaLetraTerminaEm = Date.now() + TEMPO_LETRA_MS;
    }
    return rodada;
  });
}

let proximaLetraTerminaEmAtual = null;
let timerProximaLetraId = null;

function iniciarTimerProximaLetra() {
  if (timerProximaLetraId) return;
  timerProximaLetraId = setInterval(tickProximaLetra, 500);
}

function pararTimerProximaLetra() {
  if (timerProximaLetraId) {
    clearInterval(timerProximaLetraId);
    timerProximaLetraId = null;
  }
  proximaLetraTerminaEmAtual = null;
  document.getElementById("tempoProximaLetra").textContent = "";
  document.getElementById("legendaTempoLetra").style.display = "none";
}

function tickProximaLetra() {
  const el = document.getElementById("tempoProximaLetra");
  if (!proximaLetraTerminaEmAtual) {
    el.textContent = "";
    return;
  }

  const restante = proximaLetraTerminaEmAtual - Date.now();
  if (restante <= 0) {
    el.textContent = "0:00";
    el.classList.add("urgente");
    aplicarTimeoutLetra();
    return;
  }

  const segundos = Math.ceil(restante / 1000);
  el.textContent = `0:${String(segundos).padStart(2, "0")}`;
  el.classList.toggle("urgente", segundos <= 10);
}

document.getElementById("btnProximaRodada").addEventListener("click", () => {
  if (!salaAtual) return;
  refSala(JOGO, salaAtual.id)
    .once("value")
    .then((snap) => {
      const sala = snap.val();
      if (!sala) return;
      refSala(JOGO, salaAtual.id).update({
        jogadores: {
          escolhedor: sala.jogadores.adivinhador,
          adivinhador: sala.jogadores.escolhedor,
        },
        rodada: {
          palavra: "",
          dica: "",
          dicaUsada: false,
          letrasCertas: {},
          letrasErradas: {},
          temposEsgotados: 0,
          proximaLetraTerminaEm: null,
          status: "escolhendo",
        },
      });
    });
});

function sairDaSalaClique() {
  pararTimerProximaLetra();
  if (salaAtual) {
    sairDaSala(JOGO, salaAtual.id);
  }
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

montarCategorias();
novaPalavra();
if (lerSalaLocal(JOGO)) {
  definirModoJogo("online");
} else {
  definirModoJogo("solo");
  // se já tiver um convite pendente esperando, mostra a aba Online direto
  // em vez de deixar escondido atrás do botão "Online (1 x 1)"
  refConvitesDe(JOGO, getUser())
    .once("value")
    .then((snap) => {
      if (snap.exists()) definirModoJogo("online");
    });
}
