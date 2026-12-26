// Desenho da Forca: cenário fixo e um personagem inteiro que, a cada erro,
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
  [156, 127],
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

// O personagem é desenhado com os pés na origem (0,0).
// Rostos e braços têm várias versões; o CSS mostra a certa conforme a situação.
const HEROI_FORCA =
  '<g class="heroi-corpo">' +
  '<ellipse class="sombra" cx="0" cy="0" rx="15" ry="3.2"/>' +
  // pernas e tênis
  '<path class="calca" d="M-5 -17V-5M5 -17V-5"/>' +
  '<path class="tenis" d="M-12 -1.5q0-6 6-6h3v7.5h-9z"/><path class="tenis" d="M12 -1.5q0-6-6-6h-3v7.5h9z"/>' +
  // braços (atrás do corpo nas poses abertas)
  '<g class="var bracos b-normal"><path class="manga" d="M-10 -32Q-16 -26 -16 -19"/><path class="manga" d="M10 -32Q16 -26 16 -19"/>' +
  '<circle class="pele contorno" cx="-16" cy="-17" r="3.6"/><circle class="pele contorno" cx="16" cy="-17" r="3.6"/></g>' +
  '<g class="var bracos b-feliz"><path class="manga" d="M-10 -32Q-19 -38 -20 -48"/><path class="manga" d="M10 -32Q19 -38 20 -48"/>' +
  '<circle class="pele contorno" cx="-20" cy="-50" r="3.8"/><circle class="pele contorno" cx="20" cy="-50" r="3.8"/></g>' +
  '<g class="var bracos b-bravo"><path class="manga" d="M-10 -32Q-21 -27 -13 -21"/><path class="manga" d="M10 -32Q21 -27 13 -21"/>' +
  '<circle class="pele contorno" cx="-12" cy="-21" r="3.8"/><circle class="pele contorno" cx="12" cy="-21" r="3.8"/></g>' +
  '<g class="var bracos b-enforcado"><path class="manga" d="M-10 -32Q-13 -25 -12 -17"/><path class="manga" d="M10 -32Q13 -25 12 -17"/>' +
  '<circle class="pele contorno" cx="-12" cy="-15" r="3.4"/><circle class="pele contorno" cx="12" cy="-15" r="3.4"/></g>' +
  // corpo: camiseta com estrela e bermuda
  '<path class="bermuda contorno" d="M-11 -21h22l1 6h-8l-3-2-3 2h-10z"/>' +
  '<path class="camisa contorno" d="M-11 -18Q-13 -32 -6 -35Q0 -37 6 -35Q13 -32 11 -18Q0 -15 -11 -18z"/>' +
  '<path class="estrela" d="M0 -30l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z"/>' +
  // cabeça
  '<g class="cabeca">' +
  '<circle class="pele contorno" cx="-17" cy="-54" r="4"/><circle class="pele contorno" cx="17" cy="-54" r="4"/>' +
  '<circle class="pele contorno" cx="0" cy="-54" r="18"/>' +
  '<path class="cabelo" d="M-18 -55Q-19 -74 0 -74Q19 -74 18 -55Q15 -64 7 -65Q5 -60 -3 -62Q-11 -63 -18 -55z"/>' +
  '<path class="cabelo" d="M-2 -73q3-6 8-5q-3 2-3 5z"/>' +
  '<circle class="bochecha" cx="-10" cy="-48" r="3.2"/><circle class="bochecha" cx="10" cy="-48" r="3.2"/>' +
  '<circle class="vermelho" cx="0" cy="-54" r="17.5"/>' +
  // rostos
  '<g class="var rosto f-normal"><ellipse class="olho" cx="-6" cy="-55" rx="3.6" ry="4.4"/><ellipse class="olho" cx="6" cy="-55" rx="3.6" ry="4.4"/>' +
  '<circle class="pupila" cx="-5.4" cy="-54.4" r="2.3"/><circle class="pupila" cx="6.6" cy="-54.4" r="2.3"/>' +
  '<circle class="brilho" cx="-4.6" cy="-55.6" r=".8"/><circle class="brilho" cx="7.4" cy="-55.6" r=".8"/>' +
  '<path class="traco" d="M-5 -46q5 4 10 0"/></g>' +
  '<g class="var rosto f-preocupado"><ellipse class="olho" cx="-6" cy="-55" rx="3.6" ry="4.4"/><ellipse class="olho" cx="6" cy="-55" rx="3.6" ry="4.4"/>' +
  '<circle class="pupila" cx="-6" cy="-54" r="2.3"/><circle class="pupila" cx="6" cy="-54" r="2.3"/>' +
  '<path class="traco" d="M-10 -62l6 -1.5M10 -62l-6 -1.5"/><path class="traco" d="M-5 -45q2.5-2 5 0t5 0"/></g>' +
  '<g class="var rosto f-assustado"><ellipse class="olho" cx="-6" cy="-55" rx="4.2" ry="5"/><ellipse class="olho" cx="6" cy="-55" rx="4.2" ry="5"/>' +
  '<circle class="pupila" cx="-6" cy="-55" r="1.5"/><circle class="pupila" cx="6" cy="-55" r="1.5"/>' +
  '<path class="traco" d="M-11 -63l6 -2.5M11 -63l-6 -2.5"/><ellipse class="boca" cx="0" cy="-45" rx="3.2" ry="3.8"/>' +
  '<path class="suor" d="M15 -64q-3 5 0 7q3-2 0-7z"/></g>' +
  '<g class="var rosto f-feliz"><path class="traco grosso" d="M-10 -55q4-5 8 0M2 -55q4-5 8 0"/>' +
  '<path class="boca" d="M-7 -48h14q-1 9-7 9t-7-9z"/><path class="lingua" d="M-3.5 -41.5q3.5-3 7 0q-3.5 2.5-7 0z"/></g>' +
  '<g class="var rosto f-bravo"><path class="traco grosso" d="M-11 -63l8 3M11 -63l-8 3"/>' +
  '<ellipse class="olho" cx="-6" cy="-55" rx="3.4" ry="3"/><ellipse class="olho" cx="6" cy="-55" rx="3.4" ry="3"/>' +
  '<circle class="pupila" cx="-5.6" cy="-54.6" r="2"/><circle class="pupila" cx="5.6" cy="-54.6" r="2"/>' +
  '<rect class="dentes contorno-fino" x="-6" y="-47.5" width="12" height="5" rx="1.5"/><path class="contorno-fino" d="M-2 -47.5v5M2 -47.5v5M-6 -45h12"/></g>' +
  '<g class="var rosto f-enforcado"><path class="traco grosso" d="M-9 -58l5 5M-4 -58l-5 5M4 -58l5 5M9 -58l-5 5"/>' +
  '<path class="traco" d="M-5 -46q5 -2 10 0"/><path class="lingua" d="M1 -46q1 6 4 5q2-2 0-5z"/></g>' +
  "</g>" +
  // fumacinha de raiva
  '<g class="vapor"><circle cx="-14" cy="-76" r="3.5"/><circle cx="-18" cy="-82" r="2.5"/><circle cx="14" cy="-76" r="3.5"/><circle cx="18" cy="-82" r="2.5"/></g>' +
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
