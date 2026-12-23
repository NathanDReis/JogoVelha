import type { Coordenada } from "../types";
import type { TabuleiroPublico } from "./TabuleiroPublico.interface";

export interface CalculoJogada {
    calcular(tabuleiro: TabuleiroPublico): Coordenada;
}