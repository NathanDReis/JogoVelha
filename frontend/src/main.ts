import { Jogador, Partida } from "./classes";

const partida = new Partida(2);
const j1 = new Jogador("Alexandre o Grande");
const j2 = new Jogador("Luiz VIII");
partida.definirJogadores(j1, j2);