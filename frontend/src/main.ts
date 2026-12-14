import { Tabuleiro } from "./classes";

const tabuleiro = new Tabuleiro(null);
const j1 = tabuleiro.jogada({linha: 0, coluna: 0});
const j2 = tabuleiro.jogada({linha: 0, coluna: 1});
tabuleiro.jogada({linha: 1, coluna: 1});
tabuleiro.jogada({linha: 1, coluna: 2});
console.log(j1);
console.log(tabuleiro.jogada({linha: 2, coluna: 2}));