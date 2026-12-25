import './shell'
import './di.css'
import { $, $$, calm, cl, io } from './dom'
import { cutting, holdFor } from './slate'
import { Look, scopeHTML, setScope, toggleScope, tween } from './look'
import { SERIES, barcode, gripHTML, key, tintGrip } from './di-shots'
import { mountFilm } from './di-film'
import { mountWall } from './di-wall'
import { LB, film as filmOf, filmWall } from './viewer'

const total = SERIES.reduce((a, f) => a + f.n, 0)
const lead = (i) => key(SERIES[i].id, SERIES[i].lead - 1)

/* ── hero: log on the left, the grade on the right. The line waits in the middle and follows the pointer. ── */
const hero = $('.hero')
$('.hs').innerHTML = scopeHTML()
const H = new Look($('.hc'), $('.hs .wv'), $('.hs .vc'))
const names = $('.names')
names.innerHTML = SERIES.map(
  (f, i) =>
    `<li><a href="#${f.id}"><span class="th"><img src="media/di/${lead(i)}-t.webp" alt=""></span><b>${f.name}</b><span>${f.n} shots</span></a></li>`,
).join('')
const tiles = $$('a', names)
const line = $('.hw')
line.insertAdjacentHTML('beforeend', gripHTML)
let on = -1
let job = 0
let auto = true
async function show(i) {
  if (i === on) return
  on = i
  const my = ++job
  tiles.forEach((a, j) => a.classList.toggle('on', j === i))
  tintGrip(line, lead(i))
  if (!H.ok) return (hero.style.backgroundImage = `url(media/di/${lead(i)}-g.webp)`)
  const p = await H.load(lead(i))
  if (my !== job) return
  if (H.b && H.lx > 0.5) H.set({ a: H.b, b: null, lx: 0 })
  H.set({ mode: 1, dA: 1, dB: 1 })
  if (!H.a) H.set({ a: p })
  else {
    H.set({ b: p })
    if (!(await tween('hx', 800, io, (t) => H.set({ lx: t })))) return
    H.set({ a: p, b: null, lx: 0 })
  }
  H.load(lead((i + 1) % SERIES.length))
}
tiles.forEach((a, i) => {
  const pick = () => {
    auto = false
    show(i)
  }
  a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && pick())
  a.addEventListener('focus', pick)
  a.addEventListener('click', (e) => {
    e.preventDefault()
    goFilm(i)
  })
})
// the line stops above the film index, so it never crosses a name
new ResizeObserver(() => (line.style.bottom = $('.hin').offsetHeight + 14 + 'px')).observe($('.hin'))
const MID = 0.5
let wipe = MID
let goal = MID
let wraf = 0
let held = false
const drawWipe = () => {
  H.set({ wipe: wipe <= 0.001 ? -1 : wipe })
  line.style.transform = `translateX(${wipe * 100}%)`
}
const chase = () => {
  wipe += (goal - wipe) * 0.14
  if (Math.abs(goal - wipe) < 0.0008) wipe = goal
  drawWipe()
  wraf = wipe !== goal ? requestAnimationFrame(chase) : 0
}
if (H.ok) drawWipe()
else line.hidden = true
const wipeTo = (x) => {
  goal = cl(x)
  if (H.ok && !wraf) wraf = requestAnimationFrame(chase)
}
if (!calm) {
  const rest = () => {
    held = false
    wipeTo(MID)
  }
  const track = (e) => {
    if (e.pointerType !== 'mouse' && !e.buttons) return
    held = !e.target.closest('.names,.scp,.nav')
    wipeTo(held ? e.clientX / innerWidth : MID)
  }
  hero.addEventListener('pointerdown', track)
  hero.addEventListener('pointermove', track)
  for (const n of ['pointerleave', 'pointercancel']) hero.addEventListener(n, rest)
  hero.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && rest())
  let seen = true
  new IntersectionObserver((q) => (seen = q[0].isIntersecting)).observe(hero)
  let count = 0
  setInterval(
    () => auto && seen && !held && !window.covered && !document.hidden && count++ < 4 && show((on + 1) % SERIES.length),
    7000,
  )
}

/* ── the films, each in the colour of its own world ───────────────────── */
const tabs = $('.films')
tabs.innerHTML =
  '<div class="in">' +
  SERIES.map((f) => `<a href="#${f.id}" style="--code:${barcode(f)}">${f.name}<span>${f.n}</span></a>`).join('') +
  '</div>'
$('.amb').innerHTML = SERIES.map((f) => `<i style="background:${f.tint}"></i>`).join('')
const amb = $$('.amb i')
const API = SERIES.map((f, i) => mountFilm($('.reel'), f, !i))
setScope()

const goFilm = (i) => API[i].el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
const current = () => {
  let k = 0
  API.forEach((a, i) => a.el.getBoundingClientRect().top < innerHeight * 0.45 && (k = i))
  return k
}
const links = $$('a', tabs)
const inHero = () => hero.getBoundingClientRect().bottom > innerHeight * 0.5
const pastFilms = () => $('.reel').getBoundingClientRect().bottom < innerHeight * 0.4
let mark = ''
function follow() {
  const k = current()
  const world = inHero() || pastFilms() ? -1 : k
  const now = k + '/' + world
  if (now === mark) return
  mark = now
  links.forEach((a, i) => a.classList.toggle('on', i === k))
  amb.forEach((a, i) => a.classList.toggle('on', i === world))
  const q = $('.in', tabs)
  if (q.scrollWidth > q.clientWidth) q.scrollTo({ left: links[k].offsetLeft - 60, behavior: calm ? 'auto' : 'smooth' })
}
links.forEach((a, i) =>
  a.addEventListener('click', (e) => {
    e.preventDefault()
    goFilm(i)
  }),
)
addEventListener('scroll', follow, { passive: true })
follow()

/* ── every shot at once, then the other films he graded ───────────────── */
$('.all .sub').textContent = `${total} shots in log. Carry the grade across them, or pick one to open it.`
mountWall($('.wall'), (fi, i) => {
  API[fi].init(i)
  API[fi].shot(i)
  goFilm(fi)
})
filmWall(
  $('.graded .rows'),
  ['Kasar Na Chhodna', 'Stratosphere', 'Communicate', 'Door Ja', 'Paywat', 'Good News'].map(filmOf),
  true,
)

/* ── keys ─────────────────────────────────────────────────────────────── */
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || cutting || LB.open) return
  const k = e.key.toLowerCase()
  if (k === 's' && !e.repeat) return toggleScope()
  if (inHero() || pastFilms()) return
  const film = API[current()]
  if (k === 'l') film.log(true)
  else if (k === 'f' && !e.repeat) film.full()
  else if ((k === 'arrowright' || k === 'arrowleft') && e.target.type !== 'range') {
    e.preventDefault()
    film.by(k === 'arrowright' ? 1 : -1)
  }
})
const release = () => API.forEach((a) => a.log(false))
addEventListener('keyup', (e) => e.key.toLowerCase() === 'l' && release())
addEventListener('blur', release)

/* ── arriving: from the card (the same frame carries over), or from a link to one shot ── */
const m = window.START.match(/^#(in-)?(supaari|madhupyaala|paro|sunona)(?:-(\d+))?$/)
const fi = m ? SERIES.findIndex((f) => f.id === m[2]) : 0
if (H.ok) holdFor(H.load(lead(fi)))
show(fi)
if (m && !m[1]) {
  API[fi].init(cl((+m[3] || 1) - 1, 0, SERIES[fi].n - 1))
  requestAnimationFrame(() => API[fi].el.scrollIntoView({ behavior: 'instant' }))
}

/* the next pictures anyone is likely to open are fetched while the page is idle */
addEventListener('load', () =>
  setTimeout(
    () =>
      SERIES.forEach((f, i) =>
        [key(f.id, 0) + '-l', key(f.id, 0) + '-g', lead(i) + '-ls', lead(i) + '-gs'].forEach(
          (n) => (new Image().src = `media/di/${n}.webp`),
        ),
      ),
    900,
  ),
)
