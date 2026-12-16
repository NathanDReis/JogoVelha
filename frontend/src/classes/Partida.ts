import { Tabuleiro, type Jogador } from ".";
import type { TabuleiroPublico } from "../interfaces/TabuleiroPublico.interface";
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
    public get rodadasJogadas(): readonly TabuleiroPublico[] {
        return [...this._rodadasJogadas];
    }
    public get tabuleiroAtual(): TabuleiroPublico | null {
        return this._tabuleiroAtual;
    }
    public get jogador1(): Jogador | null {
        return this._jogador1;
    }
    public get jogador2(): Jogador | null {
        return this._jogador2;
    }
    private get jogadoresDefinidos(): boolean {
        return !!this._jogador1 && !!this._jogador2;
    }

    private mensagemJogadoresJogando(j1: Jogador, j2: Jogador): string {
        const erroJogadoresJogando: string[] = [];
        if (j1.jogando) {
            erroJogadoresJogando.push(`${j1.nome} já está jogando em outra partida`);
        }
        if (j2.jogando) {
            erroJogadoresJogando.push(`${j2.nome} já está jogando em outra partida`);
        }
        return erroJogadoresJogando.join(" e ");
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
        if (
            this._tabuleiroAtual || 
            this._rodadas === this._rodadasJogadas.length
        ) {
            throw new Error("Os jogadores só podem ser definidos antes de iniciar a partida.");
        }

        if (j1 === j2) {
            throw new Error("Os jogadores não podem ser o mesmo.");
        }

        const mensagemJogadoresJogando = this.mensagemJogadoresJogando(j1, j2);
        if (mensagemJogadoresJogando.length > 0) {
            throw new Error(mensagemJogadoresJogando);
        }

        this._jogador1 = j1;
        this._jogador2 = j2;
    }

    public iniciar(): void {
        if (
            this._tabuleiroAtual || 
            this._rodadas === this._rodadasJogadas.length
        ) {
            throw new Error("A partida já foi iniciada.");
        }

        if (!this.jogadoresDefinidos) {
            throw new Error("Os jogadores ainda não estão definidos.");
        }

        const j1: Jogador = this._jogador1!;
        const j2: Jogador = this._jogador2!;
        const mensagemJogadoresJogando = this.mensagemJogadoresJogando(j1, j2);
        if (mensagemJogadoresJogando.length > 0) {
            throw new Error(mensagemJogadoresJogando);
        }
        
        j1.definirSimbolo("O");
        j2.definirSimbolo("X");
        j1.entrarEmPartida(this);
        j2.entrarEmPartida(this);

        this.criarRodada();
    }
    private criarRodada(): void {
        let simbolo: Simbolo | null = null;
        if (this._rodadasJogadas.length > 0) {
            const tabuleiro = this._rodadasJogadas.at(-1);
        
            if (tabuleiro!.resultado === "ganhou") {
                simbolo = tabuleiro!.simboloVencedor;
            } 
            else {
                simbolo = tabuleiro!.simboloInicial === "O" ? "X" : "O";
            }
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
        const j1: Jogador = this._jogador1!;
        const j2: Jogador = this._jogador2!;

        const simboloRodadasGanhas = this._rodadasJogadas.filter(
            r => r.resultado === "ganhou" 
        ).map(r => r.simboloVencedor);

        const vitoriasJogador1 = simboloRodadasGanhas.filter(
            s => s === j1.simbolo
        ).length;
        const vitoriasJogador2 = simboloRodadasGanhas.filter(
            s => s === j2.simbolo
        ).length;

        if (vitoriasJogador1 === vitoriasJogador2) {
            j1.addEmpate();
            j2.addEmpate();
        }
        else if (vitoriasJogador1 > vitoriasJogador2) {
            j1.addVitoria();
            j2.addDerrota();
        }
        else {
            j1.addDerrota();
            j2.addVitoria();
        }

        j1.sairDaPartida(this);
        j2.sairDaPartida(this);
    }
}