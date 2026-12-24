import type { Coordenada, RetornoJogada, Simbolo } from "../types";

export interface TabuleiroPublico {
    readonly casasLivres: Coordenada[];
    readonly casas: (Simbolo | null)[][];
    readonly resultado: RetornoJogada;
    readonly simboloInicial: Simbolo;
    readonly simboloAtual: Simbolo;
    readonly simboloVencedor: Simbolo | null;
}