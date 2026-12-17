import { beforeEach, describe, expect, it } from "vitest";
import { Jogador, Partida } from "../classes";

describe("Jogador", () => {
    it("campos limpos na criação do jogador.", () => {
        const jogador = new Jogador("Nathan");
        const derrotas = jogador.derrotas;
        const vitorias = jogador.vitorias;
        const empates = jogador.empates;
        const simbolo = jogador.simbolo;
        const jogando = jogador.jogando;
        expect({ vitorias, empates, derrotas })
            .toEqual({ vitorias: 0, empates: 0, derrotas: 0 });
        expect(simbolo).toBeNull();
        expect(jogando).toBeFalsy();
    });

    describe("Nome", () => {
        it("nome válido é salvo corretamente.", () => {
            const jogador = new Jogador("Nathan");
            const nome = jogador.nome;
            jogador.definirNome("David");
            const nomeAposDefinir = jogador.nome;
            expect(nome).toBe("Nathan");
            expect(nomeAposDefinir).toBe("David");
        });
        it.each(["", "   "])("não aceita nome vazio (%j)", (nome) => {
            expect(() => new Jogador(nome)).toThrow("Nome vazio. Não foi possível ler o nome.");
            expect(() => new Jogador("Nathan").definirNome(nome)).toThrow("Nome vazio. Não foi possível ler o nome.");
        });
        it.each(["", "   "])("não aceita nome vazio (%j)", (nome) => {
            const jogador = new Jogador("Alice");
            expect(() =>
                jogador.definirNome(nome)
            ).toThrow("Nome vazio. Não foi possível ler o nome.");
            expect(jogador.nome).toBe("Alice");
        });
        it("nome sem espaços no início e no fim.", () => {
            const jogador = new Jogador("   Cátia   ");
            const nome = jogador.nome;
            expect(nome).toBe("Cátia");
        });
        it("não trocar o nome durante uma partida.", () => {
            const sara = new Jogador("Sara");
            const eduardo = new Jogador("Eduardo");
            const partida = new Partida(3);
            partida.definirJogadores(sara, eduardo);
            partida.iniciar();
            expect(() => sara.definirNome("Sara Ribeiro"))
            .toThrow("Aguarde a partida acabar para trocar o nome.");
            expect(() => eduardo.definirNome("Eduardo Fraga"))
            .toThrow("Aguarde a partida acabar para trocar o nome.");
        });
    });
    
    describe("Símbolo", () => {
        it("não trocar o símbolo durante uma partida.", () => {
            const sara = new Jogador("Sara");
            const eduardo = new Jogador("Eduardo");
            const partida = new Partida(3);
            partida.definirJogadores(sara, eduardo);
            partida.iniciar();
            expect(() => sara.definirSimbolo("O"))
                .toThrow("Aguarde a partida acabar para trocar o símbolo.");
            expect(() => eduardo.definirSimbolo("X"))
                .toThrow("Aguarde a partida acabar para trocar o símbolo.");
        });
        it("definir um símbolo correto funciona", () => {
            const clara = new Jogador("Clara");
            clara.definirSimbolo("O");
            const primeiroSimbolo = clara.simbolo;
            clara.definirSimbolo("X");
            const segundoSimbolo = clara.simbolo;
            expect(primeiroSimbolo).toBe("O");
            expect(segundoSimbolo).toBe("X");
        });
    });

    describe("Histórico", () => {
        it("a derrota só pode ser editada durante uma partida.", () => {
            const rubens = new Jogador("Rubens");
            expect(() => rubens.addDerrota())
                .toThrow("O jogador não está jogando no momento.");
        });
        it("o empate só pode ser editado durante uma partida.", () => {
            const rubens = new Jogador("Rubens");
            expect(() => rubens.addEmpate())
                .toThrow("O jogador não está jogando no momento.");
        });
        it("a vitória só pode ser editada durante uma partida.", () => {
            const rubens = new Jogador("Rubens");
            expect(() => rubens.addVitoria())
                .toThrow("O jogador não está jogando no momento.");
        });

        describe("Durante uma partida", () => {
            let jogador: Jogador, 
                jogador2: Jogador,
                partida: Partida;

            beforeEach(() => {
                jogador = new Jogador("Jogador");
                jogador2 = new Jogador("Jogador2");
                partida = new Partida(3);
                partida.definirJogadores(jogador, jogador2);
                partida.iniciar();
            });

            it("adicionar derrota incrementa 1 no histórico.", () => {
                jogador.addDerrota();
                const { empates, vitorias, derrotas } = jogador;
                expect({ empates, vitorias, derrotas })
                    .toEqual({ empates: 0, vitorias: 0, derrotas: 1 });
            });
            it("adicionar empate incrementa 1 no histórico.", () => {
                jogador.addEmpate();
                const { empates, vitorias, derrotas } = jogador;
                expect({ empates, vitorias, derrotas })
                    .toEqual({ empates: 1, vitorias: 0, derrotas: 0 });
            });
            it("adicionar vitória incrementa 1 no histórico.", () => {
                jogador.addVitoria();
                const { empates, vitorias, derrotas } = jogador;
                expect({ empates, vitorias, derrotas })
                    .toEqual({ empates: 0, vitorias: 1, derrotas: 0 });
            });
            it("adicionar derrota incrementando 3 vezes no histórico.", () => {
                jogador.addDerrota();
                jogador.addDerrota();
                jogador.addDerrota();
                const { empates, vitorias, derrotas } = jogador;
                expect({ empates, vitorias, derrotas })
                    .toEqual({ empates: 0, vitorias: 0, derrotas: 3 });
            });
            it("adicionar empate incrementando 3 vezes no histórico.", () => {
                jogador.addEmpate();
                jogador.addEmpate();
                jogador.addEmpate();
                const { empates, vitorias, derrotas } = jogador;
                expect({ empates, vitorias, derrotas })
                    .toEqual({ empates: 3, vitorias: 0, derrotas: 0 });
            });
            it("adicionar vitória incrementando 3 vezes no histórico.", () => {
                jogador.addVitoria();
                jogador.addVitoria();
                jogador.addVitoria();
                const { empates, vitorias, derrotas } = jogador;
                expect({ empates, vitorias, derrotas })
                    .toEqual({ empates: 0, vitorias: 3, derrotas: 0 });
            });
        });
    });

    describe("Partidas", () => {
        it("não pode entrar na partida quando está jogando.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            expect(() =>
                jogador.entrarEmPartida(partida)
            ).toThrow("Nathan já está jogando.");
        });
        it("entrar na partida ativa o jogando.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            expect(jogador.jogando).toBe(true);
        });
        it("só sair da partida se já estiver em uma.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            expect(() =>
                jogador.sairDaPartida(partida)
            ).toThrow("Não há partida para sair.");
        });
        it("só pode sair se for a partida atual.", () => {
            const partidaAtual = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partidaAtual)
            const partidaNova = new Partida(1);
            expect(() =>
                jogador.sairDaPartida(partidaNova)
            ).toThrow("Nathan não está nesta partida.");
        });
        it("sair da partida desativa o jogando.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.sairDaPartida(partida);
            expect(jogador.jogando).toBeFalsy();
        });
        it("sair da partida anula o símbolo.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.definirSimbolo("O");
            jogador.entrarEmPartida(partida);
            jogador.sairDaPartida(partida);
            expect(jogador.simbolo).toBeNull();
        });
        it("sair da partida volta a permitir definir o nome.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.sairDaPartida(partida);
            jogador.definirNome("Carlos");
            const nome1 = jogador.nome;
            jogador.definirNome("Carine");
            const nome2 = jogador.nome;
            expect(nome1).toBe("Carlos");
            expect(nome2).toBe("Carine");
        });
        it("sair da partida volta a permitir definir o símbolo.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.sairDaPartida(partida);
            jogador.definirSimbolo("O");
            const simbolo1 = jogador.simbolo;
            jogador.definirSimbolo("X");
            const simbolo2 = jogador.simbolo;
            expect({ simbolo1, simbolo2 })
                .toEqual({ simbolo1: "O", simbolo2: "X" });
        });
        it("a derrota só pode ser editada durante uma partida.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.sairDaPartida(partida);
            expect(() => jogador.addDerrota())
                .toThrow("O jogador não está jogando no momento.");
        });
        it("o empate só pode ser editado durante uma partida.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.sairDaPartida(partida);
            expect(() => jogador.addEmpate())
                .toThrow("O jogador não está jogando no momento.");
        });
        it("a vitória só pode ser editada durante uma partida.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.sairDaPartida(partida);
            expect(() => jogador.addVitoria())
                .toThrow("O jogador não está jogando no momento.");
        });
        it("ao sair o jogador pode entrar em outra partida.", () => {
            const partida = new Partida(3);
            const partidaNova = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.sairDaPartida(partida);
            expect(() => jogador.entrarEmPartida(partidaNova))
                .not.toThrow();
        });
        it("após sair da partida o histórico de vitórias se mantém.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.addVitoria();
            jogador.sairDaPartida(partida);
            expect(jogador.vitorias).toBe(1);
        });
        it("após sair da partida o histórico de empates se mantém.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.addEmpate();
            jogador.sairDaPartida(partida);
            expect(jogador.empates).toBe(1);
        });
        it("após sair da partida o histórico de derrotas se mantém.", () => {
            const partida = new Partida(3);
            const jogador = new Jogador("Nathan");
            jogador.entrarEmPartida(partida);
            jogador.addDerrota();
            jogador.sairDaPartida(partida);
            expect(jogador.derrotas).toBe(1);
        });
    });

});