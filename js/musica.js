// Qual é a Música? — toca um trecho e quem acertar primeiro pontua mais.
//
// Os trechos são as prévias oficiais de 30 segundos do Deezer, tocadas
// direto de lá (nada de áudio fica guardado no site). A lista de músicas
// (só o id do Deezer, título e artista) está em js/musica-lista.js. O link
// da prévia expira em poucas horas, por isso cada aparelho busca o link na
// hora de tocar, pela API pública do Deezer (JSONP, sem chave).
//
// Firebase: salas/musica/{salaId} = {
//   criadoPor, criadoEm, jogadores: {nome: true}, status: aguardando|jogando|fim,
//   categoria, qtd, somOnde: todos|criador,
//   partida: { id, musicas: [{id, t, a, capa, link, opcoes: [..], certa}],
//              atual, fase: tocando|revelar, inicioEm, revelarEm },
//   respostas: { [indiceMusica]: { [nome]: { op, t } } }
// }
// salas/musica-historico/{categoria}/{idDeezer} = hora em que tocou
// (para não repetir as mesmas músicas nas próximas partidas).

const JOGO = "musica";
const V_IMG = "?v=1";
const DURACAO_MS = 20000; // tempo para responder
const REVELAR_MS = 6500; // tempo mostrando a resposta
const CONTAGEM_MS = 3500; // 3, 2, 1 antes de tocar
const PONTOS_ORDEM = [10, 7, 5];
const PONTOS_OUTROS = 3;

const CATEGORIAS = [
  { id: "sertanejo", nome: "Sertanejo", cor: "#e8590c" },
  { id: "samba", nome: "Samba e Pagode", cor: "#f08c00" },
  { id: "rock", nome: "Rock", cor: "#e03131" },
  { id: "mpb", nome: "MPB", cor: "#2f9e44" },
  { id: "pop", nome: "Pop", cor: "#d6336c" },
  { id: "hiphop", nome: "Hip Hop", cor: "#495057" },
  { id: "dance", nome: "Dance", cor: "#ae3ec9" },
  { id: "nacionais", nome: "Nacionais", sub: "sucessos brasileiros", cor: "#2b8a3e" },
  { id: "anos70", nome: "Anos 70", cor: "#9c36b5" },
  { id: "anos80", nome: "Anos 80", cor: "#1c7ed6" },
  { id: "anos90", nome: "Anos 90", cor: "#0c8599" },
  { id: "antena1", nome: "Internacionais", sub: "estilo rádio Antena 1", cor: "#b08900" },
  { id: "misturado", nome: "Tudo misturado", cor: "#5f3dc4" },
];

const eu = getUser();
let salaAtual = null; // { id } no modo online
let modoSolo = false;
let salaCache = null;
let chaveMusicaMostrada = null; // partida.id + índice da música na tela
let faseMostrada = null;
let timerTick = null;
let timerHost = null;
let timerPlay = null;
let offsetServidor = 0;
let ultimoSegundo = null;
let fimMostrado = null;

db.ref(".info/serverTimeOffset").on("value", (s) => (offsetServidor = s.val() || 0));
function agora() {
  return Date.now() + offsetServidor;
}

const $ = (id) => document.getElementById(id);
const areas = { lobby: $("areaLobby"), espera: $("areaEspera"), jogo: $("areaJogo"), fim: $("areaFim") };
function mostrarArea(nome) {
  Object.keys(areas).forEach((k) => (areas[k].style.display = k === nome ? "block" : "none"));
}

function escaparHtml(texto) {
  const d = document.createElement("div");
  d.textContent = texto == null ? "" : String(texto);
  return d.innerHTML;
}

function embaralhar(lista) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normalizar(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function categoria(id) {
  return CATEGORIAS.find((c) => c.id === id) || CATEGORIAS[0];
}

/* ========================================================================
   ARTE (Google Flow) E SONS
   ======================================================================== */

const POSES = ["neutro", "ouvindo", "comemorando", "surpreso", "triste", "pensando"];
// O disco deu lugar à bicha escolhida (Agnes, Cícera ou Pitty), que apresenta o jogo.
const POSE_BICHO_MUSICA = { ouvindo: "pensando", comemorando: "feliz" };
function imgDisco(p) {
  return imgBicho(bichoEscolhido(), POSE_BICHO_MUSICA[p] || p, "fone");
}
function atualizarApresentadora() {
  document.querySelectorAll(".host-bicho").forEach((img) => {
    img.src = imgDisco(img.dataset.pose || "neutro");
    img.alt = nomeBicho();
  });
}
function imgIcone(id) {
  return "img/musica/icone-" + id + ".webp" + V_IMG;
}
preCarregarBicho(bichoEscolhido(), "fone");
montarEscolhaBicho($("escolhaBicho"), "Quem apresenta", atualizarApresentadora, "fone");
atualizarApresentadora();

function poseDisco(pose) {
  const img = $("discoJogo");
  if (img.dataset.pose === pose) return;
  img.dataset.pose = pose;
  img.src = imgDisco(pose);
  img.classList.remove("pula");
  void img.offsetWidth;
  img.classList.add("pula");
}

const CORES_AVATAR = ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#38d9a9", "#4dabf7", "#748ffc", "#da77f2", "#f783ac"];
function corDoNome(nome) {
  let h = 0;
  for (const ch of String(nome)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CORES_AVATAR[h % CORES_AVATAR.length];
}
function htmlAvatar(nome, classe) {
  const inicial = escaparHtml(String(nome || "?").trim().charAt(0).toUpperCase() || "?");
  return `<span class="stop-avatar ${classe || ""}" style="--cor:${corDoNome(nome)}">${inicial}</span>`;
}

const som = criarSons("musica-som", "btnSom");
const SONS = {
  clique: (c, t) => som.nota(c, t, 0.06, "triangle", 520, 0.18, 700),
  tique: (c, t) => som.nota(c, t, 0.12, "square", 660, 0.1, null, 2200),
  vai: (c, t) => {
    som.nota(c, t, 0.25, "square", 990, 0.12, null, 2600);
    som.nota(c, t, 0.25, "triangle", 1320, 0.18);
  },
  // acerto: arpejo brilhante subindo com "brilho"
  acerto: (c, t) => {
    [784, 988, 1175, 1568].forEach((f, i) => som.nota(c, t + i * 0.07, 0.22, "triangle", f, 0.28));
    som.nota(c, t + 0.28, 0.5, "sine", 2093, 0.08);
    som.nota(c, t + 0.33, 0.4, "sine", 2637, 0.05);
  },
  // erro: buzina grave descendo
  erro: (c, t) => {
    som.nota(c, t, 0.22, "sawtooth", 196, 0.2, 170, 900);
    som.nota(c, t + 0.2, 0.42, "sawtooth", 165, 0.2, 110, 800);
  },
  outroAcertou: (c, t) => som.nota(c, t, 0.12, "sine", 1046, 0.1, 1318),
  revelar: (c, t) => {
    som.nota(c, t, 0.35, "triangle", 523, 0.18, 1046);
    som.nota(c, t + 0.18, 0.4, "sine", 1568, 0.08);
  },
  ninguem: (c, t) => {
    som.nota(c, t, 0.3, "triangle", 440, 0.2, 392);
    som.nota(c, t + 0.28, 0.5, "triangle", 392, 0.2, 330);
  },
};
function tocar(nome) {
  if (SONS[nome]) som.tocar(SONS[nome]);
  else if (som.comuns[nome]) som.tocar(som.comuns[nome]);
}

/* ========================================================================
   ÁUDIO DO DEEZER
   ======================================================================== */

const player = $("player");
let audioLiberado = false;
let somLigado = localStorage.getItem("musica-som") !== "0";
$("btnSom").addEventListener("click", () => {
  somLigado = localStorage.getItem("musica-som") !== "0";
  player.muted = !somLigado;
});
player.muted = !somLigado;

// O celular só deixa tocar áudio depois de um toque na tela: no primeiro
// toque tocamos um silêncio no mesmo elemento <audio>, que fica liberado.
const SILENCIO =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
function liberarAudio() {
  if (audioLiberado) return;
  audioLiberado = true;
  if (!player.src) {
    player.src = SILENCIO;
    const p = player.play();
    if (p && p.catch) p.catch(() => {});
  }
}
document.addEventListener("pointerdown", liberarAudio, { capture: true });
document.addEventListener("keydown", liberarAudio, { capture: true });

let jsonpN = 0;
function jsonp(url) {
  return new Promise((resolve) => {
    const cb = "__mu" + jsonpN++ + "_" + Date.now();
    const s = document.createElement("script");
    const limpar = () => {
      delete window[cb];
      s.remove();
    };
    const t = setTimeout(() => {
      limpar();
      resolve(null);
    }, 9000);
    window[cb] = (d) => {
      clearTimeout(t);
      limpar();
      resolve(d);
    };
    s.src = url + (url.includes("?") ? "&" : "?") + "output=jsonp&callback=" + cb;
    s.onerror = () => {
      clearTimeout(t);
      limpar();
      resolve(null);
    };
    document.head.appendChild(s);
  });
}

// Busca os dados atuais da faixa (prévia, capa e link). Se o id não tiver
// mais prévia, tenta achar a mesma música pela busca.
async function buscarFaixa(m) {
  let d = await jsonp("https://api.deezer.com/track/" + m.id);
  if (!d || d.error || !d.preview) {
    const r = await jsonp("https://api.deezer.com/search?q=" + encodeURIComponent(m.a + " " + m.t));
    const achada = r && r.data && r.data.find((x) => x.preview && normalizar(x.title).includes(normalizar(m.t)));
    if (!achada) return null;
    d = achada;
  }
  return {
    preview: d.preview,
    capa: (d.album && (d.album.cover_big || d.album.cover_medium)) || "",
    link: d.link || "https://www.deezer.com/track/" + m.id,
  };
}

let faixaCarregada = null; // chave da música cujo áudio está no player
let faixaPromessa = null;
function prepararAudio(chave, musica) {
  if (faixaCarregada === chave && faixaPromessa) return faixaPromessa;
  faixaCarregada = chave;
  faixaPromessa = buscarFaixa(musica).then((f) => {
    if (faixaCarregada !== chave) return f;
    if (f) {
      player.src = f.preview;
      player.load();
    }
    return f;
  });
  return faixaPromessa;
}

function tocarAudioEm(chave, inicioEm, deveTocar) {
  clearTimeout(timerPlay);
  if (!deveTocar) return;
  const dar = () => {
    if (faixaCarregada !== chave) return;
    const atraso = (agora() - inicioEm) / 1000;
    try {
      if (atraso > 0.3 && player.duration && atraso < player.duration) player.currentTime = atraso;
    } catch (e) {}
    player.volume = 1;
    const p = player.play();
    if (p && p.catch) {
      p.catch(() => {
        $("btnTocarAqui").style.display = "block";
      });
    }
  };
  const espera = inicioEm - agora();
  faixaPromessa.then(() => {
    if (espera > 0) timerPlay = setTimeout(dar, Math.max(0, inicioEm - agora()));
    else dar();
  });
}

$("btnTocarAqui").addEventListener("click", () => {
  $("btnTocarAqui").style.display = "none";
  const p = player.play();
  if (p && p.catch) p.catch(() => {});
});

let fadeTimer = null;
function pararAudio(suave) {
  clearTimeout(timerPlay);
  clearInterval(fadeTimer);
  if (!suave) {
    player.pause();
    return;
  }
  fadeTimer = setInterval(() => {
    const v = player.volume - 0.08;
    if (v <= 0.05) {
      clearInterval(fadeTimer);
      player.pause();
      player.volume = 1;
    } else player.volume = v;
  }, 80);
}

/* ========================================================================
   SORTEIO DAS MÚSICAS
   ======================================================================== */

function poolDaCategoria(catId) {
  if (catId === "misturado") {
    const vistos = new Set();
    const todos = [];
    Object.keys(MUSICAS).forEach((k) =>
      MUSICAS[k].forEach((m) => {
        if (!vistos.has(m[0])) {
          vistos.add(m[0]);
          todos.push(m);
        }
      })
    );
    return todos;
  }
  return MUSICAS[catId] || [];
}

function rotulo(m) {
  return { t: m[1], a: m[2] };
}

// Escolhe as músicas da partida, evitando as que tocaram recentemente, e
// monta as 4 opções de cada uma (3 erradas da mesma categoria).
async function sortearMusicas(catId, qtd, historico) {
  const pool = poolDaCategoria(catId);
  let candidatas = pool.filter((m) => !historico[m[0]]);
  let zerouHistorico = false;
  if (candidatas.length < qtd * 2) {
    candidatas = pool.slice();
    zerouHistorico = true;
  }
  // no máximo 2 músicas do mesmo artista por partida
  const porArtista = {};
  const ordem = embaralhar(candidatas).filter((m) => {
    const k = normalizar(m[2]);
    porArtista[k] = (porArtista[k] || 0) + 1;
    return porArtista[k] <= 2;
  });

  const escolhidas = [];
  const titulosUsados = new Set();
  let i = 0;
  while (escolhidas.length < qtd && i < ordem.length) {
    // confere em lotes se as prévias ainda existem
    const lote = [];
    while (lote.length < qtd - escolhidas.length + 2 && i < ordem.length) {
      const m = ordem[i++];
      const k = normalizar(m[1]);
      if (titulosUsados.has(k)) continue;
      titulosUsados.add(k);
      lote.push(m);
    }
    const faixas = await Promise.all(lote.map((m) => buscarFaixa({ id: m[0], t: m[1], a: m[2] })));
    lote.forEach((m, j) => {
      if (faixas[j] && escolhidas.length < qtd) escolhidas.push({ m, f: faixas[j] });
    });
  }

  const musicas = escolhidas.map(({ m, f }) => {
    const certaT = normalizar(m[1]);
    const erradas = embaralhar(pool)
      .filter((x) => normalizar(x[1]) !== certaT)
      .reduce((acc, x) => {
        if (acc.length < 3 && !acc.some((y) => normalizar(y[1]) === normalizar(x[1]))) acc.push(x);
        return acc;
      }, []);
    const opcoes = embaralhar([m, ...erradas]);
    return {
      id: m[0],
      t: m[1],
      a: m[2],
      capa: f.capa,
      link: f.link,
      opcoes: opcoes.map((x) => rotulo(x)),
      certa: opcoes.indexOf(m),
    };
  });
  return { musicas, zerouHistorico };
}

/* ========================================================================
   PONTUAÇÃO
   ======================================================================== */

// Ordem dos acertos pela hora do servidor: 1º 10, 2º 7, 3º 5, demais 3.
function resultadoDaMusica(musica, respostas) {
  const lista = Object.keys(respostas || {}).map((nome) => ({ nome, ...respostas[nome] }));
  const certos = lista.filter((r) => r.op === musica.certa).sort((a, b) => (a.t || 0) - (b.t || 0));
  const pontos = {};
  const posicao = {};
  certos.forEach((r, i) => {
    pontos[r.nome] = i < PONTOS_ORDEM.length ? PONTOS_ORDEM[i] : PONTOS_OUTROS;
    posicao[r.nome] = i + 1;
  });
  lista.forEach((r) => {
    if (!(r.nome in pontos)) pontos[r.nome] = 0;
  });
  // No treino a pontuação é pela rapidez: até 5s 10, até 10s 7, até 15s 5, depois 3.
  if (modoSolo && musica.inicioEm && pontos[eu]) {
    const seg = (respostas[eu].t - musica.inicioEm) / 1000;
    pontos[eu] = seg <= 5 ? 10 : seg <= 10 ? 7 : seg <= 15 ? 5 : 3;
  }
  return { pontos, posicao, certos: certos.map((r) => r.nome), respondidos: lista.map((r) => r.nome) };
}

function placarAte(sala, ateIndice) {
  const total = {};
  Object.keys(sala.jogadores || {}).forEach((n) => (total[n] = 0));
  const musicas = (sala.partida && sala.partida.musicas) || [];
  for (let i = 0; i <= ateIndice && i < musicas.length; i++) {
    const r = resultadoDaMusica(musicas[i], (sala.respostas || {})[i]);
    Object.keys(r.pontos).forEach((n) => (total[n] = (total[n] || 0) + r.pontos[n]));
  }
  return total;
}

/* ========================================================================
   LOBBY (online)
   ======================================================================== */

function mostrarLobby() {
  modoSolo = false;
  salaAtual = null;
  salaCache = null;
  pararTudo();
  mostrarArea("lobby");
  db.ref("salas/musica").on("value", (snap) => renderizarSalasAbertas(snap.val() || {}));
}

function pararDeEscutarSalas() {
  db.ref("salas/musica").off();
}

function renderizarSalasAbertas(salas) {
  const lista = $("listaSalas");
  const abertas = Object.keys(salas).filter((id) => {
    const s = salas[id];
    return s && s.status === "aguardando" && !(s.jogadores && s.jogadores[eu]);
  });
  if (!abertas.length) {
    lista.innerHTML = '<p class="stop-sala-vazia">Nenhuma sala aberta no momento.</p>';
    return;
  }
  lista.innerHTML = "";
  abertas.forEach((id) => {
    const s = salas[id];
    const nomes = Object.keys(s.jogadores || {});
    const c = categoria(s.categoria);
    const div = document.createElement("div");
    div.className = "stop-sala-item";
    div.innerHTML =
      `<img class="mu-sala-icone" src="${imgIcone(c.id)}" alt="" />` +
      `<span class="stop-sala-texto"><b>Sala de ${escaparHtml(s.criadoPor)}</b><small>${escaparHtml(c.nome)} · ${nomes.length} jogador${nomes.length === 1 ? "" : "es"}</small></span>` +
      `<span class="stop-sala-avatares">${nomes.slice(0, 4).map((n) => htmlAvatar(n, "mini")).join("")}</span>`;
    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.textContent = "Entrar";
    btn.addEventListener("click", () => entrarNaSala(id));
    div.appendChild(btn);
    lista.appendChild(div);
  });
}

$("btnCriarSala").addEventListener("click", () => {
  tocar("clique");
  const ref = db.ref("salas/musica").push();
  ref
    .set({
      criadoPor: eu,
      criadoEm: firebase.database.ServerValue.TIMESTAMP,
      jogadores: { [eu]: true },
      status: "aguardando",
      categoria: localStorage.getItem("musica-categoria") || "misturado",
      qtd: 10,
      somOnde: "todos",
    })
    .then(() => {
      pararDeEscutarSalas();
      escutarSala(ref.key);
    });
});

function entrarNaSala(id) {
  tocar("clique");
  refSala(JOGO, id)
    .child("jogadores/" + eu)
    .set(true)
    .then(() => {
      pararDeEscutarSalas();
      escutarSala(id);
    });
}

function escutarSala(id) {
  salaAtual = { id };
  modoSolo = false;
  salvarSalaLocal(JOGO, id);
  refSala(JOGO, id).on("value", (snap) => {
    const sala = snap.val();
    if (!sala) {
      refSala(JOGO, id).off();
      limparSalaLocal(JOGO);
      mostrarLobby();
      return;
    }
    salaCache = sala;
    renderizar(sala);
  });
}

function sairDaSalaOnline() {
  if (!salaAtual) return mostrarLobby();
  const id = salaAtual.id;
  const sala = salaCache;
  refSala(JOGO, id).off();
  limparSalaLocal(JOGO);
  const restantes = Object.keys((sala && sala.jogadores) || {}).filter((n) => n !== eu);
  if (!sala || restantes.length === 0) refSala(JOGO, id).remove();
  else {
    const upd = { ["jogadores/" + eu]: null };
    if (sala.criadoPor === eu) upd.criadoPor = restantes[0];
    refSala(JOGO, id).update(upd);
  }
  mostrarLobby();
}

/* ========================================================================
   SALA DE ESPERA
   ======================================================================== */

function montarCategorias() {
  $("gradeCategorias").innerHTML = CATEGORIAS.map(
    (c) =>
      `<button type="button" class="mu-cat" data-cat="${c.id}" style="--cor:${c.cor}">` +
      `<img src="${imgIcone(c.id)}" alt="" /><b>${escaparHtml(c.nome)}</b>` +
      (c.sub ? `<small>${escaparHtml(c.sub)}</small>` : "") +
      `</button>`
  ).join("");
  document.querySelectorAll(".mu-cat").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.disabled) return;
      tocar("clique");
      localStorage.setItem("musica-categoria", b.dataset.cat);
      if (modoSolo) {
        solo.categoria = b.dataset.cat;
        renderizarEsperaSolo();
      } else if (salaAtual) refSala(JOGO, salaAtual.id).update({ categoria: b.dataset.cat });
    })
  );
}
montarCategorias();

function renderizarEspera(sala) {
  mostrarArea("espera");
  const souCriador = sala.criadoPor === eu;
  $("esperaBalao").innerHTML = souCriador
    ? "Escolha o tipo de música e aperte <b>Começar!</b> quando a turma chegar."
    : `Sala de <b>${escaparHtml(sala.criadoPor)}</b>. Esperando começar...`;
  const nomes = Object.keys(sala.jogadores || {});
  $("esperaJogadores").innerHTML = nomes
    .map((n) => `<span class="stop-jogador-badge">${htmlAvatar(n)}<span>${escaparHtml(n)}${n === eu ? " (você)" : ""}</span></span>`)
    .join("");
  document.querySelectorAll(".mu-cat").forEach((b) => {
    b.classList.toggle("selecionado", b.dataset.cat === sala.categoria);
    b.disabled = !souCriador;
  });
  document.querySelectorAll("#chipsQtd .stop-chip").forEach((b) => {
    b.classList.toggle("selecionado", Number(b.dataset.qtd) === (sala.qtd || 10));
    b.disabled = !souCriador;
  });
  $("configSom").style.display = "";
  document.querySelectorAll("#chipsSom .stop-chip").forEach((b) => {
    b.classList.toggle("selecionado", b.dataset.som === (sala.somOnde || "todos"));
    b.disabled = !souCriador;
  });
  $("btnComecar").style.display = souCriador ? "" : "none";
  $("btnCancelarSalaEspera").style.display = souCriador ? "" : "none";
  $("btnSairSalaEspera").style.display = "";
  $("btnSairSalaEspera").textContent = "Sair da sala";
}

document.querySelectorAll("#chipsQtd .stop-chip").forEach((b) =>
  b.addEventListener("click", () => {
    tocar("clique");
    if (modoSolo) {
      solo.qtd = Number(b.dataset.qtd);
      renderizarEsperaSolo();
    } else if (salaAtual) refSala(JOGO, salaAtual.id).update({ qtd: Number(b.dataset.qtd) });
  })
);
document.querySelectorAll("#chipsSom .stop-chip").forEach((b) =>
  b.addEventListener("click", () => {
    tocar("clique");
    if (salaAtual) refSala(JOGO, salaAtual.id).update({ somOnde: b.dataset.som });
  })
);

function avisar(id, texto) {
  const el = $(id);
  el.textContent = texto || "";
  el.style.display = texto ? "block" : "none";
}

$("btnComecar").addEventListener("click", async () => {
  if (modoSolo) return comecarSolo();
  if (!salaAtual || !salaCache) return;
  const sala = salaCache;
  if (Object.keys(sala.jogadores || {}).length < 2) {
    avisar("avisoEspera", "Precisa de pelo menos 2 jogadores. Para jogar sozinho, use Treinar sozinho no início.");
    return;
  }
  await iniciarPartidaOnline(sala);
});

async function iniciarPartidaOnline(sala) {
  const btns = [$("btnComecar"), $("btnJogarDeNovo")];
  btns.forEach((b) => (b.disabled = true));
  avisar("avisoEspera", "Escolhendo as músicas...");
  avisar("avisoFim", "");
  try {
    const catId = sala.categoria || "misturado";
    const histSnap = await db.ref("salas/musica-historico/" + catId).once("value");
    const historico = histSnap.val() || {};
    const { musicas, zerouHistorico } = await sortearMusicas(catId, sala.qtd || 10, historico);
    if (!musicas.length) {
      avisar("avisoEspera", "Não consegui falar com o Deezer agora. Confira a internet e tente de novo.");
      return;
    }
    const novoHist = zerouHistorico ? {} : Object.assign({}, historico);
    musicas.forEach((m) => (novoHist[m.id] = Date.now()));
    db.ref("salas/musica-historico/" + catId).set(novoHist);
    await refSala(JOGO, salaAtual.id).update({
      status: "jogando",
      respostas: null,
      partida: {
        id: Date.now(),
        musicas,
        atual: 0,
        fase: "tocando",
        inicioEm: agora() + CONTAGEM_MS + 1000,
      },
    });
    avisar("avisoEspera", "");
  } finally {
    btns.forEach((b) => (b.disabled = false));
  }
}

$("btnSairSalaEspera").addEventListener("click", () => (modoSolo ? mostrarLobby() : sairDaSalaOnline()));
$("btnCancelarSalaEspera").addEventListener("click", () => {
  if (!salaAtual) return;
  const id = salaAtual.id;
  refSala(JOGO, id).off();
  limparSalaLocal(JOGO);
  refSala(JOGO, id).remove();
  mostrarLobby();
});

/* ========================================================================
   PARTIDA (tela comum ao online e ao treino)
   ======================================================================== */

function renderizar(sala) {
  if (modoSolo && sala.partida && sala.partida.musicas[sala.partida.atual]) {
    // guarda quando cada música começou (pontos por rapidez no treino)
    sala.partida.musicas[sala.partida.atual].inicioEm = sala.partida.inicioEm;
  }
  if (sala.status === "aguardando") {
    pararTudo();
    renderizarEspera(sala);
    return;
  }
  if (sala.status === "jogando" && sala.partida) {
    mostrarArea("jogo");
    renderizarJogo(sala);
    ligarHost();
    return;
  }
  if (sala.status === "fim") {
    pararTudo();
    renderizarFim(sala);
  }
}

function souHost(sala) {
  if (modoSolo) return true;
  const nomes = Object.keys(sala.jogadores || {});
  if (sala.criadoPor && nomes.includes(sala.criadoPor)) return sala.criadoPor === eu;
  return nomes.sort()[0] === eu;
}

function deveTocarAqui(sala) {
  if (modoSolo) return true;
  return (sala.somOnde || "todos") === "todos" || sala.criadoPor === eu;
}

function renderizarJogo(sala) {
  const p = sala.partida;
  const m = p.musicas[p.atual];
  if (!m) return;
  const chave = p.id + ":" + p.atual;
  const respostasAtual = (sala.respostas || {})[p.atual] || {};
  const c = categoria(sala.categoria);

  $("catBadge").innerHTML = `<img src="${imgIcone(c.id)}" alt="" /><span>${escaparHtml(c.nome)}</span>`;
  $("catBadge").style.setProperty("--cor", c.cor);
  $("contadorMusica").innerHTML = `Música <b>${p.atual + 1}</b> de ${p.musicas.length}`;

  if (chave !== chaveMusicaMostrada) {
    chaveMusicaMostrada = chave;
    faseMostrada = null;
    ultimoSegundo = null;
    $("btnTocarAqui").style.display = "none";
    montarRespostas(m);
    $("revelacao").style.display = "none";
    $("vinilRotulo").innerHTML = "<span>?</span>";
    $("vinilRotulo").style.backgroundImage = "";
    $("vinilRotulo").classList.remove("com-capa");
    poseDisco("pensando");
    prepararAudio(chave, m);
    tocarAudioEm(chave, p.inicioEm, deveTocarAqui(sala));
  }

  // respostas: minha e dos outros
  const minha = respostasAtual[eu];
  marcarMinhaResposta(m, minha, p.fase === "revelar");
  renderizarFaixaJogadores(sala, respostasAtual, p.fase === "revelar");

  if (p.fase === "revelar" && faseMostrada !== "revelar") {
    faseMostrada = "revelar";
    mostrarRevelacao(sala, m, respostasAtual);
  } else if (p.fase === "tocando" && faseMostrada !== "tocando") {
    faseMostrada = "tocando";
  }

  if (!timerTick) {
    tick();
    timerTick = setInterval(tick, 200);
  }
}

function montarRespostas(m) {
  const letras = ["A", "B", "C", "D"];
  $("respostas").innerHTML = m.opcoes
    .map(
      (o, i) =>
        `<button type="button" class="mu-resposta mu-r${i}" data-op="${i}" disabled>` +
        `<span class="mu-letra">${letras[i]}</span>` +
        `<span class="mu-resp-texto"><b>${escaparHtml(o.t)}</b><small>${escaparHtml(o.a)}</small></span>` +
        `</button>`
    )
    .join("");
  document.querySelectorAll(".mu-resposta").forEach((b) => b.addEventListener("click", () => responder(Number(b.dataset.op))));
  $("statusJogo").textContent = "";
}

function marcarMinhaResposta(m, minha, revelando) {
  document.querySelectorAll(".mu-resposta").forEach((b) => {
    const op = Number(b.dataset.op);
    const escolhida = !!minha && minha.op === op;
    b.classList.toggle("escolhida", escolhida);
    b.classList.toggle("certa", !!(revelando || escolhida) && op === m.certa);
    b.classList.toggle("errada", escolhida && op !== m.certa);
    b.classList.toggle("apagada", !!(revelando || minha) && op !== m.certa && !escolhida);
  });
}

function respostasLiberadas(sala) {
  const p = sala.partida;
  return p.fase === "tocando" && agora() >= p.inicioEm;
}

function responder(op) {
  const sala = salaCache;
  if (!sala || !sala.partida) return;
  const p = sala.partida;
  if (!respostasLiberadas(sala)) return;
  const resp = (sala.respostas || {})[p.atual] || {};
  if (resp[eu]) return;
  const m = p.musicas[p.atual];
  const acertou = op === m.certa;
  tocar(acertou ? "acerto" : "erro");
  poseDisco(acertou ? "comemorando" : "triste");
  if (!acertou) {
    const b = document.querySelector(`.mu-resposta[data-op="${op}"]`);
    if (b) {
      b.classList.remove("treme");
      void b.offsetWidth;
      b.classList.add("treme");
    }
  } else soltarConfete($("palco"));
  if (modoSolo) {
    solo.responder(op);
  } else {
    refSala(JOGO, salaAtual.id)
      .child(`respostas/${p.atual}/${eu}`)
      .transaction((v) => (v ? undefined : { op, t: firebase.database.ServerValue.TIMESTAMP }));
  }
}

let ultimosCertos = {};
function renderizarFaixaJogadores(sala, respostasAtual, revelando) {
  const p = sala.partida;
  const m = p.musicas[p.atual];
  const placar = placarAte(sala, revelando ? p.atual : p.atual - 1);
  const r = resultadoDaMusica(m, respostasAtual);
  const nomes = Object.keys(sala.jogadores || {}).sort((a, b) => (placar[b] || 0) - (placar[a] || 0));
  if (modoSolo) {
    $("faixaJogadores").innerHTML = `<div class="mu-solo-placar">Pontos: <b>${placar[eu] || 0}</b>${
      solo.sequencia > 1 ? ` · <span class="mu-sequencia">${solo.sequencia} seguidas!</span>` : ""
    }</div>`;
    return;
  }
  // som quando outra pessoa acerta (sem dizer quem até a revelação? mostra só que respondeu)
  const chave = p.id + ":" + p.atual;
  if (!ultimosCertos[chave]) ultimosCertos = { [chave]: new Set() };
  r.respondidos.forEach((n) => {
    if (n !== eu && !ultimosCertos[chave].has(n)) {
      ultimosCertos[chave].add(n);
      if (p.fase === "tocando") tocar("outroAcertou");
    }
  });

  $("faixaJogadores").innerHTML = nomes
    .map((n) => {
      const respondeu = r.respondidos.includes(n);
      let selo = "";
      if (revelando) {
        if (r.posicao[n]) selo = `<em class="mu-selo ok">${r.posicao[n]}º +${r.pontos[n]}</em>`;
        else if (respondeu) selo = `<em class="mu-selo erro">errou</em>`;
        else selo = `<em class="mu-selo">—</em>`;
      } else if (respondeu) selo = `<em class="mu-selo respondeu">respondeu</em>`;
      return (
        `<div class="mu-jogador${n === eu ? " eu" : ""}${respondeu ? " respondeu" : ""}">` +
        htmlAvatar(n) +
        `<span class="mu-jog-nome">${escaparHtml(n)}</span>` +
        `<span class="mu-jog-pontos">${placar[n] || 0}</span>` +
        selo +
        `</div>`
      );
    })
    .join("");
}

function mostrarRevelacao(sala, m, respostasAtual) {
  const r = resultadoDaMusica(m, respostasAtual);
  $("revCapa").src = m.capa || "";
  $("revCapa").style.visibility = m.capa ? "visible" : "hidden";
  $("revTitulo").textContent = m.t;
  $("revArtista").textContent = m.a;
  $("revLink").href = m.link || "https://www.deezer.com/track/" + m.id;
  $("revelacao").style.display = "flex";
  $("contagem").style.display = "none";
  if (m.capa) {
    $("vinilRotulo").style.backgroundImage = `url("${m.capa}")`;
    $("vinilRotulo").innerHTML = "";
    $("vinilRotulo").classList.add("com-capa");
  }
  const minha = respostasAtual[eu];
  if (modoSolo || minha) {
    poseDisco(minha && minha.op === m.certa ? "comemorando" : "triste");
  } else poseDisco(r.certos.length ? "surpreso" : "triste");

  if (modoSolo) {
    const ok = minha && minha.op === m.certa;
    $("statusJogo").textContent = ok
      ? `Acertou! +${r.pontos[eu]} pontos`
      : minha
      ? "Quase! A certa está aí em cima."
      : "O tempo acabou! Bora pra próxima.";
    tocar(ok ? "revelar" : "ninguem");
  } else if (!r.certos.length) {
    $("statusJogo").textContent = "Ninguém acertou essa!";
    tocar("ninguem");
  } else {
    $("statusJogo").innerHTML = `<b>${escaparHtml(r.certos[0])}</b> acertou primeiro!`;
    tocar("revelar");
  }
}

function tick() {
  const sala = salaCache;
  if (!sala || !sala.partida || sala.status !== "jogando") return;
  const p = sala.partida;
  const t = agora();
  const resp = (sala.respostas || {})[p.atual] || {};
  const jaRespondi = !!resp[eu];

  // contagem regressiva antes de tocar
  const falta = p.inicioEm - t;
  const contagem = $("contagem");
  if (p.fase === "tocando" && falta > 0) {
    const n = Math.ceil(falta / 1000);
    if (n <= 3) {
      if (contagem.textContent !== String(n)) {
        contagem.textContent = n;
        contagem.style.display = "flex";
        contagem.classList.remove("pulsa");
        void contagem.offsetWidth;
        contagem.classList.add("pulsa");
        tocar("tique");
      }
    } else {
      contagem.textContent = "";
      contagem.style.display = "flex";
      contagem.innerHTML = '<span class="mu-prepara">Prepare-se...</span>';
    }
    $("vinil").classList.remove("girando");
    $("equalizador").classList.remove("ativo");
    document.querySelectorAll(".mu-resposta").forEach((b) => (b.disabled = true));
    atualizarRelogio(DURACAO_MS, DURACAO_MS);
    return;
  }

  if (p.fase === "tocando") {
    if (contagem.style.display !== "none") {
      contagem.style.display = "none";
      tocar("vai");
      if (!jaRespondi) poseDisco("ouvindo");
    }
    const restante = Math.max(0, p.inicioEm + DURACAO_MS - t);
    atualizarRelogio(restante, DURACAO_MS);
    $("vinil").classList.add("girando");
    $("equalizador").classList.add("ativo");
    document.querySelectorAll(".mu-resposta").forEach((b) => (b.disabled = jaRespondi));
    if (jaRespondi && !modoSolo) {
      const faltam = Object.keys(sala.jogadores || {}).filter((n) => !resp[n]).length;
      $("statusJogo").textContent = faltam ? `Esperando ${faltam === 1 ? "1 pessoa" : faltam + " pessoas"} responder...` : "";
    }
    const seg = Math.ceil(restante / 1000);
    if (seg <= 5 && seg > 0 && seg !== ultimoSegundo) {
      ultimoSegundo = seg;
      tocar("tique");
    }
    if (modoSolo) solo.tick(sala);
  } else {
    // revelando: a música continua tocando um pouco e depois some
    atualizarRelogio(0, DURACAO_MS);
    $("vinil").classList.add("girando");
    $("equalizador").classList.add("ativo");
    document.querySelectorAll(".mu-resposta").forEach((b) => (b.disabled = true));
    if (t > (p.revelarEm || t) + REVELAR_MS - 1200 && !player.paused) pararAudio(true);
    if (modoSolo) solo.tick(sala);
  }
}

function atualizarRelogio(restante, total) {
  const circ = 2 * Math.PI * 44;
  const prog = $("relogioProgresso");
  prog.style.strokeDasharray = circ;
  prog.style.strokeDashoffset = circ * (1 - restante / total);
  $("relogioTexto").textContent = Math.ceil(restante / 1000);
  const rel = $("relogio");
  rel.classList.toggle("atencao", restante <= 10000 && restante > 5000);
  rel.classList.toggle("urgente", restante <= 5000 && restante > 0);
}

// Quem criou a sala (ou o próximo, se ele saiu) avança a partida.
function ligarHost() {
  if (timerHost) return;
  timerHost = setInterval(() => {
    const sala = salaCache;
    if (modoSolo || !sala || sala.status !== "jogando" || !sala.partida || !souHost(sala)) return;
    const p = sala.partida;
    const t = agora();
    const ref = refSala(JOGO, salaAtual.id);
    if (p.fase === "tocando") {
      const resp = (sala.respostas || {})[p.atual] || {};
      const todos = Object.keys(sala.jogadores || {}).every((n) => resp[n]);
      if (t >= p.inicioEm + DURACAO_MS || (t >= p.inicioEm && todos)) {
        ref.child("partida").update({ fase: "revelar", revelarEm: t });
      }
    } else if (p.fase === "revelar" && t >= (p.revelarEm || 0) + REVELAR_MS) {
      if (p.atual + 1 < p.musicas.length) {
        ref.child("partida").update({ atual: p.atual + 1, fase: "tocando", inicioEm: t + CONTAGEM_MS + 600, revelarEm: null });
      } else {
        ref.update({ status: "fim" });
      }
    }
  }, 300);
}

function pararTudo() {
  clearInterval(timerTick);
  timerTick = null;
  clearInterval(timerHost);
  timerHost = null;
  clearTimeout(timerPlay);
  chaveMusicaMostrada = null;
  faseMostrada = null;
  pararAudio(false);
}

$("btnSairJogo").addEventListener("click", () => (modoSolo ? mostrarLobby() : sairDaSalaOnline()));
$("btnSairFim").addEventListener("click", () => (modoSolo ? mostrarLobby() : sairDaSalaOnline()));

/* ========================================================================
   FIM DE PARTIDA
   ======================================================================== */

function renderizarFim(sala) {
  mostrarArea("fim");
  const p = sala.partida || { musicas: [] };
  const placar = placarAte(sala, p.musicas.length - 1);
  const nomes = Object.keys(placar).sort((a, b) => placar[b] - placar[a]);
  const medalhas = ["ouro", "prata", "bronze"];

  if (modoSolo) {
    const acertos = p.musicas.filter((m, i) => {
      const r = (sala.respostas || {})[i] || {};
      return r[eu] && r[eu].op === m.certa;
    }).length;
    $("fimTitulo").textContent = `Você acertou ${acertos} de ${p.musicas.length}!`;
  } else {
    const lider = nomes[0];
    const empate = nomes.length > 1 && placar[nomes[1]] === placar[lider];
    $("fimTitulo").textContent = empate ? "Deu empate!" : `${lider} venceu!`;
  }

  let pos = 0;
  $("placarFinal").innerHTML = nomes
    .map((n, i) => {
      if (i === 0 || placar[n] !== placar[nomes[i - 1]]) pos = i;
      return (
        `<div class="stop-podio-item ${medalhas[pos] || ""}${n === eu ? " eu" : ""}">` +
        `<span class="stop-podio-pos">${pos + 1}º</span>${htmlAvatar(n)}` +
        `<span class="stop-podio-nome">${escaparHtml(n)}</span>` +
        `<span class="stop-podio-total">${placar[n]} pts</span></div>`
      );
    })
    .join("");

  // Cada música mostra se você acertou (verde, ✓), errou (vermelho, ✗) ou não respondeu.
  let nAcertos = 0;
  let nErros = 0;
  let nSem = 0;
  $("listaTocadas").innerHTML = p.musicas
    .map((m, i) => {
      const resp = (sala.respostas || {})[i] || {};
      const r = resultadoDaMusica(m, resp);
      const minha = resp[eu];
      let estado, texto;
      if (minha && minha.op === m.certa) {
        estado = "acertou";
        nAcertos++;
        texto = modoSolo ? `Acertou · +${r.pontos[eu]}` : `Acertou em ${r.posicao[eu]}º · +${r.pontos[eu]}`;
      } else if (minha) {
        estado = "errou";
        nErros++;
        texto = "Errou";
      } else {
        estado = "sem";
        nSem++;
        texto = "Não respondeu";
      }
      const selo = estado === "acertou" ? "✓" : estado === "errou" ? "✗" : "–";
      return (
        `<a class="mu-tocada ${estado}" href="${escaparHtml(m.link || "https://www.deezer.com/track/" + m.id)}" target="_blank" rel="noopener">` +
        `<span class="mu-tocada-capa"><img src="${escaparHtml(m.capa || "")}" alt="" loading="lazy" /><i class="mu-tocada-selo">${selo}</i></span>` +
        `<span class="mu-tocada-texto"><b>${escaparHtml(m.t)}</b><small>${escaparHtml(m.a)}</small>` +
        `<em class="mu-tocada-resultado">${texto}</em></span></a>`
      );
    })
    .join("");
  $("resumoTocadas").innerHTML =
    `<span class="mu-resumo acertou">✓ ${nAcertos} acerto${nAcertos === 1 ? "" : "s"}</span>` +
    `<span class="mu-resumo errou">✗ ${nErros} erro${nErros === 1 ? "" : "s"}</span>` +
    (nSem ? `<span class="mu-resumo sem">– ${nSem} sem resposta</span>` : "");

  const souCriador = modoSolo || sala.criadoPor === eu;
  $("btnJogarDeNovo").style.display = souCriador ? "" : "none";
  avisar("avisoFim", souCriador ? "" : "Esperando quem criou a sala começar outra partida...");

  const chave = p.id;
  if (fimMostrado !== chave) {
    fimMostrado = chave;
    tocar("vitoria");
    soltarConfete(areas.fim);
  }
}

$("btnJogarDeNovo").addEventListener("click", () => {
  tocar("clique");
  if (modoSolo) return renderizarEsperaSolo();
  if (salaAtual) refSala(JOGO, salaAtual.id).update({ status: "aguardando", partida: null, respostas: null });
});

/* ========================================================================
   TREINO SOZINHO (sem Firebase)
   ======================================================================== */

const solo = {
  categoria: localStorage.getItem("musica-categoria") || "misturado",
  qtd: 10,
  sequencia: 0,
  sala: null,
  responder(op) {
    const s = this.sala;
    const p = s.partida;
    const m = p.musicas[p.atual];
    s.respostas = s.respostas || {};
    s.respostas[p.atual] = { [eu]: { op, t: agora() } };
    this.sequencia = op === m.certa ? this.sequencia + 1 : 0;
    p.fase = "revelar";
    p.revelarEm = agora();
    renderizar(s);
  },
  tick(s) {
    const p = s.partida;
    const t = agora();
    if (p.fase === "tocando" && t >= p.inicioEm + DURACAO_MS) {
      this.sequencia = 0;
      p.fase = "revelar";
      p.revelarEm = t;
      renderizar(s);
    } else if (p.fase === "revelar" && t >= p.revelarEm + REVELAR_MS) {
      if (p.atual + 1 < p.musicas.length) {
        p.atual++;
        p.fase = "tocando";
        p.inicioEm = t + CONTAGEM_MS;
        renderizar(s);
      } else {
        s.status = "fim";
        renderizar(s);
      }
    }
  },
};

$("btnTreinar").addEventListener("click", () => {
  tocar("clique");
  pararDeEscutarSalas();
  modoSolo = true;
  salaAtual = null;
  renderizarEsperaSolo();
});

function renderizarEsperaSolo() {
  modoSolo = true;
  pararTudo();
  mostrarArea("espera");
  $("esperaBalao").innerHTML = "Treino sozinho: escolha o tipo de música e veja quantas você acerta!";
  $("esperaJogadores").innerHTML = "";
  document.querySelectorAll(".mu-cat").forEach((b) => {
    b.classList.toggle("selecionado", b.dataset.cat === solo.categoria);
    b.disabled = false;
  });
  document.querySelectorAll("#chipsQtd .stop-chip").forEach((b) => {
    b.classList.toggle("selecionado", Number(b.dataset.qtd) === solo.qtd);
    b.disabled = false;
  });
  $("configSom").style.display = "none";
  $("btnComecar").style.display = "";
  $("btnCancelarSalaEspera").style.display = "none";
  $("btnSairSalaEspera").textContent = "Voltar";
  avisar("avisoEspera", "");
}

async function comecarSolo() {
  $("btnComecar").disabled = true;
  avisar("avisoEspera", "Escolhendo as músicas...");
  try {
    let historico = {};
    try {
      historico = JSON.parse(localStorage.getItem("musica-hist-" + solo.categoria) || "{}");
    } catch (e) {}
    const { musicas, zerouHistorico } = await sortearMusicas(solo.categoria, solo.qtd, historico);
    if (!musicas.length) {
      avisar("avisoEspera", "Não consegui falar com o Deezer agora. Confira a internet e tente de novo.");
      return;
    }
    const novo = zerouHistorico ? {} : historico;
    musicas.forEach((m) => (novo[m.id] = Date.now()));
    localStorage.setItem("musica-hist-" + solo.categoria, JSON.stringify(novo));
    solo.sequencia = 0;
    solo.sala = {
      status: "jogando",
      categoria: solo.categoria,
      jogadores: { [eu]: true },
      respostas: {},
      partida: { id: Date.now(), musicas, atual: 0, fase: "tocando", inicioEm: agora() + CONTAGEM_MS },
    };
    salaCache = solo.sala;
    avisar("avisoEspera", "");
    renderizar(solo.sala);
  } finally {
    $("btnComecar").disabled = false;
  }
}

/* ========================================================================
   CONFETE
   ======================================================================== */

function soltarConfete(alvo) {
  const cores = ["#ffd43b", "#ff6b6b", "#4dabf7", "#69db7c", "#da77f2", "#ffa94d"];
  const caixa = document.createElement("div");
  caixa.className = "mu-confete";
  for (let i = 0; i < 26; i++) {
    const s = document.createElement("i");
    s.style.left = Math.random() * 100 + "%";
    s.style.background = cores[i % cores.length];
    s.style.animationDelay = Math.random() * 0.3 + "s";
    s.style.setProperty("--dx", (Math.random() * 120 - 60).toFixed(0) + "px");
    s.style.setProperty("--rot", (Math.random() * 720 - 360).toFixed(0) + "deg");
    caixa.appendChild(s);
  }
  alvo.appendChild(caixa);
  setTimeout(() => caixa.remove(), 1800);
}

/* ========================================================================
   INÍCIO
   ======================================================================== */

firebaseProntoPromise.then(() => {
  const salva = lerSalaLocal(JOGO);
  if (salva) {
    refSala(JOGO, salva)
      .once("value")
      .then((snap) => {
        const s = snap.val();
        if (s && s.jogadores && s.jogadores[eu]) escutarSala(salva);
        else {
          limparSalaLocal(JOGO);
          mostrarLobby();
        }
      });
  } else mostrarLobby();
});
mostrarArea("lobby");
