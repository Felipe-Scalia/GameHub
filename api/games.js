const termosBloqueados = [
  "hentai",
  "porn",
  "porno",
  "pornography",
  "pornographic",
  "pornografia",
  "sexual content",
  "explicit sexual content",
  "sexual themes",
  "adult only",
  "adults only",
  "adult content",
  "adult games",
  "eroge",
  "nsfw",
  "sex game",
  "sex simulator",
  "erotic",
  "erotica",
  "uncensored sex",
  "explicit nudity"
];

const idsBloqueados = new Set([
  // IDs de jogos que eventualmente escaparem do filtro.
]);

function normalizar(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function conteudoBloqueado(jogo) {
  if (idsBloqueados.has(Number(jogo.id))) {
    return true;
  }

  const campos = [
    jogo.name,
    jogo.slug,
    ...(jogo.tags || []).flatMap(tag => [
      tag.name,
      tag.slug
    ]),
    ...(jogo.genres || []).flatMap(genero => [
      genero.name,
      genero.slug
    ])
  ];

  const texto = ` ${normalizar(campos.join(" "))} `;

  const possuiTermoBloqueado = termosBloqueados.some(termo =>
    texto.includes(` ${normalizar(termo)} `)
  );

  if (possuiTermoBloqueado) {
    return true;
  }

  const classificacao = normalizar(
    jogo.esrb_rating?.slug
  );

  if (classificacao === "adults only") {
    return true;
  }

  const descricao = ` ${normalizar(
    jogo.description_raw || jogo.description
  )} `;

  const termosExplicitos = [
    "hentai",
    "pornographic game",
    "pornography game",
    "explicit sex scenes",
    "sex simulator",
    "erotic game",
    "porn game"
  ];

  return termosExplicitos.some(termo =>
    descricao.includes(` ${normalizar(termo)} `)
  );
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Método não permitido."
    });
  }

  const apiKey = process.env.RAWG_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Chave da RAWG não configurada."
    });
  }

  const { id } = req.query;

  if (id !== undefined && !/^\d+$/.test(String(id))) {
    return res.status(400).json({
      error: "ID inválido."
    });
  }

  const caminho = id ? `/games/${id}` : "/games";

  const url = new URL(
    `https://api.rawg.io/api${caminho}`
  );

  url.searchParams.set("key", apiKey);

  const parametrosPermitidos = [
    "page",
    "page_size",
    "search",
    "genres",
    "platforms",
    "ordering"
  ];

  if (!id) {
    parametrosPermitidos.forEach(parametro => {
      const valor = req.query[parametro];

      if (typeof valor === "string" && valor !== "") {
        url.searchParams.set(parametro, valor);
      }
    });

    const tamanho = Number(req.query.page_size) || 12;

    url.searchParams.set(
      "page_size",
      String(Math.max(1, Math.min(tamanho, 40)))
    );
  }

  try {
    const resposta = await fetch(url);

    if (!resposta.ok) {
      return res.status(resposta.status).json({
        error: "Erro ao consultar a RAWG."
      });
    }

    const dados = await resposta.json();

    if (id) {
      if (conteudoBloqueado(dados)) {
        return res.status(404).json({
          error: "Este jogo não está disponível no catálogo."
        });
      }
    } else {
      const possuiProximaPagina = Boolean(dados.next);

      const jogosOriginais = dados.results || [];

      dados.results = jogosOriginais.filter(
        jogo => !conteudoBloqueado(jogo)
      );

      dados.removidos =
        jogosOriginais.length - dados.results.length;

      dados.next = possuiProximaPagina;
    }

    delete dados.previous;

    if (id) {
      delete dados.next;
    }

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=600"
    );

    return res.status(200).json(dados);

  } catch {
    return res.status(500).json({
      error: "Não foi possível conectar à RAWG."
    });
  }
};