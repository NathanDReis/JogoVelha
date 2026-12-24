import { venceu } from "../regras/venceu";
import { SIMBOLOS, type Coordenada, type RetornoJogada, type Simbolo } from "../types";

export class Tabuleiro {
    private _casas: (Simbolo | null)[][];
    private _resultado: RetornoJogada;
    private _simboloInicial: Simbolo;
    private _simboloAtual: Simbolo;
    private _simboloVencedor: Simbolo | null;
    private _jogadas: number;

    constructor(simboloInicial: Simbolo | null) {
        this._casas = [
            [null, null, null],
            [null, null, null],
            [null, null, null]
        ];
        this._resultado = "continuar";
        this._simboloInicial = simboloInicial ?? (Math.random() < 0.5 ? "O" : "X");
        this._simboloAtual = this._simboloInicial;
        this._simboloVencedor = null;
        this._jogadas = 0;
    }

    public get casas(): (Simbolo | null)[][] {
        return structuredClone(this._casas);
    }
    public get casasLivres(): Coordenada[] {
        const casas = this._casas;
        const casasLivres: Coordenada[] = [];
        for(let i = 0; i < casas.length; i++) {
            const linha: ("O" | "X" | null)[] | undefined = casas[i];
            for(let j = 0; j < linha!.length; j++) {
                const valor = linha![j];
                if (valor) {
                    continue;
                }
                
                casasLivres.push({
                    linha: i,
                    coluna: j
                });
            }
        }
        return casasLivres;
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
    public get simboloVencedor(): Simbolo | null {
        return this._simboloVencedor;
    }
    public jogada({ linha, coluna }: Coordenada): RetornoJogada {
        if (this._resultado !== "continuar") {
            throw new Error("Esta rodada já terminou.");
        }

        const linhaCasas = this._casas[linha];
        if (!linhaCasas || !Number.isInteger(coluna) || coluna < 0 || coluna > 2) {
            throw new Error("Coordenada fora do tabuleiro.");
        }

        if (linhaCasas[coluna]) {
            return "casa-ocupada";
        }

        linhaCasas[coluna] = this._simboloAtual;
        this._jogadas += 1;

        this._resultado = this.verificarResultado();
        
        if (this._resultado === "ganhou") {
            this._simboloVencedor = this._simboloAtual;
        }
        else if (this._resultado === "continuar") {
            this._simboloAtual = this._simboloAtual === "O" ? "X" : "O";
        }

        return this._resultado;
    }
    private verificarResultado(): RetornoJogada {
        if (venceu(this._casas, this._simboloAtual)) return "ganhou";
        if (this._jogadas === 9) return "empatou";
        return "continuar";
    }
}