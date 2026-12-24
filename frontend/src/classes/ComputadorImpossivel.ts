import type { CalculoJogada, TabuleiroPublico } from "../interfaces";
import { venceu } from "../regras/venceu";
import type { Coordenada, Simbolo } from "../types";

type Casas = (Simbolo | null)[][];

export class ComputadorImpossivel implements CalculoJogada {
    // Notas já calculadas: a mesma posição aparece por vários caminhos.
    private readonly notas = new Map<string, number>();

    calcular(tabuleiro: TabuleiroPublico): Coordenada {
        const { casas, casasLivres, simboloAtual } = tabuleiro;
        if (casasLivres.length === 0) {
            throw new Error("Sem casas livres para calcular a jogada.");
        }

        // Todas as aberturas empatam com jogo perfeito,
        // mas a quina é a que mais dá chance de o adversário errar.
        if (casasLivres.length === 9) {
            return this.sortear(casasLivres.filter(c => c.linha !== 1 && c.coluna !== 1));
        }

        const notas = casasLivres.map(casa => this.notaDaJogada(casas, casa, simboloAtual));
        const melhor = Math.max(...notas);
        return this.sortear(casasLivres.filter((_, i) => notas[i] === melhor));
    }

    // Positiva se leva à vitória, 0 ao empate e negativa à derrota.
    // Quanto mais casas sobram, mais rápida é a vitória e maior a nota.
    private notaDaJogada(casas: Casas, { linha, coluna }: Coordenada, simbolo: Simbolo): number {
        const depois = casas.map(valores => [...valores]);
        depois[linha]![coluna] = simbolo;

        const chave = `${simbolo}:${depois.flat().map(valor => valor ?? "-").join("")}`;
        const notaSalva = this.notas.get(chave);
        if (notaSalva !== undefined) return notaSalva;

        const livres = this.livres(depois);
        const adversario = simbolo === "O" ? "X" : "O";

        let nota = 0;
        if (venceu(depois, simbolo)) {
            nota = 1 + livres.length;
        } else if (livres.length > 0) {
            // O que é bom para o adversário é ruim para mim.
            nota = -Math.max(...livres.map(casa => this.notaDaJogada(depois, casa, adversario)));
        }

        this.notas.set(chave, nota);
        return nota;
    }
    private livres(casas: Casas): Coordenada[] {
        return casas.flatMap((valores, linha) =>
            valores.flatMap((valor, coluna) => valor === null ? [{ linha, coluna }] : [])
        );
    }
    private sortear(casas: Coordenada[]): Coordenada {
        return casas[Math.floor(Math.random() * casas.length)]!;
    }
}
