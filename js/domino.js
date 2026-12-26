const JOGO = "domino";
const V_IMG = "?v=2";

/* ========================================================================
   PERSONAGENS (só no modo contra o computador)
   ======================================================================== */

const POSES = ["neutro", "pensando", "feliz", "bravo", "surpreso", "triste"];
const PERSONAGENS = {
  agnes: {
    nome: "Agnes",
    img: "agnes",
    descricao: "Pastora alemã animada e protetora",
    falas: {
      jogou: ["Au! Toma essa!", "Essa peça eu farejei de longe!", "Abana o rabo quem tá ganhando!", "Au au! Sua vez!"],
      carroca: ["Carroça! Au au au!", "Olha o osso... digo, a carroça!"],
      comprou: ["Vou cavar o monte atrás de uma boa!", "Hum, deixa eu farejar o monte..."],
      passou: ["Passo... toc, toc com a patinha.", "Au... não tenho."],
      bateu: ["BATI! Cadê meu biscoito?", "Bati! Au au au au!"],
      laelo: ["Lá e lô! Mereço um petisco!"],
      perdeu: ["Ah, eu tava distraída com um passarinho.", "Tudo bem, ainda te amo!"],
      parceiroBateu: ["Boa, parceiro! Lambeijo!", "Essa dupla é de raça!"],
      inicio: ["Au au! Bora jogar!", "Tô de bandana nova pra dar sorte!"],
    },
  },
  cicera: {
    nome: "Cícera",
    img: "cicera",
    descricao: "Gata séria, elegante e calculista",
    falas: {
      jogou: ["Miau. Previsível.", "Calculado.", "Eu já sabia que você ia fazer isso.", "Hum. Sua vez, humano."],
      carroca: ["Uma carroça. Com classe.", "Carroça na mesa. Miau."],
      comprou: ["Vou pegar mais uma. Sem pressa.", "O monte me serve, como todos."],
      passou: ["Passo. Não estou com vontade.", "Toc, toc. Hmpf."],
      bateu: ["Bati. Podem aplaudir.", "Bati. Óbvio."],
      laelo: ["Lá e lô. Gatos sempre caem de pé."],
      perdeu: ["Deixei você ganhar. Por pena.", "Hmpf. Vou tirar um cochilo."],
      parceiroBateu: ["Aceitável, parceiro.", "Muito bem. Pode me fazer carinho."],
      inicio: ["Miau. Vamos acabar logo com isso.", "Espero que vocês saibam jogar."],
    },
  },
  pitty: {
    nome: "Pitty",
    img: "pitty",
    descricao: "Yorkshire pequenininha e esperta",
    falas: {
      jogou: ["Au! Sou pequena, mas jogo grande!", "Hihi, olha essa!", "Essa foi caprichada!", "Au au! Fofura e estratégia!"],
      carroca: ["Carroça! Combina com a minha presilha!", "Olha a carroça, gente!"],
      comprou: ["Me dá uma peça boa, monte, por favorzinho!", "Comprando... com essa carinha, né?"],
      passou: ["Passo... faz carinho em mim?", "Toc, toc! Não tenho."],
      bateu: ["BATI! Au au au!", "Bati! Quem é a mais esperta da casa?"],
      laelo: ["Lá e lô! Pequenininha e poderosa!"],
      perdeu: ["Não valeu, eu tava sem minha presilha da sorte!", "Ah, me dá um biscoito pra consolar?"],
      parceiroBateu: ["Isso, parceiro! Pula comigo!", "Somos os melhores!"],
      inicio: ["Au au! Vamos jogar?", "Tô pronta! Já arrumei a presilha!"],
    },
  },
};
const ORDEM_PERSONAGENS = ["agnes", "pitty", "cicera"];

function imgPersonagem(chave, pose) {
  return `img/domino/${PERSONAGENS[chave].img}-${pose}.webp${V_IMG}`;
}
ORDEM_PERSONAGENS.forEach((p) => POSES.forEach((pose) => (new Image().src = imgPersonagem(p, pose))));

function sortear(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

const CORES_AVATAR = ["#ff6b6b", "#ffa94d", "#f5b700", "#40c057", "#20c997", "#4dabf7", "#748ffc", "#da77f2", "#f783ac"];
function corDoNome(nome) {
  let h = 0;
  for (const ch of String(nome)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CORES_AVATAR[h % CORES_AVATAR.length];
}
function htmlInicial(nome, classe) {
  const inicial = escaparHtml(String(nome || "?").trim().charAt(0).toUpperCase() || "?");
  return `<span class="dm-inicial ${classe || ""}" style="--cor:${corDoNome(nome)}">${inicial}</span>`;
}

/* ========================================================================
   SONS
   ======================================================================== */

const som = criarSons("domino-som", "btnSom");
let bufferRuido = null;
function ruido(c, t, dur, freq, q, vol, tipo) {
  if (!bufferRuido || bufferRuido.sampleRate !== c.sampleRate) {
    bufferRuido = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = bufferRuido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = bufferRuido;
  const f = c.createBiquadFilter();
  f.type = tipo || "bandpass";
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);
}
// "plac" de peça batendo na mesa: estalo + baque surdo da madeira
function plac(c, t, forca) {
  ruido(c, t, 0.05, 2600, 1.4, 0.55 * forca);
  ruido(c, t, 0.09, 900, 1.2, 0.35 * forca);
  som.nota(c, t, 0.12, "sine", 180, 0.35 * forca, 90);
}
const SONS = {
  peca: (c, t) => plac(c, t, 1),
  carroca: (c, t) => {
    plac(c, t, 1);
    plac(c, t + 0.09, 0.8);
  },
  batida: (c, t) => {
    plac(c, t, 1.6);
    som.nota(c, t, 0.35, "sine", 110, 0.5, 50);
    ruido(c, t, 0.25, 400, 0.8, 0.3, "lowpass");
  },
  comprar: (c, t) => {
    ruido(c, t, 0.16, 1800, 0.7, 0.18);
    ruido(c, t + 0.12, 0.05, 2400, 1.5, 0.3);
  },
  passar: (c, t) => {
    // toc, toc na mesa
    [0, 0.17].forEach((d) => {
      ruido(c, t + d, 0.08, 350, 2, 0.7, "lowpass");
      som.nota(c, t + d, 0.09, "sine", 140, 0.45, 80);
    });
  },
  erro: (c, t) => {
    som.nota(c, t, 0.12, "square", 220, 0.12, 180, 1400);
    som.nota(c, t + 0.13, 0.18, "square", 180, 0.12, 140, 1200);
  },
  vez: (c, t) => {
    som.nota(c, t, 0.14, "triangle", 784, 0.22);
    som.nota(c, t + 0.1, 0.22, "triangle", 1175, 0.2);
  },
  selecionar: (c, t) => som.nota(c, t, 0.06, "triangle", 1046, 0.15),
  embaralhar: (c, t) => {
    for (let i = 0; i < 9; i++) ruido(c, t + i * 0.055 + Math.random() * 0.02, 0.04, 2000 + Math.random() * 1500, 1.5, 0.25);
  },
  vitoria: (c, t) => som.comuns.vitoria(c, t),
  derrota: (c, t) => som.comuns.derrota(c, t),
  empate: (c, t) => som.comuns.empate(c, t),
};
function tocar(nome, atraso) {
  som.tocar((c, t) => SONS[nome](c, t + (atraso || 0)));
}

/* ========================================================================
   ESTADO DA TELA
   ======================================================================== */

let modo = "cpu"; // "cpu" | "online"
let estado = null;
let meuLugar = 0;
let jogadores = []; // por lugar: { nome, tipo: "eu"|"cpu"|"humano", personagem }
let selecionada = null;
let ultimoSeq = null;
let animar = null; // { id, lugar }
let timerCpu = null;
let timerPasse = null;
let timerFim = null;
let timerToast = null;
const timersFala = {};
const timersPose = {};
let convidados = ["agnes"]; // personagens escolhidos para a mesa
let salaAtual = null; // online: { id }
let salaInfo = null;

const el = (id) => document.getElementById(id);
const nomeExibido = (lugar) => (lugar === meuLugar ? "Você" : jogadores[lugar].nome);

function mostrarArea(nome) {
  el("areaConfig").style.display = nome === "config" ? "block" : "none";
  el("areaOnlineLobby").style.display = nome === "lobby" ? "block" : "none";
  el("areaOnlineEspera").style.display = nome === "espera" ? "block" : "none";
  el("areaJogo").style.display = nome === "jogo" ? "block" : "none";
  el("seletorModo").style.display = nome === "jogo" ? "none" : "";
}

/* ========================================================================
   CONFIGURAÇÃO (contra o computador)
   ======================================================================== */

function desenharConvidados() {
  const div = el("convidados");
  div.innerHTML = "";
  ORDEM_PERSONAGENS.forEach((chave) => {
    const p = PERSONAGENS[chave];
    const ativo = convidados.includes(chave);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dm-convidado" + (ativo ? " ativo" : "");
    b.setAttribute("aria-pressed", ativo ? "true" : "false");
    b.innerHTML =
      `<span class="dm-convidado-foto"><img src="${imgPersonagem(chave, ativo ? "feliz" : "neutro")}" alt="" /></span>` +
      `<b>${p.nome}</b><small>${p.descricao}</small>` +
      `<span class="dm-convidado-marca">${ativo ? "Na mesa" : "Chamar"}</span>`;
    b.addEventListener("click", () => {
      if (ativo) {
        if (convidados.length === 1) {
          tocar("erro");
          return;
        }
        convidados = convidados.filter((c) => c !== chave);
      } else {
        convidados = ORDEM_PERSONAGENS.filter((c) => c === chave || convidados.includes(c));
      }
      tocar("selecionar");
      desenharConvidados();
    });
    div.appendChild(b);
  });
  const n = convidados.length + 1;
  el("avisoDuplas").innerHTML =
    n === 4
      ? `<b>4 jogadores:</b> você joga em dupla com <b>${PERSONAGENS[convidados[1]].nome}</b>, que senta na sua frente.`
      : `<b>${n} jogadores</b>, cada um por si.`;
}

el("btnComecar").addEventListener("click", () => {
  const eu = getUser();
  jogadores = [{ nome: eu, tipo: "eu" }].concat(
    convidados.map((c) => ({ nome: PERSONAGENS[c].nome, tipo: "cpu", personagem: c }))
  );
  meuLugar = 0;
  modo = "cpu";
  ultimoSeq = null;
  estado = novaPartida(jogadores.map((j) => j.nome));
  mostrarArea("jogo");
  aplicarEstado(estado);
  // um dos personagens puxa conversa
  setTimeout(() => {
    const cpus = jogadores.map((j, l) => l).filter((l) => jogadores[l].tipo === "cpu");
    const l = sortear(cpus);
    falar(l, sortear(PERSONAGENS[jogadores[l].personagem].falas.inicio));
  }, 600);
});

/* ========================================================================
   AÇÕES
   ======================================================================== */

function fazer(fn) {
  if (!estado) return;
  if (modo === "cpu") {
    const novo = fn(estado);
    if (!novo) return false;
    aplicarEstado(novo);
    return true;
  }
  // online: transação no texto JSON da sala
  if (!salaAtual) return false;
  refSala(JOGO, salaAtual.id)
    .child("estado")
    .transaction((txt) => {
      if (!txt) return txt;
      let atual;
      try {
        atual = JSON.parse(txt);
      } catch (e) {
        return;
      }
      const novo = fn(atual);
      if (!novo) return; // aborta
      return JSON.stringify(novo);
    });
  return true;
}

function jogarPeca(id, lado) {
  selecionada = null;
  fazer((e) => jogar(e, meuLugar, id, lado));
}

function tocarPecaDaMao(id) {
  if (!estado || estado.fim || estado.vez !== meuLugar) {
    tocar("erro");
    mostrarToast("Espere a sua vez!");
    return;
  }
  const lados = ladosPossiveis(estado, id);
  if (!lados.length) {
    tocar("erro");
    if (estado.obrigatoria) mostrarToast(`Você precisa sair com a carroça de ${estado.obrigatoria[0]}!`);
    else {
      const p = pontas(estado.mesa);
      mostrarToast(`Essa não encaixa. As pontas são ${p.e} e ${p.d}.`);
    }
    balancarPeca(id);
    return;
  }
  if (lados.length === 1) {
    jogarPeca(id, lados[0]);
    return;
  }
  tocar("selecionar");
  selecionada = selecionada === id ? null : id;
  desenharMao();
  desenharMesa();
  if (selecionada) mostrarToast("Toque na ponta onde quer jogar");
}

el("btnComprar").addEventListener("click", comprarDoMonte);
el("monte").addEventListener("click", comprarDoMonte);
function comprarDoMonte() {
  if (!estado || estado.fim) return;
  if (estado.vez !== meuLugar) {
    tocar("erro");
    mostrarToast("Espere a sua vez!");
    return;
  }
  if (acaoNecessaria(estado) !== "comprar") {
    tocar("erro");
    mostrarToast(estado.monte.length ? "Você tem peça que encaixa!" : "O monte acabou.");
    return;
  }
  fazer((e) => comprar(e, meuLugar));
}

/* ========================================================================
   APLICAR UM ESTADO NOVO (local ou vindo do Firebase)
   ======================================================================== */

function aplicarEstado(novo) {
  const anterior = estado;
  estado = novo;
  if (selecionada && (!estado.maos[meuLugar].includes(selecionada) || estado.vez !== meuLugar)) selecionada = null;
  processarEvento(anterior, novo);
  desenharTudo();
  agendarProximo();
}

function processarEvento(anterior, e) {
  const u = e.ultima || {};
  if (u.seq === ultimoSeq) return;
  const primeiraVez = ultimoSeq === null;
  ultimoSeq = u.seq;
  animar = null;
  clearTimeout(timerFim);
  el("fimRodada").style.display = "none";

  if (u.tipo === "rodada") {
    if (!primeiraVez || !e.fim) tocar("embaralhar");
    if (e.obrigatoria) {
      const quem = e.vez === meuLugar ? "Você começa" : `${jogadores[e.vez].nome} começa`;
      mostrarToast(`Rodada ${e.rodada}! ${quem} com ${ehCarroca(e.obrigatoria) ? "a carroça de " + e.obrigatoria[0] : "a peça " + e.obrigatoria[0] + "-" + e.obrigatoria[1]}.`, 2600);
    } else {
      mostrarToast(`Rodada ${e.rodada}! ${e.vez === meuLugar ? "Você começa" : jogadores[e.vez].nome + " começa"}.`, 2200);
    }
  }

  if (u.tipo === "jogou") {
    animar = { id: u.id, lugar: u.lugar };
    if (e.fim) {
      tocar("batida");
    } else {
      tocar(ehCarroca(u.id) ? "carroca" : "peca");
      if (jogadores[u.lugar].tipo === "cpu") {
        const falas = PERSONAGENS[jogadores[u.lugar].personagem].falas;
        if (ehCarroca(u.id) && Math.random() < 0.7) falar(u.lugar, sortear(falas.carroca));
        else if (Math.random() < 0.22) falar(u.lugar, sortear(falas.jogou));
        posePor(u.lugar, ehCarroca(u.id) ? "feliz" : "neutro", 1400);
      }
    }
  }

  if (u.tipo === "comprou") {
    tocar("comprar");
    if (u.lugar === meuLugar) {
      animar = { id: u.id, lugar: u.lugar, comprada: true };
    } else {
      const jaComprando = anterior && anterior.ultima && anterior.ultima.tipo === "comprou" && anterior.ultima.lugar === u.lugar;
      if (!jaComprando) {
        mostrarToast(`${jogadores[u.lugar].nome} está comprando...`);
        if (jogadores[u.lugar].tipo === "cpu") {
          falar(u.lugar, sortear(PERSONAGENS[jogadores[u.lugar].personagem].falas.comprou));
          posePor(u.lugar, "pensando");
        }
      }
    }
  }

  if (u.tipo === "passou") {
    tocar("passar");
    if (u.lugar === meuLugar) {
      mostrarToast("Você não tinha peça e passou. Toc, toc!");
    } else {
      mostrarToast(`${jogadores[u.lugar].nome} passou. Toc, toc!`);
      if (jogadores[u.lugar].tipo === "cpu") {
        falar(u.lugar, sortear(PERSONAGENS[jogadores[u.lugar].personagem].falas.passou));
        posePor(u.lugar, sortear(["bravo", "triste"]), 1600);
      }
    }
    marcarPassou(u.lugar);
  }

  if (e.fim) {
    reagirFimDaRodada(e);
    timerFim = setTimeout(() => desenharFim(), primeiraVez ? 0 : 1500);
  } else if (e.vez === meuLugar && (!anterior || anterior.vez !== meuLugar || u.tipo === "rodada")) {
    tocar("vez", 0.25);
  }
}

function reagirFimDaRodada(e) {
  const f = e.fim;
  if (f.tipo === "empate") {
    mostrarToast("Jogo trancado e empatado!", 2000);
    return;
  }
  if (f.tipo === "trancado") mostrarToast("Ninguém tem peça: o jogo trancou!", 2000);
  const meuTime = timeDe(e, meuLugar);
  jogadores.forEach((j, l) => {
    if (j.tipo !== "cpu") return;
    const falas = PERSONAGENS[j.personagem].falas;
    const ganhou = timeDe(e, l) === f.time;
    if (l === f.lugar) {
      posePor(l, "feliz", 0);
      falar(l, sortear(f.tipo === "laelo" || f.tipo === "cruzada" ? falas.laelo : falas.bateu), 3500);
    } else if (ganhou) {
      posePor(l, "feliz", 0);
      falar(l, sortear(falas.parceiroBateu), 3000);
    } else {
      posePor(l, f.lugar === meuLugar || timeDe(e, f.lugar) === meuTime ? sortear(["surpreso", "triste", "bravo"]) : "triste", 0);
      if (Math.random() < 0.6) falar(l, sortear(falas.perdeu), 3000);
    }
  });
}

/* ========================================================================
   COMPUTADOR E PASSE AUTOMÁTICO
   ======================================================================== */

function agendarProximo() {
  clearTimeout(timerCpu);
  clearTimeout(timerPasse);
  if (!estado || estado.fim) return;
  const vez = estado.vez;
  const acao = acaoNecessaria(estado);
  const seq = estado.seq;

  if (vez === meuLugar) {
    if (acao === "passar") {
      timerPasse = setTimeout(() => {
        if (estado.seq === seq) fazer((e) => passar(e, meuLugar));
      }, 1400);
    }
    return;
  }
  if (modo !== "cpu" || jogadores[vez].tipo !== "cpu") return;

  posePor(vez, "pensando");
  let espera = acao === "comprar" ? 650 : acao === "passar" ? 1100 : 900 + Math.random() * 900;
  if (estado.ultima && estado.ultima.tipo === "rodada") espera += 1400;
  timerCpu = setTimeout(() => {
    if (!estado || estado.seq !== seq) return;
    if (acao === "jogar") {
      const j = escolherJogadaCpu(estado, vez);
      fazer((e) => jogar(e, vez, j.id, j.lado));
    } else if (acao === "comprar") {
      fazer((e) => comprar(e, vez));
    } else {
      fazer((e) => passar(e, vez));
    }
  }, espera);
}

/* ========================================================================
   DESENHO
   ======================================================================== */

function desenharTudo() {
  if (!estado) return;
  desenharPlacar();
  desenharRivais();
  desenharMesa();
  desenharMao();
  desenharStatus();
}

function nomeTime(e, time) {
  if (!e.duplas) return time === meuLugar ? "Você" : jogadores[time].nome;
  const membros = [0, 1, 2, 3].filter((l) => timeDe(e, l) === time);
  if (membros.includes(meuLugar)) {
    const parceiro = membros.find((l) => l !== meuLugar);
    return `Você e ${jogadores[parceiro].nome}`;
  }
  return membros.map((l) => jogadores[l].nome).join(" e ");
}

function avatarMini(lugar) {
  const j = jogadores[lugar];
  if (j.tipo === "cpu") return `<img class="dm-mini-foto" src="${imgPersonagem(j.personagem, "neutro")}" alt="" />`;
  return htmlInicial(j.nome, "mini");
}

function desenharPlacar() {
  const e = estado;
  const div = el("placar");
  const times = [];
  const meu = timeDe(e, meuLugar);
  for (let k = 0; k < numTimes(e); k++) times.push((meu + k) % numTimes(e));
  const maior = Math.max(...e.placar);
  div.innerHTML =
    times
      .map((t) => {
        const membros = e.duplas ? [0, 1, 2, 3].filter((l) => timeDe(e, l) === t) : [t];
        const meu = membros.includes(meuLugar);
        return (
          `<div class="dm-placar-time${meu ? " meu" : ""}${e.placar[t] === maior && maior > 0 ? " lider" : ""}">` +
          `<span class="dm-placar-fotos">${membros.map(avatarMini).join("")}</span>` +
          `<span class="dm-placar-nome">${escaparHtml(e.duplas ? (meu ? "Nós" : "Eles") : nomeExibido(t))}</span>` +
          `<b class="dm-placar-pontos">${e.placar[t]}</b>` +
          `</div>`
        );
      })
      .join("") + `<span class="dm-placar-alvo">até ${e.alvo}</span>`;
}

function htmlVersos(qtd) {
  let s = "";
  for (let i = 0; i < Math.min(qtd, 9); i++) s += "<i></i>";
  return s;
}

function desenharRivais() {
  const e = estado;
  const div = el("rivais");
  const lugares = [];
  for (let k = 1; k < e.n; k++) lugares.push((meuLugar + k) % e.n);
  div.className = "dm-rivais n" + lugares.length;
  // mantém os cards (e as falas) entre um desenho e outro
  lugares.forEach((l) => {
    let card = el("rival-" + l);
    if (!card) {
      card = document.createElement("div");
      card.id = "rival-" + l;
      card.className = "dm-rival";
      const j = jogadores[l];
      const foto =
        j.tipo === "cpu"
          ? `<img class="dm-rival-foto" id="foto-${l}" src="${imgPersonagem(j.personagem, "neutro")}" data-pose="neutro" alt="${escaparHtml(j.nome)}" />`
          : `<span class="dm-rival-foto dm-rival-inicial">${htmlInicial(j.nome)}</span>`;
      card.innerHTML =
        `<div class="dm-rival-avatar${j.tipo === "cpu" ? " personagem" : ""}">${foto}</div>` +
        `<div class="dm-rival-info"><b class="dm-rival-nome">${escaparHtml(j.nome)}</b>` +
        `<span class="dm-rival-tag" id="tag-${l}"></span>` +
        `<span class="dm-rival-pecas" id="pecas-${l}"></span></div>` +
        `<div class="dm-fala" id="fala-${l}"></div>`;
      div.appendChild(card);
    }
    card.classList.toggle("vez", e.vez === l && !e.fim);
    card.classList.toggle("parceiro", !!e.duplas && timeDe(e, l) === timeDe(e, meuLugar));
    const qtd = e.maos[l].length;
    el("pecas-" + l).innerHTML = `<span class="dm-versos">${htmlVersos(qtd)}</span><small>${qtd} peça${qtd === 1 ? "" : "s"}</small>`;
    el("tag-" + l).textContent = e.duplas && timeDe(e, l) === timeDe(e, meuLugar) ? "Parceiro" : "";
  });
  // remove cards de lugares que não existem mais
  [...div.children].forEach((c) => {
    const l = Number(c.id.replace("rival-", ""));
    if (!lugares.includes(l)) c.remove();
  });
}

function marcarPassou(lugar) {
  const alvo = lugar === meuLugar ? el("voce") : el("rival-" + lugar);
  if (!alvo) return;
  alvo.classList.remove("passou");
  void alvo.offsetWidth;
  alvo.classList.add("passou");
  setTimeout(() => alvo.classList.remove("passou"), 1600);
}

function limiteMesa() {
  const box = el("mesaPecas").getBoundingClientRect();
  if (!box.width || !box.height) return 6;
  const prop = box.width / box.height;
  return Math.max(3, Math.min(10, Math.round(prop * 4.4)));
}

function desenharMesa() {
  const e = estado;
  const L = limiteMesa();
  const fantasmas = [];
  if (selecionada && e.vez === meuLugar && !e.fim) {
    ladosPossiveis(e, selecionada).forEach((lado) => {
      fantasmas.push({ lado, pos: posicaoFantasma(e.mesa, selecionada, lado, L) });
    });
  }
  const nova = animar && !animar.comprada ? animar.id : null;
  const { svg } = svgMesa(e.mesa, L, { nova, fantasmas });
  const area = el("mesaPecas");
  area.innerHTML = e.mesa ? svg : `<div class="dm-mesa-vazia">${e.vez === meuLugar ? "Sua vez de começar!" : "Esperando a primeira peça..."}</div>`;
  if (nova) {
    const g = area.querySelector(".dm-peca.nova");
    if (g) {
      const deBaixo = animar.lugar === meuLugar;
      g.style.setProperty("--de-y", deBaixo ? "260px" : "-260px");
    }
    animar = { ...animar, id: null }; // anima uma vez só
  }
  area.querySelectorAll(".dm-fantasma").forEach((g) => {
    const lado = g.dataset.lado;
    const escolher = () => jogarPeca(selecionada, lado);
    g.addEventListener("click", escolher);
    g.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") escolher();
    });
  });
  // monte
  const qtd = e.monte.length;
  el("monteQtd").textContent = qtd;
  el("monte").style.display = e.n === 4 ? "none" : "";
  el("monte").classList.toggle("vazio", qtd === 0);
  el("monte").classList.toggle("chamando", e.vez === meuLugar && acaoNecessaria(e) === "comprar");
}

function ordenarMao(mao) {
  return mao.slice().sort((a, b) => Number(a[0]) - Number(b[0]) || Number(a[1]) - Number(b[1]));
}

function desenharMao() {
  const e = estado;
  const div = el("mao");
  const minhaVez = e.vez === meuLugar && !e.fim;
  const acao = minhaVez ? acaoNecessaria(e) : null;
  div.innerHTML = "";
  div.classList.toggle("minha-vez", minhaVez);
  ordenarMao(e.maos[meuLugar]).forEach((id) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dm-mao-peca";
    b.dataset.id = id;
    const joga = acao === "jogar" && ladosPossiveis(e, id).length > 0;
    if (minhaVez) b.classList.add(joga ? "jogavel" : "apagada");
    if (id === selecionada) b.classList.add("selecionada");
    if (animar && animar.comprada && animar.id === id) b.classList.add("comprada");
    b.setAttribute("aria-label", `Peça ${id[0]} e ${id[1]}`);
    b.innerHTML = svgPecaSolta(id);
    b.addEventListener("click", () => tocarPecaDaMao(id));
    div.appendChild(b);
  });
  if (animar && animar.comprada) animar = null;
  el("btnComprar").style.display = acao === "comprar" ? "" : "none";
}

function balancarPeca(id) {
  const b = el("mao").querySelector(`[data-id="${id}"]`);
  if (!b) return;
  b.classList.remove("nao");
  void b.offsetWidth;
  b.classList.add("nao");
}

function desenharStatus() {
  const e = estado;
  const j = jogadores[meuLugar];
  el("voceQuem").innerHTML = `${htmlInicial(j.nome, "mini")}<b>Você</b>${e.duplas ? `<small>dupla com ${escaparHtml(jogadores[(meuLugar + 2) % 4].nome)}</small>` : ""}`;
  el("voce").classList.toggle("vez", e.vez === meuLugar && !e.fim);
  const st = el("status");
  if (e.fim) {
    st.textContent = "Fim da rodada";
    return;
  }
  if (e.vez !== meuLugar) {
    st.textContent = `Vez de ${jogadores[e.vez].nome}`;
    return;
  }
  const acao = acaoNecessaria(e);
  if (acao === "jogar") st.textContent = e.mesa ? "Sua vez! Toque numa peça que encaixa." : "Sua vez! Toque numa peça para começar.";
  else if (acao === "comprar") st.textContent = "Nenhuma peça encaixa: compre do monte.";
  else st.textContent = "Nenhuma peça encaixa e o monte acabou...";
}

/* ---------- falas e caras ---------- */

function falar(lugar, texto, ms) {
  const b = el("fala-" + lugar);
  if (!b || !texto) return;
  // um balão por vez, para não encavalar no celular
  document.querySelectorAll(".dm-fala.mostrar").forEach((o) => o !== b && o.classList.remove("mostrar"));
  b.textContent = texto;
  b.classList.remove("mostrar");
  void b.offsetWidth;
  b.classList.add("mostrar");
  clearTimeout(timersFala[lugar]);
  timersFala[lugar] = setTimeout(() => b.classList.remove("mostrar"), ms || 2300);
}

function posePor(lugar, pose, ms) {
  const img = el("foto-" + lugar);
  if (!img || !jogadores[lugar] || jogadores[lugar].tipo !== "cpu") return;
  if (img.dataset.pose !== pose) {
    img.dataset.pose = pose;
    img.src = imgPersonagem(jogadores[lugar].personagem, pose);
    if (pose !== "neutro" && pose !== "pensando") {
      img.classList.remove("reage");
      void img.offsetWidth;
      img.classList.add("reage");
    }
  }
  clearTimeout(timersPose[lugar]);
  if (ms) {
    timersPose[lugar] = setTimeout(() => {
      const volta = estado && !estado.fim && estado.vez === lugar ? "pensando" : "neutro";
      posePor(lugar, volta);
    }, ms);
  }
}

function mostrarToast(texto, ms) {
  const t = el("toast");
  t.textContent = texto;
  t.classList.remove("mostrar");
  void t.offsetWidth;
  t.classList.add("mostrar");
  clearTimeout(timerToast);
  timerToast = setTimeout(() => t.classList.remove("mostrar"), ms || 1900);
}

/* ---------- fim da rodada / partida ---------- */

function htmlPecasMini(mao) {
  if (!mao.length) return '<span class="dm-fim-bateu">bateu!</span>';
  return ordenarMao(mao)
    .map((id) => `<span class="dm-fim-peca">${svgPecaSolta(id)}</span>`)
    .join("");
}

function desenharFim() {
  const e = estado;
  if (!e || !e.fim) return;
  const f = e.fim;
  const div = el("fimRodada");
  const meuTime = timeDe(e, meuLugar);
  const venci = f.tipo !== "empate" && f.time === meuTime;
  const campeao = f.campeao !== null && f.campeao !== undefined;
  let titulo, linha, figura;

  if (f.tipo === "empate") {
    titulo = "Empatou!";
    linha = "O jogo trancou e as somas deram iguais. Ninguém pontua.";
    figura = `<div class="dm-fim-icone empate">=</div>`;
  } else {
    const quem = f.lugar === meuLugar ? "Você" : jogadores[f.lugar].nome;
    titulo = TIPOS_BATIDA[f.tipo].nome + "!";
    if (f.tipo === "trancado") linha = `${e.duplas ? "A dupla de " + quem : quem} tinha menos pontos na mão.`;
    else linha = `${quem} ${f.lugar === meuLugar ? "bateu" : "bateu"}${e.duplas && f.lugar !== meuLugar && timeDe(e, f.lugar) === meuTime ? " (seu parceiro!)" : ""}.`;
    linha += ` <b class="dm-fim-pontos">+${f.pontos} ponto${f.pontos > 1 ? "s" : ""}</b>`;
    const j = jogadores[f.lugar];
    figura =
      j.tipo === "cpu"
        ? `<img class="dm-fim-foto" src="${imgPersonagem(j.personagem, "feliz")}" alt="" />`
        : `<div class="dm-fim-icone${venci ? " ganhou" : ""}">${venci ? TROFEU : htmlInicial(j.nome)}</div>`;
  }

  if (campeao) {
    titulo = venci ? (e.duplas ? "Vocês venceram a partida!" : "Você venceu a partida!") : `${nomeTime(e, f.campeao)} ${e.duplas ? "venceram" : "venceu"} a partida!`;
    linha = `${TIPOS_BATIDA[f.tipo].nome} fechou o placar em ${e.placar.join(" a ")}.`;
  }

  const maos = [];
  for (let k = 0; k < e.n; k++) {
    const l = (meuLugar + k) % e.n;
    maos.push(
      `<div class="dm-fim-mao"><span class="dm-fim-quem">${avatarMini(l)}<b>${escaparHtml(nomeExibido(l))}</b></span>` +
        `<span class="dm-fim-pecas">${htmlPecasMini(e.maos[l])}</span>` +
        `<small>${somaMao(e, l)} pts</small></div>`
    );
  }

  div.className = "dm-fim" + (campeao ? " campeao" : "") + (venci ? " venci" : "");
  div.innerHTML =
    `<div class="dm-fim-caixa">` +
    (campeao && venci ? CONFETES : "") +
    figura +
    `<h3>${escaparHtml(titulo)}</h3><p>${linha}</p>` +
    `<div class="dm-fim-maos">${maos.join("")}</div>` +
    `<div class="dm-fim-botoes">` +
    (campeao
      ? `<button class="btn btn-primary btn-grande" id="btnRevanche" type="button">Jogar de novo</button>` +
        (modo === "cpu" ? `<button class="btn btn-secondary" id="btnTrocar" type="button">Trocar jogadores</button>` : "")
      : `<button class="btn btn-primary btn-grande" id="btnProxima" type="button">Próxima rodada</button>`) +
    `</div></div>`;
  div.style.display = "flex";

  if (campeao) tocar(venci ? "vitoria" : "derrota");
  else if (f.tipo === "empate") tocar("empate");
  else if (venci) tocar("vitoria");

  const bp = el("btnProxima");
  if (bp) bp.addEventListener("click", () => fazer((x) => proximaRodada(x)));
  const br = el("btnRevanche");
  if (br) br.addEventListener("click", () => fazer((x) => (x.fim ? revanche(x) : null)));
  const bt = el("btnTrocar");
  if (bt) bt.addEventListener("click", voltarParaConfig);
}

const TROFEU =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>';
const CONFETES = `<div class="dm-confetes" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>`;

function voltarParaConfig() {
  clearTimeout(timerCpu);
  clearTimeout(timerPasse);
  clearTimeout(timerFim);
  estado = null;
  el("rivais").innerHTML = "";
  el("fimRodada").style.display = "none";
  mostrarArea("config");
  desenharConvidados();
}

el("btnSairPartida").addEventListener("click", () => {
  if (modo === "cpu") {
    if (!estado || estado.fim || confirm("Sair da partida? O jogo atual vai ser perdido.")) voltarParaConfig();
  } else if (confirm("Sair da partida? Ela acaba para todo mundo.")) {
    sairDaSalaDomino();
  }
});

window.addEventListener("resize", () => {
  if (estado && el("areaJogo").style.display !== "none") desenharMesa();
});

/* ========================================================================
   MODO ONLINE
   ======================================================================== */

el("btnModoCpu").addEventListener("click", () => trocarModo("cpu"));
el("btnModoOnline").addEventListener("click", () => trocarModo("online"));

function trocarModo(m) {
  if (m === modo && (m === "cpu" ? el("areaConfig") : el("areaOnlineLobby")).style.display !== "none") return;
  modo = m;
  el("btnModoCpu").className = "btn " + (m === "cpu" ? "btn-primary" : "btn-secondary");
  el("btnModoOnline").className = "btn " + (m === "online" ? "btn-primary" : "btn-secondary");
  if (m === "cpu") {
    pararDeEscutarSalas();
    voltarParaConfig();
  } else {
    clearTimeout(timerCpu);
    estado = null;
    mostrarLobby();
  }
}

function mostrarLobby() {
  mostrarArea("lobby");
  db.ref(`salas/${JOGO}`).on("value", (snap) => desenharSalasAbertas(snap.val() || {}));
}

function pararDeEscutarSalas() {
  if (typeof db !== "undefined") db.ref(`salas/${JOGO}`).off();
}

function desenharSalasAbertas(salas) {
  const lista = el("listaSalas");
  const eu = getUser();
  const abertas = Object.keys(salas).filter((id) => {
    const s = salas[id];
    const nomes = Object.keys((s && s.jogadores) || {});
    return s && s.status === "aguardando" && nomes.length < 4 && !nomes.includes(eu);
  });
  if (!abertas.length) {
    lista.innerHTML = '<p class="dm-vazio">Nenhuma sala aberta no momento.</p>';
    return;
  }
  lista.innerHTML = "";
  abertas.forEach((id) => {
    const s = salas[id];
    const nomes = Object.keys(s.jogadores || {});
    const item = document.createElement("div");
    item.className = "dm-sala-item";
    item.innerHTML =
      `<span class="dm-sala-fotos">${nomes.map((n) => htmlInicial(n, "mini")).join("")}</span>` +
      `<span class="dm-sala-texto"><b>Sala de ${escaparHtml(s.criadoPor)}</b><small>${nomes.length} de 4 jogadores</small></span>`;
    const b = document.createElement("button");
    b.className = "btn btn-primary";
    b.type = "button";
    b.textContent = "Entrar";
    b.addEventListener("click", () => entrarNaSala(id));
    item.appendChild(b);
    lista.appendChild(item);
  });
}

el("btnCriarSala").addEventListener("click", () => {
  const eu = getUser();
  const ref = db.ref(`salas/${JOGO}`).push();
  ref
    .set({
      criadoPor: eu,
      criadoEm: firebase.database.ServerValue.TIMESTAMP,
      status: "aguardando",
      jogadores: { [eu]: firebase.database.ServerValue.TIMESTAMP },
    })
    .then(() => {
      pararDeEscutarSalas();
      salaAtual = { id: ref.key };
      escutarSala(ref.key);
    });
});

function entrarNaSala(salaId) {
  const eu = getUser();
  refSala(JOGO, salaId).transaction(
    (sala) => {
      if (!sala) return sala;
      const nomes = Object.keys(sala.jogadores || {});
      if (sala.status !== "aguardando" || (nomes.length >= 4 && !nomes.includes(eu))) return; // aborta
      sala.jogadores = sala.jogadores || {};
      sala.jogadores[eu] = Date.now();
      return sala;
    },
    (erro, ok) => {
      if (erro || !ok) {
        mostrarToast("Não deu para entrar: a sala encheu ou já começou.");
        return;
      }
      pararDeEscutarSalas();
      salaAtual = { id: salaId };
      escutarSala(salaId);
    }
  );
}

function escutarSala(salaId) {
  salvarSalaLocal(JOGO, salaId);
  modo = "online";
  el("btnModoCpu").className = "btn btn-secondary";
  el("btnModoOnline").className = "btn btn-primary";
  refSala(JOGO, salaId).on("value", (snap) => {
    const sala = snap.val();
    if (!sala) {
      sairParaLobby("A sala foi encerrada.");
      return;
    }
    salaInfo = sala;
    desenharSala(sala);
  });
}

function sairParaLobby(aviso) {
  if (salaAtual) refSala(JOGO, salaAtual.id).off();
  salaAtual = null;
  salaInfo = null;
  estado = null;
  limparSalaLocal(JOGO);
  clearTimeout(timerFim);
  el("rivais").innerHTML = "";
  el("fimRodada").style.display = "none";
  if (modo === "online") {
    mostrarLobby();
    if (aviso) setTimeout(() => alert(aviso), 50);
  }
}

function desenharSala(sala) {
  const eu = getUser();
  if (sala.status === "aguardando") {
    mostrarArea("espera");
    const nomes = Object.keys(sala.jogadores || {}).sort((a, b) => sala.jogadores[a] - sala.jogadores[b]);
    el("esperaCriador").textContent = sala.criadoPor;
    el("esperaJogadores").innerHTML = nomes
      .map((n) => `<span class="dm-jogador-badge">${htmlInicial(n)}<span>${escaparHtml(n)}${n === eu ? " (você)" : ""}</span></span>`)
      .join("") + Array.from({ length: 4 - nomes.length }, () => '<span class="dm-jogador-badge vago"><span class="dm-inicial">?</span><span>Lugar livre</span></span>').join("");
    const souCriador = sala.criadoPor === eu;
    el("btnComecarOnline").style.display = souCriador ? "" : "none";
    el("btnComecarOnline").disabled = nomes.length < 2;
    el("esperaSoCriador").style.display = souCriador ? "none" : "";
    el("esperaTexto").textContent = nomes.length < 2 ? "Esperando mais alguém entrar (2 a 4 jogadores)..." : `${nomes.length} jogadores na mesa. ${nomes.length < 4 ? "Ainda cabe mais gente!" : "Mesa cheia!"}`;
    el("esperaDuplas").innerHTML = nomes.length === 4 ? `Com 4 é em duplas: <b>${escaparHtml(nomes[0])} e ${escaparHtml(nomes[2])}</b> contra <b>${escaparHtml(nomes[1])} e ${escaparHtml(nomes[3])}</b>.` : "";
    return;
  }

  if (sala.status === "abandonada") {
    if (sala.saiu !== eu) {
      const quem = sala.saiu || "Alguém";
      sairParaLobby(`${quem} saiu da partida.`);
    }
    return;
  }

  if (sala.status === "jogando" && sala.estado) {
    let e;
    try {
      e = JSON.parse(sala.estado);
    } catch (err) {
      return;
    }
    const lugar = e.nomes.indexOf(eu);
    if (lugar < 0) {
      sairParaLobby("Essa partida já começou sem você.");
      return;
    }
    if (!estado) {
      meuLugar = lugar;
      jogadores = e.nomes.map((n) => ({ nome: n, tipo: n === eu ? "eu" : "humano" }));
      ultimoSeq = null;
      el("rivais").innerHTML = "";
      mostrarArea("jogo");
    }
    aplicarEstado(e);
  }
}

el("btnComecarOnline").addEventListener("click", () => {
  if (!salaAtual || !salaInfo) return;
  const nomes = Object.keys(salaInfo.jogadores || {}).sort((a, b) => salaInfo.jogadores[a] - salaInfo.jogadores[b]);
  if (nomes.length < 2) return;
  const e = novaPartida(nomes);
  refSala(JOGO, salaAtual.id).update({ status: "jogando", estado: JSON.stringify(e) });
});

el("btnSairEspera").addEventListener("click", sairDaSalaDomino);

function sairDaSalaDomino() {
  if (!salaAtual) return;
  const eu = getUser();
  const ref = refSala(JOGO, salaAtual.id);
  const sala = salaInfo;
  ref.off();
  if (sala && sala.status === "jogando") {
    ref.update({ status: "abandonada", saiu: eu }).then(() => setTimeout(() => ref.remove(), 8000));
  } else if (sala && sala.criadoPor === eu) {
    ref.remove();
  } else {
    ref.child("jogadores/" + eu).remove();
  }
  salaAtual = null;
  sairParaLobby();
}

/* ========================================================================
   INÍCIO
   ======================================================================== */

desenharConvidados();
const salaSalva = lerSalaLocal(JOGO);
if (salaSalva && typeof db !== "undefined") {
  modo = "online";
  salaAtual = { id: salaSalva };
  escutarSala(salaSalva);
} else {
  mostrarArea("config");
}
