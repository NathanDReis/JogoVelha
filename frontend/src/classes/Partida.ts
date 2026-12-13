import type { Jogador, Tabuleiro } from ".";

export class Partida {
    private _rodadas: number;
    private _rodadasJogadas: Tabuleiro[];
    private _tabuleiroAtual: Tabuleiro | null;
    private _jogador1: Jogador;
    private _jogador2: Jogador;

    constructor(rodadas: number, j1: Jogador, j2: Jogador) {
        this._rodadas = rodadas;
        this._rodadasJogadas = [];
        this._tabuleiroAtual = null;
        this._jogador1 = j1;
        this._jogador2 = j2; 
    }

    public get rodadas(): number {
        return this._rodadas;
    }
    public get rodadasJogadas(): Tabuleiro[] {
        return this._rodadasJogadas;
    }
    public get tabuleiroAtual(): Tabuleiro | null {
        return this._tabuleiroAtual;
    }
    public get jogador1(): Jogador {
        return this._jogador1;
    }
    public get jogador2(): Jogador {
        return this._jogador2;
    }

    public iniciar(): void {

    }
    public criarRodada(): void {

    }
    public processarResultado(): void {

    }
    private calcularResultadoFinal(): void {

    }
}