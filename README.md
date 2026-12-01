# Permutação de Yellowstone

A permutação de Yellowstone (OEIS [A098550](https://oeis.org/A098550)) até um milhão de termos, com o gráfico navegável, em JavaScript puro, sem dependência nenhuma.

Comece com 1, 2, 3. Cada termo seguinte é o **menor número ainda não usado que divide algum fator com o termo de dois atrás e nenhum com o termo de trás**:

```
1, 2, 3, 4, 9, 8, 15, 14, 5, 6, 25, 12, 35, 16, 7, 10, 21, 20, 27, 22, ...
```

Applegate, Havermann, Selcoe, Shevelev, Sloane e Zumkeller provaram em 2015 que todo número aparece uma vez. O resto do comportamento são conjecturas, e este repositório mede quatro delas.

**Página:** <https://condedeveloper.github.io/yellowstone/>

---

## Os quatro achados

**1. Os primos chegam em ordem, e todo primo acima de 97 chega pelo mesmo trecho.** No primeiro milhão de termos aparecem **40.005 primos**, do 2 ao 479.971, sem nenhuma inversão. E **39.993** deles chegam por `2b, x, 2p, y, p`: um par, um ímpar, o dobro do primo, um par, o primo. As exceções são exatamente **5, 7, 13, 17, 23, 29, 41, 67, 83 e 97**, como Sloane conjecturou. A posição do `2b` dividida por `p` dá em média **2,1417** nos 10.000 primeiros termos e **2,0925** no milhão: o 2,14 da conjectura vai descendo.

**2. A paridade só quebra nos primos.** Do termo 24 em diante, a sequência alterna par e ímpar sem falhar, exceto exatamente uma vez perto de cada primo: no trecho `2p, x, p`, o `x` e o `p` são dois ímpares seguidos. São **39.995 quebras** no milhão, **39.994 num primo**; a que sobra é a do termo 24.

**3. As retas do gráfico são classes, sem exceção.** Nos termos de 500.001 a 1.000.000, todo termo com `a(n) < 0,7·n` é **primo** (18.832), todo termo entre `0,7·n` e `1,05·n` é **par** (240.584), e tudo acima de `1,05·n` é **ímpar composto**: outros **240.584**, exatamente o número dos pares. A igualdade vem do achado 2: fora dos primos a sequência alterna, e cada trecho de primo tem dois pares e dois ímpares compostos.

**4. Sete pontos fixos e uma conjectura folgada.** Só **1, 2, 3, 4, 12, 50 e 86** caem na própria posição no primeiro milhão. A fração dos `k ≤ n` com `a(k) ≤ k` desce devagar para a metade (conjectura de Perry): **54,10%** em mil, **53,13%** em dez mil, **52,45%** em cem mil, **52,00%** em um milhão. E `a(n)/(n ln n)` nunca passa de **0,7748** (no termo 31.776), menos da metade do `π/2` que Sloane conjecturou como teto.

---

## As tabelas

Todos os números abaixo saem de `node ferramentas/medidor.js` e estão presos em `testes/medidas.test.js`. Nenhum foi digitado à mão.

### Os primeiros 10.000 e 1.000.000 de termos

| | 10.000 termos | 1.000.000 de termos |
| --- | --- | --- |
| primos que apareceram | 633 | 40.005 |
| o maior deles | 4.679 | 479.971 |
| inversões na ordem dos primos | nenhuma | nenhuma |
| seguem o padrão `2b, x, 2p, y, p` | 621 | 39.993 |
| posição do `2b` sobre `p`, média | 2,1417 | 2,0925 |
| quebras de paridade | 623 | 39.995 |
| quebras num primo | 622 | 39.994 |
| menor número ainda ausente | 4.691 | 480.013 |

### As faixas de `a(n)/n`, termos de 500.001 a 1.000.000

| faixa | termos | pares | primos | ímpares compostos |
| --- | --- | --- | --- | --- |
| abaixo de 0,7 | 18.832 | 0 | 18.832 | 0 |
| 0,7 a 1,05 | 240.584 | 240.584 | 0 | 0 |
| 1,05 a 1,3 | 221.752 | 0 | 0 | 221.752 |
| 1,3 a 1,9 | 6.042 | 0 | 0 | 6.042 |
| 1,9 a 2,9 | 8.617 | 0 | 0 | 8.617 |
| 2,9 a 4,3 | 3.414 | 0 | 0 | 3.414 |
| acima de 4,3 | 759 | 0 | 0 | 759 |

O maior `a(n)/n` do primeiro milhão é 9,1.

### O gerador contra o juiz

| conferência | resultado |
| --- | --- |
| 10.000 termos contra o `b098550.txt` da OEIS (quantidade, soma, hash) | iguais |
| 20.000 termos contra a busca burra | iguais |
| 5.000 termos pela definição, com minimalidade | todos cumprem |
| controle: dois termos trocados, um repetido | acusados no termo exato |

---

## Como funciona

**O gerador** (`js/yellowstone.js`) não testa número por número. Os candidatos a `a(n)` são os múltiplos dos primos de `a(n-2)`, então para cada primo `p` de `a(n-2)` ele procura o menor múltiplo livre de `p` que seja primo com `a(n-1)`, e fica com o menor de todos. Cada primo guarda uma união-busca sobre os seus múltiplos: achar o menor múltiplo livre a partir de um ponto custa quase nada, e usar um número liga ele ao seguinte em todos os seus primos. E cada primo tem **duas** estruturas, uma para os múltiplos pares e outra para os ímpares (ver abaixo por quê).

**O juiz** (`js/juiz.js`) não importa nada do gerador. A busca burra testa todo número a partir do menor livre; a conferência pela definição olha, para cada termo, todos os números menores ainda livres e exige que nenhum cumpra a regra. A comparação com a OEIS é por impressão digital (quantidade, soma e um hash módulo 2³¹ − 1), tirada do arquivo `b098550.txt` e escrita no teste, para não guardar o arquivo no repositório.

---

## O que as medidas me corrigiram

- **O primeiro gerador era quadrático.** Cada primo guardava um ponteiro para o seu menor múltiplo livre, e o ponteiro só andava para frente. Cem mil termos levaram **14,6 s**. O ponteiro fica parado num número que ainda não pode entrar (o `2P` de um primo `P` que vai demorar) e a busca repassa todos os usados dali para frente, a cada termo.
- **A união-busca sozinha não resolveu: 16,7 s.** Pus contadores e vi que o custo estava em pular múltiplos livres que não eram primos com `a(n-1)`. Quando `a(n-1)` é par, nenhum múltiplo par serve, e eles são justamente os que sobram livres aos montes entre a fronteira dos pares (perto de `n`) e a dos ímpares (perto de `1,15·n`). Separar pares e ímpares levou os cem mil termos a **0,13 s** e o milhão a menos de 2 s.

---

## Como rodar

Precisa de Node 20 ou mais novo. Sem dependência nenhuma.

```bash
npm test                             # a suíte inteira (18 testes)
npm run medir                        # todas as tabelas
node ferramentas/medidor.js faixas   # uma tabela só
```

## Licença

MIT
