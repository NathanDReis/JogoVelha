import type { Coordenada, RetornoJogada } from "../../types";

export interface JogadaGenerica {
    jogada(coordenada: Coordenada): RetornoJogada;
}