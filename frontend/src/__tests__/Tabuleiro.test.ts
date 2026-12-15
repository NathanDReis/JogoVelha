import { describe, it, expect, afterEach, vi } from "vitest";
import { Tabuleiro } from "../classes";
import { coordenadasParaEmpate, coordenadasParaJogoGanhoUltimaJogada, jogarTodas } from "./helpers";
import type { Simbolo } from "../types";

// Todo teste segue o padrão AAA
// ----------------------------------------------
// Arrange: prepara o cenário (cria o tabuleiro).
// Act: executa a ação (faz a jogada).
// Assert: verifica o resultado (expect).

describe("Tabuleiro", () => {
    it("começa com todas as casas vazias", () => {
        const tabuleiro = new Tabuleiro("X"); // Arrange
        const casas = tabuleiro.casas; // Act
        expect(casas.flat().every(c => c === null)).toBe(true); // Assert
    });
    it("atribui o simbolo inicial e atual corretamente", () => {
        const tabuleiro = new Tabuleiro("O");
        const inicial = tabuleiro.simboloInicial;
        const atual = tabuleiro.simboloAtual;
        expect(inicial).toBe("O");
        expect(atual).toBe("O");
    });
    it("alterar o array retornado por casas não altera o tabuleiro", () => {
        const tabuleiro = new Tabuleiro("X");
        const casas = tabuleiro.casas;
        casas[0]![0] = "O";
        const casasAtuais = tabuleiro.casas;
        expect(casasAtuais.flat().every(c => c === null)).toBe(true);
    });
    
    describe("Simbolo inicial Aleatorio", () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });
        
        it("o sorteio está funcionando", () => {
            const simbolosUnicos = new Set<Simbolo>();
            for(let i=0; i < 1000; i++) {
                const tabuleiro = new Tabuleiro(null);
                simbolosUnicos.add(tabuleiro.simboloInicial);
            }
            const simbolos = [...simbolosUnicos];
            expect(simbolos).toHaveLength(2);
            expect(simbolos).toContain("O");
            expect(simbolos).toContain("X");
        });
        it("random abaixo de 0.5 sorteia O", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.4);
            const tabuleiro = new Tabuleiro(null);
            const simbolo = tabuleiro.simboloInicial;
            expect(simbolo).toBe("O");
        });
        it("random igual 0.5 sorteia X", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.5);
            const tabuleiro = new Tabuleiro(null);
            const simbolo = tabuleiro.simboloInicial;
            expect(simbolo).toBe("X");
        });
        it("random acima de 0.5 sorteia X", () => {
            vi.spyOn(Math, "random").mockReturnValue(0.7);
            const tabuleiro = new Tabuleiro(null);
            const simbolo = tabuleiro.simboloInicial;
            expect(simbolo).toBe("X");
        });
        it("random deve rodar uma unica vez", () => {
            const espiao = vi.spyOn(Math, "random");
            new Tabuleiro(null);
            expect(espiao).toHaveBeenCalledTimes(1);
        });
        it("random nao deve rodar se passar o valor inicial", () => {
            const espiao = vi.spyOn(Math, "random");
            new Tabuleiro("X");
            expect(espiao).not.toHaveBeenCalled();
        });
    });
    
    describe("Jogada", () => {
        describe("Valida", () => {
            it("jogada valida retorna continuar", () => {
                const tabuleiro = new Tabuleiro("X");
                const retorno = tabuleiro.jogada({
                    linha: 2,
                    coluna: 0
                });
                
                expect(retorno).toBe("continuar");
            });
            it("jogada valida troca de simbolo", () => {
                const tabuleiro = new Tabuleiro("X");
                tabuleiro.jogada({
                    linha: 2,
                    coluna: 0
                });
                const simbolo = tabuleiro.simboloAtual;
                expect(simbolo).toBe("O");
            });
        });

        describe("Casa Ocupada", () => {
            it("jogada em casa ocupada retorna casa-ocupada", () => {
                const tabuleiro = new Tabuleiro("O");
                const retorno = jogarTodas(tabuleiro, [
                    { linha: 2, coluna: 0 },
                    { linha: 2, coluna: 0 },
                ]);
                expect(retorno).toBe("casa-ocupada");
            });
            it("jogada em casa ocupada mantém o turno", () => {
                const tabuleiro = new Tabuleiro("O");
                jogarTodas(tabuleiro, [
                    { linha: 2, coluna: 0 },
                    { linha: 2, coluna: 0 },
                ]);
                const simbolo = tabuleiro.simboloAtual;
                expect(simbolo).toBe("X");
            });
        });

        describe("Coordenada", () => {
            it("jogada com coluna negativa", () => {
                const tabuleiro = new Tabuleiro("O");
                expect(() => 
                    tabuleiro.jogada({ linha: 2, coluna: -1 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
            it("jogada com coluna em decimal", () => {
                const tabuleiro = new Tabuleiro("O");
                expect(() => 
                    tabuleiro.jogada({ linha: 0, coluna: 1.5 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
            it("jogada com linha acima de 2", () => {
                const tabuleiro = new Tabuleiro("O");
                expect(() => 
                    tabuleiro.jogada({ linha: 3, coluna: 2 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
            it("jogada com linha negativa", () => {
                const tabuleiro = new Tabuleiro("O");
                expect(() => 
                    tabuleiro.jogada({ linha: -3, coluna: 2 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
        });

        describe("Fim de Jogo", () => {
            it("jogada apos um fim de jogo ganho", () => {
                const tabuleiro = new Tabuleiro("X");
                jogarTodas(tabuleiro, coordenadasParaJogoGanhoUltimaJogada);
                expect(() => 
                    tabuleiro.jogada({ linha: 1, coluna: 1 })
                ).toThrow("Esta rodada já terminou.");
            });
            it("jogada apos um fim de jogo empatado", () => {
                const tabuleiro = new Tabuleiro("X");
                jogarTodas(tabuleiro, coordenadasParaEmpate);
                expect(() => 
                    tabuleiro.jogada({ linha: 1, coluna: 0 })
                ).toThrow("Esta rodada já terminou.");
            });
        });
    });
    
    describe("Vitoria", () => {
        it("vitoria por linha", () => {
            const tabuleiro = new Tabuleiro("O");
            const retorno = jogarTodas(tabuleiro, [
                { linha: 0, coluna: 0 },
                { linha: 1, coluna: 0 },
                { linha: 0, coluna: 1 },
                { linha: 2, coluna: 0 },
                { linha: 0, coluna: 2 }
            ]);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("ganhou");
            expect(simbolo).toBe("O");
        });
        it("vitoria por coluna", () => {
            const tabuleiro = new Tabuleiro("O");
            const retorno = jogarTodas(tabuleiro, [
                { linha: 0, coluna: 0 },
                { linha: 1, coluna: 1 },
                { linha: 1, coluna: 0 },
                { linha: 1, coluna: 2 },
                { linha: 2, coluna: 0 }
            ]);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("ganhou");
            expect(simbolo).toBe("O");
        });
        it("vitoria por diagonal", () => {
            const tabuleiro = new Tabuleiro("O");
            const retorno = jogarTodas(tabuleiro, [
                { linha: 0, coluna: 0 },
                { linha: 1, coluna: 0 },
                { linha: 1, coluna: 1 },
                { linha: 1, coluna: 2 },
                { linha: 2, coluna: 2 }
            ]);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("ganhou");
            expect(simbolo).toBe("O");
        });
        it("vitoria por diagonal invertida", () => {
            const tabuleiro = new Tabuleiro("O");
            const retorno = jogarTodas(tabuleiro, [
                { linha: 0, coluna: 2 },
                { linha: 1, coluna: 0 },
                { linha: 1, coluna: 1 },
                { linha: 1, coluna: 2 },
                { linha: 2, coluna: 0 }
            ]);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("ganhou");
            expect(simbolo).toBe("O");
        });
        it("vitoria na 9 jogada deve retornar ganhou", () => {
            const tabuleiro = new Tabuleiro("X");
            const retorno = jogarTodas(tabuleiro, coordenadasParaJogoGanhoUltimaJogada);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("ganhou");
            expect(simbolo).toBe("X");
        });
    });

    describe("Empate", () => {
        it("empate apos 9 jogadas sem vencedor", () => {
            const tabuleiro = new Tabuleiro("X");
            const retorno = jogarTodas(tabuleiro, coordenadasParaEmpate);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("empatou");
            expect(simbolo).toBeNull();
        });
    });
});
