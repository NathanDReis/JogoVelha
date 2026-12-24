# Jogo da Velha

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)

Jogo da velha para jogar contra outra pessoa ou contra o computador, disputado em partidas de várias rodadas, com placar e histórico de vitórias, empates e derrotas de cada jogador.

**[Jogar online](https://nathandreis.github.io/JogoVelha/)**

## Níveis do computador

| Nível | Como joga |
|---|---|
| Fácil | Sorteia uma casa livre |
| Médio | Vence se puder, bloqueia a vitória do adversário e, no resto, sorteia |
| Impossível | Abre em uma quina e depois simula todas as continuações até o fim (minimax). Nunca perde, e um teste percorre todas as partidas possíveis para garantir isso |

Para criar um nível novo, implemente a interface `CalculoJogada`, adicione a classe ao mapa `computadores` em `frontend/src/main.ts` e inclua a opção no formulário do `frontend/index.html`.

## Pré-requisitos

- [Node.js](https://nodejs.org/) 24 (a versão exata está em `frontend/.nvmrc`; com o [nvm](https://github.com/nvm-sh/nvm), rode `nvm use` dentro de `frontend/`)
- npm

## Como inicializar

```bash
git clone https://github.com/NathanDReis/JogoVelha.git
cd JogoVelha/frontend
npm install
npm run dev
```

O Vite mostra no terminal o endereço local do jogo (por padrão, `http://localhost:5173`).

## Scripts

Todos os comandos são executados dentro de `frontend/`.

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm test` | Roda os testes em modo observação |
| `npm run typecheck` | Verifica os tipos com o TypeScript |
| `npm run check` | Roda os testes uma vez e a verificação de tipos em paralelo |
| `npm run build` | Verifica os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve localmente a versão gerada pelo build |

## Documentação

O diagrama de classes do domínio está em [docs/DIAGRAM.md](docs/DIAGRAM.md).
