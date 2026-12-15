import type { Tabuleiro } from "../../classes";
import type { Coordenada, RetornoJogada } from "../../types";

export function jogarTodas(tabuleiro: Tabuleiro, coordenadas: Coordenada[]): RetornoJogada {
    if (!coordenadas.length) {
        throw new Error("Sem coordenadas para efetuar as jogadas.");
    }

    let retorno: RetornoJogada = "continuar";
    for (const coordenada of coordenadas) {
        retorno = tabuleiro.jogada(coordenada);

        if (retorno === "casa-ocupada") {
            break;
        }
    }
    return retorno;
}