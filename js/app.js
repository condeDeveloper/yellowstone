// A pagina: so desenho e clique. Os termos vem de yellowstone.js, o mesmo
// arquivo que os testes varrem.

import { yellowstone, ehPrimoRapido } from './yellowstone.js'

const tela = document.getElementById('grafico')
const ctx = tela.getContext('2d')
const elN = document.getElementById('quantos')
const elInfo = document.getElementById('info')
const elPrimo = document.getElementById('primo')
const elTrecho = document.getElementById('trecho')

const TODOS = yellowstone(100000)
let N = Number(elN.value)
const COR = { primo: '#e0b64a', par: '#4ec9a8', impar: '#d4536f' }
const classe = (v) => (v % 2 === 0 ? 'par' : ehPrimoRapido(v) ? 'primo' : 'impar')

let escala = null

function desenha () {
  N = Number(elN.value)
  const w = tela.clientWidth || 800
  const h = Math.round(w * 0.62)
  tela.width = w * devicePixelRatio
  tela.height = h * devicePixelRatio
  tela.style.height = h + 'px'
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
  ctx.fillStyle = '#0f0b17'
  ctx.fillRect(0, 0, w, h)
  let maior = 0
  for (let i = 0; i < N; i++) if (TODOS[i] > maior) maior = TODOS[i]
  const m = 28
  const sx = (w - m - 8) / N
  const sy = (h - m - 8) / maior
  escala = { m, sx, sy, h }
  ctx.strokeStyle = '#332a47'
  ctx.beginPath()
  ctx.moveTo(m, 8); ctx.lineTo(m, h - m); ctx.lineTo(w - 8, h - m)
  ctx.stroke()
  // a diagonal a(n) = n
  ctx.strokeStyle = 'rgba(167, 156, 190, 0.35)'
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.moveTo(m, h - m)
  ctx.lineTo(m + N * sx, h - m - Math.min(N, maior) * sy * (N <= maior ? 1 : maior / N))
  ctx.stroke()
  ctx.setLineDash([])
  const r = N <= 400 ? 2.6 : N <= 3000 ? 1.6 : 1
  for (let i = 0; i < N; i++) {
    ctx.fillStyle = COR[classe(TODOS[i])]
    const x = m + (i + 1) * sx
    const y = h - m - TODOS[i] * sy
    ctx.fillRect(x - r / 2, y - r / 2, r, r)
  }
  ctx.fillStyle = '#a79cbe'
  ctx.font = '12px system-ui'
  ctx.fillText(`n até ${N.toLocaleString('pt-BR')}`, w - 120, h - 10)
  ctx.fillText(`a(n) até ${maior.toLocaleString('pt-BR')}`, m + 6, 20)
}

tela.addEventListener('mousemove', (e) => {
  if (!escala) return
  const b = tela.getBoundingClientRect()
  const x = e.clientX - b.left
  const i = Math.round((x - escala.m) / escala.sx) - 1
  if (i < 0 || i >= N) return
  const v = TODOS[i]
  elInfo.textContent = `a(${(i + 1).toLocaleString('pt-BR')}) = ${v.toLocaleString('pt-BR')} (${classe(v) === 'par' ? 'par' : classe(v) === 'primo' ? 'primo' : 'ímpar composto'}), razão ${(v / (i + 1)).toFixed(2).replace('.', ',')}`
})

function trecho () {
  const p = Number(elPrimo.value)
  elTrecho.innerHTML = ''
  if (!(p >= 2) || !ehPrimoRapido(p)) { elTrecho.textContent = 'Digite um primo.'; return }
  const i = TODOS.indexOf(p)
  if (i < 0) { elTrecho.textContent = `O ${p} não aparece nos 100.000 primeiros termos.`; return }
  const de = Math.max(0, i - 5)
  const ate = Math.min(TODOS.length - 1, i + 2)
  for (let k = de; k <= ate; k++) {
    const s = document.createElement('span')
    const v = TODOS[k]
    s.className = 'termo ' + classe(v) + (k === i ? ' alvo' : '') + (k === i - 2 && v === 2 * p ? ' dobro' : '')
    s.innerHTML = `<small>a(${k + 1})</small>${v.toLocaleString('pt-BR')}`
    elTrecho.appendChild(s)
  }
  const ok = i >= 4 && TODOS[i - 2] === 2 * p && TODOS[i - 4] % 2 === 0
  const nota = document.createElement('p')
  nota.className = 'fraco'
  nota.textContent = ok
    ? `Padrão 2b, x, 2p, y, p: o ${p} chega dois termos depois do ${2 * p}, que chega dois depois de um par. Posição ${i + 1}, ${((i - 3) / p).toFixed(2).replace('.', ',')} vezes o primo.`
    : `O ${p} é uma das dez exceções ao padrão, todas até 97.`
  elTrecho.appendChild(nota)
}

elN.addEventListener('change', desenha)
elPrimo.addEventListener('change', trecho)
document.getElementById('ver').addEventListener('click', trecho)
window.addEventListener('resize', desenha)
desenha()
trecho()
