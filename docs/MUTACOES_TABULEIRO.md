# Teste de mutação: Tabuleiro.ts

> Arquivo temporário de estudo. Apagar ao concluir a etapa 4.

## Como fazer

1. Antes de salvar, preveja qual teste deve falhar.
2. Aplique a mutação em `frontend/src/classes/Tabuleiro.ts` e observe o `npm test`.
3. Anote o resultado: **morta** (com o teste que falhou) ou **sobreviveu**.
4. Desfaça com `git restore frontend/src/classes/Tabuleiro.ts` e confira com `git status`.

## Previsões e resultados

| #  | Mutação no Tabuleiro.ts | Previsão | Resultado |
|----|-------------------------|----------|-----------|
| 1  | No construtor, trocar `< 0.5` por `<= 0.5` | O teste que valida o 0.5 em random | |
| 2  | No construtor, trocar `"O" : "X"` por `"X" : "O"` | Os 3 testes random, pois os outros passam o símbolo no construtor | |
| 3  | No getter `casas`, trocar `structuredClone(this._casas)` por `this._casas` | vai falhar o teste que valida se posso alterar as casas pela array | |
| 4  | Em `jogada`, apagar o `throw` de "Esta rodada já terminou." (deixe o `if` vazio) | vai dar erro no teste que valida jogadas após o empate ou vitória | |
| 5  | Em `jogada`, trocar `coluna > 2` por `coluna > 3` | vai falhar a que verifica o tamanho da coluna em coordenada (o ideal seria criar mais testes para coordenada inválida considerando negativo, decimal e maior ou menor que o limite para coluna e linha?) | |
| 6  | Em `jogada`, remover o `!Number.isInteger(coluna) \|\|` | vai falhar o que valida decimal no campo de coluna | |
| 7  | Em `jogada`, apagar a linha que troca o `_simboloAtual` | vai falhar o teste de jogada válida que troca o turno | |
| 8  | Em `jogada`, trocar `"ganhou"` por `"empatou"` no `if` que define o vencedor | vai falhar os que verificam os tipos de vitória e o de empate | |
| 9  | Em `verificarResultado`, apagar a linha da diagonal invertida (`linha + coluna === 2 ...`) | vai falhar a verificação de vitória de diagonal invertida | |
| 10 | Em `verificarResultado`, trocar a ordem do `if (ganhou)` e do `if (this._jogadas === 9)` | a jogada de número 9 com vitória vai retornar empate | |
| 11 | Em `verificarResultado`, trocar `=== 9` por `=== 8` | vai falhar o empate com 9 jogadas, pois vai cair em jogada após finalizar o jogo e vitória na nona jogada | |

### Se alguma sobreviver

1. Que comportamento essa mutação quebra?
2. Escreva um teste que verifique esse comportamento.
3. Aplique a mutação de novo e confirme que o teste novo falha.
4. Desfaça a mutação e confirme que tudo volta a passar.

---

## Revisão das previsões

Conferi as suas previsões com o código e com os testes atuais. Você acertou a maioria. Os pontos de atenção estão nos itens 2, 5 e 7, e a sua dúvida sobre as coordenadas é justamente a mais importante.

### A sua dúvida: testes de coordenada

**Sim, faltam testes, mas não todas as combinações.** A regra prática é: **um teste para cada condição que o código verifica**. Veja o que o `jogada` checa e o que os seus testes cobrem hoje:

| Condição no código | Teste existente |
|---|---|
| `!linhaCasas` (linha fora: acima de 2, negativa ou decimal) | linha 3 ✓, linha -3 ✓ |
| `!Number.isInteger(coluna)` | coluna 1.5 ✓ |
| `coluna < 0` | coluna -1 ✓ |
| `coluna > 2` | **nenhum** ❌ |

Isso responde à **sua previsão do item 5**: você disse que falharia "a que verifica o tamanho da coluna", mas **esse teste não existe**. O que existe é o de **linha** acima de 2. Então a mutação 5 deve **sobreviver**. Confirme na prática quando fizer o exercício.

Mais um detalhe: com `coluna: 3`, o código não lança erro. Ele **grava o símbolo numa posição que não existe** (`linhaCasas[3]`) e o jogo continua normalmente. Um bug silencioso desse tipo é exatamente o que este exercício serve para encontrar.

**O que adicionar:**

- **coluna acima de 2**: o teste que falta.
- **linha em decimal** (opcional): hoje já é rejeitada, porque `_casas[1.5]` é `undefined`. Mas esse comportamento não está documentado por nenhum teste.

**Use valores de fronteira.** Lembra do 0.5 no `Math.random`? A mesma ideia vale aqui: o primeiro valor inválido acima de 2 é **3**, e o primeiro abaixo de 0 é **-1**. O seu teste de linha negativa usa **-3**. Funciona, mas -1 é mais preciso: se alguém escrever `linha < -1` por engano, o -3 não perceberia o erro, e o -1 perceberia.

### Revisão item a item

1. ✅ **Correta.** Só o teste "random igual a 0.5 sorteia X" falha. Por isso aquele teste de fronteira era tão importante.

2. 🟡 **Quase.** Você disse "os 3 testes random". Os **3 com `mockReturnValue`** (0.4, 0.5, 0.7) falham, sim. Mas há **6** testes no `describe` "Símbolo inicial aleatório". Pense nos outros três:
   - "o sorteio está funcionando": os dois símbolos ainda aparecem?
   - os dois de `toHaveBeenCalled`: o número de chamadas muda?

3. ✅ **Correta.**

4. ✅ **Correta.** Um detalhe curioso: nos seus dois testes de "fim de jogo", o tabuleiro está **cheio** quando a jogada extra acontece. Sem o `throw`, o que a jogada extra retornaria? Pense nisso; não muda o resultado, mas é bom entender por que o teste falha.

5. ❌ **Vai sobreviver.** Explicado acima.

6. ✅ **Correta.**

7. 🟡 **Incompleta.** O teste "jogada válida troca de símbolo" falha, sim, mas **não é o único**. Sem a troca de turno, o **mesmo** jogador faz todas as jogadas. O que acontece com as sequências dos testes de vitória e empate? E com "casa ocupada mantém o turno"? Tente prever quantos testes falham.

8. ✅ **Correta**, e com um raciocínio bom: o empate também falha, porque o `simboloVencedor` passaria a ser preenchido quando **não** deveria. Repare que, nos testes de vitória, o `expect` que falha é o do **`simboloVencedor`**, não o do retorno. Aquele segundo `expect` que você adicionou faz diferença aqui.

9. ✅ **Correta.**

10. ✅ **Correta.** É exatamente para isso que o teste "vitória na 9ª jogada" existe.

11. ✅ **Correta.** Com `=== 8`, o jogo termina uma jogada antes, e a 9ª jogada de cada sequência lança "Esta rodada já terminou.".

### ⚠️ Antes de começar

O `Tabuleiro.ts` **ainda está com a mutação 2 aplicada** (`"X" : "O"`). Se você começar pela mutação 1 sem desfazer essa, as duas vão se misturar e os resultados ficam confusos. Rode `git restore frontend/src/classes/Tabuleiro.ts` primeiro e confira com `git status`.

**Ordem sugerida:** faça as 11 mutações, anote os resultados na coluna "Resultado" e **só depois** escreva o teste de coluna acima de 2. Assim você vê com os próprios olhos a mutação 5 sobreviver e depois ser morta pelo teste novo.
