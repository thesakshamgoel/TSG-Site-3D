import './shell'
import './cinematography.css'
import { $, $$, calm, cl } from './dom'
import './slate'
import { PLAY, asFilm, big, busyKeys, film, filmWall, openLB, see, sub, swap } from './viewer'

/* Rack focus: scrolling pulls the current frame soft, swaps the film while everything is out of focus, and lands sharp on the next. */
const C = ['Bekarar Karke Hume', 'Supaari', 'Bahr', 'Raat Ko Jaagoon', 'Question Mark', 'Anjaan'].map(film),
  N = C.length,
  rack = $('.rack'),
  frs = $('.frs'),
  scale = $('.scale')
$('.go').innerHTML = PLAY + 'Play film'
frs.innerHTML = C.map(
  (f, i) =>
    `<div class="fr"><img src="${big(f)}" alt="Frame from ${f.t}"${i > 1 ? ' loading="lazy"' : ''}><img src="media/work/${f.k}-b.webp" alt=""></div>`,
).join('')
scale.innerHTML = C.map((f, i) => `<button type="button" style="left:calc(var(--s)*${i})">${f.t}</button>`).join('')
const fr = $$('.fr'),
  bt = $$('.scale button'),
  items = C.map((f) => asFilm(f, () => $('.frs')))
let S = 300,
  p = 0,
  on = -1
const size = () => {
    S = Math.min(320, Math.max(210, innerWidth * 0.24))
    rack.style.setProperty('--s', S + 'px')
    scale.style.setProperty('--s', S + 'px')
  },
  ss = (a, b, x) => {
    x = cl((x - a) / (b - a))
    return x * x * (3 - 2 * x)
  }
const target = () => cl(scrollY / (rack.offsetHeight - innerHeight)) * (N - 1),
  yOf = (i) => (i / (N - 1)) * (rack.offsetHeight - innerHeight),
  jump = (i) => scrollTo({ top: yOf(i), behavior: calm ? 'auto' : 'smooth' })
function draw() {
  const i = Math.min(N - 1, Math.floor(p)),
    t = p - i,
    k = t < 0.5 ? i : i + 1,
    s = t < 0.5 ? ss(0.24, 0.5, t) : 1 - ss(0.5, 0.76, t)
  fr.forEach((e, j) => {
    e.style.visibility = j === k ? 'visible' : ''
    if (j === k) {
      e.lastChild.style.opacity = s
      e.style.transform = `scale(${1.02 + 0.05 * s})`
    }
  })
  const q = i + ss(0.2, 0.8, t)
  scale.style.transform = `translateX(${-q * S}px)`
  if (k !== on) {
    on = k
    ;[k + 1, k - 1].forEach((j) => fr[j] && (fr[j].firstChild.loading = 'eager'))
    bt.forEach((b, j) => {
      b.classList.toggle('on', j === k)
      j === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')
    })
    swap($('.nt'), C[k].t)
    swap($('.ns'), sub(C[k]))
  }
}
let last = -1
requestAnimationFrame(function f() {
  if (!window.covered) {
    const g = target()
    p += (g - p) * (calm ? 1 : 0.13)
    if (Math.abs(g - p) < 0.0005) p = g
    if (p !== last) {
      draw()
      last = p
    }
  }
  requestAnimationFrame(f)
})
bt.forEach((b, i) => (b.onclick = () => jump(i)))
$('.go').onclick = () => openLB(items, on)
addEventListener('resize', () => {
  size()
  last = -1
})
addEventListener('keydown', (e) => {
  if (busyKeys(e) || scrollY > rack.offsetHeight - innerHeight * 0.6) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    jump(cl(Math.round(target()) + (e.key === 'ArrowRight' ? 1 : -1), 0, N - 1))
  }
})
size()
p = target()
draw()
const SU = Array.from({ length: 12 }, (_, i) => `supaari-${String(i + 1).padStart(2, '0')}`),
  sup = $('.sup')
sup.innerHTML = SU.map(
  (k, i) =>
    `<button type="button" class="cell" style="--ar:2.013;--k:${i % 4}" aria-label="Supaari, frame ${i + 1}"><span class="im mt"><img src="media/di/${k}-g.webp" alt="" loading="lazy"></span></button>`,
).join('')
const sc = $$('.cell', sup),
  si = SU.map((k, i) => ({
    src: `media/di/${k}-g.webp`,
    ar: 1920 / 954,
    t: 'Supaari',
    s: `Frame ${i + 1}`,
    el: () => $('.im', sc[i]),
  }))
see(sc)
sc.forEach((c, i) => (c.onclick = () => openLB(si, i)))
filmWall(
  $('.more'),
  [
    'Paywat',
    'For These Are Your Sins',
    'Pados',
    'The Golden Cage',
    'Dil-e-Nadaan',
    'The Mirror',
    'Charm of Cinematography',
    'Routine Coffee',
    'Parwah',
    'Toyota Fortuner Legender',
  ].map(film),
  true,
)
