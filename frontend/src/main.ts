import "./style.css";
import { ComputadorFacil, ComputadorImpossivel, ComputadorMedio, Jogador, Partida } from "./classes";
import type { CalculoJogada, TabuleiroPublico } from "./interfaces";
import { SIMBOLOS, type Simbolo } from "./types";

// Este arquivo só liga a página às classes do domínio.
// Toda regra do jogo fica em Partida, Tabuleiro e Jogador;
// aqui apenas lemos o estado delas e mostramos na tela.

// ---------- Elementos da página ----------

function elemento<T extends HTMLElement = HTMLElement>(id: string): T {
    const el = document.getElementById(id);
    if (!el) {
        throw new Error(`Elemento #${id} não encontrado no HTML.`);
    }
    return el as T;
}

const telas = {
    configuracao: elemento("tela-configuracao"),
    jogo: elemento("tela-jogo"),
    resultado: elemento("tela-resultado"),
};
type Tela = keyof typeof telas;

const formConfiguracao = elemento<HTMLFormElement>("form-configuracao");
const erroConfiguracao = elemento("erro-configuracao");
const inputNome2 = elemento<HTMLInputElement>("nome-jogador-2");

const cartoes: Record<Simbolo, { cartao: HTMLElement; nome: HTMLElement; pontos: HTMLElement }> = {
    O: { cartao: elemento("cartao-o"), nome: elemento("nome-o"), pontos: elemento("pontos-o") },
    X: { cartao: elemento("cartao-x"), nome: elemento("nome-x"), pontos: elemento("pontos-x") },
};
const empatesEl = elemento("empates");
const rodadaEl = elemento("rodada");
const tabuleiroEl = elemento("tabuleiro");
const statusEl = elemento("status");
const botaoContinuar = elemento<HTMLButtonElement>("botao-continuar");
const botaoVoltar = elemento<HTMLButtonElement>("botao-voltar");
const semRodadasEl = elemento("sem-rodadas");
const listaRodadasEl = elemento("rodadas-encerradas");

const tituloResultado = elemento("titulo-resultado");
const placarFinal = elemento("placar-final");
const empatesFinal = elemento("empates-final");
const historicoEl = elemento("historico");
const botaoJogarNovamente = elemento<HTMLButtonElement>("botao-jogar-novamente");
const botaoNovosJogadores = elemento<HTMLButtonElement>("botao-novos-jogadores");

// ---------- Estado ----------

// Definida em iniciarPartida, antes de qualquer outra função usá-la.
let partida!: Partida;
let numeroRodadas = 3;
// Rodada terminou e a tela espera o clique em "Próxima rodada".
let aguardandoContinuar = false;
// Índice em rodadasJogadas da rodada que está sendo revista, ou null.
let rodadaRevista: number | null = null;

// As 9 casas são criadas uma vez; cada renderização só atualiza o conteúdo.
const casas: HTMLButtonElement[][] = [0, 1, 2].map(linha =>
    [0, 1, 2].map(coluna => {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "casa";
        botao.addEventListener("click", () => jogar(linha, coluna));
        tabuleiroEl.append(botao);
        return botao;
    })
);

// ---------- Navegação ----------

function mostrarTela(tela: Tela): void {
    for (const [nome, el] of Object.entries(telas)) {
        el.hidden = nome !== tela;
    }
}

function mensagemDeErro(erro: unknown): string {
    return erro instanceof Error ? erro.message : String(erro);
}

// ---------- Renderização ----------

function renderizarTabuleiro(tabuleiro: TabuleiroPublico, bloqueado: boolean): void {
    const valores = tabuleiro.casas;

    if (bloqueado) {
        delete tabuleiroEl.dataset.vez;
    } else {
        tabuleiroEl.dataset.vez = tabuleiro.simboloAtual;
    }
    tabuleiroEl.classList.toggle("encerrado", bloqueado);

    casas.forEach((botoesDaLinha, linha) => {
        botoesDaLinha.forEach((botao, coluna) => {
            const simbolo = valores[linha]?.[coluna] ?? null;
            botao.textContent = simbolo ?? "";
            botao.dataset.simbolo = simbolo ?? "";
            botao.disabled = bloqueado || simbolo !== null;
            botao.setAttribute(
                "aria-label",
                `Linha ${linha + 1}, coluna ${coluna + 1}: ${simbolo ?? "vazia"}`
            );
        });
    });
}

function renderizarPlacar(destaque: Simbolo | null): void {
    const placar = partida.placar;
    // No placar, jogador1 é sempre O e jogador2 é sempre X.
    const vitorias: Record<Simbolo, number> = { O: placar.jogador1, X: placar.jogador2 };

    for (const simbolo of SIMBOLOS) {
        const { cartao, nome, pontos } = cartoes[simbolo];
        nome.textContent = partida.jogadorDoSimbolo(simbolo).nome;
        pontos.textContent = String(vitorias[simbolo]);
        cartao.classList.toggle("ativo", simbolo === destaque);
    }
    empatesEl.textContent = String(placar.empates);
}

function descreverResultado(rodada: TabuleiroPublico): string {
    const vencedor = rodada.simboloVencedor;
    return vencedor ? `${partida.jogadorDoSimbolo(vencedor).nome} venceu` : "Empate";
}

function renderizarListaRodadas(): void {
    const rodadas = partida.rodadasJogadas;
    semRodadasEl.hidden = rodadas.length > 0;

    listaRodadasEl.replaceChildren(
        ...rodadas.map((rodada, indice) => {
            const item = document.createElement("li");
            const botao = document.createElement("button");
            botao.type = "button";
            botao.className = "item-rodada";
            botao.setAttribute("aria-pressed", String(indice === rodadaRevista));
            botao.addEventListener("click", () => {
                // Clicar de novo na rodada que já está aberta volta ao jogo.
                rodadaRevista = indice === rodadaRevista ? null : indice;
                atualizarJogo();
            });

            const miniatura = document.createElement("span");
            miniatura.className = "miniatura";
            miniatura.setAttribute("aria-hidden", "true");
            for (const simbolo of rodada.casas.flat()) {
                const casa = document.createElement("span");
                casa.textContent = simbolo ?? "";
                casa.dataset.simbolo = simbolo ?? "";
                miniatura.append(casa);
            }

            const titulo = document.createElement("span");
            titulo.className = "titulo-rodada";
            titulo.textContent = `Rodada ${indice + 1}`;

            const resultado = document.createElement("span");
            resultado.className = "resultado-rodada";
            resultado.dataset.simbolo = rodada.simboloVencedor ?? "";
            resultado.textContent = descreverResultado(rodada);

            const texto = document.createElement("span");
            texto.className = "texto-rodada";
            texto.append(titulo, resultado);

            botao.append(miniatura, texto);
            item.append(botao);
            return item;
        })
    );
}

// Decide o que o centro da tela mostra: uma rodada antiga sendo revista,
// o fim da rodada que acabou de terminar ou a rodada em andamento.
function atualizarJogo(): void {
    renderizarListaRodadas();

    if (rodadaRevista !== null) {
        mostrarRodadaRevista(rodadaRevista);
    } else if (aguardandoContinuar) {
        mostrarFimDeRodada();
    } else {
        mostrarRodadaAtual();
    }
}

function mostrarRodadaAtual(): void {
    const tabuleiro = partida.tabuleiroAtual;
    if (!tabuleiro) {
        mostrarResultado();
        return;
    }

    const vez = tabuleiro.simboloAtual;
    rodadaEl.textContent = `Rodada ${partida.rodadasJogadas.length + 1} de ${partida.rodadas}`;
    renderizarPlacar(vez);
    renderizarTabuleiro(tabuleiro, false);

    if (partida.jogadorDoSimbolo(vez).ehComputador) {
        casas.flat().forEach(casa => { casa.disabled = true; });
    }

    statusEl.textContent = `Vez de ${partida.jogadorDoSimbolo(vez).nome}`;
    statusEl.dataset.simbolo = vez;
    botaoContinuar.hidden = true;
    botaoVoltar.hidden = true;
}

function mostrarFimDeRodada(): void {
    // Ao fim da rodada a Partida já criou o próximo tabuleiro;
    // a rodada encerrada fica no fim de rodadasJogadas.
    const rodada = partida.rodadasJogadas.at(-1);
    if (!rodada) {
        return;
    }

    rodadaEl.textContent = `Rodada ${partida.rodadasJogadas.length} de ${partida.rodadas}`;
    renderizarTabuleiro(rodada, true);

    const vencedor = rodada.simboloVencedor;
    renderizarPlacar(vencedor);

    if (vencedor) {
        statusEl.textContent = `${partida.jogadorDoSimbolo(vencedor).nome} venceu a rodada!`;
        statusEl.dataset.simbolo = vencedor;
    } else {
        statusEl.textContent = "Deu velha! A rodada empatou.";
        statusEl.dataset.simbolo = "";
    }

    botaoContinuar.textContent = partida.finalizada ? "Ver resultado" : "Próxima rodada";
    botaoContinuar.hidden = false;
    botaoVoltar.hidden = true;
}

function mostrarRodadaRevista(indice: number): void {
    const rodada = partida.rodadasJogadas[indice];
    if (!rodada) {
        rodadaRevista = null;
        atualizarJogo();
        return;
    }

    // Só temos as casas finais: o Tabuleiro não guarda a ordem das jogadas.
    rodadaEl.textContent = `Revendo a rodada ${indice + 1} de ${partida.rodadas}`;
    renderizarTabuleiro(rodada, true);
    renderizarPlacar(rodada.simboloVencedor);

    statusEl.textContent = rodada.simboloVencedor
        ? `${descreverResultado(rodada)} esta rodada.`
        : "Esta rodada empatou.";
    statusEl.dataset.simbolo = rodada.simboloVencedor ?? "";
    botaoContinuar.hidden = true;
    botaoVoltar.hidden = false;
}

function mostrarResultado(): void {
    const { jogador1: vitoriasO, jogador2: vitoriasX, empates } = partida.placar;
    const jogadorO = partida.jogadorDoSimbolo("O");
    const jogadorX = partida.jogadorDoSimbolo("X");

    if (vitoriasO === vitoriasX) {
        tituloResultado.textContent = "Empate!";
    } else {
        const vencedor = vitoriasO > vitoriasX ? jogadorO : jogadorX;
        tituloResultado.textContent = `${vencedor.nome} venceu a partida!`;
    }

    placarFinal.textContent = `${jogadorO.nome} ${vitoriasO} × ${vitoriasX} ${jogadorX.nome}`;
    empatesFinal.textContent = empates === 1
        ? "1 rodada empatada"
        : `${empates} rodadas empatadas`;

    historicoEl.replaceChildren(
        ...[jogadorO, jogadorX].map(jogador => {
            const linha = document.createElement("tr");
            for (const valor of [jogador.nome, jogador.vitorias, jogador.empates, jogador.derrotas]) {
                const celula = document.createElement("td");
                celula.textContent = String(valor);
                linha.append(celula);
            }
            return linha;
        })
    );

    mostrarTela("resultado");
    botaoJogarNovamente.focus();
}

// ---------- Ações ----------

function iniciarPartida(jogadorO: Jogador, jogadorX: Jogador): void {
    partida = new Partida(numeroRodadas);
    partida.definirJogadores(jogadorO, jogadorX);
    partida.iniciar();
    aguardandoContinuar = false;
    rodadaRevista = null;
    mostrarTela("jogo");
    atualizarJogo();
    jogarSeForComputador();
}

function jogar(linha: number, coluna: number): void {
    const resultado = partida.jogada({ linha, coluna });

    if (resultado === "ganhou" || resultado === "empatou") {
        aguardandoContinuar = true;
        atualizarJogo();
        botaoContinuar.focus();
        return;
    }

    atualizarJogo();
    jogarSeForComputador();
}

function criarJogador(valor: FormDataEntryValue | null, rotulo: string): Jogador {
    try {
        return new Jogador(typeof valor === "string" ? valor : "");
    } catch (erro) {
        throw new Error(`${rotulo}: ${mensagemDeErro(erro)}`);
    }
}

// As chaves são os valores do radio "adversario"; "pessoa" fica de fora.
const computadores = new Map<string, { nome: string; criarCalculo: () => CalculoJogada }>([
    ["facil", { nome: "Computador (fácil)", criarCalculo: () => new ComputadorFacil() }],
    ["medio", { nome: "Computador (médio)", criarCalculo: () => new ComputadorMedio() }],
    ["impossivel", { nome: "Computador (impossível)", criarCalculo: () => new ComputadorImpossivel() }],
]);

function computadorEscolhido() {
    return computadores.get(String(new FormData(formConfiguracao).get("adversario")));
}

function atualizarCampoNome2(): void {
    inputNome2.disabled = computadorEscolhido() !== undefined;
}

formConfiguracao.addEventListener("change", atualizarCampoNome2);
// O navegador pode restaurar o radio marcado ao recarregar a página.
atualizarCampoNome2();

formConfiguracao.addEventListener("submit", evento => {
    evento.preventDefault();
    const dados = new FormData(formConfiguracao);

    try {
        const jogador1 = criarJogador(dados.get("nome1"), "Jogador 1");
        const computador = computadorEscolhido();
        const jogador2 = computador
            ? new Jogador(computador.nome, computador.criarCalculo())
            : criarJogador(dados.get("nome2"), "Jogador 2");
        numeroRodadas = Number(dados.get("rodadas"));
        erroConfiguracao.textContent = "";
        iniciarPartida(jogador1, jogador2);
    } catch (erro) {
        erroConfiguracao.textContent = mensagemDeErro(erro);
    }
});

function jogarSeForComputador(): void {
    const tabuleirio = partida.tabuleiroAtual;
    if (!tabuleirio) return;
    
    const jogador = partida.jogadorDoSimbolo(tabuleirio.simboloAtual);
    if (!jogador.ehComputador) return;

    setTimeout(() => {
        const { linha, coluna } = jogador.calcularJogada(tabuleirio);
        jogar(linha, coluna);
    }, 500);
}

botaoContinuar.addEventListener("click", () => {
    aguardandoContinuar = false;
    if (partida.finalizada) {
        mostrarResultado();
    } else {
        atualizarJogo();
        jogarSeForComputador();
    }
});

botaoVoltar.addEventListener("click", () => {
    rodadaRevista = null;
    atualizarJogo();
});

botaoJogarNovamente.addEventListener("click", () => {
    // Os mesmos jogadores trocam de símbolo, como trocar de cor no xadrez.
    // O histórico de cada Jogador continua acumulando.
    const antigoO = partida.jogadorDoSimbolo("O");
    const antigoX = partida.jogadorDoSimbolo("X");
    iniciarPartida(antigoX, antigoO);
});

botaoNovosJogadores.addEventListener("click", () => {
    mostrarTela("configuracao");
    formConfiguracao.querySelector("input")?.focus();
});
