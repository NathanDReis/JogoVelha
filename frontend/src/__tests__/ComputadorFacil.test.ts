import { afterEach, describe, expect, it, vi } from "vitest";
import { ComputadorFacil } from "../classes/ComputadorFacil";
import { Tabuleiro } from "../classes";
import { coordenadasParaEmpate, jogarTodas } from "./helpers";

describe("Computador Fácil", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("o tabuleiro deve ter casas livres para calcular.", () => {
        const computador = new ComputadorFacil();
        const tabuleiro = new Tabuleiro("X");
        jogarTodas(tabuleiro, coordenadasParaEmpate);
        expect(() => computador.calcular(tabuleiro))
            .toThrow("Sem casas livres para calcular a jogada.");
    });
    it.each([
        { random: 0, indice: 0 },
        { random: 0.999, indice: -1 },
    ])("o cálculo só escolhe casas livres (random $random).", ({ random, indice }) => {
        const computador = new ComputadorFacil();
        const tabuleiro = new Tabuleiro("X");
        vi.spyOn(Math, "random").mockReturnValue(random);

        while (tabuleiro.resultado === "continuar") {
            const casasLivres = tabuleiro.casasLivres;
            const jogada = computador.calcular(tabuleiro);
            expect(jogada).toEqual(casasLivres.at(indice));
            tabuleiro.jogada(jogada);
        }
    });
});