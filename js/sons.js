// Sons feitos no próprio navegador (Web Audio), sem arquivos, e o botão
// de ligar/desligar. Uso: const som = criarSons("velha-som", "btnSom");
// som.nota(...) dentro de som.tocar((ctx, t) => { ... }).

const ICONE_SOM_LIGADO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const ICONE_SOM_DESLIGADO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';

function criarSons(chave, idBotao) {
  let ctx = null;
  let ligado = true;
  try {
    ligado = localStorage.getItem(chave) !== "0";
  } catch (e) {}

  // O celular só libera o áudio depois de um toque na tela.
  function preparar() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  document.addEventListener("pointerdown", preparar);
  document.addEventListener("keydown", preparar);

  // Uma nota com envelope curto; "freqPara" faz a nota escorregar.
  function nota(c, inicio, duracao, tipo, freq, volume, freqPara, filtro) {
    const osc = c.createOscillator();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, inicio);
    if (freqPara) osc.frequency.exponentialRampToValueAtTime(freqPara, inicio + duracao);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, inicio);
    g.gain.exponentialRampToValueAtTime(volume, inicio + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    let saida = osc;
    if (filtro) {
      const f = c.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = filtro;
      saida = osc.connect(f);
    }
    saida.connect(g).connect(c.destination);
    osc.start(inicio);
    osc.stop(inicio + duracao + 0.02);
  }

  function tocar(fn) {
    if (!ligado) return;
    const c = preparar();
    if (c) fn(c, c.currentTime + 0.01);
  }

  // Sons que vários jogos usam
  const comuns = {
    vitoria: (c, t) => {
      [523, 659, 784].forEach((f, i) => nota(c, t + i * 0.11, 0.2, "triangle", f, 0.3));
      nota(c, t + 0.33, 0.6, "triangle", 1047, 0.32);
      nota(c, t + 0.33, 0.6, "sine", 2093, 0.06);
      nota(c, t + 0.45, 0.4, "sine", 1568, 0.08);
    },
    derrota: (c, t) => {
      [392, 370, 349].forEach((f, i) => nota(c, t + i * 0.32, 0.3, "sawtooth", f, 0.14, null, 1200));
      nota(c, t + 0.96, 0.9, "sawtooth", 330, 0.14, 300, 1000);
    },
    empate: (c, t) => {
      nota(c, t, 0.22, "triangle", 587, 0.25);
      nota(c, t + 0.2, 0.35, "triangle", 587, 0.22, 523);
    },
  };

  const btn = document.getElementById(idBotao);
  function atualizarBotao() {
    if (!btn) return;
    btn.innerHTML = ligado ? ICONE_SOM_LIGADO : ICONE_SOM_DESLIGADO;
    btn.title = ligado ? "Desligar som" : "Ligar som";
    btn.setAttribute("aria-label", btn.title);
  }
  if (btn) {
    btn.addEventListener("click", () => {
      ligado = !ligado;
      try {
        localStorage.setItem(chave, ligado ? "1" : "0");
      } catch (e) {}
      atualizarBotao();
      if (ligado) tocar((c, t) => nota(c, t, 0.15, "triangle", 880, 0.3));
    });
    atualizarBotao();
  }

  return { tocar, nota, comuns };
}
