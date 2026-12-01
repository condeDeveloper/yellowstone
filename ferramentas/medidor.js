#!/usr/bin/env node
// O medidor. Roda as tabelas e cospe os numeros que vao para o README.
//
//   node ferramentas/medidor.js            todas as tabelas
//   node ferramentas/medidor.js resumo     fixos, primos, padrao e paridade (10^4 e 10^6)
//   node ferramentas/medidor.js perry      a fracao com a(k) <= k
//   node ferramentas/medidor.js faixas     as retas do grafico
//   node ferramentas/medidor.js juiz       contra a OEIS, a busca burra e a definicao
//   node ferramentas/medidor.js tempo      o gerador em 10^5 e 10^6

import { resumo, perry, inclinacao, faixas, oeis, contraBruta, pelaDefinicao } from '../js/medidas.js'
import { yellowstone } from '../js/yellowstone.js'

const n = (x) => Number(x).toLocaleString('pt-BR')
const pc = (a, b) => (100 * a / b).toFixed(2).replace('.', ',') + '%'

function tResumo () {
  for (const N of [10000, 1000000]) {
    const r = resumo(N)
    console.log(`\n== os ${n(N)} primeiros termos ==`)
    console.log(`  pontos fixos: ${r.fixos.join(', ')}`)
    console.log(`  primos: ${n(r.primos.quantos)}, o maior ${n(r.primos.maior)}, inversao: ${r.primos.inversao ? JSON.stringify(r.primos.inversao) : 'nenhuma'}`)
    console.log(`  padrao 2b, x, 2p, y, p: ${n(r.padrao.segue)} seguem; fora: ${r.padrao.fora.join(', ')}; n/p medio ${String(r.padrao.razaoMedia).replace('.', ',')}`)
    console.log(`  paridade: ${n(r.paridade.quebras)} quebras, ${n(r.paridade.noPrimo)} num primo, a ultima fora de primo no termo ${r.paridade.ultimaFora}; ${r.paridade.primosSemQuebra} primos sem quebra`)
    console.log(`  menor numero ainda ausente: ${n(r.ausente)}`)
  }
}

function tPerry () {
  console.log('\n== a fracao dos k <= n com a(k) <= k ==')
  for (const x of perry(1000000)) console.log(`  n = ${n(x.n)}: ${n(x.abaixo)} (${pc(x.abaixo, x.n)})`)
  const i = inclinacao(1000000)
  console.log(`  maior a(n) / (n ln n) a partir de 100: ${String(i.maior).replace('.', ',')} em n = ${n(i.onde)} (pi/2 = 1,5708); maior a(n)/n: ${String(i.maiorSlope).replace('.', ',')}`)
}

function tFaixas () {
  console.log('\n== a(n)/n nos termos de 500.001 a 1.000.000 ==')
  for (const l of faixas(1000000)) {
    console.log(`  ${String(l.de).replace('.', ',')} a ${l.ate === Infinity ? 'mais' : String(l.ate).replace('.', ',')}: ${n(l.total)} termos, ${n(l.pares)} pares, ${n(l.primos)} primos, ${n(l.total - l.pares - l.primos)} impares compostos`)
  }
}

function tJuiz () {
  console.log('\n== o gerador contra o juiz ==')
  const o = oeis()
  console.log(`  OEIS b098550.txt, 10.000 termos: arquivo ${o.arquivo.join(' / ')}, gerador ${o.gerador.join(' / ')} -> ${o.gerador.join() === o.arquivo.join() ? 'iguais' : 'DIFERENTES'}`)
  for (const N of [10000, 20000]) {
    const c = contraBruta(N)
    console.log(`  busca burra, ${n(N)} termos: ${c.primeira === 0 ? 'iguais' : 'diferem no termo ' + c.primeira}`)
  }
  const d = pelaDefinicao(5000)
  console.log(`  pela definicao, com minimalidade, 5.000 termos: ${d === 0 ? 'todos cumprem' : 'falha no termo ' + d}`)
}

function tTempo () {
  console.log('\n== tempo do gerador ==')
  for (const N of [100000, 1000000]) {
    const t = Date.now()
    yellowstone(N)
    console.log(`  ${n(N)} termos: ${n(Date.now() - t)} ms`)
  }
}

const tabelas = { resumo: tResumo, perry: tPerry, faixas: tFaixas, juiz: tJuiz, tempo: tTempo }
const pedido = process.argv[2]
if (pedido) {
  if (!tabelas[pedido]) { console.error('tabela desconhecida: ' + pedido); process.exit(1) }
  tabelas[pedido]()
} else {
  for (const t of Object.values(tabelas)) t()
}
