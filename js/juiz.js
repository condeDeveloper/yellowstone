// O juiz. Nao importa nada de yellowstone.js.
//
// 1. Gera a sequencia do jeito mais burro: para cada termo, testa todo numero a
//    partir do menor livre, ate achar o primeiro que cumpre a regra.
// 2. Confere uma sequencia dada pela DEFINICAO: cada termo cumpre a regra e
//    nenhum numero menor ainda livre cumpria.
// 3. Tira uma impressao digital (quantidade, soma e um hash) para comparar com
//    o arquivo de termos da OEIS sem guardar o arquivo no repositorio.

function gcd (a, b) {
  while (b) { const t = a % b; a = b; b = t }
  return a
}

export function bruta (n) {
  const a = []
  const usado = new Set()
  let menorLivre = 1
  for (let i = 0; i < n; i++) {
    let v
    if (i < 3) v = i + 1
    else {
      v = menorLivre
      for (;;) {
        if (!usado.has(v) && gcd(v, a[i - 2]) > 1 && gcd(v, a[i - 1]) === 1) break
        v++
      }
    }
    a.push(v)
    usado.add(v)
    while (usado.has(menorLivre)) menorLivre++
  }
  return a
}

// Devolve o primeiro indice (contado de 1) que viola a definicao, ou 0.
export function confere (a) {
  const usado = new Set()
  for (let i = 0; i < a.length; i++) {
    const v = a[i]
    if (usado.has(v)) return i + 1
    if (i < 3) {
      if (v !== i + 1) return i + 1
    } else {
      if (!(gcd(v, a[i - 2]) > 1 && gcd(v, a[i - 1]) === 1)) return i + 1
      for (let w = 1; w < v; w++) {
        if (!usado.has(w) && gcd(w, a[i - 2]) > 1 && gcd(w, a[i - 1]) === 1) return i + 1
      }
    }
    usado.add(v)
  }
  return 0
}

// Impressao digital: [quantidade, soma, hash] com hash = h * 1000003 + x modulo
// 2^31 - 1. Cabe em Number sem perder nada: h < 2^31 e 2^31 * 1000003 < 2^53.
export function impressao (a) {
  const M = 2147483647
  let h = 0
  let s = 0
  for (const x of a) {
    h = (h * 1000003 + x) % M
    s += x
  }
  return [a.length, s, h]
}
