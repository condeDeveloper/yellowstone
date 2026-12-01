// A permutacao de Yellowstone (OEIS A098550).
//
// a(1) = 1, a(2) = 2, a(3) = 3. Depois, a(n) e o menor numero ainda nao usado
// que tem fator comum com a(n-2) e nenhum com a(n-1).
//
// O jeito direto testa todo numero a partir do menor livre. Aqui o candidato
// vem dos primos de a(n-2): para cada primo p que divide a(n-2), o menor
// multiplo de p ainda livre e primo com a(n-1). O menor desses e a(n). Cada
// primo guarda um ponteiro para o seu menor multiplo livre, e o ponteiro so
// anda para frente.

export function mdc (a, b) {
  while (b) { const t = a % b; a = b; b = t }
  return a
}

// Primos ate n, por crivo.
export function primosAte (n) {
  const c = new Uint8Array(n + 1)
  const p = []
  for (let i = 2; i <= n; i++) {
    if (c[i]) continue
    p.push(i)
    for (let j = i * i; j <= n; j += i) c[j] = 1
  }
  return p
}

// Os primos distintos de m, por tentativa com a lista de primos.
function fatoresDistintos (m, primos) {
  const fs = []
  for (const p of primos) {
    if (p * p > m) break
    if (m % p === 0) {
      fs.push(p)
      while (m % p === 0) m /= p
    }
  }
  if (m > 1) fs.push(m)
  return fs
}

// Os n primeiros termos. Devolve um Float64Array com a[0] = a(1).
//
// Cada primo p tem uma uniao-busca sobre os multiplicadores k: acha(p, k) e o
// menor k' >= k com k'p ainda livre. Usar o valor v liga v/p a v/p + 1 em
// todo primo p de v. Sem isso, o menor multiplo livre de p fica parado num
// valor que ainda nao pode entrar (o 2P de um primo P que vai demorar) e a
// busca repassa todos os usados dali para frente, a cada termo.
export function yellowstone (n) {
  const a = new Float64Array(n)
  const uf = new Map() // primo -> Int32Array de pais
  let primos = primosAte(Math.max(100, Math.ceil(Math.sqrt(n * 64))))
  const garante = (p, k) => {
    let par = uf.get(p)
    if (!par || par.length <= k + 1) {
      let t = par ? par.length : 16
      while (t <= k + 1) t *= 2
      const novo = new Int32Array(t)
      const de = par ? par.length : 0
      if (par) novo.set(par)
      for (let i = de; i < t; i++) novo[i] = i
      uf.set(p, novo)
      par = novo
    }
    return par
  }
  const acha = (p, k) => {
    const par = garante(p, k)
    while (par[k] !== k) {
      const avo = par[par[k]]
      par[k] = avo
      k = avo
      if (k + 1 >= par.length) return acha(p, k)
    }
    return k
  }
  // E cada primo tem DUAS estruturas, uma para os multiplos pares e outra para
  // os impares. Quando a(n-1) e par, nenhum multiplo par serve, e eles sao
  // justamente os que sobram livres aos montes entre a fronteira dos pares e a
  // dos impares: varrer os dois juntos voltava a ser quadratico.
  //   chave 2p:     valores pares de p impar, k = 2j (j >= 1)
  //   chave 2p + 1: valores impares de p impar, k = 2j + 1 (j >= 0)
  //   chave 4:      os pares de 2, k = j (j >= 1)
  const usa = (v) => {
    for (const p of fatoresDistintos(v, primos)) {
      const k = v / p
      let chave, j
      if (p === 2) { chave = 4; j = k } else if (k % 2 === 1) { chave = 2 * p + 1; j = (k - 1) / 2 } else { chave = 2 * p; j = k / 2 }
      const par = garante(chave, j)
      par[j] = j + 1
    }
  }
  for (let i = 0; i < Math.min(n, 3); i++) { a[i] = i + 1; usa(i + 1) }
  for (let i = 3; i < n; i++) {
    const antes = a[i - 2]
    const ultimo = a[i - 1]
    if (primos[primos.length - 1] ** 2 < antes * 4) primos = primosAte(Math.ceil(Math.sqrt(antes * 16)))
    let melhor = Infinity
    const procura = (chave, j0, valor) => {
      // o menor multiplo livre desta estrutura que tambem e primo com o ultimo
      let j = acha(chave, j0)
      while (valor(j) < melhor && mdc(valor(j), ultimo) !== 1) j = acha(chave, j + 1)
      if (valor(j) < melhor) melhor = valor(j)
    }
    for (const p of fatoresDistintos(antes, primos)) {
      if (p === 2) { procura(4, 1, (j) => 2 * j); continue }
      procura(2 * p + 1, 0, (j) => (2 * j + 1) * p)
      if (ultimo % 2 === 1) procura(2 * p, 1, (j) => 2 * j * p)
    }
    a[i] = melhor
    usa(melhor)
  }
  return a
}

export function ehPrimo (m) {
  if (m < 2) return false
  if (m % 2 === 0) return m === 2
  for (let d = 3; d * d <= m; d += 2) if (m % d === 0) return false
  return true
}

// Os pontos fixos: a(n) = n.
export function fixos (a) {
  const r = []
  for (let i = 0; i < a.length; i++) if (a[i] === i + 1) r.push(i + 1)
  return r
}

// Os primos aparecem em ordem crescente? Devolve quantos primos apareceram,
// o maior e a primeira inversao (ou null).
export function ordemDosPrimos (a) {
  let ultimo = 0
  let quantos = 0
  let inversao = null
  for (let i = 0; i < a.length; i++) {
    const v = a[i]
    if (v > 1 && ehPrimoRapido(v)) {
      quantos++
      if (v < ultimo && !inversao) inversao = { n: i + 1, primo: v, depoisDe: ultimo }
      if (v > ultimo) ultimo = v
    }
  }
  return { quantos, maior: ultimo, inversao }
}

let crivoCache = null
function ehPrimoRapido (v) {
  if (!crivoCache || v >= crivoCache.length) {
    const lim = Math.max(1024, v * 2)
    crivoCache = new Uint8Array(lim + 1)
    crivoCache[0] = crivoCache[1] = 1
    for (let i = 2; i * i <= lim; i++) {
      if (!crivoCache[i]) for (let j = i * i; j <= lim; j += i) crivoCache[j] = 1
    }
  }
  return crivoCache[v] === 0
}
export { ehPrimoRapido }

// A conjectura 5 de Sloane: para p > 97, a primeira vez que p aparece e no
// padrao a(n) = 2b, a(n+2) = 2p, a(n+4) = p. Confere TODO primo que apareceu,
// e devolve os que nao seguem o padrao, mais a razao n/p media dos que seguem.
export function padraoDosPrimos (a) {
  const fora = []
  let segue = 0
  let somaRazao = 0
  for (let i = 0; i < a.length; i++) {
    const p = a[i]
    if (p < 5 || !ehPrimoRapido(p)) continue
    const ok = i >= 4 && a[i - 2] === 2 * p && a[i - 4] % 2 === 0
    if (ok) {
      segue++
      somaRazao += (i - 3) / p // n e a posicao do 2b, contada a partir de 1
    } else fora.push(p)
  }
  return { segue, fora, razaoMedia: segue ? somaRazao / segue : 0 }
}

// Paridade: os termos alternam par e impar, exceto em volta de cada primo,
// no trecho 2p, x, p, y, qp. Ali x e p sao impares e vizinhos: a alternancia
// quebra exatamente uma vez, no proprio primo. Conta as quebras, quantas caem
// num primo e a ultima que nao cai.
export function paridade (a) {
  let quebras = 0
  let noPrimo = 0
  let ultimaFora = 0
  let primosSemQuebra = 0
  for (let i = 1; i < a.length; i++) {
    const quebra = a[i] % 2 === a[i - 1] % 2
    const primo = a[i] > 3 && ehPrimoRapido(a[i])
    if (quebra) {
      quebras++
      if (primo) noPrimo++
      else ultimaFora = i + 1
    } else if (primo) primosSemQuebra++
  }
  return { quebras, noPrimo, ultimaFora, primosSemQuebra }
}

// A conjectura 6 de Perry: a fracao dos k <= n com a(k) <= k tende a 1/2.
export function fracaoAbaixo (a, marcos) {
  const r = []
  let c = 0
  let m = 0
  for (let i = 0; i < a.length; i++) {
    if (a[i] <= i + 1) c++
    if (i + 1 === marcos[m]) { r.push({ n: i + 1, abaixo: c }); m++ }
  }
  return r
}

// A conjectura 7 de Sloane: a(n)/n <= (pi/2) log n. Devolve o maior valor de
// a(n) / (n log n) depois de n = 2 e onde ele cai.
export function razaoMaxima (a, desde = 100) {
  let maior = 0
  let onde = 0
  let maiorSlope = 0
  for (let i = desde - 1; i < a.length; i++) {
    const n = i + 1
    const r = a[i] / (n * Math.log(n))
    if (r > maior) { maior = r; onde = n }
    if (a[i] / n > maiorSlope) maiorSlope = a[i] / n
  }
  return { maior, onde, limite: Math.PI / 2, maiorSlope }
}

// O menor numero ainda nao usado depois de n termos: o atraso da permutacao.
export function menorAusente (a) {
  const visto = new Uint8Array(a.length * 8 + 10)
  for (const v of a) if (v < visto.length) visto[v] = 1
  let m = 1
  while (visto[m]) m++
  return m
}
