```mermaid
classDiagram
    class Jogador {
        -string nome
        -Simbolo | null simbolo
        -number derrotas
        -number vitorias
        -number empates
        -Partida | null partidaAtual

        +Jogador(nome: string)
        +get nome() string
        +get simbolo() Simbolo | null
        +get derrotas() number
        +get vitorias() number
        +get empates() number
        +get jogando() boolean

        +entrarEmPartida(partida: Partida) void
        +sairDaPartida(partida: Partida) void
        +definirSimbolo(simbolo: Simbolo) void
        +definirNome(nome: string) void
        +addDerrota() void
        +addVitoria() void
        +addEmpate() void
    }

    class Tabuleiro {
        -Array~Array~Simbolo | null~~ casas
        -RetornoJogada resultado
        -Simbolo simboloInicial
        -Simbolo simboloAtual
        -Simbolo | null simboloVencedor
        -number jogadas

        +Tabuleiro(simboloInicial: Simbolo | null)
        +get casas() Array~Array~Simbolo | null~~
        +get simbolos() readonly Simbolo[]
        +get resultado() RetornoJogada
        +get simboloInicial() Simbolo
        +get simboloAtual() Simbolo
        +get simboloVencedor() Simbolo | null

        +jogada(coordenada: Coordenada) RetornoJogada
        -verificarResultado(coordenada: Coordenada) RetornoJogada
    }

    class Partida {
        -number rodadas
        -Tabuleiro[] rodadasJogadas
        -Tabuleiro | null tabuleiroAtual
        -Jogador | null jogador1
        -Jogador | null jogador2

        +Partida(rodadas: number)
        +get rodadas() number
        +get rodadasJogadas() readonly TabuleiroPublico[]
        +get tabuleiroAtual() TabuleiroPublico | null
        +get jogador1() Jogador | null
        +get jogador2() Jogador | null
        -get jogadoresDefinidos() boolean

        -mensagemJogadoresJogando(j1: Jogador, j2: Jogador) string
        -definirRodadas(rodadas: number) void
        +definirJogadores(j1: Jogador, j2: Jogador) void
        +iniciar() void
        -criarRodada() void
        +jogada(coordenada: Coordenada) RetornoJogada
        -processarResultado() void
        -calcularResultadoFinal() void
    }

    class TabuleiroPublico {
        <<interface>>
        +readonly Array~Array~Simbolo | null~~ casas
        +readonly RetornoJogada resultado
        +readonly Simbolo simboloAtual
        +readonly Simbolo | null simboloVencedor
    }

    class Coordenada {
        <<type>>
        number linha
        number coluna
    }

    class RetornoJogada {
        <<type>>
        casa-ocupada
        continuar
        ganhou
        empatou
    }

    class Simbolo {
        <<type>>
        O
        X
    }

    Partida "1" o-- "2" Jogador : possui
    Jogador "0..2" --> "0..1" Partida : partidaAtual
    Partida "1" *-- "0..*" Tabuleiro : historico
    Partida "1" *-- "0..1" Tabuleiro : tabuleiroAtual
    TabuleiroPublico <|.. Tabuleiro : realiza
    Partida ..> TabuleiroPublico : expõe
    Partida ..> Coordenada : recebe
    Partida ..> RetornoJogada : retorna
    Tabuleiro ..> Coordenada : recebe
    Tabuleiro ..> RetornoJogada : retorna
    Tabuleiro ..> Simbolo : usa
    Jogador ..> Simbolo : usa
    TabuleiroPublico ..> Simbolo : usa
    TabuleiroPublico ..> RetornoJogada : usa
```
