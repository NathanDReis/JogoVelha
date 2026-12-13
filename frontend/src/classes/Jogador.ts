import type { Partida } from ".";
import type { Simbolo } from "../types";

export class Jogador {
    private _nome!: string;
    private _simbolo!: Simbolo;
    private _derrotas!: number;
    private _vitorias!: number;
    private _empates!: number;
    private _partidaAtual: Partida | null;

    constructor(nome: string) {
        this._partidaAtual = null;
        
        this.nome = nome;
        this.simbolo = "O";
        this._derrotas = 0;
        this._vitorias = 0;
        this._empates = 0;
    }

    public get nome(): string {
        return this._nome;
    }
    public set nome(valor: string) {
        if (this.jogando) {
            throw new Error("Aguarde a partida acabar para trocar o nome.");
        }

        this._nome = valor;
    }
    public get simbolo(): Simbolo {
        return this._simbolo;
    }
    public set simbolo(valor: Simbolo) {
        if (this.jogando) {
            throw new Error("Aguarde a partida acabar para trocar o símbolo.");
        }

        this._simbolo = valor;
    }
    public get derrotas(): number {
        return this._derrotas;
    }
    private set derrotas(valor: number) {
        if (!this.jogando) {
            throw new Error("O jogador não está jogando no momento.");
        }

        this._derrotas = valor;
    }
    public get vitorias(): number {
        return this._vitorias;
    }
    private set vitorias(valor: number) {
        if (!this.jogando) {
            throw new Error("O jogador não está jogando no momento.");
        }

        this._vitorias = valor;
    }
    public get empates(): number {
        return this._empates;
    }
    private set empates(valor: number) {
        if (!this.jogando) {
            throw new Error("O jogador não está jogando no momento.");
        }
        
        this._empates = valor;
    }
    public get jogando(): boolean {
        return !!this._partidaAtual;
    }

    public entrarEmPartida(partida: Partida): void {
        if (this.jogando) {
            throw new Error(`${this.nome} já está jogando.`);
        }

        this._partidaAtual = partida;
    }
    public sairDaPartida(partida: Partida): void {
        if (!this.jogando) {
            throw new Error("Não há partida para sair.");
        }

        if (this._partidaAtual !== partida) {
            throw new Error("Ele está jogando no momento em outra partida.");
        }

        this._partidaAtual = null;
    }
    public addDerrota(): void {
        this.derrotas += 1;
    }
    public addVitoria(): void {
        this.vitorias += 1;
    }
    public addEmpate(): void {
        this.empates += 1;
    }
}