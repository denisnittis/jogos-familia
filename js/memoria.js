// Jogo da Memória com cartas de animais (ilustrados no Google Flow).
// Modos: sozinho (com recorde por nível), 2 jogadores no mesmo aparelho
// e contra a Coruja (o computador, que "lembra" das cartas conforme o nível).

const ANIMAIS = [
  { id: "leao", nome: "Leão" },
  { id: "elefante", nome: "Elefante" },
  { id: "girafa", nome: "Girafa" },
  { id: "macaco", nome: "Macaco" },
  { id: "panda", nome: "Panda" },
  { id: "tigre", nome: "Tigre" },
  { id: "zebra", nome: "Zebra" },
  { id: "sapo", nome: "Sapo" },
  { id: "pinguim", nome: "Pinguim" },
  { id: "tartaruga", nome: "Tartaruga" },
  { id: "polvo", nome: "Polvo" },
  { id: "raposa", nome: "Raposa" },
  { id: "coelho", nome: "Coelho" },
  { id: "hipopotamo", nome: "Hipopótamo" },
  { id: "jacare", nome: "Jacaré" },
  { id: "flamingo", nome: "Flamingo" },
];

const NIVEIS = {
  facil: { pares: 6, colunas: 4, memoriaCoruja: 0.35 },
  medio: { pares: 8, colunas: 4, memoriaCoruja: 0.6 },
  dificil: { pares: 12, colunas: 6, colunasCelular: 4, memoriaCoruja: 0.85 },
};

const V_IMG = "?v=1";
const imgAnimal = (id) => "img/memoria/animal-" + id + ".webp" + V_IMG;
// a coruja deu lugar à bicha escolhida (Agnes, Cícera ou Pitty); as poses
// antigas são traduzidas para as poses delas
const POSE_BICHO_MEMORIA = { surpresa: "surpreso", comemorando: "feliz" };
const imgCoruja = (pose) => imgBicho(bichoEscolhido(), POSE_BICHO_MEMORIA[pose] || pose);
preCarregarBicho(bichoEscolhido());
ANIMAIS.forEach((a) => (new Image().src = imgAnimal(a.id)));
new Image().src = "img/memoria/verso.webp" + V_IMG;

const $ = (id) => document.getElementById(id);

/* ========================================================================
   SONS (Web Audio, sem arquivos)
   ======================================================================== */
const som = criarSons("memoria-som", "btnSom");

function somVirar() {
  som.tocar((c, t) => {
    // "fwip" de carta: ruído curto filtrado + estalinho
    const dur = 0.09;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(1800, t);
    f.frequency.exponentialRampToValueAtTime(4200, t + dur);
    const g = c.createGain();
    g.gain.value = 0.35;
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
    som.nota(c, t + 0.02, 0.06, "triangle", 1400, 0.08, 900);
  });
}

// Acerto: arpejo que sobe mais a cada acerto seguido (combo).
function somAcerto(combo) {
  const sobe = Math.pow(2, Math.min(combo - 1, 6) / 12);
  som.tocar((c, t) => {
    [523, 659, 784, 1047].forEach((f, i) => som.nota(c, t + i * 0.07, 0.22, "triangle", f * sobe, 0.26));
    som.nota(c, t + 0.28, 0.5, "sine", 2093 * sobe, 0.07);
    som.nota(c, t + 0.34, 0.4, "sine", 1568 * sobe, 0.06);
  });
}

// Erro: "boing" descendo, engraçado e não agressivo.
function somErro() {
  som.tocar((c, t) => {
    som.nota(c, t, 0.18, "square", 330, 0.1, 220, 900);
    som.nota(c, t + 0.16, 0.32, "square", 247, 0.1, 150, 700);
    som.nota(c, t, 0.45, "sine", 160, 0.22, 90);
  });
}

function somVitoria() {
  som.tocar((c, t) => {
    const melodia = [523, 659, 784, 659, 784, 1047];
    melodia.forEach((f, i) => som.nota(c, t + i * 0.12, 0.2, "triangle", f, 0.28));
    [1047, 1319, 1568].forEach((f) => som.nota(c, t + 0.74, 0.9, "triangle", f, 0.16));
    for (let i = 0; i < 8; i++) som.nota(c, t + 0.8 + i * 0.06, 0.15, "sine", 2000 + Math.random() * 1500, 0.04);
  });
}

/* ========================================================================
   CORUJA (apresentadora no modo sozinho, adversária no modo contra a coruja)
   ======================================================================== */
const FALAS = {
  inicio: ["Vamos lá! Ache os pares de bichinhos.", "Olhe bem e guarde onde cada bicho está!", "Pronto? Vire duas cartas!"],
  acerto: ["Boa! Achou o par!", "Isso aí!", "Que memória!", "Mandou bem!"],
  combo: ["Que sequência!", "Ninguém te segura!", "Uau, de novo!"],
  erro: ["Quase! Guarde essas duas.", "Ops, não foi dessa vez.", "Hmm, lembra onde estavam?"],
  corujaJoga: ["Deixa eu pensar...", "Hmm, minha vez!", "Onde estava mesmo?"],
  corujaAcerta: ["Rá! Achei!", "Eu lembrava dessa!", "Mais um pra mim!"],
  corujaErra: ["Ah, errei!", "Puxa, esqueci...", "Essa não!"],
};
const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

let timerCoruja = null;
function coruja(pose, fala, duracaoMs) {
  document.querySelectorAll(".coruja-ativa").forEach((img) => {
    const mudou = img.dataset.pose !== pose;
    img.dataset.pose = pose;
    img.src = imgCoruja(pose);
    img.alt = nomeBicho();
    if (mudou && pose !== "neutro") {
      img.classList.remove("reage");
      void img.offsetWidth;
      img.classList.add("reage");
    }
  });
  if (fala && modo === "solo") {
    const b = $("balaoSolo");
    b.textContent = fala;
    b.classList.remove("novo");
    void b.offsetWidth;
    b.classList.add("novo");
  }
  clearTimeout(timerCoruja);
  if (duracaoMs) timerCoruja = setTimeout(() => coruja(vez === 1 && modo === "cpu" && !acabou ? "pensando" : "neutro"), duracaoMs);
}

/* ========================================================================
   ESTADO
   ======================================================================== */
let modo = "solo";
let nivel = localStorage.getItem("memoria-nivel") || "facil";
if (!NIVEIS[nivel]) nivel = "facil";

let cartas = []; // { animal, virada, achada, el }
let abertas = []; // índices das cartas viradas nesta jogada
let travado = false;
let jogadas = 0;
let paresAchados = 0;
let combo = 0;
let vez = 0; // 0 = jogador 1, 1 = jogador 2 / coruja
let pontos = [0, 0];
let acabou = false;
let inicioTempo = 0;
let timerRelogio = null;
let memoria = new Map(); // o que a coruja lembra: índice -> animal

function embaralhar(lista) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function nomeJogador(i) {
  if (i === 0) {
    if (modo === "2p") return "Jogador 1";
    const u = getUser() || "Você";
    return u.charAt(0).toUpperCase() + u.slice(1);
  }
  return modo === "cpu" ? nomeBicho() : "Jogador 2";
}

/* ========================================================================
   MONTAGEM DA MESA
   ======================================================================== */
function novaPartida() {
  clearInterval(timerRelogio);
  clearTimeout(timerCoruja);
  timerRelogio = null;
  const cfg = NIVEIS[nivel];
  const escolhidos = embaralhar(ANIMAIS).slice(0, cfg.pares);
  cartas = embaralhar(escolhidos.concat(escolhidos)).map((animal) => ({ animal, virada: false, achada: false }));
  abertas = [];
  travado = false;
  jogadas = 0;
  paresAchados = 0;
  combo = 0;
  vez = 0;
  pontos = [0, 0];
  acabou = false;
  inicioTempo = 0;
  memoria = new Map();
  $("fim").hidden = true;
  pararConfete();

  const grade = $("grade");
  grade.innerHTML = "";
  grade.dataset.nivel = nivel;
  grade.style.setProperty("--colunas", cfg.colunas);
  grade.style.setProperty("--colunas-celular", cfg.colunasCelular || cfg.colunas);
  cartas.forEach((carta, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "carta";
    b.style.setProperty("--i", i);
    b.setAttribute("aria-label", "Carta virada para baixo");
    b.innerHTML =
      '<span class="carta-giro">' +
      '<span class="carta-face carta-verso"></span>' +
      '<span class="carta-face carta-frente">' +
      '<img src="' + imgAnimal(carta.animal.id) + '" alt="" draggable="false" />' +
      '<span class="carta-nome">' + carta.animal.nome + "</span>" +
      "</span></span>";
    b.addEventListener("click", () => clicarCarta(i));
    carta.el = b;
    grade.appendChild(b);
  });

  // a coruja só aparece nos modos em que faz sentido
  const solo = modo === "solo";
  $("painelSolo").style.display = solo ? "" : "none";
  $("painelDuelo").style.display = solo ? "none" : "";
  $("corujaSolo").querySelector(".coruja").classList.toggle("coruja-ativa", solo);
  const av2 = $("avatar2");
  if (modo === "cpu") {
    av2.innerHTML = '<img class="coruja coruja-ativa" src="' + imgCoruja("neutro") + '" alt="' + nomeBicho() + '" />';
    $("card2").classList.add("com-coruja");
  } else {
    av2.innerHTML = '<span class="memoria-ficha ficha-2">2</span>';
    $("card2").classList.remove("com-coruja");
  }
  $("fimCoruja").classList.remove("coruja-ativa");
  $("escolhaBicho").style.display = modo === "2p" ? "none" : "";
  const tituloBicho = $("escolhaBicho").querySelector(".bicho-escolha-titulo");
  if (tituloBicho) tituloBicho.textContent = modo === "cpu" ? "Jogar contra" : "Quem te acompanha";

  atualizarPainel();
  coruja("neutro", sortear(FALAS.inicio));
  status(modo === "solo" ? "Toque numa carta para começar." : "Vez de " + nomeJogador(0) + ".");
}

function status(texto) {
  $("status").textContent = texto;
}

function formatarTempo(ms) {
  const s = Math.floor(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function chaveRecorde() {
  return "memoria-recorde-" + nivel;
}

function atualizarPainel() {
  const total = NIVEIS[nivel].pares;
  $("jogadas").textContent = jogadas;
  $("pares").textContent = paresAchados + "/" + total;
  $("tempo").textContent = formatarTempo(inicioTempo ? Date.now() - inicioTempo : 0);
  let rec = null;
  try {
    rec = JSON.parse(localStorage.getItem(chaveRecorde()));
  } catch (e) {}
  $("recorde").textContent = rec ? rec.jogadas + " jog." : "—";

  $("nome1").textContent = nomeJogador(0);
  $("nome2").textContent = nomeJogador(1);
  $("pontos1").textContent = pontos[0];
  $("pontos2").textContent = pontos[1];
  $("paresRestam").textContent = total - paresAchados;
  $("card1").classList.toggle("vez", !acabou && vez === 0);
  $("card2").classList.toggle("vez", !acabou && vez === 1);
  $("card1").classList.toggle("venceu", acabou && pontos[0] > pontos[1]);
  $("card2").classList.toggle("venceu", acabou && pontos[1] > pontos[0]);
  document.querySelectorAll("#nivel button").forEach((b) => b.classList.toggle("selecionado", b.dataset.nivel === nivel));
}

/* ========================================================================
   JOGADA
   ======================================================================== */
function clicarCarta(i) {
  if (modo === "cpu" && vez === 1) return;
  virar(i);
}

function virar(i) {
  const carta = cartas[i];
  if (travado || acabou || carta.virada || carta.achada || abertas.length >= 2) return;
  if (!inicioTempo) {
    inicioTempo = Date.now();
    if (modo === "solo") timerRelogio = setInterval(atualizarPainel, 500);
  }
  carta.virada = true;
  carta.el.classList.add("virada");
  carta.el.setAttribute("aria-label", carta.animal.nome);
  somVirar();
  abertas.push(i);
  if (modo === "cpu") lembrar(i);
  if (abertas.length === 2) {
    travado = true;
    jogadas++;
    setTimeout(conferir, 650);
  }
}

function conferir() {
  const [a, b] = abertas;
  const ca = cartas[a];
  const cb = cartas[b];
  const daVez = vez;
  if (ca.animal.id === cb.animal.id) {
    ca.achada = cb.achada = true;
    ca.el.classList.add("achada");
    cb.el.classList.add("achada");
    paresAchados++;
    pontos[daVez]++;
    combo++;
    memoria.delete(a);
    memoria.delete(b);
    somAcerto(combo);
    mostrarCombo(ca.animal.nome, combo);
    if (modo === "cpu" && daVez === 1) coruja("comemorando", null, 1400);
    else if (modo === "cpu") coruja("surpresa", null, 1400);
    else coruja(combo >= 3 ? "comemorando" : "feliz", sortear(combo >= 3 ? FALAS.combo : FALAS.acerto), 1600);
    abertas = [];
    travado = false;
    if (paresAchados === NIVEIS[nivel].pares) {
      setTimeout(fimDeJogo, 700);
    } else {
      if (modo !== "solo") status(nomeJogador(daVez) + " achou " + artigo(ca.animal.nome) + " e joga de novo!");
      else status("Achou " + artigo(ca.animal.nome) + "!");
      atualizarPainel();
      if (modo === "cpu" && vez === 1) setTimeout(jogadaCoruja, 900);
    }
  } else {
    combo = 0;
    ca.el.classList.add("errou");
    cb.el.classList.add("errou");
    somErro();
    if (modo === "cpu" && daVez === 1) coruja("triste", null, 1200);
    else if (modo === "cpu") coruja("feliz", null, 1200);
    else coruja("triste", sortear(FALAS.erro), 1400);
    setTimeout(() => {
      [ca, cb].forEach((c) => {
        c.virada = false;
        c.el.classList.remove("virada", "errou");
        c.el.setAttribute("aria-label", "Carta virada para baixo");
      });
      abertas = [];
      travado = false;
      if (modo !== "solo") {
        vez = 1 - vez;
        status("Vez de " + nomeJogador(vez) + ".");
      } else {
        status("Não era par. Tente de novo!");
      }
      atualizarPainel();
      if (modo === "cpu" && vez === 1) setTimeout(jogadaCoruja, 700);
    }, 900);
  }
}

// "o Leão", "a Girafa"...
function artigo(nome) {
  const fem = ["Girafa", "Zebra", "Tartaruga", "Raposa"];
  return (fem.includes(nome) ? "a " : "o ") + nome;
}

function mostrarCombo(nome, n) {
  const el = $("combo");
  el.innerHTML = "<b>" + nome + "!</b>" + (n >= 2 ? "<small>Sequência x" + n + "</small>" : "");
  el.classList.remove("mostra");
  void el.offsetWidth;
  el.classList.add("mostra");
}

/* ========================================================================
   A CORUJA JOGANDO
   ======================================================================== */
function lembrar(i) {
  if (Math.random() < NIVEIS[nivel].memoriaCoruja) memoria.set(i, cartas[i].animal.id);
}

function jogadaCoruja() {
  if (acabou || vez !== 1) return;
  coruja("pensando");
  status("A " + nomeBicho() + " está pensando...");
  const livres = cartas.map((c, i) => i).filter((i) => !cartas[i].achada && !cartas[i].virada);
  const esquecer = (i) => memoria.has(i) && !cartas[i].achada;

  // 1) se lembra de um par inteiro, vai nele
  let primeira = null;
  let segunda = null;
  const vistos = {};
  for (const [i, id] of memoria) {
    if (!esquecer(i)) continue;
    if (vistos[id] !== undefined) {
      primeira = vistos[id];
      segunda = i;
      break;
    }
    vistos[id] = i;
  }
  // 2) senão, vira uma desconhecida e torce para lembrar do par
  if (primeira === null) {
    const desconhecidas = livres.filter((i) => !memoria.has(i));
    primeira = sortear(desconhecidas.length ? desconhecidas : livres);
  }
  setTimeout(() => {
    virar(primeira);
    if (segunda === null) {
      const id = cartas[primeira].animal.id;
      for (const [i, idM] of memoria) if (i !== primeira && idM === id && !cartas[i].achada) segunda = i;
      if (segunda === null) {
        const resto = livres.filter((i) => i !== primeira && !memoria.has(i));
        const outras = livres.filter((i) => i !== primeira);
        segunda = sortear(resto.length ? resto : outras);
      }
    }
    setTimeout(() => virar(segunda), 750);
  }, 700);
}

/* ========================================================================
   FIM DE JOGO
   ======================================================================== */
function fimDeJogo() {
  acabou = true;
  clearInterval(timerRelogio);
  atualizarPainel();
  const total = NIVEIS[nivel].pares;
  let titulo, texto, pose, estrelas = 0, venceu = true;

  if (modo === "solo") {
    const tempoMs = Date.now() - inicioTempo;
    // estrelas: jogada perfeita = pares; até 1,5x = 3 estrelas; até 2,2x = 2
    estrelas = jogadas <= total * 1.5 ? 3 : jogadas <= total * 2.2 ? 2 : 1;
    let rec = null;
    try {
      rec = JSON.parse(localStorage.getItem(chaveRecorde()));
    } catch (e) {}
    const novoRecorde = !rec || jogadas < rec.jogadas || (jogadas === rec.jogadas && tempoMs < rec.tempoMs);
    if (novoRecorde) localStorage.setItem(chaveRecorde(), JSON.stringify({ jogadas, tempoMs }));
    titulo = novoRecorde ? "Novo recorde!" : "Parabéns!";
    texto = "Você achou os " + total + " pares em " + jogadas + " jogadas e " + formatarTempo(tempoMs) + ".";
    pose = "comemorando";
    atualizarPainel();
  } else {
    const [p1, p2] = pontos;
    if (p1 === p2) {
      titulo = "Empate!";
      texto = p1 + " a " + p2 + ". Que disputa!";
      pose = "surpresa";
      estrelas = 2;
    } else {
      const g = p1 > p2 ? 0 : 1;
      titulo = nomeJogador(g) + " venceu!";
      texto = Math.max(p1, p2) + " pares contra " + Math.min(p1, p2) + ".";
      estrelas = 3;
      if (modo === "cpu" && g === 1) {
        titulo = "A " + nomeBicho() + " venceu!";
        texto += " Quer a revanche?";
        pose = "comemorando";
        venceu = false;
        estrelas = 0;
      } else {
        pose = modo === "cpu" ? "triste" : "comemorando";
      }
    }
  }

  coruja(pose);
  status(titulo);
  $("fimTitulo").textContent = titulo;
  $("fimTexto").textContent = texto;
  $("fimCoruja").src = imgCoruja(pose);
  $("fimCoruja").alt = nomeBicho();
  const est = $("fimEstrelas");
  est.innerHTML = "";
  est.style.display = estrelas ? "" : "none";
  for (let i = 0; i < 3; i++) {
    const s = document.createElement("span");
    s.className = "estrela" + (i < estrelas ? " cheia" : "");
    s.style.setProperty("--i", i);
    s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>';
    est.appendChild(s);
  }
  $("fim").hidden = false;
  if (venceu) {
    somVitoria();
    soltarConfete();
  } else {
    som.tocar(som.comuns.derrota);
  }
}

/* ========================================================================
   CONFETE
   ======================================================================== */
let confeteRaf = null;
function soltarConfete() {
  const cv = $("confete");
  const ctx = cv.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  cv.style.display = "block";
  const cores = ["#ffc83d", "#ff5d6c", "#2f9bff", "#34d1bf", "#b07cff", "#7ed957"];
  const pedacos = Array.from({ length: 160 }, () => ({
    x: Math.random() * cv.width,
    y: -Math.random() * cv.height * 0.6,
    vx: (Math.random() - 0.5) * 3 * dpr,
    vy: (2 + Math.random() * 3) * dpr,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    w: (6 + Math.random() * 6) * dpr,
    h: (10 + Math.random() * 8) * dpr,
    cor: cores[Math.floor(Math.random() * cores.length)],
  }));
  const inicio = performance.now();
  cancelAnimationFrame(confeteRaf);
  (function quadro(agora) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    pedacos.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.cor;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
      ctx.restore();
    });
    if (agora - inicio < 4500) confeteRaf = requestAnimationFrame(quadro);
    else pararConfete();
  })(inicio);
}
function pararConfete() {
  cancelAnimationFrame(confeteRaf);
  const cv = $("confete");
  cv.style.display = "none";
}

/* ========================================================================
   BOTÕES
   ======================================================================== */
document.querySelectorAll(".modo-select [data-modo]").forEach((b) =>
  b.addEventListener("click", () => {
    modo = b.dataset.modo;
    document.querySelectorAll(".modo-select [data-modo]").forEach((o) => {
      o.classList.toggle("btn-primary", o === b);
      o.classList.toggle("btn-secondary", o !== b);
    });
    novaPartida();
  })
);
document.querySelectorAll("#nivel button").forEach((b) =>
  b.addEventListener("click", () => {
    nivel = b.dataset.nivel;
    localStorage.setItem("memoria-nivel", nivel);
    novaPartida();
  })
);
$("btnNovo").addEventListener("click", novaPartida);
$("btnDeNovo").addEventListener("click", novaPartida);
$("btnFechar").addEventListener("click", () => {
  $("fim").hidden = true;
  pararConfete();
});

montarEscolhaBicho($("escolhaBicho"), "Quem te acompanha", () => novaPartida());
novaPartida();
