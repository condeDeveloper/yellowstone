// Os numeros do README presos. Se o codigo mudar e um numero mudar, quebra.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resumo, perry, inclinacao, faixas } from '../js/medidas.js'

const M = 1000000

test('um milhao de termos: os pontos fixos sao so os sete conhecidos', () => {
  assert.deepEqual(resumo(M).fixos, [1, 2, 3, 4, 12, 50, 86])
})

test('os 40.005 primos aparecem em ordem crescente', () => {
  assert.deepEqual(resumo(M).primos, { quantos: 40005, maior: 479971, inversao: null })
})

test('todo primo acima de 97 chega pelo padrao 2b, x, 2p, y, p', () => {
  const p = resumo(M).padrao
  assert.equal(p.segue, 39993)
  assert.deepEqual(p.fora, [5, 7, 13, 17, 23, 29, 41, 67, 83, 97])
  assert.equal(p.razaoMedia, 2.0925)
  assert.equal(resumo(10000).padrao.razaoMedia, 2.1417)
})

test('a paridade so quebra nos primos depois do termo 24', () => {
  assert.deepEqual(resumo(M).paridade, { quebras: 39995, noPrimo: 39994, ultimaFora: 24, primosSemQuebra: 9 })
})

test('o menor numero que ainda nao apareceu', () => {
  assert.equal(resumo(M).ausente, 480013)
  assert.equal(resumo(10000).ausente, 4691)
})

test('a fracao com a(k) <= k desce devagar para metade', () => {
  assert.deepEqual(perry(M).map((x) => x.abaixo), [541, 5313, 52448, 519999])
})

test('a(n) / (n ln n) nunca passa de 0,7748, longe de pi/2', () => {
  assert.deepEqual(inclinacao(M), { maior: 0.7748, onde: 31776, maiorSlope: 9.1 })
})

test('as faixas da segunda metade: primos embaixo, pares no meio, impares compostos em cima', () => {
  const f = faixas(M).map((l) => [l.total, l.pares, l.primos])
  assert.deepEqual(f, [
    [18832, 0, 18832], [240584, 240584, 0], [221752, 0, 0], [6042, 0, 0],
    [8617, 0, 0], [3414, 0, 0], [759, 0, 0]
  ])
})
