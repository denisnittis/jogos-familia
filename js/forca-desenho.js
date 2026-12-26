// Desenho da Forca: cenário fixo e um personagem inteiro (imagens geradas no
// Google Flow, em img/forca/) que, a cada erro,
// fica bravo e dá um passo em direção à forca. No último erro ele é
// enforcado (em estilo de desenho animado). A cada acerto ele comemora.

const MAX_ERROS = 6;

// Onde o personagem fica (pés) para cada número de erros, em coordenadas do desenho.
// O último item é a posição de enforcado, com o pescoço no laço da corda.
const POSICOES_HEROI = [
  [26, 186],
  [46, 185],
  [66, 184],
  [86, 183],
  [106, 182],
  [130, 172],
  [157, 137],
];

const CORACAO =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8.5-5.4-8.5-11.2A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.5 2.6C20.5 15.6 12 21 12 21z"/></svg>';

const CENARIO_FORCA =
  '<g class="fc-ceu"><circle cx="24" cy="22" r="1.6"/><circle cx="70" cy="44" r="1.2"/><circle cx="96" cy="14" r="1.4"/>' +
  '<circle cx="118" cy="66" r="1.1"/><circle cx="10" cy="70" r="1.4"/><circle cx="44" cy="100" r="1.2"/><circle cx="104" cy="104" r="1.1"/></g>' +
  '<g class="fc-lua"><circle cx="40" cy="44" r="14"/><circle class="cratera" cx="35" cy="40" r="3"/><circle class="cratera" cx="45" cy="50" r="2.2"/></g>' +
  '<path class="fc-morro" d="M0 160 Q40 132 92 154 T190 140 T240 150 V210 H0z"/>' +
  '<path class="fc-chao" d="M0 184 Q120 172 240 182 V210 H0z"/>' +
  '<path class="fc-chao2" d="M0 198 Q120 190 240 197 V210 H0z"/>' +
  '<g class="fc-tufo"><path d="M14 192l3-7 2 7 3-5 1 5"/><path d="M98 196l3-6 2 6 3-4 1 4"/><path d="M60 201l2-5 2 5 2-4 1 4"/></g>' +
  // forca de madeira, do lado direito
  '<g class="fc-madeira">' +
  '<rect class="esc" x="128" y="182" width="8" height="12" rx="2"/><rect class="esc" x="222" y="182" width="8" height="12" rx="2"/>' +
  '<rect class="esc" x="120" y="172" width="116" height="12" rx="3"/><rect class="clara" x="120" y="172" width="116" height="4" rx="2"/>' +
  '<path class="degrau" d="M112 184h10v-6h-10z"/>' +
  '<path class="veio" d="M140 178h22M180 178h24"/>' +
  '<rect x="206" y="16" width="15" height="158" rx="3"/><rect class="esc" x="216" y="16" width="5" height="158"/>' +
  '<path class="veio" d="M211 44v22M210 96v28M212 140v20"/>' +
  '<path d="M206 60L171 26h-11L206 71z"/>' +
  '<rect x="132" y="13" width="96" height="14" rx="3"/><rect class="esc" x="132" y="23" width="96" height="4"/>' +
  '<path class="veio" d="M150 18h22M184 18h16"/>' +
  '<circle class="prego" cx="213" cy="20" r="2"/><circle class="prego" cx="140" cy="20" r="2"/><circle class="prego" cx="201" cy="64" r="1.8"/>' +
  "</g>" +
  '<g class="fc-corda"><path d="M156 27V88"/><path class="trama" d="M156 27V88"/><rect x="151" y="24" width="10" height="7" rx="2"/>' +
  '<ellipse class="laco" cx="156" cy="94" rx="7" ry="6"/></g>';

// O personagem (ilustrado no Google Flow) tem uma imagem para cada pose,
// com os pés na origem (0,0). O CSS mostra a pose certa conforme a situação.
const HEROI_FORCA =
  '<g class="heroi-corpo">' +
  '<ellipse class="sombra" cx="0" cy="0" rx="17" ry="3.6"/>' +
  '<image class="pose p-normal" href="img/forca/normal.webp" x="-19.9" y="-86.8" width="40.0" height="89.1"/>' +
  '<image class="pose p-preocupado" href="img/forca/preocupado.webp" x="-20.0" y="-86.8" width="40.0" height="89.1"/>' +
  '<image class="pose p-assustado" href="img/forca/assustado.webp" x="-20.0" y="-86.8" width="39.8" height="89.1"/>' +
  '<image class="pose p-feliz" href="img/forca/feliz.webp" x="-27.1" y="-86.8" width="51.7" height="89.1"/>' +
  '<image class="pose p-bravo" href="img/forca/bravo.webp" x="-24.1" y="-86.8" width="47.7" height="89.1"/>' +
  '<image class="pose p-tonto" href="img/forca/tonto.webp" x="-22.1" y="-86.8" width="39.2" height="89.1"/>' +
  '<ellipse class="laco-frente" cx="-1" cy="-43" rx="7.5" ry="3.8"/>' +
  "</g>";

const CONFETES =
  '<g class="fc-confete"><rect x="30" y="40" width="5" height="9" rx="1" fill="#ffc83d" transform="rotate(20 32 44)"/>' +
  '<rect x="100" y="60" width="5" height="9" rx="1" fill="#ff5d7a" transform="rotate(-30 102 64)"/>' +
  '<rect x="200" y="96" width="5" height="9" rx="1" fill="#34d1bf" transform="rotate(40 202 100)"/>' +
  '<rect x="80" y="120" width="5" height="9" rx="1" fill="#b07cff" transform="rotate(-15 82 124)"/>' +
  '<rect x="180" y="150" width="5" height="9" rx="1" fill="#ffc83d" transform="rotate(25 182 154)"/>' +
  '<rect x="120" y="36" width="5" height="9" rx="1" fill="#34d1bf" transform="rotate(60 122 40)"/>' +
  '<circle cx="66" cy="96" r="3" fill="#ff5d7a"/><circle cx="190" cy="60" r="3" fill="#ffc83d"/><circle cx="110" cy="150" r="3" fill="#5ea2ff"/></g>';

function montarCenaForca(el) {
  el.innerHTML =
    '<svg viewBox="0 0 240 210" role="img">' +
    CENARIO_FORCA +
    '<g class="heroi">' + HEROI_FORCA + "</g>" +
    CONFETES +
    "</svg>" +
    '<div class="forca-vidas"></div>';
  el._heroi = el.querySelector(".heroi");
}

// Posiciona o personagem conforme os erros. estado: "jogando", "ganhou" ou "perdeu".
function desenharForca(el, erros, estado = "jogando") {
  const n = Math.min(erros, MAX_ERROS);
  if (!el._heroi) montarCenaForca(el);
  const chave = n + "-" + estado;
  if (el.dataset.chave === chave) return; // nada mudou
  const primeiraVez = !el.dataset.chave;
  const anterior = primeiraVez ? n : Number(el.dataset.erros);
  el.dataset.chave = chave;
  el.dataset.erros = String(n);

  const heroi = el._heroi;
  const [x, y] = POSICOES_HEROI[n];
  // voltando pro começo (palavra nova): pula direto, sem andar de costas
  heroi.classList.toggle("sem-transicao", primeiraVez || n < anterior);
  if (n > anterior) {
    heroi.classList.remove("andando");
    void heroi.getBBox();
    heroi.classList.add("andando");
    clearTimeout(el._timerAndar);
    el._timerAndar = setTimeout(() => heroi.classList.remove("andando"), 900);
  }
  heroi.style.transform = "translate(" + x + "px," + y + "px)";
  if (n < anterior) {
    void heroi.getBBox();
    requestAnimationFrame(() => heroi.classList.remove("sem-transicao"));
  }

  const rosto = n >= 4 ? "rosto-assustado" : n >= 2 ? "rosto-preocupado" : "rosto-normal";
  heroi.classList.remove("rosto-normal", "rosto-preocupado", "rosto-assustado", "ganhou", "perdeu", "reage-acerto", "reage-erro");
  heroi.classList.add(rosto);
  if (estado !== "jogando") heroi.classList.add(estado);
  el.classList.toggle("ganhou", estado === "ganhou");
  el.classList.toggle("perdeu", estado === "perdeu");
  el.querySelector("svg").setAttribute("aria-label", "Forca com " + n + " de " + MAX_ERROS + " erros");

  el.querySelector(".forca-vidas").setAttribute("aria-label", MAX_ERROS - n + " chances");
  el.querySelector(".forca-vidas").innerHTML = Array.from(
    { length: MAX_ERROS },
    (_, i) =>
      '<span class="vida' +
      (i >= MAX_ERROS - n ? " perdida" : "") +
      (i >= MAX_ERROS - n && i < MAX_ERROS - anterior ? " caiu" : "") +
      '">' + CORACAO + "</span>"
  ).join("");
}

// Reação rápida depois de uma letra: "acerto" (comemora) ou "erro" (fica bravo).
function reagirForca(el, tipo) {
  const heroi = el._heroi;
  if (!heroi || heroi.classList.contains("ganhou") || heroi.classList.contains("perdeu")) return;
  heroi.classList.remove("reage-acerto", "reage-erro");
  void heroi.getBBox();
  heroi.classList.add("reage-" + tipo);
  clearTimeout(el._timerReacao);
  el._timerReacao = setTimeout(() => heroi.classList.remove("reage-acerto", "reage-erro"), 1200);
  if (tipo === "erro") {
    el.classList.remove("tremeu");
    void el.offsetWidth;
    el.classList.add("tremeu");
  }
}
