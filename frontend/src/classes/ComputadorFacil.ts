import type { CalculoJogada, TabuleiroPublico } from "../interfaces";
import type { Coordenada } from "../types";

export class ComputadorFacil implements CalculoJogada {
    calcular(tabuleiro: TabuleiroPublico): Coordenada {
        const casasLivres: Coordenada[] = tabuleiro.casasLivres;
        if (casasLivres.length === 0) {
            throw new Error("Sem casas livres para calcular a jogada.");
        }

        const sorteio: number = Math.floor(Math.random() * casasLivres.length);
        return casasLivres[sorteio]!;
    }
}