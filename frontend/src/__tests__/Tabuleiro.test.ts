import { describe, it, expect } from "vitest";
import { Tabuleiro } from "../classes";
import { jogarTodas } from "./helpers";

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
    
    describe("Jogada", () => {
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
        it("jogada com coluna negativa", () => {
            const tabuleiro = new Tabuleiro("O");
            expect(
                () => 
                    tabuleiro.jogada({
                        linha: 2,
                        coluna: -1
                    })
            ).toThrow("Coordenada fora do tabuleiro.");
        });
        it("jogada com coluna em decimal", () => {
            const tabuleiro = new Tabuleiro("O");
            expect(
                () => 
                    tabuleiro.jogada({
                        linha: 0,
                        coluna: 1.5
                    })
            ).toThrow("Coordenada fora do tabuleiro.");
        });
        it("jogada com linha acima de 2", () => {
            const tabuleiro = new Tabuleiro("O");
            expect(
                () => 
                    tabuleiro.jogada({
                        linha: 3,
                        coluna: 2
                    })
            ).toThrow("Coordenada fora do tabuleiro.");
        });
        it("jogada apos um fim de jogo ganho", () => {
            const tabuleiro = new Tabuleiro("X");
            expect(() => jogarTodas(tabuleiro, [
                { linha: 0, coluna: 0 }, // X
                { linha: 0, coluna: 2 }, // O
                { linha: 1, coluna: 0 }, // X
                { linha: 0, coluna: 1 }, // O
                { linha: 2, coluna: 0 }, // X ganhou
                { linha: 1, coluna: 1 }, // X
            ])).toThrow("Esta rodada já terminou.");
        });
        it("jogada apos um fim de jogo empatado", () => {
            const tabuleiro = new Tabuleiro("X");
            expect(() => jogarTodas(tabuleiro, [
                { linha: 0, coluna: 0 }, // X
                { linha: 1, coluna: 1 }, // O
                { linha: 2, coluna: 2 }, // X
                { linha: 0, coluna: 1 }, // O
                { linha: 2, coluna: 1 }, // X
                { linha: 2, coluna: 0 }, // O
                { linha: 0, coluna: 2 }, // X
                { linha: 1, coluna: 2 }, // O
                { linha: 1, coluna: 0 }, // X
                { linha: 1, coluna: 0 }, // X
            ])).toThrow("Esta rodada já terminou.");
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
            const retorno = jogarTodas(tabuleiro, [
                { linha: 0, coluna: 0 }, // X
                { linha: 1, coluna: 1 }, // O
                { linha: 2, coluna: 2 }, // X
                { linha: 0, coluna: 1 }, // O
                { linha: 2, coluna: 1 }, // X
                { linha: 2, coluna: 0 }, // O
                { linha: 0, coluna: 2 }, // X
                { linha: 1, coluna: 0 }, // O
                { linha: 1, coluna: 2 }, // X
            ]);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("ganhou");
            expect(simbolo).toBe("X");
        });
    });

    describe("Empate", () => {
        it("empate apos 9 jogadas sem vencedor", () => {
            const tabuleiro = new Tabuleiro("X");
            const retorno = jogarTodas(tabuleiro, [
                { linha: 0, coluna: 0 }, // X
                { linha: 1, coluna: 1 }, // O
                { linha: 2, coluna: 2 }, // X
                { linha: 0, coluna: 1 }, // O
                { linha: 2, coluna: 1 }, // X
                { linha: 2, coluna: 0 }, // O
                { linha: 0, coluna: 2 }, // X
                { linha: 1, coluna: 2 }, // O
                { linha: 1, coluna: 0 }, // X
            ]);
            const simbolo = tabuleiro.simboloVencedor;
            expect(retorno).toBe("empatou");
            expect(simbolo).toBe(null);
        });
    });
});
