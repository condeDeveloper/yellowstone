// As tabelas do README. Cada funcao aqui e chamada pelo medidor e pelos testes
// de medidas: o numero que aparece no README e o numero que o teste prende.

import { yellowstone, fixos, ordemDosPrimos, padraoDosPrimos, paridade, fracaoAbaixo, razaoMaxima, menorAusente } from './yellowstone.js'
import { bruta, confere, impressao } from './juiz.js'

const cache = new Map()
export function termos (n) {
  if (!cache.has(n)) cache.set(n, yellowstone(n))
  return cache.get(n)
}

// A impressao dos 10.000 termos do arquivo b098550.txt da OEIS, tirada do
// arquivo e nao do gerador: [quantidade, soma, hash].
export const IMPRESSAO_OEIS = [10000, 54607994, 676271368]

export function oeis () {
  return { gerador: impressao(Array.from(termos(10000))), arquivo: IMPRESSAO_OEIS }
}

export function contraBruta (n) {
  const r = bruta(n)
  const y = termos(n)
  let primeira = 0
  for (let i = 0; i < n; i++) if (r[i] !== y[i]) { primeira = i + 1; break }
  return { n, primeira }
}

export function pelaDefinicao (n) {
  return confere(Array.from(termos(n)))
}

export function resumo (n) {
  const y = termos(n)
  const p = padraoDosPrimos(y)
  return {
    n,
    fixos: fixos(y),
    primos: ordemDosPrimos(y),
    padrao: { segue: p.segue, fora: p.fora, razaoMedia: Math.round(p.razaoMedia * 10000) / 10000 },
    paridade: paridade(y),
    ausente: menorAusente(y)
  }
}

export function perry (n) {
  const marcos = []
  for (let m = 1000; m <= n; m *= 10) marcos.push(m)
  return fracaoAbaixo(termos(n), marcos)
}

export function inclinacao (n) {
  const r = razaoMaxima(termos(n))
  return { maior: Math.round(r.maior * 10000) / 10000, onde: r.onde, maiorSlope: Math.round(r.maiorSlope * 1000) / 1000 }
}

// As "retas" do grafico: a(n)/n agrupado em faixas, com o que domina em cada
// uma (par, impar primo, impar composto).
export function faixas (n) {
  const y = termos(n)
  const cortes = [0, 0.7, 1.05, 1.3, 1.9, 2.9, 4.3, Infinity]
  const linhas = cortes.slice(0, -1).map((c, i) => ({ de: c, ate: cortes[i + 1], total: 0, pares: 0, primos: 0 }))
  const desde = Math.floor(n / 2)
  for (let i = desde; i < n; i++) {
    const r = y[i] / (i + 1)
    const l = linhas.find((x) => r >= x.de && r < x.ate)
    l.total++
    if (y[i] % 2 === 0) l.pares++
    else if (ehPrimoSimples(y[i])) l.primos++
  }
  return linhas
}

function ehPrimoSimples (m) {
  if (m < 2) return false
  if (m % 2 === 0) return m === 2
  for (let d = 3; d * d <= m; d += 2) if (m % d === 0) return false
  return true
}
