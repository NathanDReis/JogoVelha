import { SIMBOLOS, type Coordenada, type RetornoJogada, type Simbolo } from "../types";

export class Tabuleiro {
    private _casas: Simbolo[][];
    private _resultado: RetornoJogada;
    private _simboloInicial: Simbolo;
    private _simboloAtual: Simbolo;
    private _simboloFinal: Simbolo | null;

    constructor(simboloInicial: Simbolo | null) {
        this._casas = [[],[],[]];
        this._resultado = "continuar";
        this._simboloInicial = simboloInicial ?? (Math.random() < 0.5 ? "O" : "X");
        this._simboloAtual = this._simboloInicial;
        this._simboloFinal = null;
    }

    public get casas(): Simbolo[][] {
        return structuredClone(this._casas);
    }
    public get simbolos(): readonly Simbolo[] {
        return SIMBOLOS;
    }
    public get resultado(): RetornoJogada {
        return this._resultado;
    }
    public get simboloInicial(): Simbolo {
        return this._simboloInicial;
    }
    public get simboloAtual(): Simbolo {
        return this._simboloAtual;
    }
    public get simboloFinal(): Simbolo | null {
        return this._simboloFinal;
    }
    public jogada(coordenada: Coordenada): RetornoJogada {
        const valorAtualLinha = this.casas[coordenada.linha];
        const valorAtualColuna = !!valorAtualLinha ? valorAtualLinha[coordenada.coluna] : null;

        if (valorAtualColuna) {
            return "casa-ocupada";
        }

        return this.verificarResultado();
    }
    private verificarResultado(): RetornoJogada {
        return "casa-ocupada";
    }
}