import { describe, expect, it } from "vitest";
import { venceu } from "../regras/venceu";
import type { Simbolo } from "../types";

// Cada desenho tem as 3 linhas do tabuleiro; "." é uma casa vazia.
function montarCasas(desenho: string): (Simbolo | null)[][] {
    return desenho.split(" ").map(linha =>
        [...linha].map(casa => casa === "X" || casa === "O" ? casa : null)
    );
}

describe("venceu", () => {
    it.each([
        "XXX ... ...",
        "... XXX ...",
        "... ... XXX",
        "X.. X.. X..",
        ".X. .X. .X.",
        "..X ..X ..X",
        "X.. .X. ..X",
        "..X .X. X..",
    ])("reconhece a vitória só de quem completou a linha (%s).", (desenho) => {
        const casasX = montarCasas(desenho);
        const casasO = montarCasas(desenho.replaceAll("X", "O"));
        expect(venceu(casasX, "X")).toBe(true);
        expect(venceu(casasX, "O")).toBe(false);
        expect(venceu(casasO, "O")).toBe(true);
        expect(venceu(casasO, "X")).toBe(false);
    });

    it.each([
        { caso: "tabuleiro vazio", desenho: "... ... ..." },
        { caso: "linha incompleta", desenho: "XX. ... ..." },
        { caso: "linha com símbolos misturados", desenho: "XXO ... ..." },
        { caso: "tabuleiro empatado", desenho: "XOX XOO OXX" },
    ])("ninguém venceu ($caso).", ({ desenho }) => {
        const casas = montarCasas(desenho);
        expect(venceu(casas, "X")).toBe(false);
        expect(venceu(casas, "O")).toBe(false);
    });
});
