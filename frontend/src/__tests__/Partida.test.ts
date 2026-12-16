import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Jogador, Partida } from "../classes";

// Todo teste segue o padrão AAA
// ----------------------------------------------
// Arrange: prepara o cenário.
// Act: executa a ação.
// Assert: verifica o resultado.

describe("Partida", () => {
    let partida: Partida;
    let partida2: Partida;
    let j1: Jogador;
    let j2: Jogador;
    let j3: Jogador;

    beforeEach(() => {
        partida = new Partida(3);
        partida2 = new Partida(3);
        j1 = new Jogador("Wesley");
        j2 = new Jogador("Sandy");
        j3 = new Jogador("Carlos");
    });

    it("começa com o número de rodadas definido.", () => {
        const rodadas = partida.rodadas;
        expect(rodadas).toBe(3);
    });
    it("começa com lista de rodadas jogadas vazia.", () => {
        const rodadasJogadas = partida.rodadasJogadas;
        expect(rodadasJogadas).toHaveLength(0);
    });

    describe("Jogadores", () => {
        it("só é possível definir os jogadores antes de iniciar a partida.", () => {
            partida.definirJogadores(j1, j2);
            partida.iniciar();
            expect(() => 
                partida.definirJogadores(j2, j3)
            ).toThrow("Os jogadores só podem ser definidos antes de iniciar a partida.");
        });
        it("jogadores estão sendo definidos.", () => {
            partida.definirJogadores(j1, j2);
            const jogador1 = partida.jogador1;
            const jogador2 = partida.jogador2;
            expect(jogador1).toBe(j1);
            expect(jogador2).toBe(j2);
        });
        it("trocando os jogadores antes de iniciar a partida.", () => {
            partida.definirJogadores(j1, j2);
            partida.definirJogadores(j2, j3);
            const jogador1 = partida.jogador1;
            const jogador2 = partida.jogador2;
            expect(jogador1).toBe(j2);
            expect(jogador2).toBe(j3);
        });
        it("definir o mesmo jogador nas duas posições.", () => {
            expect(() => 
                partida.definirJogadores(j1, j1)
            ).toThrow("Os jogadores não podem ser o mesmo.");
        });
        it("definir um jogador que já está jogando em outra partida.", () => {
            partida.definirJogadores(j1, j2);
            partida.iniciar();
            expect(() => 
                partida2.definirJogadores(j2, j3)
            ).toThrow("Sandy já está jogando em outra partida");
        });
    });

    describe("Iniciar", () => {
        it("só é possível iniciar uma única vez.", () => {
            partida.definirJogadores(j1, j2);
            partida.iniciar();
            expect(() =>
                partida.iniciar()
            ).toThrow("A partida já foi iniciada.");
        });
        it("os jogadores devem ser definidos previamente.", () => {
            expect(() =>
                partida.iniciar()
            ).toThrow("Os jogadores ainda não estão definidos.");
        });
        it("iniciar com um jogador que já está jogando em outra partida.", () => {
            partida.definirJogadores(j1, j2);
            partida2.definirJogadores(j2, j3);
            partida.iniciar();
            expect(() => 
                partida2.iniciar()
            ).toThrow("Sandy já está jogando em outra partida");
        });
        it("iniciar com erro não altera o símbolo do outro jogador.", () => {
            partida.definirJogadores(j1, j2);
            partida2.definirJogadores(j3, j2);
            partida.iniciar();
            expect(() => 
                partida2.iniciar()
            ).toThrow("Sandy já está jogando em outra partida");
            expect(j3.simbolo).toBeNull();
        });
        it("define o símbolo O para o primeiro jogador e X para o segundo.", () => {
            partida.definirJogadores(j1, j2);
            partida.iniciar();
            const jogador1 = partida.jogador1;
            const jogador2 = partida.jogador2;
            expect(jogador1?.simbolo).toBe("O");
            expect(jogador2?.simbolo).toBe("X");
        });
        it("iniciar cria a primeira rodada.", () => {
            partida.definirJogadores(j1, j2);
            partida.iniciar();
            const tabuleiro = partida.tabuleiroAtual;
            expect(tabuleiro).not.toBeNull();
        });

        describe("Rodada", () => {
            afterEach(() => {
                vi.restoreAllMocks();
            });

            it("permite o tabuleiro sortear quem inicia.", () => {
                partida.definirJogadores(j1, j2);
                const espiao = vi.spyOn(Math, "random");
                partida.iniciar();
                expect(espiao).toHaveBeenCalledTimes(1);
            });
        });
    });
});