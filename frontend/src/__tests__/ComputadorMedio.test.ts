import { afterEach, describe, expect, it, vi } from "vitest";
import { ComputadorMedio, Tabuleiro } from "../classes";
import { SIMBOLOS } from "../types";
import { coordenadasParaEmpate, jogarTodas } from "./helpers";

describe("Computador Médio", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("o tabuleiro deve ter casas livres para calcular.", () => {
        const computador = new ComputadorMedio();
        const tabuleiro = new Tabuleiro("X");
        jogarTodas(tabuleiro, coordenadasParaEmpate);
        expect(() => computador.calcular(tabuleiro))
            .toThrow("Sem casas livres para calcular a jogada.");
    });

    // Com random em 0, o sorteio daria a primeira casa livre, que nunca é
    // a esperada nestes cenários. Assim, o acerto não vem do sorteio.
    it.each(SIMBOLOS)("prefere vencer a bloquear (jogando com %s).", (simbolo) => {
        const tabuleiro = new Tabuleiro(simbolo);
        jogarTodas(tabuleiro, [
            { linha: 1, coluna: 0 }, // Computador
            { linha: 0, coluna: 0 }, // Adversário
            { linha: 1, coluna: 1 }, // Computador
            { linha: 0, coluna: 1 }, // Adversário, ameaça vencer em 0,2
        ]);
        vi.spyOn(Math, "random").mockReturnValue(0);
        const jogada = new ComputadorMedio().calcular(tabuleiro);
        expect(jogada).toEqual({ linha: 1, coluna: 2 });
        expect(tabuleiro.jogada(jogada)).toBe("ganhou");
    });

    it.each([
        {
            tipo: "linha",
            jogadas: [{ linha: 1, coluna: 0 }, { linha: 0, coluna: 0 }, { linha: 1, coluna: 1 }],
            esperada: { linha: 1, coluna: 2 },
        },
        {
            tipo: "coluna",
            jogadas: [{ linha: 0, coluna: 1 }, { linha: 0, coluna: 0 }, { linha: 1, coluna: 1 }],
            esperada: { linha: 2, coluna: 1 },
        },
        {
            tipo: "diagonal",
            jogadas: [{ linha: 0, coluna: 0 }, { linha: 0, coluna: 1 }, { linha: 1, coluna: 1 }],
            esperada: { linha: 2, coluna: 2 },
        },
        {
            tipo: "diagonal invertida",
            jogadas: [{ linha: 0, coluna: 2 }, { linha: 0, coluna: 0 }, { linha: 1, coluna: 1 }],
            esperada: { linha: 2, coluna: 0 },
        },
    ])("bloqueia a vitória do adversário ($tipo).", ({ jogadas, esperada }) => {
        const tabuleiro = new Tabuleiro("X");
        jogarTodas(tabuleiro, jogadas);
        vi.spyOn(Math, "random").mockReturnValue(0);
        expect(new ComputadorMedio().calcular(tabuleiro)).toEqual(esperada);
    });

    it.each([
        { random: 0, esperada: { linha: 0, coluna: 1 } },
        { random: 0.999, esperada: { linha: 2, coluna: 2 } },
    ])("sorteia uma casa livre sem vitória nem ameaça (random $random).", ({ random, esperada }) => {
        const tabuleiro = new Tabuleiro("X");
        jogarTodas(tabuleiro, [
            { linha: 1, coluna: 1 },
            { linha: 0, coluna: 0 },
        ]);
        vi.spyOn(Math, "random").mockReturnValue(random);
        expect(new ComputadorMedio().calcular(tabuleiro)).toEqual(esperada);
    });

    it("calcular não altera o tabuleiro.", () => {
        const tabuleiro = new Tabuleiro("X");
        tabuleiro.jogada({ linha: 1, coluna: 1 });
        const casasAntes = tabuleiro.casas;
        new ComputadorMedio().calcular(tabuleiro);
        expect(tabuleiro.casas).toEqual(casasAntes);
        expect(tabuleiro.simboloAtual).toBe("O");
    });
});
