// Desenho das peças (SVG) e da "cobrinha" de peças na mesa.
//
// Unidade = meia peça (um quadrado). Peça deitada = 2x1, em pé = 1x2.
// As carroças ficam atravessadas, como na mesa de verdade. Cada ponta
// cresce para um lado e, quando chega na beirada, faz a curva: o lado
// direito desce e o lado esquerdo sobe, então as duas nunca se batem.

const U = 60; // tamanho da unidade no viewBox do SVG

// Cor das bolinhas de cada número: ajuda a criançada a achar o par.
const COR_PINTA = {
  1: ["#3aa0ff", "#1560c9"],
  2: ["#2fc46b", "#14874a"],
  3: ["#ff5a5a", "#c22a3a"],
  4: ["#a86bff", "#6a37d1"],
  5: ["#ff9a2e", "#cf5f00"],
  6: ["#1f3b8f", "#0c1d52"],
};

// Posições das bolinhas num quadrado de 0 a 1 (peça em pé).
const PINTAS = {
  0: [],
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
  6: [[0.28, 0.22], [0.72, 0.22], [0.28, 0.5], [0.72, 0.5], [0.28, 0.78], [0.72, 0.78]],
};

// Gradientes usados por todas as peças (vai uma vez em cada SVG).
function defsPecas() {
  let g = "";
  for (let n = 1; n <= 6; n++) {
    const [c1, c2] = COR_PINTA[n];
    g += `<radialGradient id="dmPinta${n}" cx="0.38" cy="0.35" r="0.7"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;
  }
  return (
    "<defs>" +
    '<linearGradient id="dmCorpo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffef8"/><stop offset="0.55" stop-color="#f8f1de"/><stop offset="1" stop-color="#e6d9b8"/></linearGradient>' +
    '<linearGradient id="dmBrilho" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<radialGradient id="dmPino" cx="0.35" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffe9a0"/><stop offset="0.6" stop-color="#d4a02a"/><stop offset="1" stop-color="#8a6210"/></radialGradient>' +
    '<linearGradient id="dmVerso" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2413f"/><stop offset="1" stop-color="#a3172a"/></linearGradient>' +
    g +
    "</defs>"
  );
}

// Uma peça em pé de 1x2 unidades com o canto em (0,0): "a" em cima, "b" embaixo.
function svgPecaEmPe(a, b) {
  const r = U * 0.14;
  let s =
    `<rect x="1.5" y="1.5" width="${U - 3}" height="${2 * U - 3}" rx="${r}" fill="url(#dmCorpo)" stroke="#b9a77c" stroke-width="2"/>` +
    `<rect x="5" y="4.5" width="${U - 10}" height="${U * 0.5}" rx="${r * 0.7}" fill="url(#dmBrilho)" opacity="0.7"/>` +
    `<path d="M${U * 0.16} ${U} H${U * 0.84}" stroke="#a8966c" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M${U * 0.16} ${U + 2} H${U * 0.84}" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>` +
    `<circle cx="${U / 2}" cy="${U}" r="${U * 0.065}" fill="url(#dmPino)" stroke="#7a560c" stroke-width="0.8"/>`;
  const pintas = (n, oy) =>
    PINTAS[n]
      .map(
        ([px, py]) =>
          `<circle cx="${px * U}" cy="${oy + py * U}" r="${U * 0.092}" fill="url(#dmPinta${n})"/>` +
          `<circle cx="${px * U}" cy="${oy + py * U + 1.2}" r="${U * 0.092}" fill="none" stroke="#fff" stroke-width="1" opacity="0.55"/>`
      )
      .join("");
  s += pintas(a, 0) + pintas(b, U);
  return s;
}

// Peça posicionada: retângulo {x,y,w,h} em unidades; v1 fica em cima/esquerda.
function svgPecaNaMesa(p, classe) {
  const deitada = p.w > p.h;
  const x = p.x * U;
  const y = p.y * U;
  const sombra = `<rect x="${x + 3}" y="${y + 6}" width="${p.w * U}" height="${p.h * U}" rx="${U * 0.16}" fill="#06301b" opacity="0.38"/>`;
  // desenha em pé e gira 90° (anti-horário) quando é deitada: "v1" vai pra esquerda
  const t = deitada ? `translate(${x} ${y + U}) rotate(-90)` : `translate(${x} ${y})`;
  const a = deitada ? p.v1 : p.v1;
  const b = deitada ? p.v2 : p.v2;
  return `<g class="${classe || "dm-peca"}" data-id="${p.id || ""}">${sombra}<g transform="${t}">${svgPecaEmPe(a, b)}</g></g>`;
}

// Peça solta (mão do jogador): SVG próprio, em pé.
function svgPecaSolta(id) {
  const [a, b] = [Number(id[0]), Number(id[1])];
  return `<svg class="dm-peca-solta" viewBox="-2 -2 ${U + 4} ${2 * U + 6}" aria-hidden="true">${defsPecas()}<g filter="none">${svgPecaEmPe(a, b)}</g></svg>`;
}

/* ------------------------------------------------------------------------
   Layout da cobrinha
   ------------------------------------------------------------------------ */

// Coloca as peças de um braço (direito: dx=+1, dy=+1; esquerdo: dx=-1, dy=-1).
function layoutBraco(lista, inicioX, dx, dy, L, saida) {
  let x = inicioX;
  let y = 0;
  let ext = 0.5; // quanto a última peça avança para o lado da curva (dy)
  let ultimaFoiCurva = false;
  lista.forEach((item) => {
    const [perto, longe] = item.v;
    const carroca = perto === longe;
    const w = carroca ? 1 : 2;
    const fim = x + dx * w;
    const passou = dx > 0 ? fim > L : fim < -L;
    if (passou && !carroca && !ultimaFoiCurva) {
      // curva: peça em pé na coluna da ponta, crescendo para dy
      const cx0 = dx > 0 ? x - 1 : x;
      const yTopo = dy > 0 ? y + ext : y - ext - 2;
      saida.push({
        id: item.id, x: cx0, y: yTopo, w: 1, h: 2,
        v1: dy > 0 ? perto : longe, v2: dy > 0 ? longe : perto,
      });
      y = y + dy * (ext + 1.5);
      dx = -dx;
      x = dx > 0 ? cx0 + 1 : cx0;
      ext = 0.5;
      ultimaFoiCurva = true;
      return;
    }
    const x0 = Math.min(x, fim);
    if (carroca) {
      saida.push({ id: item.id, x: x0, y: y - 1, w: 1, h: 2, v1: perto, v2: longe });
      ext = 1;
    } else {
      saida.push({
        id: item.id, x: x0, y: y - 0.5, w: 2, h: 1,
        v1: dx > 0 ? perto : longe, v2: dx > 0 ? longe : perto,
      });
      ext = 0.5;
    }
    x = fim;
    ultimaFoiCurva = false;
  });
}

function layoutMesa(mesa, L) {
  const pecas = [];
  if (!mesa) return pecas;
  const c = mesa.centro;
  const carroca = c.v[0] === c.v[1];
  if (carroca) pecas.push({ id: c.id, x: -0.5, y: -1, w: 1, h: 2, v1: c.v[0], v2: c.v[1] });
  else pecas.push({ id: c.id, x: -1, y: -0.5, w: 2, h: 1, v1: c.v[0], v2: c.v[1] });
  const meia = carroca ? 0.5 : 1;
  layoutBraco(mesa.dir, meia, 1, 1, L, pecas);
  layoutBraco(mesa.esq, -meia, -1, -1, L, pecas);
  return pecas;
}

// Onde a peça "id" iria se fosse jogada no lado "lado" ("e"/"d"/"c").
function posicaoFantasma(mesa, id, lado, L) {
  const [a, b] = [Number(id[0]), Number(id[1])];
  if (!mesa || lado === "c") {
    const m = { centro: { id, v: [a, b] }, esq: [], dir: [] };
    return layoutMesa(m, L)[0];
  }
  const copia = { centro: mesa.centro, esq: mesa.esq.slice(), dir: mesa.dir.slice() };
  const braco = lado === "e" ? copia.esq : copia.dir;
  const ponta = braco.length ? braco[braco.length - 1].v[1] : lado === "e" ? mesa.centro.v[0] : mesa.centro.v[1];
  braco.push({ id: "fantasma", v: a === ponta ? [a, b] : [b, a] });
  return layoutMesa(copia, L).find((p) => p.id === "fantasma");
}

// Desenha a mesa inteira. "fantasmas" = [{lado, pos}] para escolher onde jogar.
function svgMesa(mesa, L, opcoes) {
  opcoes = opcoes || {};
  const pecas = layoutMesa(mesa, L);
  const fantasmas = opcoes.fantasmas || [];
  // área mínima fixa para a escala não pular a cada jogada
  let x0 = -L - 1.2, x1 = L + 1.2, y0 = -3.2, y1 = 3.2;
  [...pecas, ...fantasmas.map((f) => f.pos)].forEach((p) => {
    x0 = Math.min(x0, p.x - 0.4);
    x1 = Math.max(x1, p.x + p.w + 0.4);
    y0 = Math.min(y0, p.y - 0.4);
    y1 = Math.max(y1, p.y + p.h + 0.5);
  });
  const vb = `${x0 * U} ${y0 * U} ${(x1 - x0) * U} ${(y1 - y0) * U}`;
  let corpo = "";
  pecas.forEach((p) => {
    corpo += svgPecaNaMesa(p, "dm-peca" + (p.id === opcoes.nova ? " nova" : ""));
  });
  fantasmas.forEach((f) => {
    const p = f.pos;
    corpo +=
      `<g class="dm-fantasma" data-lado="${f.lado}" role="button" tabindex="0" aria-label="Jogar ${f.lado === "e" ? "na ponta esquerda" : "na ponta direita"}">` +
      `<rect x="${p.x * U + 3}" y="${p.y * U + 3}" width="${p.w * U - 6}" height="${p.h * U - 6}" rx="${U * 0.16}"/>` +
      `<text x="${(p.x + p.w / 2) * U}" y="${(p.y + p.h / 2) * U + 10}">+</text></g>`;
  });
  return { svg: `<svg class="dm-mesa-svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${defsPecas()}${corpo}</svg>`, pecas };
}

if (typeof module !== "undefined") module.exports = { layoutMesa, posicaoFantasma, svgMesa, svgPecaSolta };
