// =========================================================================
// VÔLEI DA VELHA - Lógica principal do jogo educacional
// =========================================================================

// Lista de 6 desafios sobre regras e fundamentos do vôlei.
// A dificuldade aumenta aos poucos da rodada 1 até a rodada 6.
const DESAFIOS_VOLEI = [
  {
    nivel: "Rodada 1 • Fundamentos Básicos",
    situacao: "A bola vem forte e baixa após o saque do time adversário. Qual é a melhor jogada para recepcionar essa bola?",
    opcoes: [
      "Manchete (braços estendidos e unidos)",
      "Bloqueio simples na rede",
      "Saque por baixo"
    ],
    correta: 0,
    explicacao: "A manchete é ideal para defender bolas baixas e rápidas, pois amortece o impacto e direciona a bola para o levantador."
  },
  {
    nivel: "Rodada 2 • Fundamentos Básicos",
    situacao: "A bola está alta e próxima da rede. Qual fundamento o levantador usa com a ponta dos dedos para preparar o ataque?",
    opcoes: [
      "Cortada",
      "Toque por cima",
      "Mergulho de defesa"
    ],
    correta: 1,
    explicacao: "O toque por cima (com as pontas dos dedos acima da cabeça) dá precisão para levantar a bola perto da rede."
  },
  {
    nivel: "Rodada 3 • Regras de Quadra",
    situacao: "Durante uma jogada (rali), quantos toques no máximo uma equipe pode dar na bola antes de passá-la para o outro lado?",
    opcoes: [
      "No máximo 2 toques",
      "No máximo 3 toques (sem contar o bloqueio)",
      "Quantos toques quiser, desde que não caia"
    ],
    correta: 1,
    explicacao: "Cada equipe tem direito a até 3 toques para devolver a bola. O toque no bloqueio não entra nessa conta!"
  },
  {
    nivel: "Rodada 4 • Regras de Jogador",
    situacao: "Um jogador acabou de fazer a recepção da bola com uma manchete. Ele pode dar o segundo toque logo em seguida?",
    opcoes: [
      "Sim, se a bola subir bastante",
      "Não, o mesmo jogador não pode dar dois toques seguidos (exceto após bloqueio)",
      "Sim, mas só se estiver no fundo da quadra"
    ],
    correta: 1,
    explicacao: "É falta (dois toques) quando o mesmo atleta toca na bola duas vezes seguidas, a menos que o primeiro toque tenha sido um bloqueio."
  },
  {
    nivel: "Rodada 5 • Posições e Rodízio",
    situacao: "Seu time acabou de recuperar o direito de sacar (fez um ponto no saque do adversário). O que a equipe precisa fazer antes do saque?",
    opcoes: [
      "Trocar de lado da quadra",
      "Fazer o rodízio girando uma posição no sentido horário",
      "Manter exatamente os mesmos jogadores na mesma posição"
    ],
    correta: 1,
    explicacao: "Sempre que uma equipe conquista o direito de sacar, os jogadores fazem o rodízio girando uma posição no sentido horário."
  },
  {
    nivel: "Rodada 6 • Tática e Regras Avançadas",
    situacao: "O líbero é um especialista em defesa que usa camisa de cor diferente. Qual ação o líbero NÃO pode fazer durante o jogo?",
    opcoes: [
      "Defender uma cortada no fundo da quadra",
      "Fazer um passe de manchete",
      "Sacar ou atacar bolas acima da altura da borda superior da rede"
    ],
    correta: 2,
    explicacao: "Por ser um jogador exclusivamente defensivo, o líbero não pode bloquear, sacar (na regra oficial adulta/escolar padrão) nem atacar bolas acima do nível da rede."
  }
];

// Combinações que formam uma linha de 3 no tabuleiro 3x3 (horizontais, verticais e diagonais)
const LINHAS_VENCEDORAS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

// Variáveis que guardam o estado atual da partida
let rodadaAtual = 0; // Vai de 0 a 5 (total de 6 rodadas)
let pontos = 0;
let casaSelecionada = null;
let tabuleiroEstado = Array(9).fill(null); // Guarda null (livre) ou "🏐" (conquistada)
let linhasJaContadas = [];
let tempoInicio = Date.now();
let aguardandoResposta = false;

// Pegando os elementos da tela (HTML) para atualizar durante o jogo
const elTabuleiro = document.getElementById("tabuleiro");
const elTextoRodada = document.getElementById("texto-rodada");
const elTextoPontos = document.getElementById("texto-pontos");
const elTextoLinhas = document.getElementById("texto-linhas");

const telaInstrucao = document.getElementById("tela-instrucao");
const telaPergunta = document.getElementById("tela-pergunta");
const telaFeedback = document.getElementById("tela-feedback");
const telaFinal = document.getElementById("tela-final");

const elNivelDesafio = document.getElementById("nivel-desafio");
const elTextoSituacao = document.getElementById("texto-situacao");
const elListaOpcoes = document.getElementById("lista-opcoes");

const elTituloFeedback = document.getElementById("titulo-feedback");
const elExplicacaoFeedback = document.getElementById("explicacao-feedback");
const btnContinuar = document.getElementById("btn-continuar");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnTema = document.getElementById("btn-tema");

const elResumoFinal = document.getElementById("resumo-final");
const elPontosFinais = document.getElementById("pontos-finais");

// -------------------------------------------------------------------------
// FUNÇÕES DE INTEGRAÇÃO COM O PORTAL ESCOLAR (CONTRATO OBRIGATÓRIO)
// -------------------------------------------------------------------------

// Avisa ao portal qual é a altura atual do jogo para evitar barra de rolagem cortada
function notificarAlturaPortal() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

// Alterna entre tema claro e escuro
function aplicarTema(novoTema) {
  const temaFinal = novoTema === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", temaFinal);
  btnTema.textContent = temaFinal === "dark" ? "☀️" : "🌙";
  notificarAlturaPortal();
}

// Escuta mensagens enviadas pelo portal (tema e tela cheia)
window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme") {
    aplicarTema(dados.theme);
  }

  if (dados.type === "vrgame:fullscreen") {
    if (dados.fullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (!dados.fullscreen && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setTimeout(notificarAlturaPortal, 150);
  }
});

// Avisa o portal sempre que o tamanho da janela mudar
window.addEventListener("resize", notificarAlturaPortal);

// -------------------------------------------------------------------------
// LÓGICA DO TABULEIRO E DAS RODADAS
// -------------------------------------------------------------------------

// Cria ou atualiza os 9 botões do tabuleiro na tela
function desenharTabuleiro() {
  elTabuleiro.innerHTML = "";

  // Descobre quais casas fazem parte de uma linha já conquistada para destacar
  const casasEmLinha = new Set();
  linhasJaContadas.forEach((indiceLinha) => {
    LINHAS_VENCEDORAS[indiceLinha].forEach((pos) => casasEmLinha.add(pos));
  });

  for (let i = 0; i < 9; i++) {
    const botaoCasa = document.createElement("button");
    botaoCasa.type = "button";
    botaoCasa.className = "casa-tabuleiro";
    botaoCasa.setAttribute("aria-label", `Espaço ${i + 1} da quadra`);

    const valorCasa = tabuleiroEstado[i];

    if (valorCasa) {
      botaoCasa.textContent = valorCasa;
      botaoCasa.classList.add("conquistada");
      botaoCasa.disabled = true;
    } else {
      botaoCasa.textContent = "";
      // Só permite clicar se não estiver no meio de uma pergunta ou no fim do jogo
      botaoCasa.disabled = aguardandoResposta || rodadaAtual >= DESAFIOS_VOLEI.length;
    }

    if (casaSelecionada === i) {
      botaoCasa.classList.add("selecionada");
    }

    if (casasEmLinha.has(i)) {
      botaoCasa.classList.add("linha-vencedora");
    }

    botaoCasa.addEventListener("click", () => selecionarCasa(i));
    elTabuleiro.appendChild(botaoCasa);
  }
}

// Mostra apenas uma tela do painel lateral por vez
function mostrarPainel(painelAtivo) {
  telaInstrucao.classList.add("escondido");
  telaPergunta.classList.add("escondido");
  telaFeedback.classList.add("escondido");
  telaFinal.classList.add("escondido");

  painelAtivo.classList.remove("escondido");
  notificarAlturaPortal();
}

// Atualiza os números do placar no topo
function atualizarPlacar() {
  const numeroExibido = Math.min(rodadaAtual + 1, DESAFIOS_VOLEI.length);
  elTextoRodada.textContent = `${numeroExibido} / ${DESAFIOS_VOLEI.length}`;
  elTextoPontos.textContent = pontos;
  elTextoLinhas.textContent = linhasJaContadas.length;
}

// Quando o jogador clica em uma casa livre do tabuleiro
function selecionarCasa(indice) {
  if (aguardandoResposta || tabuleiroEstado[indice] !== null) return;
  if (rodadaAtual >= DESAFIOS_VOLEI.length) return;

  casaSelecionada = indice;
  aguardandoResposta = true;
  desenharTabuleiro();

  // Carrega o desafio correspondente à rodada atual
  const desafio = DESAFIOS_VOLEI[rodadaAtual];
  elNivelDesafio.textContent = desafio.nivel;
  elTextoSituacao.textContent = desafio.situacao;
  elListaOpcoes.innerHTML = "";

  desafio.opcoes.forEach((textoOpcao, indiceOpcao) => {
    const botaoOpcao = document.createElement("button");
    botaoOpcao.type = "button";
    botaoOpcao.className = "botao-opcao";
    botaoOpcao.textContent = textoOpcao;
    botaoOpcao.addEventListener("click", () => verificarResposta(indiceOpcao));
    elListaOpcoes.appendChild(botaoOpcao);
  });

  mostrarPainel(telaPergunta);
}

// Verifica se o jogador escolheu a jogada certa ou errada
function verificarResposta(indiceEscolhido) {
  const desafio = DESAFIOS_VOLEI[rodadaAtual];
  const acertou = indiceEscolhido === desafio.correta;

  elExplicacaoFeedback.className = "";

  if (acertou) {
    // Marca a bola de vôlei na casa escolhida e soma 100 pontos
    tabuleiroEstado[casaSelecionada] = "🏐";
    pontos += 100;

    // Verifica se o jogador completou alguma nova linha de 3 bolas
    const novasLinhas = verificarNovasLinhas();
    let avisoBonus = "";

    if (novasLinhas > 0) {
      const bonus = novasLinhas * 150;
      pontos += bonus;
      avisoBonus = ` Você formou uma linha de 3 e ganhou +${bonus} pontos de bônus!`;
    }

    elTituloFeedback.textContent = "✅ Boa jogada! Ponto na quadra!";
    elExplicacaoFeedback.textContent = desafio.explicacao + avisoBonus;
    elExplicacaoFeedback.classList.add("feedback-acerto");
  } else {
    // Se errar, não ganha pontos e a casa continua livre para tentar depois
    elTituloFeedback.textContent = "❌ Bola fora! Não pontuou desta vez.";
    elExplicacaoFeedback.textContent = `${desafio.explicacao} (A casa continua livre no tabuleiro.)`;
    elExplicacaoFeedback.classList.add("feedback-erro");
  }

  // Avança o contador de rodadas
  rodadaAtual++;
  casaSelecionada = null;
  atualizarPlacar();
  desenharTabuleiro();
  mostrarPainel(telaFeedback);
}

// Confere se alguma linha de 3 casas foi completada nesta jogada
function verificarNovasLinhas() {
  let qtdNovas = 0;

  LINHAS_VENCEDORAS.forEach((combinacao, indiceLinha) => {
    if (linhasJaContadas.includes(indiceLinha)) return;

    const [a, b, c] = combinacao;
    if (
      tabuleiroEstado[a] === "🏐" &&
      tabuleiroEstado[b] === "🏐" &&
      tabuleiroEstado[c] === "🏐"
    ) {
      linhasJaContadas.push(indiceLinha);
      qtdNovas++;
    }
  });

  return qtdNovas;
}

// Botão para ir para a próxima rodada ou encerrar o jogo
btnContinuar.addEventListener("click", () => {
  aguardandoResposta = false;

  if (rodadaAtual >= DESAFIOS_VOLEI.length) {
    finalizarJogo();
  } else {
    desenharTabuleiro();
    mostrarPainel(telaInstrucao);
  }
});

// Mostra a tela final e envia a pontuação para o portal
function finalizarJogo() {
  desenharTabuleiro();
  const tempoTotalMs = Date.now() - tempoInicio;
  const bolasConquistadas = tabuleiroEstado.filter((casa) => casa === "🏐").length;

  // Pontuação máxima possível: 6 acertos (600) + até 2 linhas possíveis com 6 bolas (300) = 900
  const pontuacaoMaxima = 900;

  elPontosFinais.textContent = `${pontos} pts`;
  elResumoFinal.textContent = `Você conquistou ${bolasConquistadas} de 6 espaços possíveis na quadra e completou ${linhasJaContadas.length} linha(s) bônus!`;

  mostrarPainel(telaFinal);

  // Envia o resultado final para o portal escolar
  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: pontos,
      maxScore: pontuacaoMaxima,
      timeMs: tempoTotalMs,
      detail: {
        jogo: "volei-da-velha"
      }
    },
    "*"
  );
}

// Reinicia todas as variáveis para jogar novamente
function iniciarPartida() {
  rodadaAtual = 0;
  pontos = 0;
  casaSelecionada = null;
  tabuleiroEstado = Array(9).fill(null);
  linhasJaContadas = [];
  tempoInicio = Date.now();
  aguardandoResposta = false;

  atualizarPlacar();
  desenharTabuleiro();
  mostrarPainel(telaInstrucao);
}

btnReiniciar.addEventListener("click", iniciarPartida);

btnTema.addEventListener("click", () => {
  const temaAtual = document.documentElement.getAttribute("data-theme");
  aplicarTema(temaAtual === "dark" ? "light" : "dark");
});

// Inicializa o jogo ao carregar a página e avisa o portal que está pronto
window.addEventListener("DOMContentLoaded", () => {
  iniciarPartida();
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
  notificarAlturaPortal();
});