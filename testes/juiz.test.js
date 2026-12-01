// O gerador contra o juiz, que nao importa nada dele, e contra a OEIS.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contraBruta, pelaDefinicao, oeis, termos } from '../js/medidas.js'
import { confere, impressao } from '../js/juiz.js'

test('os 10.000 termos batem com o arquivo b098550.txt da OEIS', () => {
  const o = oeis()
  assert.deepEqual(o.gerador, o.arquivo)
})

test('o gerador bate com a busca burra nos 10.000 primeiros termos', () => {
  assert.equal(contraBruta(10000).primeira, 0)
})

test('os 3.000 primeiros termos cumprem a definicao, com minimalidade', () => {
  assert.equal(pelaDefinicao(3000), 0)
})

test('controle: o juiz acusa dois termos trocados e um termo repetido', () => {
  const a = Array.from(termos(300))
  const t = a.slice()
  ;[t[100], t[101]] = [t[101], t[100]]
  assert.equal(confere(t), 101)
  const r = a.slice()
  r[200] = r[150]
  assert.equal(confere(r), 201)
  const i = impressao(a)
  const outra = a.slice()
  outra[299]++
  assert.notDeepEqual(impressao(outra), i)
})
