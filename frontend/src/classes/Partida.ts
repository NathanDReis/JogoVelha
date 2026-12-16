import { Tabuleiro, type Jogador } from ".";
import type { Coordenada, RetornoJogada, Simbolo } from "../types";

export class Partida {
    private _rodadas!: number;
    private _rodadasJogadas: Tabuleiro[];
    private _tabuleiroAtual: Tabuleiro | null;
    private _jogador1: Jogador | null;
    private _jogador2: Jogador | null;

    constructor(rodadas: number) {
        this.definirRodadas(rodadas);
        this._rodadasJogadas = [];
        this._tabuleiroAtual = null;
        this._jogador1 = null;
        this._jogador2 = null;
    }

    public get rodadas(): number {
        return this._rodadas;
    }
    public get rodadasJogadas(): readonly Tabuleiro[] {
        return [...this._rodadasJogadas];
    }
    public get tabuleiroAtual(): Tabuleiro | null {
        return this._tabuleiroAtual;
    }
    public get jogador1(): Jogador | null {
        return this._jogador1;
    }
    public get jogador2(): Jogador | null {
        return this._jogador2;
    }

    private definirRodadas(rodadas: number): void {
        if (rodadas <= 0) {
            throw new Error("A partida deve ter pelo menos 1 rodada.");
        }

        if (!Number.isInteger(rodadas)) {
            throw new Error("O número de rodadas deve ser um inteiro.");
        }

        this._rodadas = rodadas;
    }
    public definirJogadores(j1: Jogador, j2: Jogador): void {
        if (this._jogador1 && this._jogador2) {
            throw new Error("Os jogadores já estão definidos.");
        }
        
        if (j1 === j2) {
            throw new Error("Os jogadores não podem ser o mesmo.");
        }

        const erroJogadoresJogando = [];
        if (j1.jogando) {
            erroJogadoresJogando.push(`${j1.nome} já está em outra partida.`);
        }
        if (j2.jogando) {
            erroJogadoresJogando.push(`${j2.nome} já está em outra partida.`);
        }
        if (erroJogadoresJogando.length > 0) {
            throw new Error(erroJogadoresJogando.join(" e "));
        }

        this._jogador1 = j1;
        this._jogador2 = j2;
    }

    public iniciar(): void {
        if (this._tabuleiroAtual) {
            throw new Error("A partida já foi iniciada.");
        }

        if (!this._jogador1 || !this._jogador2) {
            throw new Error("Os jogadores ainda não estão definidos.");
        }

        this._jogador1.definirSimbolo("O");
        this._jogador2.definirSimbolo("O");
        this._jogador1.entrarEmPartida(this);
        this._jogador2.entrarEmPartida(this);

        this.criarRodada();
    }
    private criarRodada(): void {
        let simbolo: Simbolo | null = null;
        if (this._rodadasJogadas.length > 0) {
            const tabuleiro = this._rodadasJogadas.at(-1);
        
            if (tabuleiro!.resultado === "ganhou") {
                simbolo = tabuleiro!.simboloVencedor;
            } 
            simbolo = tabuleiro!.simboloInicial === "O" ? "X" : "O";
        }

        this._tabuleiroAtual = new Tabuleiro(simbolo);
    }
    public jogada(coordenada: Coordenada): RetornoJogada {
        if (!this._tabuleiroAtual) {
            throw new Error("A partida não está em andamento.");
        }

        const resultado = this._tabuleiroAtual.jogada(coordenada);

        if (resultado === "ganhou" || resultado === "empatou") {
            this.processarResultado();
        }

        return resultado;
    }
    private processarResultado(): void {
        this._rodadasJogadas.push(this._tabuleiroAtual!);

        if (this._rodadasJogadas.length < this._rodadas) {
            this.criarRodada();
            return;
        }

        this._tabuleiroAtual = null;
        this.calcularResultadoFinal();
    }
    private calcularResultadoFinal(): void {
        const simboloRodadasGanhas = this._rodadasJogadas.filter(
            r => r.resultado === "ganhou" 
        ).map(r => r.simboloVencedor);

        const vitoriasJogador1 = simboloRodadasGanhas.filter(
            s => s === this._jogador1!.simbolo
        );
        const vitoriasJogador2 = simboloRodadasGanhas.filter(
            s => s === this._jogador2!.simbolo
        );

        if (vitoriasJogador1 === vitoriasJogador2) {
            this._jogador1!.addEmpate();
            this._jogador2!.addEmpate();
        }
        else if (vitoriasJogador1 > vitoriasJogador2) {
            this._jogador1!.addVitoria();
            this._jogador2!.addDerrota();
        }
        else {
            this._jogador1!.addDerrota();
            this._jogador2!.addVitoria();
        }

        this._jogador1!.sairDaPartida(this);
        this._jogador2!.sairDaPartida(this);
    }
}