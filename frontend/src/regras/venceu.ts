import type { TabuleiroPublico } from "../interfaces";
import type { Coordenada, Simbolo } from "../types";

export function venceu(casas: (Simbolo | null)[][], simbolo: Simbolo): boolean {
    const indices = [0,1,2];

    return indices.some(i => indices.every(j => casas[i]?.[j] === simbolo)) // linhas
        || indices.some(i => indices.every(j => casas[j]?.[i] === simbolo)) // colunas
        || indices.every(i => casas[i]?.[i] === simbolo)
        || indices.every(i => casas[i]?.[2 - i] === simbolo);
}

export function casaQueVence(tabuleiro: TabuleiroPublico, simbolo: Simbolo): Coordenada | null {
    return tabuleiro.casasLivres.find(({ linha, coluna }) => {
        const casas = tabuleiro.casas; // cópia nova a cada tentativa
        casas[linha]![coluna] = simbolo;
        return venceu(casas, simbolo);
    }) ?? null;
}