import type { CalculoJogada, TabuleiroPublico } from "../interfaces";
import { casaQueVence, venceu } from "../regras/venceu";
import type { Coordenada, Simbolo } from "../types";

export class ComputadorImpossivel implements CalculoJogada {
    private casasDeQuina(casas: Coordenada[]): Coordenada[] {
        if (casas.length === 0) {
            throw new Error("Sem casas para buscar as quinas.");
        }

        return casas.filter(c => {
            return (c.linha === 0 && c.coluna === 0)
                || (c.linha === 0 && c.coluna === 2)
                || (c.linha === 2 && c.coluna === 0)
                || (c.linha === 2 && c.coluna === 2)
        });
    }
    private casasDeMeioBorda(casas: Coordenada[]): Coordenada[] {
        if (casas.length === 0) {
            throw new Error("Sem casas para buscar as bordas.");
        }

        return casas.filter(c => {
            return (c.linha === 0 && c.coluna === 1)
                || (c.linha === 1 && c.coluna === 0)
                || (c.linha === 1 && c.coluna === 2)
                || (c.linha === 2 && c.coluna === 1)
        });
    }
    private centroLivre(casasLivres: Coordenada[]): boolean {
        return !!casasLivres.find(c => (c.linha === 1 && c.coluna === 1));
    }
    private espelhoDaCasa(quina: Coordenada): Coordenada {
        let { linha, coluna } = quina;
        linha = this.espelhoDaLinha(linha);
        coluna = this.espelhoDaColuna(coluna);
        return { linha, coluna };
    }
    private espelhoDaLinha(linha: number): number {
        return 2 - linha;
    }
    private espelhoDaColuna(coluna: number): number {
        return 2 - coluna;
    }
    private casasPreenchidas(casas: (Simbolo | null)[][]): Coordenada[] {
        const casasPreenchidas: Coordenada[] = [];
        for(let i = 0; i < casas.length; i++) {
            const linha: ("O" | "X" | null)[] | undefined = casas[i];
            for(let j = 0; j < linha!.length; j++) {
                const valor = linha![j];
                if (!valor) {
                    continue;
                }
                
                casasPreenchidas.push({
                    linha: i,
                    coluna: j
                });
            }
        }
        return casasPreenchidas;
    }
    private minhaQuinaValida(quinas: Coordenada[], casas: (Simbolo | null)[][], simbolo: Simbolo): Coordenada | null {
        for (const quina of quinas) {
            const { linha, coluna } = quina;
            if (!(casas[linha]![coluna] === simbolo)) {
                continue;
            }

            if (!this.linhaSemAdversario(quina, casas, simbolo) && !this.colunaSemAdversario(quina, casas, simbolo)) {
                continue;
            }

            return quina;
        }

        return null;
    }
    private quinaFechada(quinas: Coordenada[], casas: (Simbolo | null)[][], simbolo: Simbolo): Coordenada | null {
        for (const quina of quinas) {
            if (!this.linhaSemAdversario(quina, casas, simbolo) && !this.colunaSemAdversario(quina, casas, simbolo)) {
                return quina;
            }
        }

        return null;
    }
    private quinaAberta(quinas: Coordenada[], casas: (Simbolo | null)[][], simbolo: Simbolo): Coordenada | null {
        for (const quina of quinas) {
            if (!this.linhaSemAdversario(quina, casas, simbolo) && !this.colunaSemAdversario(quina, casas, simbolo)) {
                continue;
            }

            return quina;
        }

        return null;
    }
    private linhaSemAdversario(quina: Coordenada, casas: (Simbolo | null)[][], simbolo: Simbolo): boolean {
        return casas[quina.linha]!.flat().filter(c => !!c && c !== simbolo ).length === 0;
    }
    private colunaSemAdversario(quina: Coordenada, casas: (Simbolo | null)[][], simbolo: Simbolo): boolean {
        const linhas = [0,1,2];
        const valoresColuna: (Simbolo | null)[] = [];
        for (const linha of linhas) {
            const valor = casas[linha]![quina.coluna]!;
            valoresColuna.push(valor)
        }
        return valoresColuna.filter(v => !!v && v !== simbolo).length === 0;
    }
    private casaLogica(tabuleiro: TabuleiroPublico, simbolo: Simbolo): Coordenada | null {
        const casas = this.casasPreenchidas(tabuleiro.casas);
        const casasLivres = tabuleiro.casasLivres;
        const casasDeQuina = this.casasDeQuina(casasLivres);
        const centroLivre = this.centroLivre(casasLivres);

        // A prioridade da primeira jogada é as quinas
        // isso dá mais chances de vitória.
        // Depois adiciono outras formas iniciando pelo centro 
        // para não ficar repetitivo.
        // Começar pelos meios das bordas dá brecha pra derrota.
        if (casasLivres.length === 9) { // Primeira jogada
            const sorteio = Math.floor(Math.random() * casasDeQuina.length);
            return casasDeQuina[sorteio]!;
        }

        if (casasLivres.length === 8) { // Segunda jogada
            if (centroLivre) { // Segunda jogada com centro livre deve ser marcada
                return { linha: 1, coluna: 1 };
            }

            // Se ele estiver marcado as quinas são a segunda melhor opção
            const sorteio = Math.floor(Math.random() * casasDeQuina.length);
            return casasDeQuina[sorteio]!;
        }

        if (casasLivres.length === 7) { // Terceira jogada  
            const quinasPreenchidas = this.casasDeQuina(casas);
            const minhaQuina = this.minhaQuinaValida(quinasPreenchidas, tabuleiro.casas, simbolo)!;
            
            // Se na terceira jogada a pessoa ainda não marcou no centro ela perdeu
            if (centroLivre) { 
                const { linha, coluna } = minhaQuina;
                if (this.linhaSemAdversario(minhaQuina, tabuleiro.casas, simbolo)) {
                    return { linha: linha, coluna: this.espelhoDaColuna(coluna) }
                } 
                
                return { linha:  this.espelhoDaLinha(linha), coluna };
            }

            // Se uma quina é minha e eu marco o espelho dela
            // qualquer outra quina que o adversário marcar eu ganho
            // se ele marcar nos meios das bordas empata.
            // Eu pego a primeira quina, pois se o centro está preenchido
            // a quina é minha.
            const espelhoQuina = this.espelhoDaCasa(minhaQuina);
            return espelhoQuina; 
        }

        if (casasLivres.length === 6) { // Quarta jogada  
            const quinasPreenchidas = this.casasDeQuina(casas);
            const minhaQuina = this.minhaQuinaValida(quinasPreenchidas, tabuleiro.casas, simbolo);
            
            if (minhaQuina) {
                const { linha, coluna } = minhaQuina;
                if (this.linhaSemAdversario(minhaQuina, tabuleiro.casas, simbolo)) {
                    return { linha, coluna: this.espelhoDaColuna(coluna) }
                } 
                
                return { linha:  this.espelhoDaLinha(linha), coluna };
            }

            if (quinasPreenchidas.length === 2) {
                // Este caso é uma exceção onde marcar no meio das bordas compensa
                const casasDeMeioBorda = this.casasDeMeioBorda(casasLivres);
                const sorteio = Math.floor(Math.random() * casasDeMeioBorda.length);
                return casasDeMeioBorda[sorteio]!;
            }

            return this.quinaFechada(casasDeQuina, tabuleiro.casas, simbolo);
        }

        if (casasLivres.length === 5) { // Quinta jogada  
            const quinasPreenchidas = this.casasDeQuina(casas);
            const minhaQuina = this.minhaQuinaValida(quinasPreenchidas, tabuleiro.casas, simbolo);
            
            if (minhaQuina) {
                const { linha, coluna } = minhaQuina;
                if (this.linhaSemAdversario(minhaQuina, tabuleiro.casas, simbolo)) {
                    return { linha, coluna: this.espelhoDaColuna(coluna) }
                } 
                
                return { linha:  this.espelhoDaLinha(linha), coluna };
            }

            // Este caso é uma exceção onde marcar no meio das bordas compensa
            const casasDeMeioBorda = this.casasDeMeioBorda(casasLivres);
            const sorteio = Math.floor(Math.random() * casasDeMeioBorda.length);
            return casasDeMeioBorda[sorteio]!;
        }

        if (casasLivres.length === 4) { // Sexta jogada  
            const quinasPreenchidas = this.casasDeQuina(casas);
            
            if (quinasPreenchidas.length > 0) {
                return null
            }

            return this.quinaAberta(casasDeQuina, tabuleiro.casas, simbolo)
        }

        return null;
    }
    calcular(tabuleiro: TabuleiroPublico): Coordenada {
        const casasLivres: Coordenada[] = tabuleiro.casasLivres;
        if (casasLivres.length === 0) {
            throw new Error("Sem casas livres para calcular a jogada.");
        }

        const meuSimbolo = tabuleiro.simboloAtual;
        const adversario = meuSimbolo === "O" ? "X" : "O";
        const sorteio: number = Math.floor(Math.random() * casasLivres.length);

        return casaQueVence(tabuleiro, meuSimbolo)
            ?? casaQueVence(tabuleiro, adversario)
            ?? this.casaLogica(tabuleiro, meuSimbolo)
            ?? casasLivres[sorteio]!;
    }
}