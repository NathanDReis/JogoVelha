import type { Partida } from ".";
import { type Simbolo } from "../types";

export class Jogador {
    private _nome!: string;
    private _simbolo: Simbolo | null;
    private _derrotas: number;
    private _vitorias: number;
    private _empates: number;
    private _partidaAtual: Partida | null;

    constructor(nome: string) {
        this._partidaAtual = null;
        this.definirNome(nome);
        this._simbolo = null;
        this._derrotas = 0;
        this._vitorias = 0;
        this._empates = 0;
    }

    public get nome(): string {
        return this._nome;
    }
    public get simbolo(): Simbolo | null {
        return this._simbolo;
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
        this._simbolo = null;
    }
    public definirSimbolo(simbolo: Simbolo): void {
        if (this.jogando) {
            throw new Error("Aguarde a partida acabar para trocar o símbolo.");
        }

        this._simbolo = simbolo;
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