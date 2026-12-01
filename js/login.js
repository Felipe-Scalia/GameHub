const formulario = document.getElementById("formLogin");
const senha = document.getElementById("senha");

const mostrarSenha =
  document.getElementById("mostrarSenha");

const retornoLogin =
  document.getElementById("retornoLogin");

const botaoTema =
  document.getElementById("botaoTema");

const botaoContraste =
  document.getElementById("altoContraste");

function salvarPreferencia(chave, valor) {
  try {
    localStorage.setItem(chave, valor);
  } catch {}
}

function aplicarTema() {
  const claro =
    document.body.classList.contains("claro");

  botaoTema.textContent = claro ? "☾" : "☀";

  botaoTema.setAttribute(
    "aria-label",
    claro ? "Ativar modo escuro" : "Ativar modo claro"
  );
}

function recuperarPreferencias() {
  try {
    const tema =
      localStorage.getItem("gamehub-tema");

    const contraste =
      localStorage.getItem("gamehub-contraste");

    const fonte = Number(
      localStorage.getItem("gamehub-fonte")
    ) || 1;

    document.body.classList.toggle(
      "claro",
      tema === "claro"
    );

    document.body.classList.toggle(
      "contraste",
      contraste === "sim"
    );

    botaoContraste.setAttribute(
      "aria-pressed",
      String(contraste === "sim")
    );

    document.documentElement.style.setProperty(
      "--escala-fonte",
      String(Math.min(1.4, Math.max(.9, fonte)))
    );

  } catch {}

  aplicarTema();
}

botaoTema.addEventListener("click", () => {
  const claro =
    document.body.classList.toggle("claro");

  salvarPreferencia(
    "gamehub-tema",
    claro ? "claro" : "escuro"
  );

  aplicarTema();
});

botaoContraste.addEventListener("click", () => {
  const ativo =
    document.body.classList.toggle("contraste");

  botaoContraste.setAttribute(
    "aria-pressed",
    String(ativo)
  );

  salvarPreferencia(
    "gamehub-contraste",
    ativo ? "sim" : "nao"
  );
});

function mudarFonte(diferenca) {
  const atual = parseFloat(
    getComputedStyle(document.documentElement)
      .getPropertyValue("--escala-fonte")
  ) || 1;

  const novo = Math.min(
    1.4,
    Math.max(.9, atual + diferenca)
  );

  const arredondado =
    Math.round(novo * 100) / 100;

  document.documentElement.style.setProperty(
    "--escala-fonte",
    arredondado
  );

  salvarPreferencia(
    "gamehub-fonte",
    arredondado
  );
}

document.getElementById("aumentarFonte")
  .addEventListener("click", () => {
    mudarFonte(.1);
  });

document.getElementById("diminuirFonte")
  .addEventListener("click", () => {
    mudarFonte(-.1);
  });

mostrarSenha.addEventListener("click", () => {
  const visivel = senha.type === "password";

  senha.type = visivel ? "text" : "password";

  mostrarSenha.textContent =
    visivel ? "Ocultar" : "Mostrar";

  mostrarSenha.setAttribute(
    "aria-pressed",
    String(visivel)
  );
});

formulario.addEventListener("submit", evento => {
  evento.preventDefault();

  if (!formulario.reportValidity()) {
    return;
  }

  retornoLogin.textContent =
    "Formulário validado! O login é apenas demonstrativo.";

  formulario.reset();

  senha.type = "password";

  mostrarSenha.textContent = "Mostrar";

  mostrarSenha.setAttribute(
    "aria-pressed",
    "false"
  );
});

document.getElementById("anoAtual").textContent =
  new Date().getFullYear();

recuperarPreferencias();