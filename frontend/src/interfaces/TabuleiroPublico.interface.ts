import type { RetornoJogada, Simbolo } from "../types";

export interface TabuleiroPublico {
    readonly casas: (Simbolo | null)[][];
    readonly resultado: RetornoJogada;
    readonly simboloAtual: Simbolo;
    readonly simboloVencedor: Simbolo | null;
}