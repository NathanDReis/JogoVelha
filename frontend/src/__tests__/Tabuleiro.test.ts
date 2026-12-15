import { describe, it, expect } from "vitest";
import { Tabuleiro } from "../classes";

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
    it("atribui o simbolo inicial corretamente", () => {
        const tabuleiro = new Tabuleiro("O");
        const inicial = tabuleiro.simboloInicial;
        expect(inicial).toBe("O");
    });
    it("atribui o simbolo atual corretamente", () => {
        const tabuleiro = new Tabuleiro("O");
        const atual = tabuleiro.simboloAtual;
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
            // Jogada 1
            tabuleiro.jogada({
                linha: 2,
                coluna: 0
            });
            // Jogada 2
            const retorno = tabuleiro.jogada({
                linha: 2,
                coluna: 0
            });
            expect(retorno).toBe("casa-ocupada");
        });
        it("jogada em casa ocupada mantém o turno", () => {
            const tabuleiro = new Tabuleiro("O");
            // Jogada 1 O
            tabuleiro.jogada({
                linha: 2,
                coluna: 0
            });
            // Jogada 2 X
            tabuleiro.jogada({
                linha: 2,
                coluna: 0
            });
            const simbolo = tabuleiro.simboloAtual;
            expect(simbolo).toBe("X");
        });
        it("jogada com a coordenada errada com coluna negativa", () => {
            const tabuleiro = new Tabuleiro("O");
            expect(
                () => 
                    tabuleiro.jogada({
                        linha: 2,
                        coluna: -1
                    })
            ).toThrow("Coordenada fora do tabuleiro.");
        });
        it("jogada com a coordenada errada com coluna quebrada", () => {
            const tabuleiro = new Tabuleiro("O");
            expect(
                () => 
                    tabuleiro.jogada({
                        linha: 0,
                        coluna: 1.5
                    })
            ).toThrow("Coordenada fora do tabuleiro.");
        });
        it("jogada com a coordenada errada com linha acima de 2", () => {
            const tabuleiro = new Tabuleiro("O");
            expect(
                () => 
                    tabuleiro.jogada({
                        linha: 3,
                        coluna: 2
                    })
            ).toThrow("Coordenada fora do tabuleiro.");
        });
    });
    
    describe("Vitoria", () => {
        it("vitoria por linha", () => {
            const tabuleiro = new Tabuleiro("O");
            tabuleiro.jogada({
                linha: 0,
                coluna: 0
            }); // O
            tabuleiro.jogada({
                linha: 1,
                coluna: 0
            }); // X
            tabuleiro.jogada({
                linha: 0,
                coluna: 1
            }); // O
            tabuleiro.jogada({
                linha: 2,
                coluna: 0
            }); // X
            const retorno = tabuleiro.jogada({
                linha: 0,
                coluna: 2
            }); // O
            const simbolo = tabuleiro.simboloVencedor;
            expect(simbolo).toBe("O");
            expect(retorno).toBe("ganhou");
        });
        it("vitoria por coluna", () => {
            const tabuleiro = new Tabuleiro("O");
            tabuleiro.jogada({
                linha: 0,
                coluna: 0
            }); // O
            tabuleiro.jogada({
                linha: 1,
                coluna: 1
            }); // X
            tabuleiro.jogada({
                linha: 1,
                coluna: 0
            }); // O
            tabuleiro.jogada({
                linha: 1,
                coluna: 2
            }); // X
            const retorno = tabuleiro.jogada({
                linha: 2,
                coluna: 0
            }); // O
            const simbolo = tabuleiro.simboloVencedor;
            expect(simbolo).toBe("O");
            expect(retorno).toBe("ganhou");
        });
        it("vitoria por diagonal", () => {
            const tabuleiro = new Tabuleiro("O");
            tabuleiro.jogada({
                linha: 0,
                coluna: 0
            }); // O
            tabuleiro.jogada({
                linha: 1,
                coluna: 0
            }); // X
            tabuleiro.jogada({
                linha: 1,
                coluna: 1
            }); // O
            tabuleiro.jogada({
                linha: 1,
                coluna: 2
            }); // X
            const retorno = tabuleiro.jogada({
                linha: 2,
                coluna: 2
            }); // O
            const simbolo = tabuleiro.simboloVencedor;
            expect(simbolo).toBe("O");
            expect(retorno).toBe("ganhou");
        });
        it("vitoria por diagonal invertida", () => {
            const tabuleiro = new Tabuleiro("O");
            tabuleiro.jogada({
                linha: 0,
                coluna: 2
            }); // O
            tabuleiro.jogada({
                linha: 1,
                coluna: 0
            }); // X
            tabuleiro.jogada({
                linha: 1,
                coluna: 1
            }); // O
            tabuleiro.jogada({
                linha: 1,
                coluna: 2
            }); // X
            const retorno = tabuleiro.jogada({
                linha: 2,
                coluna: 0
            }); // O
            const simbolo = tabuleiro.simboloVencedor;
            expect(simbolo).toBe("O");
            expect(retorno).toBe("ganhou");
        });
    });
});
