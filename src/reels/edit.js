import './shell'
import './edit.css'
import { $, $$, calm, cl, io, mix } from './dom'
import './slate'
import { LB, PLAY, asFilm, big, busyKeys, film, openLB, see, small, sub, svg, swap } from './viewer'

/* The timeline runs under a fixed playhead. Whatever clip is under it is the picture in the monitor, and it cuts, because this is the edit page. */
const T = [
    'Supaari',
    'Raat Ko Jaagoon',
    'The Golden Cage',
    'Question Mark',
    'Dil-e-Nadaan',
    'Toyota Fortuner Legender',
    'Anjaan',
    'Kahaani',
    'Just Endure',
    'Bahr',
    'Iss Holi Bura Manenge',
    'Bekarar Karke Hume',
    'I Got The Keys',
    'Routine Coffee',
  ].map(film),
  N = T.length,
  TRK = { narrative: 0, commercial: 1, 'music-video': 2 },
  SEC = 3.4
const lane = $('.lane'),
  tl = $('.tl'),
  scr = $('.scr')
lane.innerHTML =
  '<div class="ruler"></div>' +
  T.map(
    (f) =>
      `<button type="button" class="clip" tabindex="-1"><img src="${small(f)}" alt=""><span>${f.t}</span></button>`,
  ).join('')
scr.innerHTML = T.map((f, i) => `<img src="${big(f)}" alt=""${i > 2 ? ' loading="lazy"' : ''}>`).join('')
$('.go').innerHTML = PLAY + 'Play film'
$('.pv').innerHTML = svg('prev')
$('.nxt').innerHTML = svg('next')
$('.rl').innerHTML = svg('prev')
$('.rr').innerHTML = svg('next')
const clips = $$('.clip'),
  im = $$('.scr img'),
  items = T.map((f) => asFilm(f, () => scr)),
  pp = $('.pp')
let W = 200,
  pos = 0.12,
  vel = 0,
  on = -1,
  run = !calm,
  drag = null,
  goal = null,
  vis = true
const mod = (a, n) => ((a % n) + n) % n,
  icon = () => {
    pp.innerHTML = run
      ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10M13 5v10"/></svg>'
      : '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4.5v11l8-5.5z"/></svg>'
    pp.setAttribute('aria-label', run ? 'Pause the timeline' : 'Run the timeline')
  }
function size() {
  W = Math.max(innerWidth > 900 ? 200 : 168, innerWidth / (N - 3))
  tl.style.setProperty('--w', W + 'px')
  const th = innerWidth > 900 ? 58 : 72
  clips.forEach((c, i) => {
    c.style.width = W - 4 + 'px'
    c.style.top = 24 + TRK[T[i].c] * (th + 1) + 4 + 'px'
  })
}
function draw() {
  const p = mod(pos, N),
    k = Math.floor(p)
  clips.forEach((c, i) => {
    const x = mod(i - p + N / 2, N) - N / 2
    c.style.transform = `translateX(${x * W + 2}px)`
  })
  $('.ruler').style.transform = `translateX(${-mod(pos, 1) * W}px)`
  if (k !== on) {
    on = k
    im.forEach((e, i) => (e.style.visibility = i === k ? 'visible' : ''))
    im[(k + 1) % N].loading = 'eager'
    clips.forEach((c, i) => c.classList.toggle('on', i === k))
    swap($('.nt'), T[k].t)
    swap($('.ns'), sub(T[k]))
    scr.setAttribute('aria-label', `Open ${T[k].t}`)
  }
  if (!calm) im[k].style.transform = `scale(${1 + 0.045 * (p - k)})`
  const f = Math.floor(p * SEC * 24),
    q = (n) => String(n).padStart(2, '0')
  $('.tcx').textContent = `01:00:${q(Math.floor(f / 24))}:${q(f % 24)}`
}
const to = (i) => {
    let d = mod(i + 0.08 - pos, N)
    if (d > N / 2) d -= N
    goal = { a: pos, b: pos + d, t: 0, ms: Math.min(1100, 460 + Math.abs(d) * 90) }
  },
  stepc = (d) => to(mod((goal ? Math.floor(goal.b) : Math.floor(pos)) + d, N))
let L0 = 0
requestAnimationFrame(function f(n) {
  const d = Math.min(0.05, (n - L0) / 1000)
  L0 = n
  if (vis && !window.covered && !LB.open) {
    if (goal) {
      goal.t += d * 1000
      const k = cl(goal.t / goal.ms)
      pos = mix(goal.a, goal.b, calm ? 1 : io(k))
      if (k >= 1 || calm) goal = null
    } else if (!drag) {
      pos += vel * d
      vel *= Math.exp(-d * 3.2)
      if (run && Math.abs(vel) < 0.5) pos += d / SEC
    }
    draw()
  }
  requestAnimationFrame(f)
})
new IntersectionObserver((q) => (vis = q[0].isIntersecting)).observe($('.suite'))
tl.addEventListener('pointerdown', (e) => {
  if (e.button) return
  drag = { x: e.clientX, p: pos, m: 0, l: e.clientX, t: performance.now(), el: e.target.closest('.clip') }
  goal = null
  vel = 0
  tl.setPointerCapture(e.pointerId)
})
tl.addEventListener('pointermove', (e) => {
  if (!drag) return
  const dx = e.clientX - drag.x
  drag.m = Math.max(drag.m, Math.abs(dx))
  pos = drag.p - dx / W
  const n = performance.now()
  if (n - drag.t > 8) {
    vel = mix(vel, -(e.clientX - drag.l) / W / ((n - drag.t) / 1000), 0.4)
    drag.l = e.clientX
    drag.t = n
  }
  tl.classList.toggle('drag', drag.m > 4)
})
const end = (e) => {
  if (!drag) return
  const g = drag
  drag = null
  tl.classList.remove('drag')
  if (g.m < 5) {
    vel = 0
    if (g.el && e.type === 'pointerup') {
      const i = clips.indexOf(g.el)
      i === on ? openLB(items, i) : to(i)
    }
  } else {
    if (performance.now() - g.t > 80 || calm) vel = 0
    vel = cl(vel, -14, 14)
  }
}
tl.addEventListener('pointerup', end)
tl.addEventListener('pointercancel', end)
tl.addEventListener(
  'wheel',
  (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault()
      goal = null
      pos += e.deltaX / W
    }
  },
  { passive: false },
)
$('.go').onclick = scr.onclick = () => openLB(items, on)
$('.pv').onclick = () => stepc(-1)
$('.nxt').onclick = () => stepc(1)
pp.onclick = () => {
  run = !run
  icon()
}
addEventListener('keydown', (e) => {
  if (busyKeys(e) || !vis) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    stepc(e.key === 'ArrowRight' ? 1 : -1)
  } else if (e.key === 'k' || e.key === 'K') pp.click()
})
addEventListener('resize', () => {
  size()
  draw()
})
icon()
size()
draw()
/* reels */
const RS = [
    'Oregon Honey',
    'July Coffee Beans',
    'July, The Coffee',
    "Nature's Basket",
    'Coffee Bar 2',
    'July Poster',
    'Al Fresco',
    'Coffee Bar 1',
  ].map(film),
  rls = $('.rls')
rls.innerHTML = RS.map(
  (f, i) =>
    `<button type="button" class="cell" style="--ar:${f.ar};--k:${i}"><span class="im"><img src="${big(f)}" alt="" loading="lazy"></span><b>${f.t}</b></button>`,
).join('')
see([rls])
const rc = $$('.cell', rls),
  ri = RS.map((f, i) => asFilm(f, () => $('.im', rc[i])))
rc.forEach((c, i) => (c.onclick = () => openLB(ri, i)))
const roll = (d) => rls.scrollBy({ left: d * Math.max(260, innerWidth * 0.6), behavior: calm ? 'auto' : 'smooth' }),
  ends = () => {
    $('.rl').disabled = rls.scrollLeft < 4
    $('.rr').disabled = rls.scrollLeft > rls.scrollWidth - rls.clientWidth - 4
    $$('.rl,.rr').forEach((b) => (b.style.opacity = b.disabled ? 0.35 : 1))
  }
$('.rl').onclick = () => roll(-1)
$('.rr').onclick = () => roll(1)
rls.addEventListener('scroll', ends, { passive: true })
addEventListener('resize', ends)
ends()
