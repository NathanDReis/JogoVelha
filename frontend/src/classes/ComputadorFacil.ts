import type { CalculoJogada } from "../interfaces";
import type { Coordenada } from "../types";
import type { Tabuleiro } from "./Tabuleiro";

export class ComputadorFacil implements CalculoJogada {
    calcular(tabuleiro: Tabuleiro): Coordenada {
        const casasLivres: Coordenada[] = tabuleiro.casasLivres;
        if (casasLivres.length === 0) {
            throw new Error("Sem casas livres para calcular a jogada.");
        }

        const sorteio: number = Math.floor(Math.random() * casasLivres.length);
        return casasLivres[sorteio]!;
    }
}