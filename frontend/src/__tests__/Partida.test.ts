import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ComputadorFacil, Jogador, Partida } from "../classes";
import { coordenadasParaEmpate, coordenadasParaJogoGanhoSegundoJogador, coordenadasParaJogoGanhoUltimaJogada, jogarTodas } from "./helpers";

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
    it("não aceita rodadas negativas.", () => {
        const p = () => new Partida(-1);
        expect(p).toThrow("A partida deve ter pelo menos 1 rodada.");
    });
    it("não aceita zero rodadas.", () => {
        const p = () => new Partida(0);
        expect(p).toThrow("A partida deve ter pelo menos 1 rodada.");
    });
    it("só aceita rodadas inteiras.", () => {
        const p = () => new Partida(1.5);
        expect(p).toThrow("O número de rodadas deve ser um inteiro.");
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
        it("dois computadores jogam uma partida até o fim.", () => {
            const partida = new Partida(3);
            partida.definirJogadores(
                new Jogador("PC 1", new ComputadorFacil()),
                new Jogador("PC 2", new ComputadorFacil()),
            );
            partida.iniciar();

            while (partida.tabuleiroAtual) {
                const tabuleiro = partida.tabuleiroAtual;
                const jogador = partida.jogadorDoSimbolo(tabuleiro.simboloAtual);
                const resultado = partida.jogada(jogador.calcularJogada(tabuleiro));
                expect(resultado).not.toBe("casa-ocupada");
            }
            expect(partida.finalizada).toBe(true);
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

    describe("Jogada", () => {
        it("jogadas só durante a partida.", () => {
            partida.definirJogadores(j1, j2);
            expect(() =>
                partida.jogada({ linha: 0, coluna: 0 })
            ).toThrow("A partida não está em andamento.");
        });

        describe("Resultado da Rodada", () => {
            it("após vencer a rodada foi para o histórico e a partida terminou.", () => {
                const pUmaRodada = new Partida(1);
                pUmaRodada.definirJogadores(j1, j2);
                pUmaRodada.iniciar();
                jogarTodas(pUmaRodada, coordenadasParaJogoGanhoUltimaJogada);
                const rodadasJogadas = pUmaRodada.rodadasJogadas;
                const tabuleiroAtual = pUmaRodada.tabuleiroAtual;
                expect(rodadasJogadas).toHaveLength(1);
                expect(tabuleiroAtual).toBeNull();
            });
            it("após empatar a rodada foi para o histórico e a partida terminou.", () => {
                const pUmaRodada = new Partida(1);
                pUmaRodada.definirJogadores(j1, j2);
                pUmaRodada.iniciar();
                jogarTodas(pUmaRodada, coordenadasParaEmpate);
                const rodadasJogadas = pUmaRodada.rodadasJogadas;
                const tabuleiroAtual = pUmaRodada.tabuleiroAtual;
                expect(rodadasJogadas).toHaveLength(1);
                expect(tabuleiroAtual).toBeNull();
            });
            it("sem vitória ou empate a rodada não foi para o histórico e a partida não terminou.", () => {
                partida.definirJogadores(j1, j2);
                partida.iniciar();
                const retorno = partida.jogada({ linha: 0, coluna: 0 });
                const rodadasJogadas = partida.rodadasJogadas;
                const tabuleiroAtual = partida.tabuleiroAtual;
                expect(retorno).toBe("continuar");
                expect(rodadasJogadas).toHaveLength(0);
                expect(tabuleiroAtual).not.toBeNull();
            });
            it("após vitória numa rodada, um tabuleiro novo e vazio é criado.", () => {
                partida.definirJogadores(j1, j2);
                partida.iniciar();
                jogarTodas(partida, coordenadasParaJogoGanhoUltimaJogada);
                const rodadasJogadas = partida.rodadasJogadas;
                const tabuleiroAtual = partida.tabuleiroAtual;
                const casas = tabuleiroAtual?.casas;
                expect(rodadasJogadas).toHaveLength(1);
                expect(tabuleiroAtual).not.toBeNull();
                expect(casas?.flat().every(c => c === null)).toBe(true);
            });
        });
        
        describe("Próxima Rodada", () => {
            afterEach(() => {
                vi.restoreAllMocks();
            });

            it("o vencedor inicia o jogo e o primeiro jogador venceu.", () => {
                vi.spyOn(Math, "random").mockReturnValue(0.4); // O
    
                partida.definirJogadores(j1, j2);
                partida.iniciar();
                const inicioRodada1 = partida.tabuleiroAtual?.simboloAtual;
                jogarTodas(partida, coordenadasParaJogoGanhoUltimaJogada);
                const inicioRodada2 = partida.tabuleiroAtual?.simboloAtual;
                expect(inicioRodada1).toBe("O");
                expect(inicioRodada2).toBe("O");
            });
            it("o vencedor inicia o jogo e o segundo jogador venceu.", () => {
                vi.spyOn(Math, "random").mockReturnValue(0.4); // O
    
                partida.definirJogadores(j1, j2);
                partida.iniciar();
                const inicioRodada1 = partida.tabuleiroAtual?.simboloAtual;
                jogarTodas(partida, coordenadasParaJogoGanhoSegundoJogador);
                const inicioRodada2 = partida.tabuleiroAtual?.simboloAtual;
                expect(inicioRodada1).toBe("O");
                expect(inicioRodada2).toBe("X");
            });
            it("empate troca e o primeiro jogador iniciou.", () => {
                vi.spyOn(Math, "random").mockReturnValue(0.4); // O
    
                partida.definirJogadores(j1, j2);
                partida.iniciar();
                const inicioRodada1 = partida.tabuleiroAtual?.simboloAtual;
                jogarTodas(partida, coordenadasParaEmpate);
                const inicioRodada2 = partida.tabuleiroAtual?.simboloAtual;
                expect(inicioRodada1).toBe("O");
                expect(inicioRodada2).toBe("X");
            });
            it("empate troca e o segundo jogador iniciou.", () => {
                vi.spyOn(Math, "random").mockReturnValue(0.5); // X
    
                partida.definirJogadores(j1, j2);
                partida.iniciar();
                const inicioRodada1 = partida.tabuleiroAtual?.simboloAtual;
                jogarTodas(partida, coordenadasParaEmpate);
                const inicioRodada2 = partida.tabuleiroAtual?.simboloAtual;
                expect(inicioRodada1).toBe("X");
                expect(inicioRodada2).toBe("O");
            });
            it("segunda rodada não deve ser sorteada.", () => {
                const espiao = vi.spyOn(Math, "random");
                partida.definirJogadores(j1, j2);
                partida.iniciar();
                jogarTodas(partida, coordenadasParaEmpate);
                jogarTodas(partida, coordenadasParaEmpate);
                jogarTodas(partida, coordenadasParaEmpate);
                expect(espiao).toHaveBeenCalledTimes(1);
            });
        });
    });

    describe("Placar Final", () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it("vitória do primeiro jogador.", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.4); // O

            partida.definirJogadores(j1, j2);
            partida.iniciar();
            const rodada1 = jogarTodas(partida, coordenadasParaJogoGanhoUltimaJogada);
            const rodada2 = jogarTodas(partida, coordenadasParaJogoGanhoUltimaJogada);
            const rodada3 = jogarTodas(partida, coordenadasParaJogoGanhoSegundoJogador);
            expect(rodada1).toBe("ganhou");
            expect(rodada2).toBe("ganhou");
            expect(rodada3).toBe("ganhou");
            expect({ vitorias: j1.vitorias, derrotas: j1.derrotas, empates: j1.empates })
                .toEqual({ vitorias: 1, derrotas: 0, empates: 0 });
            expect({ vitorias: j2.vitorias, derrotas: j2.derrotas, empates: j2.empates })
                .toEqual({ vitorias: 0, derrotas: 1, empates: 0 });
        });
        it("vitória do segundo jogador.", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.4); // O

            partida.definirJogadores(j1, j2);
            partida.iniciar();
            const rodada1 = jogarTodas(partida, coordenadasParaJogoGanhoSegundoJogador);
            const rodada2 = jogarTodas(partida, coordenadasParaEmpate);
            const rodada3 = jogarTodas(partida, coordenadasParaEmpate);
            expect(rodada1).toBe("ganhou");
            expect(rodada2).toBe("empatou");
            expect(rodada3).toBe("empatou");
            expect({ vitorias: j1.vitorias, derrotas: j1.derrotas, empates: j1.empates })
                .toEqual({ vitorias: 0, derrotas: 1, empates: 0 });
            expect({ vitorias: j2.vitorias, derrotas: j2.derrotas, empates: j2.empates })
                .toEqual({ vitorias: 1, derrotas: 0, empates: 0 });
        });
        it("empate dos jogadores.", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.4); // O

            partida.definirJogadores(j1, j2);
            partida.iniciar();
            const rodada1 = jogarTodas(partida, coordenadasParaEmpate);
            const rodada2 = jogarTodas(partida, coordenadasParaEmpate);
            const rodada3 = jogarTodas(partida, coordenadasParaEmpate);
            expect(rodada1).toBe("empatou");
            expect(rodada2).toBe("empatou");
            expect(rodada3).toBe("empatou");
            expect({ vitorias: j1.vitorias, derrotas: j1.derrotas, empates: j1.empates })
                .toEqual({ vitorias: 0, derrotas: 0, empates: 1 });
            expect({ vitorias: j2.vitorias, derrotas: j2.derrotas, empates: j2.empates })
                .toEqual({ vitorias: 0, derrotas: 0, empates: 1 });
        });
        it("empate dos jogadores mesmo cada um ganhando uma rodada.", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.4); // O

            partida.definirJogadores(j1, j2);
            partida.iniciar();
            const rodada1 = jogarTodas(partida, coordenadasParaJogoGanhoSegundoJogador);
            const rodada2 = jogarTodas(partida, coordenadasParaJogoGanhoSegundoJogador);
            const rodada3 = jogarTodas(partida, coordenadasParaEmpate);
            expect(rodada1).toBe("ganhou");
            expect(rodada2).toBe("ganhou");
            expect(rodada3).toBe("empatou");
            expect({ vitorias: j1.vitorias, derrotas: j1.derrotas, empates: j1.empates })
                .toEqual({ vitorias: 0, derrotas: 0, empates: 1 });
            expect({ vitorias: j2.vitorias, derrotas: j2.derrotas, empates: j2.empates })
                .toEqual({ vitorias: 0, derrotas: 0, empates: 1 });
        });
        it("jogadores acumulam o placar entre partidas consecutivas.", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.4); // O

            partida.definirJogadores(j1, j2);
            partida.iniciar();
            const rodada1 = jogarTodas(partida, coordenadasParaEmpate);
            const rodada2 = jogarTodas(partida, coordenadasParaEmpate);
            const rodada3 = jogarTodas(partida, coordenadasParaEmpate);

            partida2.definirJogadores(j1, j2);
            partida2.iniciar();
            const rodada4 = jogarTodas(partida2, coordenadasParaJogoGanhoSegundoJogador);
            const rodada5 = jogarTodas(partida2, coordenadasParaEmpate);
            const rodada6 = jogarTodas(partida2, coordenadasParaEmpate);
            
            const partidaFinal = new Partida(3);
            partidaFinal.definirJogadores(j1, j2);
            partidaFinal.iniciar();
            const rodada7 = jogarTodas(partidaFinal, coordenadasParaJogoGanhoSegundoJogador);
            const rodada8 = jogarTodas(partidaFinal, coordenadasParaJogoGanhoSegundoJogador);
            const rodada9 = jogarTodas(partidaFinal, coordenadasParaJogoGanhoUltimaJogada);
            
            expect(rodada1).toBe("empatou");
            expect(rodada2).toBe("empatou");
            expect(rodada3).toBe("empatou");
            expect(rodada4).toBe("ganhou");
            expect(rodada5).toBe("empatou");
            expect(rodada6).toBe("empatou");
            expect(rodada7).toBe("ganhou");
            expect(rodada8).toBe("ganhou");
            expect(rodada9).toBe("ganhou");
            expect({ vitorias: j1.vitorias, derrotas: j1.derrotas, empates: j1.empates })
                .toEqual({ vitorias: 1, derrotas: 1, empates: 1 });
            expect({ vitorias: j2.vitorias, derrotas: j2.derrotas, empates: j2.empates })
                .toEqual({ vitorias: 1, derrotas: 1, empates: 1 });
        });
    });

    describe("Placar", () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it("começa zerado.", () => {
            const placar = partida.placar;
            expect(placar).toEqual({ jogador1: 0, jogador2: 0, empates: 0 });
        });
        it("conta as rodadas durante a partida.", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.4); // O

            partida.definirJogadores(j1, j2);
            partida.iniciar();
            jogarTodas(partida, coordenadasParaJogoGanhoUltimaJogada); // O vence
            const placarRodada1 = partida.placar;
            jogarTodas(partida, coordenadasParaEmpate);
            const placarRodada2 = partida.placar;
            expect(placarRodada1).toEqual({ jogador1: 1, jogador2: 0, empates: 0 });
            expect(placarRodada2).toEqual({ jogador1: 1, jogador2: 0, empates: 1 });
        });
        it("continua disponível após o fim da partida.", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.4); // O

            partida.definirJogadores(j1, j2);
            partida.iniciar();
            jogarTodas(partida, coordenadasParaJogoGanhoSegundoJogador); // X vence
            jogarTodas(partida, coordenadasParaJogoGanhoSegundoJogador); // X inicia, O vence
            jogarTodas(partida, coordenadasParaEmpate);
            const placar = partida.placar;
            const finalizada = partida.finalizada;
            expect(finalizada).toBe(true);
            expect(placar).toEqual({ jogador1: 1, jogador2: 1, empates: 1 });
        });
    });

    describe("Finalizada", () => {
        it("não está finalizada antes de iniciar.", () => {
            partida.definirJogadores(j1, j2);
            const finalizada = partida.finalizada;
            expect(finalizada).toBe(false);
        });
        it("não está finalizada antes da última rodada.", () => {
            partida.definirJogadores(j1, j2);
            partida.iniciar();
            jogarTodas(partida, coordenadasParaEmpate);
            jogarTodas(partida, coordenadasParaEmpate);
            const finalizada = partida.finalizada;
            expect(finalizada).toBe(false);
        });
        it("está finalizada após a última rodada.", () => {
            partida.definirJogadores(j1, j2);
            partida.iniciar();
            jogarTodas(partida, coordenadasParaEmpate);
            jogarTodas(partida, coordenadasParaEmpate);
            jogarTodas(partida, coordenadasParaEmpate);
            const finalizada = partida.finalizada;
            expect(finalizada).toBe(true);
        });
    });

    describe("Símbolos", () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it("o primeiro jogador é O e o segundo é X.", () => {
            partida.definirJogadores(j1, j2);
            const simboloJ1 = partida.simboloDoJogador(j1);
            const simboloJ2 = partida.simboloDoJogador(j2);
            expect(simboloJ1).toBe("O");
            expect(simboloJ2).toBe("X");
        });
        it("O é o primeiro jogador e X é o segundo.", () => {
            partida.definirJogadores(j1, j2);
            const jogadorO = partida.jogadorDoSimbolo("O");
            const jogadorX = partida.jogadorDoSimbolo("X");
            expect(jogadorO).toBe(j1);
            expect(jogadorX).toBe(j2);
        });
        it("a ligação acompanha a troca de jogadores antes de iniciar.", () => {
            partida.definirJogadores(j1, j2);
            partida.definirJogadores(j2, j1);
            const jogadorO = partida.jogadorDoSimbolo("O");
            const simboloJ1 = partida.simboloDoJogador(j1);
            expect(jogadorO).toBe(j2);
            expect(simboloJ1).toBe("X");
        });
        it("a ligação continua após o fim da partida.", () => {
            const pUmaRodada = new Partida(1);
            pUmaRodada.definirJogadores(j1, j2);
            pUmaRodada.iniciar();
            jogarTodas(pUmaRodada, coordenadasParaEmpate);
            const jogadorO = pUmaRodada.jogadorDoSimbolo("O");
            const simboloJ2 = pUmaRodada.simboloDoJogador(j2);
            expect(jogadorO).toBe(j1);
            expect(simboloJ2).toBe("X");
        });
        it("o vencedor da rodada é encontrado pelo símbolo.", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.5); // X

            partida.definirJogadores(j1, j2);
            partida.iniciar();
            jogarTodas(partida, coordenadasParaJogoGanhoUltimaJogada); // X vence
            const simboloVencedor = partida.rodadasJogadas[0]!.simboloVencedor!;
            const vencedor = partida.jogadorDoSimbolo(simboloVencedor);
            expect(vencedor).toBe(j2);
        });
        it("não encontra jogador pelo símbolo sem jogadores definidos.", () => {
            expect(() =>
                partida.jogadorDoSimbolo("O")
            ).toThrow("Os jogadores ainda não estão definidos.");
        });
        it("não encontra o símbolo de um jogador de fora da partida.", () => {
            partida.definirJogadores(j1, j2);
            expect(() =>
                partida.simboloDoJogador(j3)
            ).toThrow("Carlos não está nesta partida.");
        });
    });
});