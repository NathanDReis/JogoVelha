import type { CalculoJogada, TabuleiroPublico } from "../interfaces";
import { casaQueVence, venceu } from "../regras/venceu";
import type { Coordenada, Simbolo } from "../types";

export class ComputadorMedio implements CalculoJogada {
    private casaQueVence(tabuleiro: TabuleiroPublico, simbolo: Simbolo): Coordenada | null {
        return tabuleiro.casasLivres.find(({ linha, coluna }) => {
            const casas = tabuleiro.casas; // cópia nova a cada tentativa
            casas[linha]![coluna] = simbolo;
            return venceu(casas, simbolo);
        }) ?? null;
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
            ?? casasLivres[sorteio]!;
    }
}