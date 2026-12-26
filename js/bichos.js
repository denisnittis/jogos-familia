// Agnes, Cícera e Pitty: os bichos do Denis (desenhados no Google Flow),
// que aparecem como adversárias ou apresentadoras nos jogos.
// Cada uma tem 6 caras: neutro, pensando, feliz, bravo, surpreso, triste.

const BICHOS = {
  agnes: { nome: "Agnes", jeito: "Pastora alemã animada" },
  cicera: { nome: "Cícera", jeito: "Gata séria e metida" },
  pitty: { nome: "Pitty", jeito: "Yorkshire pequena e esperta" },
};
const ORDEM_BICHOS = ["agnes", "pitty", "cicera"];
const POSES_BICHO = ["neutro", "pensando", "feliz", "bravo", "surpreso", "triste"];
const V_BICHOS = "?v=3";

function imgBicho(chave, pose) {
  return `img/bichos/${chave}-${POSES_BICHO.includes(pose) ? pose : "neutro"}.webp${V_BICHOS}`;
}

// A escolha fica guardada no aparelho e vale para todos os jogos.
function bichoEscolhido() {
  let c = null;
  try {
    c = localStorage.getItem("bicho-escolhido");
  } catch (e) {}
  return BICHOS[c] ? c : "agnes";
}

function nomeBicho(chave) {
  return BICHOS[chave || bichoEscolhido()].nome;
}

function preCarregarBicho(chave) {
  POSES_BICHO.forEach((p) => (new Image().src = imgBicho(chave, p)));
}

// Fileira de 3 botões com a carinha de cada uma. aoMudar(chave) é chamado
// quando a pessoa troca.
function montarEscolhaBicho(el, titulo, aoMudar) {
  if (!el) return;
  function desenhar() {
    const atual = bichoEscolhido();
    el.className = "bicho-escolha";
    el.innerHTML =
      `<span class="bicho-escolha-titulo">${titulo}</span>` +
      ORDEM_BICHOS.map(
        (c) =>
          `<button type="button" class="bicho-opcao${c === atual ? " ativo" : ""}" data-bicho="${c}" aria-pressed="${c === atual}">` +
          `<img src="${imgBicho(c, c === atual ? "feliz" : "neutro")}" alt="" /><b>${BICHOS[c].nome}</b></button>`
      ).join("");
    el.querySelectorAll(".bicho-opcao").forEach((b) => {
      b.addEventListener("click", () => {
        const c = b.dataset.bicho;
        if (c === bichoEscolhido()) return;
        try {
          localStorage.setItem("bicho-escolhido", c);
        } catch (e) {}
        preCarregarBicho(c);
        desenhar();
        if (aoMudar) aoMudar(c);
      });
    });
  }
  desenhar();
  preCarregarBicho(bichoEscolhido());
}
