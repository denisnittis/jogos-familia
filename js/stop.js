const JOGO = "stop";
const V_IMG = "?v=1";

// "id" é usado como chave no Firebase (não pode ter ".", "#", "$", "/", "[" ou
// "]"), "label" é só o texto mostrado na tela — por isso são separados.
const CATEGORIAS = [
  { id: "nome", label: "Nome" },
  { id: "comida", label: "Comida" },
  { id: "cor", label: "Cor" },
  { id: "cep", label: "CEP" },
  { id: "objeto", label: "Objeto" },
  { id: "time", label: "Time" },
  { id: "cantorAtor", label: "Cantor / Ator" },
  { id: "sogra", label: "Minha sogra é" },
  { id: "animal", label: "Animal" },
];

// Alfabeto tradicional do Stop/Adedonha: sem K, W, Y.
const LETRAS = "ABCDEFGHIJLMNOPQRSTUVXZ";

// Exemplos de respostas válidas por categoria/letra, só pra ajudar o grupo
// a decidir uma contestação — não são a lista oficial de "palavras certas",
// é só uma referência. "—" quando não há exemplo comum pra combinação.
const SUGESTOES = {
  nome: {
    A: "Ana, Antônio, Alice", B: "Bruno, Beatriz, Bernardo", C: "Carlos, Camila, Cauã",
    D: "Daniel, Diana, Diego", E: "Eduardo, Elisa, Enzo", F: "Felipe, Fernanda, Francisco",
    G: "Gabriel, Giovanna, Gustavo", H: "Helena, Henrique, Hugo", I: "Igor, Isabela, Ivan",
    J: "João, Julia, José", L: "Lucas, Laura, Leonardo", M: "Maria, Miguel, Marcelo",
    N: "Natália, Nicolas, Norma", O: "Otávio, Olívia, Osmar", P: "Paulo, Patrícia, Pedro",
    Q: "Quintino, Quitéria", R: "Rafael, Renata, Ricardo", S: "Sofia, Sérgio, Simone",
    T: "Tiago, Tatiane, Thiago", U: "Úrsula, Ubirajara", V: "Vitória, Vinícius, Vera",
    X: "Xavier, Xuxa", Z: "Zeca, Zilda, Zuleica",
  },
  comida: {
    A: "Abacaxi, Arroz, Abóbora", B: "Batata, Bolo, Bife", C: "Carne, Chocolate, Churrasco",
    D: "Damasco, Doce de leite", E: "Ervilha, Espaguete", F: "Feijão, Frango, Farofa",
    G: "Goiabada, Grão-de-bico", H: "Hambúrguer, Homus", I: "Iogurte, Inhame",
    J: "Jiló, Jaca", L: "Lasanha, Limão, Linguiça", M: "Macarrão, Manga, Milho",
    N: "Nhoque, Noz", O: "Ovo, Omelete", P: "Pizza, Pão, Presunto",
    Q: "Quibe, Queijo", R: "Risoto, Repolho", S: "Salada, Sopa, Sushi",
    T: "Tomate, Torta, Tapioca", U: "Uva", V: "Vagem, Vinagrete",
    X: "Xerém", Z: "—",
  },
  cor: {
    A: "Amarelo, Azul", B: "Bege, Branco, Bordô", C: "Cinza, Coral, Ciano",
    D: "Dourado", E: "Esverdeado", F: "Fúcsia",
    G: "Grená", H: "—", I: "Índigo",
    J: "—", L: "Lilás, Laranja", M: "Magenta, Marrom, Marfim",
    N: "Negro", O: "Ocre", P: "Prateado, Púrpura, Preto, Pink",
    Q: "—", R: "Rosa, Roxo, Ruivo", S: "Salmão",
    T: "Turquesa, Tijolo", U: "—", V: "Verde, Vermelho, Violeta",
    X: "—", Z: "—",
  },
  cep: {
    A: "Acre, Argentina, Alagoas, Angola", B: "Bahia, Brasília, Bolívia", C: "Ceará, Canadá, Curitiba, Chile",
    D: "Distrito Federal", E: "Espírito Santo, Egito, Equador", F: "França, Fortaleza",
    G: "Goiás, Grécia", H: "Holanda, Honduras", I: "Itália, Israel",
    J: "Japão, João Pessoa", L: "Londres", M: "Minas Gerais, Maranhão, México, Manaus",
    N: "Nova York, Noruega", O: "Osasco", P: "Paraná, Pará, Peru, Portugal, Pernambuco",
    Q: "Quênia", R: "Rio de Janeiro, Roraima, Rondônia, Recife", S: "São Paulo, Sergipe, Suécia, Suíça",
    T: "Tocantins, Tóquio", U: "Uruguai, Ucrânia", V: "Venezuela, Vitória",
    X: "Xangai", Z: "Zâmbia",
  },
  objeto: {
    A: "Almofada, Anel", B: "Bolsa, Bicicleta, Boneca", C: "Caneta, Cadeira, Copo",
    D: "Diamante", E: "Escova, Espelho", F: "Faca, Fone de ouvido",
    G: "Garrafa, Guarda-chuva", H: "—", I: "Isqueiro",
    J: "Janela, Jarro", L: "Lâmpada, Livro", M: "Mesa, Mochila",
    N: "Notebook", O: "Óculos", P: "Panela, Prato, Porta",
    Q: "Quadro", R: "Relógio, Régua", S: "Sapato, Sofá",
    T: "Telefone, Tesoura", U: "—", V: "Vaso, Violão",
    X: "Xícara", Z: "Zíper",
  },
  time: {
    A: "Atlético Mineiro, América", B: "Botafogo, Bahia", C: "Corinthians, Cruzeiro, Chelsea",
    D: "Deportivo", E: "—", F: "Flamengo, Fluminense",
    G: "Grêmio", H: "—", I: "Internacional",
    J: "Juventude", L: "Liverpool", M: "Manchester United, Milan",
    N: "Náutico", O: "Operário", P: "Palmeiras, Paysandu",
    Q: "—", R: "Real Madrid, Remo", S: "Santos, São Paulo, Sport",
    T: "Tottenham", U: "—", V: "Vasco, Vitória",
    X: "—", Z: "—",
  },
  cantorAtor: {
    A: "Anitta, Alok", B: "Beyoncé", C: "Caetano Veloso, Chico Buarque",
    D: "Daniela Mercury", E: "Elis Regina", F: "Fábio Jr, Fagner",
    G: "Gal Costa, Gusttavo Lima", H: "Henrique (Henrique e Juliano)", I: "Ivete Sangalo",
    J: "Jorge (Jorge e Mateus)", L: "Ludmilla, Luan Santana", M: "Marília Mendonça, Milton Nascimento",
    N: "Naiara Azevedo", O: "—", P: "Preta Gil",
    Q: "—", R: "Roberto Carlos, Rita Lee", S: "Simone (Simone e Simaria)",
    T: "Tim Maia", U: "—", V: "Vanessa da Mata",
    X: "—", Z: "Zeca Pagodinho",
  },
  sogra: {
    A: "Amorosa, Alegre, Antipática", B: "Brava, Boazinha", C: "Chata, Carinhosa, Curiosa",
    D: "Divertida, Doce", E: "Engraçada, Exigente", F: "Fofa, Falante",
    G: "Gentil, Grosseira", H: "Humilde", I: "Impaciente, Inteligente",
    J: "Justa", L: "Legal, Louca", M: "Meiga, Mandona",
    N: "Nervosa", O: "Otimista", P: "Paciente, Preocupada",
    Q: "Querida", R: "Rígida, Risonha", S: "Simpática, Séria",
    T: "Teimosa, Tranquila", U: "Única", V: "Vaidosa",
    X: "—", Z: "Zangada",
  },
  animal: {
    A: "Aranha, Águia, Abelha", B: "Baleia, Boi, Borboleta", C: "Cachorro, Cavalo, Coelho",
    D: "Dinossauro", E: "Elefante", F: "Foca, Formiga",
    G: "Girafa, Gato, Gambá", H: "Hipopótamo, Hiena", I: "Iguana",
    J: "Jacaré, Jaguar", L: "Leão, Leopardo", M: "Macaco, Morcego",
    N: "—", O: "Onça, Ovelha", P: "Pato, Papagaio, Peixe",
    Q: "—", R: "Rato, Raposa", S: "Sapo, Serpente",
    T: "Tigre, Tartaruga", U: "Urso, Urubu", V: "Vaca",
    X: "—", Z: "Zebra",
  },
};

const DURACAO_PADRAO_MIN = 2;
const CONTESTACAO_MS = 60 * 1000;
const STOP_AVISO_MS = 3000; // depois do STOP!, 3 segundos até travar para todos
// Regras da casa: o que a família decidiu na votação das dúvidas, por categoria.
// Fica em salas/ porque as regras do Firebase só liberam escrita ali.
const CAMINHO_REGRAS = "salas/stop-regras";
// Se o juiz de alguém não chegar (saiu da sala, sem internet), quem criou a
// sala julga por ele depois desse tempo, e a votação fica liberada.
const JUIZ_ESPERA_MS = 12 * 1000;

let salaAtual = null; // { id }
let rodadaAtual = null; // id da rodada mostrada (muda a cada letra)
let terminaEmAtual = null;
let duracaoAtualMs = DURACAO_PADRAO_MIN * 60 * 1000;
let jaEnviei = false;
let contestacaoAgendada = false;
let respostasLocais = {};
let letraAtual = "";
let timerIntervalId = null;
let contestacaoTerminaEmAtual = null;
let stopMostradoNaRodada = null;
let ultimoSegundoTocado = null;
let resultadoMostrado = null;
const julgamentosIniciados = new Set(); // "rodada|nome" já mandados pro juiz
let salaContestacao = null; // última sala vista na contestação (para re-renderizar)
let juizLiberouVotoNaFase = null;

const areaLobby = document.getElementById("areaLobby");
const areaEspera = document.getElementById("areaEspera");
const areaJogando = document.getElementById("areaJogando");
const areaContestacao = document.getElementById("areaContestacao");
const areaResultado = document.getElementById("areaResultado");

function escaparHtml(texto) {
  const d = document.createElement("div");
  d.textContent = texto == null ? "" : String(texto);
  return d.innerHTML;
}

/* ========================================================================
   ARTE (Google Flow) E SONS
   ======================================================================== */

// A placa deu lugar à bicha escolhida (Agnes, Cícera ou Pitty), que apresenta o jogo.
const POSE_BICHO_STOP = { apressado: "surpreso", gritando: "bravo", comemorando: "feliz" };
preCarregarBicho(bichoEscolhido());
CATEGORIAS.forEach((c) => (new Image().src = imgIcone(c.id)));

function imgPlaca(pose) {
  return imgBicho(bichoEscolhido(), POSE_BICHO_STOP[pose] || pose);
}

// atualiza todas as imagens da apresentadora (cada uma guarda sua pose em data-pose)
function atualizarApresentadora() {
  document.querySelectorAll(".host-bicho").forEach((img) => {
    img.src = imgPlaca(img.dataset.pose || "neutro");
    img.alt = nomeBicho();
  });
}
montarEscolhaBicho(document.getElementById("escolhaBicho"), "Quem apresenta", atualizarApresentadora);
atualizarApresentadora();

function imgIcone(id) {
  return "img/stop/icone-" + id + ".webp" + V_IMG;
}

function poseJogo(pose) {
  const img = document.getElementById("placaJogo");
  if (!img || img.dataset.pose === pose) return;
  img.dataset.pose = pose;
  img.src = imgPlaca(pose);
  img.classList.remove("pula");
  void img.offsetWidth;
  img.classList.add("pula");
}

// Avatar redondo com a inicial e uma cor fixa para cada nome.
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

const som = criarSons("stop-som", "btnSom");
const SONS = {
  tique: (c, t) => som.nota(c, t, 0.04, "square", 1400, 0.06, null, 3000),
  letra: (c, t) => {
    som.nota(c, t, 0.12, "triangle", 784, 0.3);
    som.nota(c, t + 0.1, 0.35, "triangle", 1175, 0.3);
    som.nota(c, t + 0.1, 0.35, "sine", 2350, 0.05);
  },
  bip: (c, t) => som.nota(c, t, 0.09, "square", 880, 0.12, null, 2500),
  bipFinal: (c, t) => som.nota(c, t, 0.35, "square", 660, 0.16, null, 2500),
  // apito + buzina do STOP!
  stop: (c, t) => {
    som.nota(c, t, 0.5, "square", 2100, 0.12, 2400, 4000);
    som.nota(c, t + 0.05, 0.45, "sawtooth", 220, 0.22, 180, 1500);
    som.nota(c, t + 0.05, 0.45, "sawtooth", 277, 0.18, 230, 1500);
  },
  clique: (c, t) => som.nota(c, t, 0.06, "triangle", 520, 0.18, 700),
  ok: (c, t) => som.nota(c, t, 0.12, "sine", 988, 0.12, 1318),
};
function tocar(nome) {
  if (SONS[nome]) som.tocar(SONS[nome]);
}

/* ========================================================================
   NAVEGAÇÃO ENTRE AS TELAS
   ======================================================================== */

function mostrarArea(nome) {
  areaLobby.style.display = nome === "lobby" ? "block" : "none";
  areaEspera.style.display = nome === "espera" ? "block" : "none";
  areaJogando.style.display = nome === "jogando" ? "block" : "none";
  areaContestacao.style.display = nome === "contestacao" ? "block" : "none";
  areaResultado.style.display = nome === "resultado" ? "block" : "none";
}

function mostrarLobby() {
  mostrarArea("lobby");
  escutarSalasAbertas();
}

/* ========================================================================
   LOBBY: criar sala ou entrar numa sala aberta
   ======================================================================== */

function escutarSalasAbertas() {
  db.ref("salas/stop").on("value", (snap) => {
    renderizarSalasAbertas(snap.val() || {});
  });
}

function pararDeEscutarSalasAbertas() {
  db.ref("salas/stop").off();
}

function renderizarSalasAbertas(salas) {
  const lista = document.getElementById("listaSalas");
  const eu = getUser();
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
    const div = document.createElement("div");
    div.className = "stop-sala-item";
    div.innerHTML =
      `<span class="stop-sala-avatares">${nomes.slice(0, 4).map((n) => htmlAvatar(n, "mini")).join("")}</span>` +
      `<span class="stop-sala-texto"><b>Sala de ${escaparHtml(s.criadoPor)}</b><small>${nomes.length} jogador${nomes.length === 1 ? "" : "es"}</small></span>`;
    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.textContent = "Entrar";
    btn.addEventListener("click", () => entrarNaSala(id));
    div.appendChild(btn);
    lista.appendChild(div);
  });
}

document.getElementById("btnCriarSala").addEventListener("click", () => {
  const eu = getUser();
  const novaRef = db.ref("salas/stop").push();
  const dadosIniciais = {
    criadoPor: eu,
    criadoEm: firebase.database.ServerValue.TIMESTAMP,
    jogadores: { [eu]: true },
    status: "aguardando",
    duracaoMin: DURACAO_PADRAO_MIN,
    pontuacaoTotal: { [eu]: 0 },
  };
  novaRef.set(dadosIniciais).then(() => {
    pararDeEscutarSalasAbertas();
    salaAtual = { id: novaRef.key };
    escutarSala(novaRef.key);
  });
});

function entrarNaSala(salaId) {
  const eu = getUser();
  refSala(JOGO, salaId)
    .child(`jogadores/${eu}`)
    .set(true)
    .then(() => {
      refSala(JOGO, salaId)
        .child(`pontuacaoTotal/${eu}`)
        .transaction((v) => (v === null ? 0 : v));
      pararDeEscutarSalasAbertas();
      salaAtual = { id: salaId };
      escutarSala(salaId);
    });
}

/* ========================================================================
   SALA (espera / jogando / contestação / resultado)
   ======================================================================== */

function escutarSala(salaId) {
  salvarSalaLocal(JOGO, salaId);
  refSala(JOGO, salaId).on("value", (snap) => {
    const sala = snap.val();
    if (!sala) {
      salaAtual = null;
      limparSalaLocal(JOGO);
      rodadaAtual = null;
      contestacaoTerminaEmAtual = null;
      pararTimer();
      mostrarLobby();
      return;
    }
    renderizarSala(sala);
  });
}

function renderizarSala(sala) {
  if (sala.status === "aguardando") {
    mostrarArea("espera");
    const eu = getUser();
    const souCriador = sala.criadoPor === eu;
    document.getElementById("esperaCriador").textContent = sala.criadoPor;
    const nomes = Object.keys(sala.jogadores || {});
    document.getElementById("esperaJogadores").innerHTML = nomes
      .map(
        (n) =>
          `<span class="stop-jogador-badge">${htmlAvatar(n)}<span>${escaparHtml(n)}${n === eu ? " (você)" : ""}</span></span>`
      )
      .join("");
    document.getElementById("avisoMinimoJogadores").style.display = "none";
    document.getElementById("btnCancelarSalaEspera").style.display = souCriador ? "inline-block" : "none";
    const min = sala.duracaoMin || DURACAO_PADRAO_MIN;
    document.querySelectorAll("#chipsTempo .stop-chip").forEach((b) => {
      b.classList.toggle("selecionado", Number(b.dataset.min) === min);
      b.disabled = !souCriador;
    });
    return;
  }

  if (sala.status === "jogando") {
    mostrarArea("jogando");
    iniciarOuAtualizarJogo(sala);
    return;
  }

  if (sala.status === "contestando") {
    pararTimer();
    esconderOverlayStop();
    mostrarArea("contestacao");
    iniciarOuAtualizarContestacao(sala);
    return;
  }

  if (sala.status === "resultado") {
    pararTimer();
    esconderOverlayStop();
    mostrarArea("resultado");
    renderizarResultado(sala);
  }
}

document.querySelectorAll("#chipsTempo .stop-chip").forEach((b) => {
  b.addEventListener("click", () => {
    if (!salaAtual) return;
    tocar("clique");
    refSala(JOGO, salaAtual.id).update({ duracaoMin: Number(b.dataset.min) });
  });
});

document.getElementById("btnIniciarRodada").addEventListener("click", () => {
  if (!salaAtual) return;
  refSala(JOGO, salaAtual.id)
    .once("value")
    .then((snap) => {
      const sala = snap.val();
      if (!sala) return;
      const nomes = Object.keys(sala.jogadores || {});
      if (nomes.length < 2) {
        document.getElementById("avisoMinimoJogadores").style.display = "block";
        return;
      }
      sortearNovaRodada(sala);
    });
});

// Sorteia uma letra que ainda não saiu nesta sala (quando todas já saíram,
// recomeça do zero).
function sortearLetra(usadas, evitar) {
  let disponiveis = LETRAS.split("").filter((l) => !usadas[l] && l !== evitar);
  if (!disponiveis.length) disponiveis = LETRAS.split("").filter((l) => l !== evitar);
  return disponiveis[Math.floor(Math.random() * disponiveis.length)];
}

function sortearNovaRodada(sala) {
  const usadasAntes = sala.letrasUsadas || {};
  const todasUsadas = LETRAS.split("").every((l) => usadasAntes[l]);
  const usadas = todasUsadas ? {} : usadasAntes;
  const letra = sortearLetra(usadas);
  const duracao = (sala.duracaoMin || DURACAO_PADRAO_MIN) * 60 * 1000;
  refSala(JOGO, salaAtual.id).update({
    status: "jogando",
    letra,
    letrasUsadas: Object.assign({}, usadas, { [letra]: true }),
    rodadaId: Date.now(),
    terminaEm: Date.now() + duracao,
    duracaoMs: duracao,
    paradoPor: null,
    respostas: {},
    votosTrocarLetra: null,
    trocaLetraClaim: false,
    contestacaoAberta: false,
    contestacoes: null,
    aceites: null,
    juiz: null,
    contestacaoTerminaEm: null,
    prontosContestacao: null,
    resultadoCalculado: false,
    resultado: null,
  });
}

document.getElementById("btnNovaRodada").addEventListener("click", () => {
  if (!salaAtual) return;
  refSala(JOGO, salaAtual.id)
    .once("value")
    .then((snap) => {
      const sala = snap.val();
      if (sala) sortearNovaRodada(sala);
    });
});

/* ========================================================================
   RODADA EM ANDAMENTO
   ======================================================================== */

document.getElementById("formCategorias").addEventListener("submit", (e) => e.preventDefault());

function iniciarOuAtualizarJogo(sala) {
  atualizarVotosTrocarLetra(sala);

  // Salas antigas não têm rodadaId: aí a própria hora de término identifica a rodada.
  const idRodada = sala.rodadaId || sala.terminaEm;
  terminaEmAtual = sala.terminaEm;
  duracaoAtualMs = sala.duracaoMs || DURACAO_PADRAO_MIN * 60 * 1000;

  if (idRodada !== rodadaAtual) {
    rodadaAtual = idRodada;
    jaEnviei = false;
    contestacaoAgendada = false;
    respostasLocais = {};
    ultimoSegundoTocado = null;
    stopMostradoNaRodada = null;
    esconderOverlayStop();
    montarFormularioCategorias(sala.letra);
    animarLetra(sala.letra);
    poseJogo("neutro");
  }

  if (sala.paradoPor && stopMostradoNaRodada !== idRodada) {
    stopMostradoNaRodada = idRodada;
    receberStop(sala.paradoPor);
  }

  if (!timerIntervalId) {
    tickTimer();
    timerIntervalId = setInterval(tickTimer, 250);
  }
}

// A letra gira como numa roleta e para na sorteada.
let timerRoleta = null;
function animarLetra(letra) {
  const el = document.getElementById("stopLetra");
  clearInterval(timerRoleta);
  let passos = 0;
  el.classList.add("girando");
  el.classList.remove("parou");
  timerRoleta = setInterval(() => {
    passos++;
    el.textContent = LETRAS[Math.floor(Math.random() * LETRAS.length)];
    tocar("tique");
    if (passos >= 14) {
      clearInterval(timerRoleta);
      el.textContent = letra;
      el.classList.remove("girando");
      void el.offsetWidth;
      el.classList.add("parou");
      tocar("letra");
    }
  }, 70);
}

/* ---- votação pra trocar a letra sorteada ---- */

function atualizarVotosTrocarLetra(sala) {
  const eu = getUser();
  const jogadores = Object.keys(sala.jogadores || {});
  const votos = Object.keys(sala.votosTrocarLetra || {});
  const euVotei = votos.includes(eu);

  const btn = document.getElementById("btnTrocarLetra");
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.7L20 8.5M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.7L4 15.5M4 20v-4.5h4.5"/></svg>' +
    (euVotei ? "Votei para trocar" : "Trocar letra");
  btn.classList.toggle("votado", euVotei);
  btn.disabled = !!sala.paradoPor;

  const texto = document.getElementById("votosTrocarLetraTexto");
  texto.textContent = votos.length > 0 ? `${votos.length} de ${jogadores.length} votos` : "";
}

document.getElementById("btnTrocarLetra").addEventListener("click", alternarVotoTrocarLetra);

function alternarVotoTrocarLetra() {
  if (!salaAtual) return;
  tocar("clique");
  const eu = getUser();
  const votoRef = refSala(JOGO, salaAtual.id).child(`votosTrocarLetra/${eu}`);

  votoRef
    .once("value")
    .then((snap) => (snap.exists() ? votoRef.remove() : votoRef.set(true)))
    .then(() => verificarMaioriaTrocarLetra());
}

function verificarMaioriaTrocarLetra() {
  if (!salaAtual) return;
  refSala(JOGO, salaAtual.id)
    .once("value")
    .then((snap) => {
      const sala = snap.val();
      if (!sala || sala.status !== "jogando" || sala.paradoPor) return;
      const totalJogadores = Object.keys(sala.jogadores || {}).length;
      const votos = Object.keys(sala.votosTrocarLetra || {}).length;
      if (votos * 2 > totalJogadores) {
        tentarTrocarLetra(sala);
      }
    });
}

// Reivindicação por transaction: só um cliente executa a troca, mesmo que o
// voto decisivo seja detectado em mais de um cliente ao mesmo tempo.
function tentarTrocarLetra(sala) {
  const claimRef = refSala(JOGO, salaAtual.id).child("trocaLetraClaim");

  claimRef.transaction(
    (atual) => {
      if (atual) return; // já está sendo trocada
      return true;
    },
    (erro, sucesso, snapshot) => {
      if (!sucesso || !snapshot.val()) return;
      const usadas = Object.assign({}, sala.letrasUsadas || {});
      delete usadas[sala.letra]; // a letra trocada não chegou a ser jogada
      const novaLetra = sortearLetra(usadas, sala.letra);
      usadas[novaLetra] = true;
      const duracao = sala.duracaoMs || (sala.duracaoMin || DURACAO_PADRAO_MIN) * 60 * 1000;
      refSala(JOGO, salaAtual.id).update({
        letra: novaLetra,
        letrasUsadas: usadas,
        rodadaId: Date.now(),
        terminaEm: Date.now() + duracao,
        respostas: {},
        votosTrocarLetra: null,
        trocaLetraClaim: false,
      });
    }
  );
}

function respostaValida(texto) {
  return normalizar(texto).charAt(0) === letraAtual;
}

function montarFormularioCategorias(letra) {
  letraAtual = letra;
  document.getElementById("statusJogando").textContent = "";
  document.getElementById("statusJogando").className = "status-msg";

  const form = document.getElementById("formCategorias");
  form.innerHTML = "";
  CATEGORIAS.forEach((categoria, i) => {
    const div = document.createElement("label");
    div.className = "stop-categoria";
    div.style.setProperty("--i", i);
    div.innerHTML =
      `<img class="stop-icone" src="${imgIcone(categoria.id)}" alt="" />` +
      `<span class="stop-categoria-corpo"><span class="stop-categoria-nome">${escaparHtml(categoria.label)}</span></span>` +
      '<span class="stop-categoria-ok" aria-hidden="true"></span>';

    const input = document.createElement("input");
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "words");
    input.placeholder = `${letra}...`;
    input.addEventListener("input", () => {
      respostasLocais[categoria.id] = input.value;
      const v = input.value.trim();
      div.classList.toggle("preenchida", !!v && respostaValida(v));
      div.classList.toggle("letra-errada", !!v && !respostaValida(v));
      atualizarProgresso();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      const inputs = [...form.querySelectorAll("input")];
      const prox = inputs[inputs.indexOf(input) + 1];
      if (prox) prox.focus();
      else input.blur();
    });
    div.querySelector(".stop-categoria-corpo").appendChild(input);
    form.appendChild(div);
  });
  atualizarProgresso();
}

function atualizarProgresso() {
  const total = CATEGORIAS.length;
  const feitas = CATEGORIAS.filter((c) => (respostasLocais[c.id] || "").trim()).length;
  document.getElementById("stopProgresso").innerHTML =
    `<span class="stop-progresso-barra"><i style="width:${(feitas / total) * 100}%"></i></span> ${feitas} de ${total}`;
  const btn = document.getElementById("btnStop");
  const pode = feitas === total && !jaEnviei;
  btn.disabled = !pode;
  btn.classList.toggle("pronto", pode);
  document.getElementById("dicaStop").textContent = jaEnviei
    ? "Respostas enviadas!"
    : pode
      ? "Aperte para acabar a rodada de todos!"
      : `Preencha tudo para dar STOP (faltam ${total - feitas})`;
}

function tickTimer() {
  if (!terminaEmAtual) return;
  const restante = terminaEmAtual - Date.now();
  const elTimer = document.getElementById("stopTimer");
  const relogio = document.getElementById("stopRelogio");
  const anel = document.getElementById("relogioProgresso");
  const fracao = Math.max(0, Math.min(1, restante / duracaoAtualMs));
  anel.style.strokeDashoffset = String(276.5 * (1 - fracao));

  if (restante <= 0) {
    elTimer.textContent = "0:00";
    relogio.classList.add("urgente");
    pararTimer();
    if (!jaEnviei) {
      tocar("bipFinal");
      travarEEnviar();
      document.getElementById("statusJogando").textContent = "Tempo esgotado! Abrindo a revisão das respostas...";
      poseJogo("surpreso");
    }
    if (!contestacaoAgendada) {
      contestacaoAgendada = true;
      setTimeout(tentarAbrirContestacao, 1500 + Math.random() * 1200);
    }
    return;
  }

  const segundosTotais = Math.ceil(restante / 1000);
  const min = Math.floor(segundosTotais / 60);
  const seg = segundosTotais % 60;
  elTimer.textContent = `${min}:${String(seg).padStart(2, "0")}`;
  const urgente = segundosTotais <= 10;
  relogio.classList.toggle("urgente", urgente);
  relogio.classList.toggle("atencao", !urgente && segundosTotais <= 30);
  if (!jaEnviei && stopMostradoNaRodada !== rodadaAtual) {
    if (urgente) poseJogo("apressado");
    else if (segundosTotais <= 30) poseJogo("pensando");
  }
  if (urgente && !jaEnviei && segundosTotais !== ultimoSegundoTocado) {
    ultimoSegundoTocado = segundosTotais;
    tocar("bip");
  }
}

function pararTimer() {
  if (timerIntervalId) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
  }
}

function travarEEnviar() {
  if (jaEnviei) return;
  jaEnviei = true;
  document.querySelectorAll("#formCategorias input").forEach((input) => (input.disabled = true));
  atualizarProgresso();
  enviarRespostas();
}

function enviarRespostas() {
  if (!salaAtual) return;
  const eu = getUser();
  const copia = Object.assign({}, respostasLocais);
  const rodada = rodadaAtual;
  const letra = letraAtual;
  return refSala(JOGO, salaAtual.id)
    .child(`respostas/${eu}`)
    .set(respostasLocais)
    .then(() => julgarRespostasDe(eu, rodada, letra, copia));
}

/* ========================================================================
   JUIZ AUTOMÁTICO (js/stop-juiz.js)
   Cada jogador julga as próprias respostas assim que a rodada trava e grava
   o veredito em juiz/{nome}/{categoria} = { v, m, c }.
   ======================================================================== */

function carregarRegrasDaCasa() {
  return db
    .ref(CAMINHO_REGRAS)
    .once("value")
    .then((snap) => snap.val() || {})
    .catch(() => ({}));
}

async function julgarRespostasDe(nome, rodada, letra, respostas) {
  if (!salaAtual || typeof StopJuiz === "undefined") return;
  const marca = `${rodada}|${nome}`;
  if (julgamentosIniciados.has(marca)) return;
  julgamentosIniciados.add(marca);
  const salaId = salaAtual.id;

  const regras = await carregarRegrasDaCasa();
  const vereditos = { _feito: true };
  await Promise.all(
    CATEGORIAS.map(async (categoria) => {
      const texto = (respostas && respostas[categoria.id]) || "";
      if (!texto.trim()) return;
      try {
        const r = await StopJuiz.julgar(categoria.id, letra, texto, regras[categoria.id] || {});
        if (r) vereditos[categoria.id] = { v: r.v, m: r.m || "", c: r.c || null };
      } catch (e) {
        vereditos[categoria.id] = { v: "duvida", m: "O juiz se atrapalhou com essa", c: null };
      }
    })
  );

  // só grava se ainda for a mesma rodada (alguém pode ter sorteado outra letra)
  const snap = await refSala(JOGO, salaId).once("value");
  const sala = snap.val();
  if (!sala || (sala.rodadaId || sala.terminaEm) !== rodada) return;
  if (sala.juiz && sala.juiz[nome] && sala.juiz[nome]._feito) return;
  await refSala(JOGO, salaId).child(`juiz/${nome}`).set(vereditos);
}

// Chamado a cada atualização da contestação: garante que as minhas respostas
// foram julgadas (se recarreguei a página, por exemplo) e, se eu criei a sala,
// julga quem sumiu sem mandar o juiz.
function garantirJuiz(sala) {
  const eu = getUser();
  const rodada = sala.rodadaId || sala.terminaEm;
  const respostas = sala.respostas || {};
  const juiz = sala.juiz || {};
  if (respostas[eu] && !(juiz[eu] && juiz[eu]._feito)) {
    julgarRespostasDe(eu, rodada, sala.letra, respostas[eu]);
  }
  const inicio = (sala.contestacaoTerminaEm || 0) - CONTESTACAO_MS;
  if (sala.criadoPor === eu && Date.now() - inicio > JUIZ_ESPERA_MS) {
    Object.keys(respostas).forEach((nome) => {
      if (nome !== eu && !(juiz[nome] && juiz[nome]._feito)) {
        julgarRespostasDe(nome, rodada, sala.letra, respostas[nome]);
      }
    });
  }
}

function vereditoDe(sala, nome, categoriaId) {
  const doJogador = sala.juiz && sala.juiz[nome];
  if (!doJogador || !doJogador._feito) return null;
  return doJogador[categoriaId] || { v: "duvida", m: "" };
}

function contarVotos(sala, categoriaId, nome) {
  const nao = Object.keys((sala.contestacoes && sala.contestacoes[categoriaId] && sala.contestacoes[categoriaId][nome]) || {});
  const sim = Object.keys((sala.aceites && sala.aceites[categoriaId] && sala.aceites[categoriaId][nome]) || {});
  return { sim: sim.filter((n) => n !== nome), nao: nao.filter((n) => n !== nome) };
}

function htmlVeredito(veredito, resposta, aguardando) {
  if (aguardando) return '<span class="stop-juiz stop-juiz-esperando">⏳ O juiz está conferindo...</span>';
  if (!veredito) return "";
  const rotulo = { vale: "✅ Vale", nao: "❌ Não vale", duvida: "🤔 Dúvida" }[veredito.v] || "🤔 Dúvida";
  let detalhe = veredito.m || "";
  if (veredito.v === "vale" && veredito.c && StopJuiz.chave(veredito.c) !== StopJuiz.chave(resposta)) {
    detalhe = `${veredito.c}${detalhe ? " · " + detalhe : ""}`;
  }
  return (
    `<span class="stop-juiz stop-juiz-${veredito.v}"><b>${rotulo}</b>` +
    `${detalhe ? `<span>${escaparHtml(detalhe)}</span>` : ""}</span>`
  );
}

/* ---- o botão STOP! ---- */

document.getElementById("btnStop").addEventListener("click", darStop);

function darStop() {
  if (!salaAtual || jaEnviei) return;
  const eu = getUser();
  const rodadaDoClique = rodadaAtual;
  travarEEnviar();
  // Só o primeiro STOP! vale: os outros cliques no mesmo instante perdem a corrida.
  refSala(JOGO, salaAtual.id)
    .child("paradoPor")
    .transaction(
      (atual) => {
        if (atual) return;
        return eu;
      },
      (erro, sucesso) => {
        if (!sucesso || rodadaDoClique !== rodadaAtual) return;
        refSala(JOGO, salaAtual.id).update({ terminaEm: Date.now() + STOP_AVISO_MS });
      }
    );
}

function receberStop(quem) {
  const eu = getUser();
  travarEEnviar();
  tocar("stop");
  poseJogo("gritando");
  const overlay = document.getElementById("overlayStop");
  document.getElementById("overlayQuem").textContent = quem === eu ? "Você deu STOP!" : `${quem} deu STOP!`;
  overlay.style.display = "";
  overlay.classList.remove("ativo");
  void overlay.offsetWidth;
  overlay.classList.add("ativo");
  document.getElementById("statusJogando").textContent = "Rodada encerrada! Já vamos revisar as respostas...";
}

function esconderOverlayStop() {
  document.getElementById("overlayStop").style.display = "none";
}

/* ========================================================================
   CONTESTAÇÃO: revisão das respostas antes de fechar a pontuação
   ======================================================================== */

// Só um cliente abre a fase de contestação, mesmo que vários cheguem no fim
// do cronômetro quase ao mesmo tempo.
function tentarAbrirContestacao() {
  if (!salaAtual) return;
  const claimRef = refSala(JOGO, salaAtual.id).child("contestacaoAberta");

  claimRef.transaction(
    (atual) => {
      if (atual) return; // já foi (ou está sendo) aberta
      return true;
    },
    (erro, sucesso, snapshot) => {
      if (!sucesso || !snapshot.val()) return;
      refSala(JOGO, salaAtual.id).update({
        status: "contestando",
        contestacaoTerminaEm: Date.now() + CONTESTACAO_MS,
        prontosContestacao: null,
      });
    }
  );
}

function iniciarOuAtualizarContestacao(sala) {
  salaContestacao = sala;
  garantirJuiz(sala);
  renderizarTabelaContestacao(sala);
  atualizarProntosContestacao(sala);
  if (sala.contestacaoTerminaEm === contestacaoTerminaEmAtual) return;

  contestacaoTerminaEmAtual = sala.contestacaoTerminaEm;
  juizLiberouVotoNaFase = null;
  pararTimer();
  const faseLocal = sala.contestacaoTerminaEm;
  tickTimerContestacao(faseLocal);
  timerIntervalId = setInterval(() => tickTimerContestacao(faseLocal), 250);
}

// Cada jogador avisa que terminou de revisar. Quando todos avisarem, fecha na
// hora; o cronômetro continua valendo como limite máximo.
function atualizarProntosContestacao(sala) {
  const eu = getUser();
  const jogadores = Object.keys(sala.jogadores || {});
  const prontos = Object.keys(sala.prontosContestacao || {});
  const euEstouPronto = prontos.includes(eu);

  const btn = document.getElementById("btnProntoContestacao");
  btn.disabled = euEstouPronto;
  btn.textContent = euEstouPronto ? "Esperando os outros..." : "Terminei de revisar";

  document.getElementById("prontosContestacaoTexto").textContent = `${prontos.length} de ${jogadores.length} prontos`;
}

document.getElementById("btnProntoContestacao").addEventListener("click", marcarProntoContestacao);

function marcarProntoContestacao() {
  if (!salaAtual) return;
  tocar("ok");
  const eu = getUser();
  refSala(JOGO, salaAtual.id)
    .child(`prontosContestacao/${eu}`)
    .set(true)
    .then(() => verificarTodosProntosContestacao());
}

function verificarTodosProntosContestacao() {
  if (!salaAtual) return;
  refSala(JOGO, salaAtual.id)
    .once("value")
    .then((snap) => {
      const sala = snap.val();
      if (!sala || sala.status !== "contestando") return;
      const jogadores = Object.keys(sala.jogadores || {});
      const prontos = Object.keys(sala.prontosContestacao || {});
      if (jogadores.length > 0 && prontos.length >= jogadores.length) {
        tentarCalcularResultado();
      }
    });
}

function htmlCabecalhoCategoria(categoria, extra) {
  return (
    `<div class="stop-revisao-topo"><img class="stop-icone" src="${imgIcone(categoria.id)}" alt="" />` +
    `<span class="stop-revisao-nome">${escaparHtml(categoria.label)}</span>${extra || ""}</div>`
  );
}

function renderizarTabelaContestacao(sala) {
  const eu = getUser();
  const jogadores = Object.keys(sala.jogadores || {});
  const respostas = sala.respostas || {};
  const letra = sala.letra;
  const el = document.getElementById("tabelaContestacao");
  const inicio = (sala.contestacaoTerminaEm || 0) - CONTESTACAO_MS;
  const esperouDemais = Date.now() - inicio > JUIZ_ESPERA_MS;
  let duvidas = 0;
  let esperando = 0;

  let html = "";
  CATEGORIAS.forEach((categoria) => {
    const sugestao = (SUGESTOES[categoria.id] && SUGESTOES[categoria.id][letra]) || "—";
    html += `<div class="stop-revisao-cartao">`;
    html += htmlCabecalhoCategoria(
      categoria,
      `<span class="stop-sugestoes" title="Exemplos que valem">💡 ${escaparHtml(sugestao)}</span>`
    );
    jogadores.forEach((nome) => {
      const resposta = ((respostas[nome] && respostas[nome][categoria.id]) || "").trim();
      const letraErrada = resposta && normalizar(resposta).charAt(0) !== letra;
      let veredito = resposta ? vereditoDe(sala, nome, categoria.id) : null;
      if (letraErrada) veredito = { v: "nao", m: `Não começa com ${letra}` };
      const aguardando = resposta && !veredito;
      const votavel = resposta && ((veredito && veredito.v === "duvida") || (aguardando && esperouDemais));
      if (resposta && veredito && veredito.v === "duvida") duvidas++;
      if (aguardando) esperando++;
      const votos = contarVotos(sala, categoria.id, nome);

      const classes = ["stop-revisao-linha"];
      if (!resposta) classes.push("vazia");
      if (letraErrada) classes.push("letra-errada");
      if (veredito) classes.push("juiz-" + veredito.v);

      html += `<div class="${classes.join(" ")}">${htmlAvatar(nome, "mini")}`;
      html += `<div class="stop-revisao-corpo"><span class="stop-revisao-resposta">${resposta ? escaparHtml(resposta) : "(em branco)"}</span>`;
      if (resposta) html += htmlVeredito(veredito, resposta, aguardando);
      html += "</div>";
      if (votavel) {
        if (nome === eu) {
          html += `<span class="stop-placar-votos" title="Votos da família">👍${votos.sim.length} 👎${votos.nao.length}</span>`;
        } else {
          const meuVoto = votos.sim.includes(eu) ? "sim" : votos.nao.includes(eu) ? "nao" : "";
          html +=
            `<span class="stop-votar">` +
            `<button type="button" class="btn-votar sim ${meuVoto === "sim" ? "marcado" : ""}" data-categoria="${categoria.id}" data-autor="${escaparHtml(nome)}" data-voto="sim" title="Vale">👍<small>${votos.sim.length || ""}</small></button>` +
            `<button type="button" class="btn-votar nao ${meuVoto === "nao" ? "marcado" : ""}" data-categoria="${categoria.id}" data-autor="${escaparHtml(nome)}" data-voto="nao" title="Não vale">👎<small>${votos.nao.length || ""}</small></button>` +
            `</span>`;
        }
      } else if (nome === eu && resposta) {
        html += '<span class="stop-sua-resposta">você</span>';
      }
      html += "</div>";
    });
    html += "</div>";
  });
  el.innerHTML = html;

  const balao = document.getElementById("balaoContestacao");
  if (balao) {
    balao.innerHTML = esperando
      ? "O juiz está conferindo as respostas..."
      : duvidas
        ? `O juiz conferiu tudo. ${duvidas === 1 ? "Sobrou <b>1 dúvida</b>" : `Sobraram <b>${duvidas} dúvidas</b>`}: votem 👍 ou 👎. A decisão vira regra da casa.`
        : "O juiz conferiu tudo e não sobrou dúvida! Toque em <b>Terminei de revisar</b>.";
  }

  el.querySelectorAll(".btn-votar").forEach((btn) => {
    btn.addEventListener("click", () => {
      tocar("clique");
      votarDuvida(btn.dataset.categoria, btn.dataset.autor, btn.dataset.voto);
    });
  });
}

// 👍 grava em aceites/{cat}/{autor}/{eu}, 👎 em contestacoes/{cat}/{autor}/{eu}.
// Tocar de novo no mesmo voto tira o voto.
function votarDuvida(categoriaId, nomeAutor, voto) {
  if (!salaAtual) return;
  const eu = getUser();
  if (eu === nomeAutor) return; // não pode votar na própria resposta
  const sala = refSala(JOGO, salaAtual.id);
  const refSim = sala.child(`aceites/${categoriaId}/${nomeAutor}/${eu}`);
  const refNao = sala.child(`contestacoes/${categoriaId}/${nomeAutor}/${eu}`);
  const alvo = voto === "sim" ? refSim : refNao;
  const outro = voto === "sim" ? refNao : refSim;
  alvo.once("value").then((snap) => {
    if (snap.exists()) {
      alvo.remove();
    } else {
      alvo.set(true);
      outro.remove();
    }
  });
}

function tickTimerContestacao(faseLocal) {
  if (faseLocal !== contestacaoTerminaEmAtual) return; // fase antiga, ignora

  const restante = contestacaoTerminaEmAtual - Date.now();
  const elTimer = document.getElementById("contestacaoTimer");
  const anel = document.getElementById("contestacaoProgresso");
  anel.style.strokeDashoffset = String(276.5 * (1 - Math.max(0, Math.min(1, restante / CONTESTACAO_MS))));

  // passou o tempo de espera do juiz: libera o voto nas respostas sem veredito
  if (salaContestacao && juizLiberouVotoNaFase !== faseLocal && CONTESTACAO_MS - restante > JUIZ_ESPERA_MS) {
    juizLiberouVotoNaFase = faseLocal;
    garantirJuiz(salaContestacao);
    renderizarTabelaContestacao(salaContestacao);
  }

  if (restante <= 0) {
    elTimer.textContent = "0:00";
    pararTimer();
    setTimeout(tentarCalcularResultado, 2000 + Math.random() * 1500);
    return;
  }

  const segundosTotais = Math.ceil(restante / 1000);
  const min = Math.floor(segundosTotais / 60);
  const seg = segundosTotais % 60;
  elTimer.textContent = `${min}:${String(seg).padStart(2, "0")}`;
  elTimer.parentElement.classList.toggle("urgente", segundosTotais <= 10);
}

/* ========================================================================
   CÁLCULO DO RESULTADO
   ======================================================================== */

// Só o cliente que conseguir "reivindicar" o cálculo (via transaction) soma
// a pontuação, para ninguém contar os pontos em dobro.
function tentarCalcularResultado() {
  if (!salaAtual) return;
  const claimRef = refSala(JOGO, salaAtual.id).child("resultadoCalculado");

  claimRef.transaction(
    (atual) => {
      if (atual) return; // já foi (ou está sendo) calculado
      return true;
    },
    (erro, sucesso, snapshot) => {
      if (!sucesso || !snapshot.val()) return; // outro cliente já ganhou a corrida
      refSala(JOGO, salaAtual.id)
        .once("value")
        .then((snap) => {
          const sala = snap.val();
          if (sala) calcularEGravarResultado(sala);
        });
    }
  );
}

function normalizar(texto) {
  return (texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
}

function calcularEGravarResultado(sala) {
  const letra = sala.letra;
  const jogadores = Object.keys(sala.jogadores || {});
  const respostas = sala.respostas || {};
  const outros = jogadores.length - 1;

  const porCategoria = {};
  const pontuacaoRodada = {};
  const novasRegras = {};
  jogadores.forEach((nome) => (pontuacaoRodada[nome] = 0));

  CATEGORIAS.forEach((categoria) => {
    const grupos = {};
    const info = {};
    jogadores.forEach((nome) => {
      const bruto = ((respostas[nome] && respostas[nome][categoria.id]) || "").trim();
      const chaveResp = StopJuiz.chave(bruto);
      const comecaComLetra = bruto !== "" && normalizar(bruto).charAt(0) === letra;
      let veredito = bruto ? vereditoDe(sala, nome, categoria.id) || { v: "duvida", m: "" } : null;
      if (bruto && !comecaComLetra) veredito = { v: "nao", m: `Não começa com ${letra}` };

      let valido = false;
      let decisao = "";
      let chaveGrupo = chaveResp;
      if (veredito && veredito.v === "vale") {
        valido = true;
        decisao = "juiz";
        if (veredito.c) chaveGrupo = StopJuiz.chave(veredito.c);
      } else if (veredito && veredito.v === "duvida") {
        // dúvida: a família decide. Empate ou ninguém votou: vale (benefício da dúvida).
        const votos = contarVotos(sala, categoria.id, nome);
        valido = votos.nao.length <= votos.sim.length;
        const votaram = votos.sim.length + votos.nao.length;
        decisao = votaram ? (valido ? "familia-sim" : "familia-nao") : "sem-voto";
        // vira regra da casa quando a maioria dos outros votou e não empatou
        if (votaram * 2 > outros && votos.sim.length !== votos.nao.length && chaveResp) {
          novasRegras[`${categoria.id}/${chaveResp}`] = { v: valido, texto: bruto, por: nome, em: Date.now() };
        }
      } else if (veredito) {
        decisao = "juiz";
      }

      info[nome] = { bruto, veredito, decisao };
      if (!valido) return;
      if (!grupos[chaveGrupo]) grupos[chaveGrupo] = [];
      grupos[chaveGrupo].push(nome);
    });

    const pontosDoJogador = {};
    Object.keys(grupos).forEach((k) => {
      const membros = grupos[k];
      const pontos = membros.length === 1 ? 10 : 5;
      membros.forEach((nome) => (pontosDoJogador[nome] = pontos));
    });

    porCategoria[categoria.id] = {};
    jogadores.forEach((nome) => {
      const pontos = pontosDoJogador[nome] || 0;
      const i = info[nome];
      porCategoria[categoria.id][nome] = {
        resposta: i.bruto,
        pontos,
        juiz: i.veredito ? { v: i.veredito.v, m: i.veredito.m || "", c: i.veredito.c || null } : null,
        decisao: i.decisao,
      };
      pontuacaoRodada[nome] += pontos;
    });
  });

  if (Object.keys(novasRegras).length) db.ref(CAMINHO_REGRAS).update(novasRegras);

  refSala(JOGO, salaAtual.id)
    .update({
      status: "resultado",
      resultado: { letra, porCategoria, pontuacaoRodada, paradoPor: sala.paradoPor || "" },
    })
    .then(() => {
      jogadores.forEach((nome) => {
        refSala(JOGO, salaAtual.id)
          .child(`pontuacaoTotal/${nome}`)
          .transaction((v) => (v || 0) + pontuacaoRodada[nome]);
      });
    });
}

// Texto curto debaixo da resposta na tela de resultado.
function htmlMotivoResultado(info) {
  if (!info.resposta) return "";
  const j = info.juiz;
  if (info.decisao === "familia-sim") return '<span class="stop-juiz stop-juiz-vale"><b>👍 A família aceitou</b></span>';
  if (info.decisao === "familia-nao") return '<span class="stop-juiz stop-juiz-nao"><b>👎 A família recusou</b></span>';
  if (info.decisao === "sem-voto") return '<span class="stop-juiz stop-juiz-duvida"><b>🤔 Ninguém votou: valeu</b></span>';
  if (info.contestada) return '<span class="stop-juiz stop-juiz-nao"><b>Contestada</b></span>';
  if (!j) return "";
  return htmlVeredito(j, info.resposta, false);
}

function renderizarResultado(sala) {
  const resultado = sala.resultado;
  if (!resultado) return;
  const eu = getUser();

  document.getElementById("resultadoLetra").textContent = resultado.letra;

  const jogadores = Object.keys(sala.jogadores || {});
  const pontuacaoTotal = sala.pontuacaoTotal || {};
  const rodada = resultado.pontuacaoRodada || {};

  // pódio: ordenado pelo total acumulado na sala
  const ordem = jogadores.slice().sort((a, b) => (pontuacaoTotal[b] || 0) - (pontuacaoTotal[a] || 0));
  const medalhas = ["ouro", "prata", "bronze"];
  document.getElementById("placarTotal").innerHTML = ordem
    .map((n, i) => {
      const pos = i < 3 && (pontuacaoTotal[n] || 0) > 0 ? medalhas[i] : "";
      return (
        `<div class="stop-podio-item ${pos}${n === eu ? " eu" : ""}" style="--i:${i}">` +
        `<span class="stop-podio-pos">${i + 1}º</span>${htmlAvatar(n)}` +
        `<span class="stop-podio-nome">${escaparHtml(n)}${n === eu ? " (você)" : ""}</span>` +
        `<span class="stop-podio-rodada">+${rodada[n] || 0}</span>` +
        `<span class="stop-podio-total">${pontuacaoTotal[n] || 0}<small> pts</small></span></div>`
      );
    })
    .join("");

  let html = "";
  CATEGORIAS.forEach((categoria) => {
    html += `<div class="stop-revisao-cartao">${htmlCabecalhoCategoria(categoria)}`;
    jogadores.forEach((nome) => {
      const info = (resultado.porCategoria[categoria.id] && resultado.porCategoria[categoria.id][nome]) || {
        resposta: "",
        pontos: 0,
      };
      const classe = info.pontos === 10 ? "p10" : info.pontos === 5 ? "p5" : "p0";
      html +=
        `<div class="stop-revisao-linha ${classe}">${htmlAvatar(nome, "mini")}` +
        `<div class="stop-revisao-corpo"><span class="stop-revisao-resposta">${info.resposta ? escaparHtml(info.resposta) : "(em branco)"}</span>` +
        `${htmlMotivoResultado(info)}</div>` +
        `<span class="stop-pontos">+${info.pontos}</span></div>`;
    });
    html += "</div>";
  });
  document.getElementById("tabelaResultado").innerHTML = html;

  document.getElementById("btnCancelarSalaResultado").style.display =
    sala.criadoPor === eu ? "inline-block" : "none";

  // fanfarra uma vez por rodada
  const chave = (sala.rodadaId || "") + resultado.letra;
  if (resultadoMostrado !== chave) {
    resultadoMostrado = chave;
    som.tocar(ordem[0] === eu ? som.comuns.vitoria : som.comuns.empate);
  }
}

/* ========================================================================
   SAIR DA SALA
   ======================================================================== */

function sairDaSalaStop() {
  if (salaAtual) {
    const salaId = salaAtual.id;
    const eu = getUser();
    refSala(JOGO, salaId).off();
    pararTimer();
    refSala(JOGO, salaId)
      .child(`jogadores/${eu}`)
      .remove()
      .then(() => {
        refSala(JOGO, salaId)
          .child("jogadores")
          .once("value")
          .then((snap) => {
            if (!snap.exists()) {
              refSala(JOGO, salaId).remove();
            }
          });
      });
  }
  salaAtual = null;
  limparSalaLocal(JOGO);
  rodadaAtual = null;
  contestacaoTerminaEmAtual = null;
  mostrarLobby();
}

function confirmarESairDaSala() {
  if (confirm("Tem certeza que quer sair da sala?")) {
    sairDaSalaStop();
  }
}

document.getElementById("btnSairSalaEspera").addEventListener("click", confirmarESairDaSala);
document.getElementById("btnSairSalaResultado").addEventListener("click", confirmarESairDaSala);
document.getElementById("btnSairSalaJogando").addEventListener("click", confirmarESairDaSala);
document.getElementById("btnSairSalaContestacao").addEventListener("click", confirmarESairDaSala);

// Diferente de sairDaSalaStop: apaga a sala inteira na hora, para todo mundo.
// Só quem criou a sala vê esse botão.
function cancelarSalaStop() {
  if (!salaAtual) return;
  const salaId = salaAtual.id;
  refSala(JOGO, salaId).off();
  pararTimer();
  refSala(JOGO, salaId).remove();

  salaAtual = null;
  limparSalaLocal(JOGO);
  rodadaAtual = null;
  contestacaoTerminaEmAtual = null;
  mostrarLobby();
}

function confirmarECancelarSala() {
  if (confirm("Cancelar a sala pra todo mundo? Quem estiver jogando volta pro lobby.")) {
    cancelarSalaStop();
  }
}

document.getElementById("btnCancelarSalaEspera").addEventListener("click", confirmarECancelarSala);
document.getElementById("btnCancelarSalaResultado").addEventListener("click", confirmarECancelarSala);

/* ========================================================================
   INÍCIO
   ======================================================================== */

const salaSalva = lerSalaLocal(JOGO);
if (salaSalva) {
  salaAtual = { id: salaSalva };
  escutarSala(salaSalva);
} else {
  mostrarLobby();
}
