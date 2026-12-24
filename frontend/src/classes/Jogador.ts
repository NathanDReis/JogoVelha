import type { Partida } from ".";
import type { CalculoJogada, TabuleiroPublico } from "../interfaces";
import type { Coordenada } from "../types";

export class Jogador {
    private _nome!: string;
    private _derrotas: number;
    private _vitorias: number;
    private _empates: number;
    private _partidaAtual: Partida | null;
    private _calculoJogada: CalculoJogada | undefined;

    constructor(nome: string, calculoJogadas?: CalculoJogada) {
        this._partidaAtual = null;
        this.definirNome(nome);
        this._derrotas = 0;
        this._vitorias = 0;
        this._empates = 0;
        this._calculoJogada = calculoJogadas;
    }

    public get nome(): string {
        return this._nome;
    }
    public get derrotas(): number {
        return this._derrotas;
    }
    public get vitorias(): number {
        return this._vitorias;
    }
    public get empates(): number {
        return this._empates;
    }
    public get jogando(): boolean {
        return !!this._partidaAtual;
    }
    public get ehComputador(): boolean {
        return !!this._calculoJogada;
    }

    public calcularJogada(tabuleiro: TabuleiroPublico): Coordenada {
        if (!this._calculoJogada) {
            throw new Error("Sem jogadas automáticas para fazer.");
        }

        return this._calculoJogada.calcular(tabuleiro);
    }
    public entrarEmPartida(partida: Partida): void {
        if (this.jogando) {
            throw new Error(`${this._nome} já está jogando.`);
        }

        this._partidaAtual = partida;
    }
    public sairDaPartida(partida: Partida): void {
        if (!this.jogando) {
            throw new Error("Não há partida para sair.");
        }

        if (this._partidaAtual !== partida) {
            throw new Error(`${this._nome} não está nesta partida.`);
        }

        this._partidaAtual = null;
    }
    public definirNome(nome: string): void {
        if (this.jogando) {
            throw new Error("Aguarde a partida acabar para trocar o nome.");
        }

        if (nome.trim().length === 0) {
            throw new Error("Nome vazio. Não foi possível ler o nome.");
        }

        this._nome = nome.trim();
    }
    public addDerrota(): void {
        if (!this.jogando) {
            throw new Error("O jogador não está jogando no momento.");
        }

        this._derrotas += 1;
    }
    public addVitoria(): void {
        if (!this.jogando) {
            throw new Error("O jogador não está jogando no momento.");
        }

        this._vitorias += 1;
    }
    public addEmpate(): void {
        if (!this.jogando) {
            throw new Error("O jogador não está jogando no momento.");
        }

        this._empates += 1;
    }
}