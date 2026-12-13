import type { Coordenada, RetornoJogada, Simbolo } from "../types";

export class Tabuleiro {
    private _casas: Simbolo[][];
    private _simbolos: Simbolo[];
    private _resultado: RetornoJogada;
    private _simboloJogadorAtual: Simbolo;

    constructor() {
        this._casas = [];
        this._simbolos = ["O","X"];
        this._resultado = "continuar";
        this._simboloJogadorAtual = "O";
    }

    public get casas(): Simbolo[][] {
        return structuredClone(this._casas);
    }
    public get simbolos(): Simbolo[] {
        return structuredClone(this._simbolos);
    }
    public get resultado(): RetornoJogada {
        return this._resultado;
    }
    public get simboloJogadorAtual(): Simbolo {
        return this._simboloJogadorAtual;
    }
    public jogada(coordenada: Coordenada): RetornoJogada {
        return this.verificarResultado();
    }
    private verificarResultado(): RetornoJogada {
        return "casa-ocupada";
    }
}