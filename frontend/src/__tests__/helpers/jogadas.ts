import type { Coordenada, RetornoJogada } from "../../types";
import type { JogadaGenerica } from "./Jogada.interface";

export function jogarTodas(jogadorGenerico: JogadaGenerica, coordenadas: Coordenada[]): RetornoJogada {
    if (!coordenadas.length) {
        throw new Error("Sem coordenadas para efetuar as jogadas.");
    }

    let retorno: RetornoJogada = "continuar";
    for (const coordenada of coordenadas) {
        retorno = jogadorGenerico.jogada(coordenada);

        if (retorno === "casa-ocupada") {
            break;
        }
    }
    return retorno;
}

export const coordenadasParaEmpate: Coordenada[] = [
    { linha: 0, coluna: 0 }, // Jogador 1
    { linha: 1, coluna: 1 }, // Jogador 2
    { linha: 2, coluna: 2 }, // Jogador 1
    { linha: 0, coluna: 1 }, // Jogador 2
    { linha: 2, coluna: 1 }, // Jogador 1
    { linha: 2, coluna: 0 }, // Jogador 2
    { linha: 0, coluna: 2 }, // Jogador 1
    { linha: 1, coluna: 2 }, // Jogador 2
    { linha: 1, coluna: 0 }, // Jogador 1
]

export const coordenadasParaJogoGanhoUltimaJogada: Coordenada[] = [
    { linha: 0, coluna: 0 }, // Jogador 1
    { linha: 1, coluna: 1 }, // Jogador 2
    { linha: 2, coluna: 2 }, // Jogador 1
    { linha: 0, coluna: 1 }, // Jogador 2
    { linha: 2, coluna: 1 }, // Jogador 1
    { linha: 2, coluna: 0 }, // Jogador 2
    { linha: 0, coluna: 2 }, // Jogador 1
    { linha: 1, coluna: 0 }, // Jogador 2
    { linha: 1, coluna: 2 }, // Jogador 1
]

export const coordenadasParaJogoGanhoSegundoJogador: Coordenada[] = [
    { linha: 0, coluna: 0 }, // Jogador 1
    { linha: 1, coluna: 1 }, // Jogador 2
    { linha: 2, coluna: 2 }, // Jogador 1
    { linha: 0, coluna: 1 }, // Jogador 2
    { linha: 1, coluna: 0 }, // Jogador 1
    { linha: 2, coluna: 1 }, // Jogador 2
]