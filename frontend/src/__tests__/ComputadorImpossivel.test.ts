import { afterEach, describe, expect, it, vi } from "vitest";
import { ComputadorImpossivel, Tabuleiro } from "../classes";
import type { Coordenada } from "../types";
import { coordenadasParaEmpate, jogarTodas } from "./helpers";

// Há no máximo 9 opções em um sorteio, então 18 valores
// igualmente espaçados passam por todas elas.
const SORTEIOS = Array.from({ length: 18 }, (_, i) => i / 18);

function recriarTabuleiro(jogadas: Coordenada[]): Tabuleiro {
    const tabuleiro = new Tabuleiro("X");
    for (const jogada of jogadas) {
        tabuleiro.jogada(jogada);
    }
    return tabuleiro;
}

function descrever(tabuleiro: Tabuleiro): string {
    return tabuleiro.casas
        .map(linha => linha.map(casa => casa ?? ".").join(""))
        .join(" ");
}

// Todas as jogadas que o computador pode fazer, considerando o sorteio.
function jogadasPossiveis(tabuleiro: Tabuleiro): Coordenada[] {
    const computador = new ComputadorImpossivel();
    const jogadas = new Map<string, Coordenada>();
    for (const sorteio of SORTEIOS) {
        vi.spyOn(Math, "random").mockReturnValue(sorteio);
        const jogada = computador.calcular(tabuleiro);
        jogadas.set(`${jogada.linha},${jogada.coluna}`, jogada);
    }
    return [...jogadas.values()];
}

// Joga todas as partidas possíveis e devolve os finais e as falhas.
function jogarTodasAsPartidas(computadorComeca: boolean) {
    const simboloComputador = computadorComeca ? "X" : "O";
    const finais = { vitorias: 0, empates: 0 };
    const falhas: string[] = [];

    function continuar(jogadas: Coordenada[]): void {
        const tabuleiro = recriarTabuleiro(jogadas);

        if (tabuleiro.resultado === "empatou") {
            finais.empates += 1;
            return;
        }
        if (tabuleiro.resultado === "ganhou") {
            if (tabuleiro.simboloVencedor === simboloComputador) {
                finais.vitorias += 1;
            } else {
                falhas.push(`perdeu: ${descrever(tabuleiro)}`);
            }
            return;
        }

        const vezDoComputador = tabuleiro.simboloAtual === simboloComputador;
        const proximas = vezDoComputador ? jogadasPossiveis(tabuleiro) : tabuleiro.casasLivres;

        for (const { linha, coluna } of proximas) {
            if (tabuleiro.casas[linha]?.[coluna] !== null) {
                falhas.push(`casa inválida ${linha},${coluna}: ${descrever(tabuleiro)}`);
                continue;
            }
            continuar([...jogadas, { linha, coluna }]);
        }
    }

    continuar([]);
    return { finais, falhas };
}

describe("Computador Impossível", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("o tabuleiro deve ter casas livres para calcular.", () => {
        const computador = new ComputadorImpossivel();
        const tabuleiro = new Tabuleiro("X");
        jogarTodas(tabuleiro, coordenadasParaEmpate);
        expect(() => computador.calcular(tabuleiro))
            .toThrow("Sem casas livres para calcular a jogada.");
    });

    it.each([
        { ordem: "começando", computadorComeca: true },
        { ordem: "jogando em segundo", computadorComeca: false },
    ])("nunca perde em nenhuma partida possível ($ordem).", ({ computadorComeca }) => {
        const { finais, falhas } = jogarTodasAsPartidas(computadorComeca);
        expect(falhas).toEqual([]);
        // Garante que as partidas foram mesmo jogadas até o fim.
        expect(finais.vitorias).toBeGreaterThan(0);
        expect(finais.empates).toBeGreaterThan(0);
    });

    it("cria ameaça dupla quando o adversário só marcou meios de borda.", () => {
        // . X .
        // O O X
        // . X .
        const tabuleiro = recriarTabuleiro([
            { linha: 0, coluna: 1 },
            { linha: 1, coluna: 1 },
            { linha: 2, coluna: 1 },
            { linha: 1, coluna: 0 },
            { linha: 1, coluna: 2 },
        ]);
        const vencedoras = [{ linha: 0, coluna: 0 }, { linha: 2, coluna: 0 }];
        for (const jogada of jogadasPossiveis(tabuleiro)) {
            expect(vencedoras).toContainEqual(jogada);
        }
    });
});
