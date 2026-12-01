// As regras: os primeiros termos a mao, a definicao termo a termo e as contas auxiliares.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { yellowstone, mdc, primosAte, ehPrimo, ehPrimoRapido, fixos, paridade, fracaoAbaixo, menorAusente } from '../js/yellowstone.js'

test('os primeiros termos, conferidos a mao contra a regra', () => {
  // 4: livre, divide com 2, primo com 3. 9: divide com 3, primo com 4 (o 6 divide com 4).
  assert.deepEqual(Array.from(yellowstone(12)), [1, 2, 3, 4, 9, 8, 15, 14, 5, 6, 25, 12])
})

test('cada termo divide fator com o de dois atras e nenhum com o de tras', () => {
  const a = yellowstone(3000)
  for (let i = 3; i < a.length; i++) {
    assert.ok(mdc(a[i], a[i - 2]) > 1, `n = ${i + 1}`)
    assert.equal(mdc(a[i], a[i - 1]), 1, `n = ${i + 1}`)
  }
})

test('nenhum numero se repete', () => {
  const a = yellowstone(20000)
  assert.equal(new Set(a).size, a.length)
})

test('o gerador de n termos e prefixo do de mais termos', () => {
  const a = yellowstone(500)
  const b = yellowstone(5000)
  assert.deepEqual(Array.from(a), Array.from(b.subarray(0, 500)))
})

test('contas auxiliares', () => {
  assert.equal(mdc(12, 18), 6)
  assert.equal(mdc(35, 64), 1)
  assert.deepEqual(primosAte(30), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29])
  for (let m = 0; m < 2000; m++) assert.equal(ehPrimoRapido(m), ehPrimo(m), `m = ${m}`)
})

test('pontos fixos, paridade e fracao em sequencias de brinquedo', () => {
  assert.deepEqual(fixos([1, 5, 3, 2]), [1, 3])
  // 1,2,3,4: alterna sempre
  assert.deepEqual(paridade([1, 2, 3, 4]), { quebras: 0, noPrimo: 0, ultimaFora: 0, primosSemQuebra: 0 })
  // 2,4,5: 2 e 4 quebram (4 nao e primo, n = 2); 4 e 5 alternam com 5 primo
  assert.deepEqual(paridade([2, 4, 5]), { quebras: 1, noPrimo: 0, ultimaFora: 2, primosSemQuebra: 1 })
  assert.deepEqual(fracaoAbaixo([1, 3, 2, 9], [2, 4]), [{ n: 2, abaixo: 1 }, { n: 4, abaixo: 2 }])
  assert.equal(menorAusente([1, 2, 4]), 3)
})
