```mermaid
classDiagram
    class Jogador {
        -string nome
        -number derrotas
        -number vitorias
        -number empates
        -Partida | null partidaAtual
        -CalculoJogada | undefined calculoJogada

        +Jogador(nome: string, calculoJogadas?: CalculoJogada)
        +get nome() string
        +get derrotas() number
        +get vitorias() number
        +get empates() number
        +get jogando() boolean
        +get ehComputador() boolean

        +calcularJogada(tabuleiro: TabuleiroPublico) Coordenada
        +entrarEmPartida(partida: Partida) void
        +sairDaPartida(partida: Partida) void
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
        +get casasLivres() Coordenada[]
        +get simbolos() readonly Simbolo[]
        +get resultado() RetornoJogada
        +get simboloInicial() Simbolo
        +get simboloAtual() Simbolo
        +get simboloVencedor() Simbolo | null

        +jogada(coordenada: Coordenada) RetornoJogada
        -verificarResultado() RetornoJogada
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
        +get placar() Placar
        +get finalizada() boolean

        +jogadorDoSimbolo(simbolo: Simbolo) Jogador
        +simboloDoJogador(jogador: Jogador) Simbolo
        +definirJogadores(j1: Jogador, j2: Jogador) void
        +iniciar() void
        +jogada(coordenada: Coordenada) RetornoJogada
        -mensagemJogadoresJogando(j1: Jogador, j2: Jogador) string
        -definirRodadas(rodadas: number) void
        -criarRodada() void
        -processarResultado() void
        -calcularResultadoFinal() void
    }

    class TabuleiroPublico {
        <<interface>>
        +readonly Coordenada[] casasLivres
        +readonly Array~Array~Simbolo | null~~ casas
        +readonly RetornoJogada resultado
        +readonly Simbolo simboloInicial
        +readonly Simbolo simboloAtual
        +readonly Simbolo | null simboloVencedor
    }

    class CalculoJogada {
        <<interface>>
        +calcular(tabuleiro: TabuleiroPublico) Coordenada
    }

    class ComputadorFacil {
        +calcular(tabuleiro: TabuleiroPublico) Coordenada
    }

    class ComputadorMedio {
        +calcular(tabuleiro: TabuleiroPublico) Coordenada
        -casaQueVence(tabuleiro: TabuleiroPublico, simbolo: Simbolo) Coordenada | null
    }

    class ComputadorImpossivel {
        +calcular(tabuleiro: TabuleiroPublico) Coordenada
        -casaQueVence(tabuleiro: TabuleiroPublico, simbolo: Simbolo) Coordenada | null
        -casaLogica(tabuleiro: TabuleiroPublico, simbolo: Simbolo, adversario: Simbolo) Coordenada | null
    }

    class venceu {
        <<function>>
        venceu(casas: Array~Array~Simbolo | null~~, simbolo: Simbolo) boolean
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

    class Placar {
        <<type>>
        number jogador1
        number jogador2
        number empates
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
    Jogador o-- "0..1" CalculoJogada : calcula com
    CalculoJogada <|.. ComputadorFacil : realiza
    CalculoJogada <|.. ComputadorMedio : realiza
    CalculoJogada <|.. ComputadorImpossivel : realiza
    CalculoJogada ..> TabuleiroPublico : lê
    CalculoJogada ..> Coordenada : retorna
    Tabuleiro ..> venceu : usa
    ComputadorMedio ..> venceu : usa
    ComputadorImpossivel ..> venceu : usa
    Partida ..> TabuleiroPublico : expõe
    Partida ..> Coordenada : recebe
    Partida ..> RetornoJogada : retorna
    Tabuleiro ..> Coordenada : recebe
    Tabuleiro ..> RetornoJogada : retorna
    Tabuleiro ..> Simbolo : usa
    Partida ..> Placar : retorna
    Partida ..> Simbolo : O = jogador1, X = jogador2
    TabuleiroPublico ..> Simbolo : usa
    TabuleiroPublico ..> RetornoJogada : usa
```
