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
    it("atribui o símbolo inicial e atual corretamente", () => {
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
    it("casas livres deve desconsiderar as preenchidas.", () => {
        const tabuleiro = new Tabuleiro("X");
        tabuleiro.jogada({ linha: 0, coluna: 0 });
        tabuleiro.jogada({ linha: 0, coluna: 1 });
        tabuleiro.jogada({ linha: 2, coluna: 2 });
        const casasLivres = tabuleiro.casasLivres;
        expect(casasLivres).toEqual([
            { linha: 0, coluna: 2 },
            { linha: 1, coluna: 0 },
            { linha: 1, coluna: 1 },
            { linha: 1, coluna: 2 },
            { linha: 2, coluna: 0 },
            { linha: 2, coluna: 1 },
        ]);
    });
    
    describe("Símbolo inicial aleatório", () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });
        
        it("o sorteio está funcionando", () => {
            const simbolosUnicos = new Set<Simbolo>();
            for (let i=0; i < 1000; i++) {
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
        it("random igual a 0.5 sorteia X", () => {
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
        it("random deve rodar uma única vez", () => {
            const espiao = vi.spyOn(Math, "random");
            new Tabuleiro(null);
            expect(espiao).toHaveBeenCalledTimes(1);
        });
        it("random não deve rodar se passar o símbolo inicial", () => {
            const espiao = vi.spyOn(Math, "random");
            new Tabuleiro("X");
            expect(espiao).not.toHaveBeenCalled();
        });
    });
    
    describe("Jogada", () => {
        describe("Válida", () => {
            it("jogada válida retorna continuar", () => {
                const tabuleiro = new Tabuleiro("X");
                const retorno = tabuleiro.jogada({
                    linha: 2,
                    coluna: 0
                });
                
                expect(retorno).toBe("continuar");
            });
            it("jogada válida troca de símbolo", () => {
                const tabuleiro = new Tabuleiro("X");
                tabuleiro.jogada({
                    linha: 2,
                    coluna: 0
                });
                const simbolo = tabuleiro.simboloAtual;
                expect(simbolo).toBe("O");
            });
        });

        describe("Casa ocupada", () => {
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
                    tabuleiro.jogada({ linha: 0, coluna: -1 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
            it("jogada com coluna em decimal", () => {
                const tabuleiro = new Tabuleiro("O");
                expect(() => 
                    tabuleiro.jogada({ linha: 0, coluna: 1.5 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
            it("jogada com coluna acima de 2", () => {
                const tabuleiro = new Tabuleiro("O");
                expect(() => 
                    tabuleiro.jogada({ linha: 0, coluna: 3 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
            it("jogada com linha acima de 2", () => {
                const tabuleiro = new Tabuleiro("O");
                expect(() => 
                    tabuleiro.jogada({ linha: 3, coluna: 0 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
            it("jogada com linha negativa", () => {
                const tabuleiro = new Tabuleiro("O");
                expect(() => 
                    tabuleiro.jogada({ linha: -1, coluna: 0 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
            it("jogada com linha em decimal", () => {
                const tabuleiro = new Tabuleiro("O");
                expect(() => 
                    tabuleiro.jogada({ linha: 1.5, coluna: 0 })
                ).toThrow("Coordenada fora do tabuleiro.");
            });
        });

        describe("Fim de jogo", () => {
            it("jogada após um fim de jogo com vitória", () => {
                const tabuleiro = new Tabuleiro("X");
                jogarTodas(tabuleiro, coordenadasParaJogoGanhoUltimaJogada);
                expect(() => 
                    tabuleiro.jogada({ linha: 1, coluna: 1 })
                ).toThrow("Esta rodada já terminou.");
            });
            it("jogada após um fim de jogo empatado", () => {
                const tabuleiro = new Tabuleiro("X");
                jogarTodas(tabuleiro, coordenadasParaEmpate);
                expect(() => 
                    tabuleiro.jogada({ linha: 1, coluna: 0 })
                ).toThrow("Esta rodada já terminou.");
            });
        });
    });
    
    describe("Vitória", () => {
        it("vitória por linha", () => {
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
        it("vitória por coluna", () => {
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
        it("vitória por diagonal", () => {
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
        it("vitória por diagonal invertida", () => {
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
        it("vitória na 9ª jogada deve retornar ganhou", () => {
            const tabuleiro = new Tabuleiro("X");
            const retorno = jogarTodas(tabuleiro, coordenadasParaJogoGanhoUltimaJogada);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("ganhou");
            expect(simbolo).toBe("X");
        });
    });

    describe("Empate", () => {
        it("empate após 9 jogadas sem vencedor", () => {
            const tabuleiro = new Tabuleiro("X");
            const retorno = jogarTodas(tabuleiro, coordenadasParaEmpate);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("empatou");
            expect(simbolo).toBeNull();
        });
    });
});
