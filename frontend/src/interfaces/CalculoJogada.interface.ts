import type { Tabuleiro } from "../classes";
import type { Coordenada } from "../types";

export interface CalculoJogada {
    calcular(tabuleiro: Tabuleiro): Coordenada;
}