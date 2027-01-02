// Juiz automático do Stop.
//
// Para cada resposta ele devolve { v, m, c }:
//   v: "vale" | "nao" | "duvida"
//   m: o motivo mostrado na tela
//   c: a forma certa da palavra (quando ele sabe), usada para juntar repetidas
//
// Regras da família: maiúsculas, acentos, hífens e espaços não contam, mas
// erro de escrita perde ponto ("Huston Rokets" não vale, o certo é
// "Houston Rockets"). Palavra que ele não encontra vira dúvida, nunca "não vale".
//
// Onde ele procura, em ordem: regras da casa (o que a família já votou), as
// listas de js/stop-palavras.js, e por fim a Wikipédia e o Wikcionário.
const StopJuiz = (() => {
  const ROTULOS = {
    nome: "nome",
    comida: "comida",
    cor: "cor",
    cep: "lugar",
    objeto: "objeto",
    time: "time",
    cantorAtor: "cantor ou ator",
    sogra: "jeito de sogra",
    animal: "animal",
  };

  // "Isso é comida, não animal" só vale para categorias fechadas, e só usando
  // listas de coisas comuns como prova (nomes, cidades e artistas se misturam
  // demais com tudo).
  // Em Time, bicho não prova nada: Galo, Peixe, Urubu e Raposa são apelidos de
  // times, e isso a família decide na votação.
  const ALVOS_CRUZADOS = ["animal", "comida", "cor", "cep", "time"];
  const FONTES_CRUZADAS = ["animal", "comida", "cor", "objeto"];
  const FONTES_IGNORADAS = { time: ["animal"] };

  function chave(texto) {
    return (texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function semAcento(texto) {
    return (texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  // índice: categoria -> Map(chave -> forma escrita certa)
  const INDICE = {};
  Object.keys(STOP_PALAVRAS).forEach((cat) => {
    const mapa = new Map();
    STOP_PALAVRAS[cat].split("|").forEach((p) => {
      const palavra = p.trim();
      const k = chave(palavra);
      if (k && !mapa.has(k)) mapa.set(k, palavra);
    });
    INDICE[cat] = mapa;
  });

  // Variações que não são erro: plural e, para a sogra, masculino.
  function variacoes(k, cat) {
    const lista = [k];
    if (k.endsWith("oes") || k.endsWith("aes")) lista.push(k.slice(0, -3) + "ao");
    if (k.endsWith("ns")) lista.push(k.slice(0, -2) + "m");
    if (k.endsWith("is")) lista.push(k.slice(0, -2) + "l");
    if (k.endsWith("es")) lista.push(k.slice(0, -2));
    if (k.endsWith("s")) lista.push(k.slice(0, -1));
    if (cat === "sogra") {
      lista.slice().forEach((x) => {
        if (x.endsWith("o")) lista.push(x.slice(0, -1) + "a");
        if (x.endsWith("or")) lista.push(x + "a");
        if (x.endsWith("es")) lista.push(x.slice(0, -2) + "esa");
        if (x.endsWith("ao")) lista.push(x.slice(0, -2) + "ona");
      });
    }
    return lista;
  }

  function buscarNaLista(cat, k) {
    const mapa = INDICE[cat];
    if (!mapa) return null;
    for (const v of variacoes(k, cat)) if (mapa.has(v)) return mapa.get(v);
    return null;
  }

  function cruzado(cat, k) {
    if (!ALVOS_CRUZADOS.includes(cat)) return null;
    for (const outra of FONTES_CRUZADAS) {
      if (outra === cat || (FONTES_IGNORADAS[cat] || []).includes(outra)) continue;
      if (buscarNaLista(outra, k)) return outra;
    }
    return null;
  }

  // Distância de edição (com troca de letras vizinhas contando como 1 erro).
  // Para cedo quando passa do limite, para ficar rápido com listas grandes.
  function distancia(a, b, limite) {
    if (Math.abs(a.length - b.length) > limite) return limite + 1;
    const linhas = [Array.from({ length: b.length + 1 }, (_, j) => j)];
    for (let i = 1; i <= a.length; i++) {
      const atual = [i];
      let menor = i;
      for (let j = 1; j <= b.length; j++) {
        const custo = a[i - 1] === b[j - 1] ? 0 : 1;
        let d = Math.min(linhas[i - 1][j] + 1, atual[j - 1] + 1, linhas[i - 1][j - 1] + custo);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d = Math.min(d, linhas[i - 2][j - 2] + 1);
        }
        atual[j] = d;
        if (d < menor) menor = d;
      }
      if (menor > limite) return limite + 1;
      linhas.push(atual);
    }
    return linhas[a.length][b.length];
  }

  // Quantos erros de letra ainda contam como "a mesma palavra escrita errado".
  // Em palavra curta nada: "Pato" e "Gato" são palavras diferentes.
  function toleranciaPara(k) {
    if (k.length <= 4) return 0;
    if (k.length <= 7) return 1;
    if (k.length <= 11) return 2;
    return 3;
  }

  function parecida(cat, k) {
    const mapa = INDICE[cat];
    const limite = toleranciaPara(k);
    if (!mapa || !limite) return null;
    let melhor = null;
    let melhorD = limite + 1;
    mapa.forEach((palavra, kk) => {
      if (kk[0] !== k[0]) return;
      const d = distancia(k, kk, Math.min(limite, melhorD));
      if (d > 0 && d < melhorD) {
        melhorD = d;
        melhor = palavra;
      }
    });
    return melhor;
  }

  /* ---------------- busca na internet ---------------- */

  const PALAVRAS_WIKI = {
    time: /\b(clube|time|equipe|agremiacao|franquia|selecao|team|club|franchise|football club)\b/,
    animal:
      /\b(mamifero|mamiferos|ave|aves|passaro|passaros|peixe|peixes|reptil|repteis|anfibio|anfibios|inseto|insetos|aracnideo|aracnideos|molusco|moluscos|crustaceo|crustaceos|animal|animais|serpente|serpentes|roedor|roedores|felino|felinos|felideo|felideos|canideo|canideos|ursideo|mustelideo|cervideo|bovideo|equideo|primata|primatas|cetaceo|marsupial|raca de caes|raca de cao|mammal|bird|fish|reptile|amphibian|insect|rodent|dog breed|cat|wild cat|dog|snake|frog|shark|whale|lizard|turtle|spider|butterfly)\b/,
    comida:
      /\b(prato|pratos|alimento|alimentos|fruta|fruto|culinaria|doce|bebida|legume|verdura|hortalica|comida|iguaria|sobremesa|tempero|condimento|especiaria|massa|queijo|salgado|biscoito|bolo|pao|sopa|molho|lanche|ensopado|guisado|cozido|assado|petisco|receita|sanduiche|torta|suco|dish|food|fruit|dessert|cheese|pastry)\b/,
    cor: /\b(cor|cores|tonalidade|matiz|colour|color)\b/,
    cep: /\b(cidade|municipio|pais|estado|capital|provincia|regiao|ilha|continente|bairro|distrito|vila|territorio|nacao|republica|country|city|state|town|municipality|island|province)\b/,
    cantorAtor:
      /\b(cantor|cantora|ator|atriz|musico|musica brasileira|rapper|banda|dupla|grupo musical|compositor|compositora|apresentador|apresentadora|humorista|comediante|sambista|dj|singer|actor|actress|musician|band|songwriter|comedian)\b/,
    objeto:
      /\b(objeto|utensilio|ferramenta|instrumento|aparelho|dispositivo|movel|recipiente|vestuario|roupa|calcado|acessorio|brinquedo|eletrodomestico|equipamento|arma|joia|veiculo|tool|device|instrument|container|furniture|garment|toy|appliance)\b/,
    nome: /\b(prenome|nome proprio|antroponimo|given name|nome masculino|nome feminino)\b/,
  };

  const CATEGORIAS_WIKCIONARIO = {
    animal: /^(Mamífero|Ave|Peixe|Réptil|Anfíbio|Inseto|Aracnídeo|Molusco|Crustáceo|Zoologia|Animal|Cão|Raça de cão|Ictiologia|Ornitologia|Entomologia) \(Português\)$/,
    comida: /^(Fruta|Alimentação|Culinária|Comida|Bebida|Doce|Legume|Hortaliça|Verdura|Tempero|Condimento|Gastronomia|Prato|Sobremesa|Massa|Queijo|Confeitaria|Pão|Especiaria) \(Português\)$/,
    cor: /^(Cor|Cores) \(Português\)$/,
    sogra: /^(Adjetivo|Forma de adjetivo) \(Português\)$/,
    objeto: /^(Utensílio|Ferramenta|Mobília|Móvel|Vestuário|Instrumento musical|Recipiente|Brinquedo|Calçado|Joalheria|Eletrodoméstico|Arma|Veículo|Objeto|Acessório|Eletrônica|Cozinha|Iluminação|Papelaria|Mobiliário|Roupa) \(Português\)$/,
    nome: /^(Antropônimo|Prenome|Nome próprio)( masculino| feminino)? \(Português\)$/,
    cep: /^(Topônimo|País|Cidade|Capital|Estado) \(Português\)$/,
  };

  // categorias que valem a pena procurar também na Wikipédia em inglês
  const USA_INGLES = ["time", "cantorAtor", "cep", "animal"];
  // categorias que não fazem sentido procurar na Wikipédia
  const SEM_WIKIPEDIA = ["sogra"];

  const cache = new Map();

  function chamarApi(host, parametros) {
    const url = new URL(`https://${host}/w/api.php`);
    const todos = Object.assign({ format: "json", formatversion: 2, origin: "*" }, parametros);
    Object.keys(todos).forEach((k) => url.searchParams.set(k, todos[k]));
    const endereco = url.toString();
    if (cache.has(endereco)) return cache.get(endereco);
    const controle = new AbortController();
    const tempo = setTimeout(() => controle.abort(), 6000);
    const promessa = fetch(endereco, { signal: controle.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("http " + r.status))))
      .finally(() => clearTimeout(tempo));
    promessa.catch(() => cache.delete(endereco));
    cache.set(endereco, promessa);
    return promessa;
  }

  function variantesDeTitulo(texto) {
    const limpo = texto.trim().replace(/\s+/g, " ");
    const palavras = limpo.toLowerCase().split(" ");
    const pequenas = ["de", "da", "do", "das", "dos", "e", "of", "the"];
    const titulo = palavras
      .map((p, i) => (i > 0 && pequenas.includes(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
      .join(" ");
    const frase = limpo.charAt(0).toUpperCase() + limpo.slice(1).toLowerCase();
    return Array.from(new Set([limpo, titulo, frase]));
  }

  // Procura na Wikipédia. Devolve { existe, confirma, descricao, titulo, sugestao }.
  async function procurarWikipedia(host, cat, texto, comSugestao) {
    const params = {
      action: "query",
      titles: variantesDeTitulo(texto).join("|"),
      redirects: 1,
      prop: "description|extracts",
      exintro: 1,
      explaintext: 1,
      exsentences: 1,
    };
    if (comSugestao) {
      Object.assign(params, { list: "search", srsearch: texto, srinfo: "suggestion", srlimit: 1, srprop: "" });
    }
    const dados = await chamarApi(host, params);
    const q = dados.query || {};
    const k = chave(texto);
    const res = { existe: false, confirma: false, descricao: "", titulo: "", sugestao: null };

    // Redirecionamento de erro de escrita (ex.: "Huston" -> "Houston") não
    // conta como palavra certa: vira sugestão.
    let redirecionouErro = null;
    (q.redirects || []).forEach((r) => {
      const d = distancia(chave(r.from), chave(r.to), 3);
      if (d > 0 && d <= 3 && chave(r.from) === k) redirecionouErro = r.to;
    });

    const paginas = (q.pages || []).filter((p) => !p.missing && !p.invalid);
    if (redirecionouErro) {
      res.sugestao = redirecionouErro;
    } else {
      paginas.forEach((p) => {
        res.existe = true;
        const descricao = p.description || "";
        const inicio = (p.extract || "").slice(0, 160);
        const texto1 = semAcento(descricao || inicio);
        const texto2 = semAcento(inicio);
        const regra = PALAVRAS_WIKI[cat];
        if (!res.descricao) {
          res.descricao = descricao || inicio;
          res.titulo = p.title;
        }
        if (regra && (regra.test(texto1) || (!descricao && regra.test(texto2)))) {
          if (!res.confirma) {
            res.confirma = true;
            res.descricao = descricao || inicio;
            res.titulo = p.title;
          }
        }
      });
    }
    const sug = q.searchinfo && q.searchinfo.suggestion;
    if (!res.sugestao && sug && chave(sug) !== k) res.sugestao = sug;
    return res;
  }

  async function procurarWikcionario(cat, texto) {
    const limpo = texto.trim().replace(/\s+/g, " ");
    const titulos = Array.from(new Set([limpo.toLowerCase(), limpo.charAt(0).toUpperCase() + limpo.slice(1).toLowerCase()]));
    const dados = await chamarApi("pt.wiktionary.org", {
      action: "query",
      titles: titulos.join("|"),
      prop: "categories",
      cllimit: 200,
    });
    const res = { existe: false, confirma: false, descricao: "", titulo: "" };
    const regra = CATEGORIAS_WIKCIONARIO[cat];
    ((dados.query && dados.query.pages) || []).forEach((p) => {
      if (p.missing) return;
      const cats = (p.categories || []).map((c) => c.title.replace(/^Categoria:/, ""));
      if (!cats.includes("!Entrada (Português)")) return;
      res.existe = true;
      res.titulo = res.titulo || p.title;
      const achada = regra && cats.find((c) => regra.test(c));
      if (achada && !res.confirma) {
        res.confirma = true;
        res.titulo = p.title;
        res.descricao = achada.replace(" (Português)", "").toLowerCase();
      }
    });
    return res;
  }

  function nomeDoSite(host) {
    return host.startsWith("en.") ? "Wikipédia em inglês" : host.includes("wiktionary") ? "Wikcionário" : "Wikipédia";
  }

  function resumir(texto) {
    const t = (texto || "").replace(/\s+/g, " ").trim();
    return t.length > 70 ? t.slice(0, 67).trim() + "..." : t;
  }

  // Junta tudo o que a internet disse sobre a palavra.
  async function consultarInternet(cat, texto) {
    const tarefas = [];
    const hosts = [];
    if (!SEM_WIKIPEDIA.includes(cat)) {
      tarefas.push(procurarWikipedia("pt.wikipedia.org", cat, texto, true));
      hosts.push("pt.wikipedia.org");
      if (USA_INGLES.includes(cat)) {
        tarefas.push(procurarWikipedia("en.wikipedia.org", cat, texto, false));
        hosts.push("en.wikipedia.org");
      }
    }
    tarefas.push(procurarWikcionario(cat, texto));
    hosts.push("pt.wiktionary.org");

    const resultados = await Promise.allSettled(tarefas);
    const ok = resultados.map((r, i) => (r.status === "fulfilled" ? Object.assign({ host: hosts[i] }, r.value) : null));
    if (ok.every((r) => !r)) return null; // sem internet

    const res = { existe: false, confirma: false, descricao: "", titulo: "", sugestao: null, fonte: "" };
    ok.forEach((r) => {
      if (!r) return;
      if (r.existe) res.existe = true;
      if (r.confirma && !res.confirma) {
        res.confirma = true;
        res.titulo = r.titulo;
        res.descricao = r.descricao;
        res.fonte = nomeDoSite(r.host);
      }
      if (!res.confirma && r.existe && !res.descricao && r.descricao) {
        res.descricao = r.descricao;
        res.titulo = r.titulo;
        res.fonte = nomeDoSite(r.host);
      }
      if (r.sugestao && !res.sugestao) res.sugestao = r.sugestao;
    });
    return res;
  }

  async function sugestaoConfirma(cat, sugestao) {
    try {
      const r = await procurarWikipedia("pt.wikipedia.org", cat, sugestao, false);
      if (r.confirma) return r.titulo || sugestao;
      if (USA_INGLES.includes(cat)) {
        const r2 = await procurarWikipedia("en.wikipedia.org", cat, sugestao, false);
        if (r2.confirma) return r2.titulo || sugestao;
      }
    } catch (e) {
      /* sem internet: fica como dúvida */
    }
    return null;
  }

  /* ---------------- o julgamento ---------------- */

  function primeiraLetra(texto) {
    const k = chave(texto);
    return k ? k.charAt(0).toUpperCase() : "";
  }

  // regras: { chave: { v: true|false } } da categoria (regras da casa)
  async function julgar(cat, letra, texto, regras) {
    const bruto = (texto || "").trim();
    const k = chave(bruto);
    if (!k) return null;

    if (primeiraLetra(bruto) !== letra) return { v: "nao", m: `Não começa com ${letra}` };

    const regra = regras && regras[k];
    if (regra) {
      return regra.v
        ? { v: "vale", m: "Regra da casa: a família já aprovou", c: regra.texto || bruto }
        : { v: "nao", m: "Regra da casa: a família já recusou" };
    }

    const daLista = buscarNaLista(cat, k);
    if (daLista) return { v: "vale", m: "Está na lista do juiz", c: daLista };

    let net = null;
    try {
      net = await consultarInternet(cat, bruto);
    } catch (e) {
      net = null;
    }

    if (net && net.confirma) {
      // a página achada precisa ser a mesma palavra, não uma parecida
      const titulo = net.titulo || bruto;
      const mesma = chave(titulo.replace(/\s*\(.*\)$/, "")) === k;
      return {
        v: "vale",
        m: `${net.fonte}: ${resumir(net.descricao)}`,
        c: mesma ? titulo.replace(/\s*\(.*\)$/, "") : bruto,
      };
    }

    const outra = cruzado(cat, k);
    if (outra) return { v: "nao", m: `Isso é ${ROTULOS[outra]}, não ${ROTULOS[cat]}` };

    const quase = parecida(cat, k);
    if (quase) {
      if (!net) return { v: "duvida", m: `Sem internet para conferir. Quis dizer ${quase}?` };
      if (net.existe) {
        return { v: "duvida", m: `Existe, mas não sei se é ${ROTULOS[cat]}. Ou quis dizer ${quase}?` };
      }
      return { v: "nao", m: `Escrita errada: o certo é ${quase}`, c: quase };
    }

    if (net && net.existe) {
      const info = net.descricao ? `${net.fonte}: ${resumir(net.descricao)}` : "Existe, mas não sei se serve";
      return { v: "duvida", m: info };
    }

    if (net && net.sugestao) {
      const certo = k.length >= 5 ? await sugestaoConfirma(cat, net.sugestao) : null;
      if (certo) return { v: "nao", m: `Escrita errada: o certo é ${certo}`, c: certo };
      return { v: "duvida", m: `Não achei. Quis dizer ${net.sugestao}?` };
    }

    return { v: "duvida", m: net ? "Não achei essa palavra" : "Sem internet para conferir" };
  }

  return { julgar, chave, buscarNaLista, parecida, distancia };
})();
