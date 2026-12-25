import './slate-font.css'
import './slate.css'
import { $, $$, calm, cl, frame, mix, smooth, wait } from './dom'
import { PAGES } from './routes'

/* ── the board itself ─────────────────────────────────────────────────── */
const screw = (x, y, a, r = 1.15) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><circle r="${r}" fill="#15100c" cx=".15" cy=".2"/><circle r="${r * 0.92}" fill="#b3a48e"/><path d="M${-r * 0.65} ${-r * 0.65}A${r * 0.92} ${r * 0.92} 0 0 1 ${r * 0.65} ${-r * 0.65}" fill="none" stroke="#efe6d4" stroke-width=".18" transform="rotate(${-a - 45})"/><path d="M${-r * 0.62} 0H${r * 0.62}" stroke="#2a211a" stroke-width=".32"/></g>`
const solid = (c, front = '') =>
  `<div class="box ${c}"><i class="tp"></i><i class="bo"></i><i class="le"></i><i class="ri"></i><i class="f"></i>${front}</div>`
const CHIPS = [
  '#ece8df',
  '#b5b1aa',
  '#7c7974',
  '#43403d',
  '#a3483a',
  '#c98a4b',
  '#d9b64c',
  '#5f8a4f',
  '#41799a',
  '#5d4a86',
]

document.body.insertAdjacentHTML(
  'beforeend',
  `<div class="shut" aria-hidden="true"><span class="blade bt"></span><span class="blade bb"></span><div class="rig">
<div class="half lo"><i class="cast"></i>${solid(
    'slab',
    `<div class="face">
<div class="rw"><div class="w2"><span>Prod.</span><b>TSG Studios</b></div><div><span>Date</span><b class="dt"></b></div></div>
<div class="rw"><div><span>Roll</span><b class="big rn"></b></div><div><span>Take</span><b class="big tk"></b></div><div><span>Fps</span><b class="big">24</b></div></div>
<div class="rw"><div><span>Title</span><strong class="st"></strong></div></div>
<div class="rw"><div class="tcw"><b class="tc">00:00:00:00</b></div><div class="chips">${CHIPS.map((c) => `<u style="background:${c}"></u>`).join('')}</div></div></div>`,
  )}
${solid('bar')}
<div class="hinge"><svg viewBox="0 0 13 21"><path d="M.9 2.3h7.6L12.4 7v7L8.5 18.9H.9z" fill="#120e0b" transform="translate(.35 .45)"/><path d="M.9 2.3h7.6L12.4 7v7L8.5 18.9H.9z" fill="#5d564e"/><path d="M1.05 18.8V2.45h7.4L12.25 7" fill="none" stroke="#b0a697" stroke-width=".25"/><path d="M12.3 7v7L8.5 18.8H1" fill="none" stroke="#332d28" stroke-width=".3"/>${screw(3, 4.7, 25)}${screw(8, 4.9, -40)}${screw(3, 16.4, 70)}${screw(8, 16.2, 10)}<circle cx="5.2" cy="10.7" r="2.3" fill="#2b2520"/><circle cx="5" cy="10.5" r="2.05" fill="#d0a262"/><path d="M3.4 9.4A2 2 0 0 1 6.3 9" fill="none" stroke="#f6dfb4" stroke-width=".28"/><path d="M5 9.3l1.05.6v1.2L5 11.7l-1.05-.6V9.9z" fill="#5a3d1c"/></svg></div></div>
<div class="half up">${solid('stick')}</div></div></div>`,
)

const root = document.documentElement
const SH = $('.shut')
const [TB, BB, RG, LO, UP, SK] = ['.bt', '.bb', '.rig', '.half.lo', '.half.up', '.stick'].map((s) => $(s, SH))
const text = (s, v) => ($(s, SH).textContent = v)

/* ── motion ───────────────────────────────────────────────────────────────
   Written as functions of time, then sampled into keyframes, so it plays on
   the compositor and stays smooth while a page is loading. Every move starts
   and ends at rest. */
const CLOSE = 700 // the frame shuts
const HIT = 1000 // the stick lands
const HOLD = 1340 // the board has settled
const OPEN = 980 // the frame opens on the new page

const play = (el, ms, f) => {
  const n = Math.ceil(ms / 8)
  el.getAnimations().forEach((a) => a.cancel())
  return el.animate(
    Array.from({ length: n + 1 }, (_, i) => ({ transform: f((i / n) * ms) })),
    { duration: ms, easing: 'linear', fill: 'both' },
  )
}
// one soft dip when the stick lands, gone completely by the end of the hold
const dip = (t) => {
  const x = (t - HIT) / (HOLD - HIT)
  return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * Math.pow(x, 0.55)) * Math.pow(1 - x, 1.6)
}
const angle = (t) => {
  if (t < HIT - 170) return mix(-3, -20, smooth((t - 160) / (HIT - 330)))
  if (t < HIT) return -20 * (1 - Math.pow((t - HIT + 170) / 170, 2.2))
  const q = (t - HIT) / 150
  return q < 1 ? -1.5 * Math.sin(Math.PI * q) : 0
}
const size = () => {
  const s = getComputedStyle(SH)
  const probe = $('.probe', SH) || SH.appendChild(Object.assign(document.createElement('i'), { className: 'probe' }))
  return { u: probe.offsetWidth / 100, sy: TB.offsetHeight, H: parseFloat(s.height) }
}
const rise =
  ({ u, H }) =>
  (t) => {
    // eased at both ends: it leaves the bottom gently and settles gently
    const k = smooth(Math.pow(cl(t / 900), 0.74))
    return `translateY(${((1 - k) * H * 1.12 + dip(t) * u * 1.3).toFixed(2)}px) rotateX(${(mix(-40, -11, k) - dip(t) * 1.4).toFixed(3)}deg) rotateY(${mix(20, 0, smooth(cl(t / 1080))).toFixed(3)}deg)`
  }

/* ── what is written on it ────────────────────────────────────────────── */
const tc = () => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return [d.getHours(), d.getMinutes(), d.getSeconds(), Math.floor(d.getMilliseconds() * 0.024)].map(p).join(':')
}
const store = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(sessionStorage.getItem(k))
    sessionStorage.setItem(k, JSON.stringify(v))
  } catch {
    return null
  }
}
const write = (o) => {
  text('.st', o.name)
  text('.rn', o.no)
  text('.tk', o.take)
  text('.dt', new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }))
  text('.tc', o.tc)
}

/* ── closing ──────────────────────────────────────────────────────────── */
export let cutting = false
const rest = () => [TB, BB, RG, LO, UP, SK].forEach((e) => e.getAnimations().forEach((a) => a.cancel()))

const primed = async (n) => {
  SH.classList.add('warm', 'prime')
  for (let i = 0; i < n; i++) await frame()
}

/** Clap the slate shut, then run `swap` (a page change) while it covers the screen. */
export async function slateTo(name, no, swap) {
  if (cutting) return
  cutting = true
  if (calm) {
    swap()
    cutting = false
    return
  }
  const o = { name, no, take: (store('take') || 0) + 1, tc: tc() }
  store('take', o.take)
  write(o)
  SH.classList.remove('hit')
  // the new lettering is painted, unseen, before anything moves
  await primed(3)
  const d = size()
  const shut = (t) => 1 - smooth(t / CLOSE)
  const all = [
    play(TB, CLOSE, (t) => `translateY(${-(d.sy + 4) * shut(t)}px)`),
    play(BB, CLOSE, (t) => `translateY(${(d.H - d.sy + 4) * shut(t)}px)`),
    play(RG, HOLD, rise(d)),
    play(SK, HOLD, (t) => `rotate(${angle(t).toFixed(3)}deg)`),
  ]
  SH.classList.remove('prime')
  const clock = all[3]
  await Promise.all(all.map((a) => a.ready))
  await new Promise((done) => {
    let last = ''
    ;(function f() {
      const t = clock.currentTime || 0
      if (t > CLOSE) window.covered = true
      if (t >= HIT || clock.playState !== 'running') return SH.classList.add('hit'), done()
      const n = tc()
      if (n !== last) text('.tc', (o.tc = last = n))
      requestAnimationFrame(f)
    })()
  })
  store('slate', o)
  await clock.finished.catch(() => {})
  swap()
}

/* ── opening ──────────────────────────────────────────────────────────── */
const holds = []
/** Keep the slate closed until this is done (never longer than a moment). */
export const holdFor = (p) => holds.push(p)
let opened
/** Resolves when the slate starts to open, or at once if there was none. */
export const opening = new Promise((r) => (opened = r))

const loaded = new Promise((r) =>
  document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }),
)

// everything on the first screen is decoded, and the page has stopped working
async function settled() {
  await Promise.race([Promise.allSettled([loaded, document.fonts.ready, ...holds]), wait(2500)])
  const near = $$('img').filter((i) => {
    if (SH.contains(i) || !i.currentSrc) return false
    const r = i.getBoundingClientRect()
    return r.width && r.top < innerHeight && r.bottom > 0
  })
  await Promise.race([Promise.allSettled(near.map((i) => i.decode())), wait(1200)])
  // the first time a page is seen this session the graphics card has new work to prepare: let it finish out of sight
  const seen = store('seen') || []
  const page = document.body.dataset.slate
  const need = seen.includes(page) ? 40 : 520
  store('seen', [...new Set([...seen, page])])
  const from = await frame()
  let last = from
  let since = from
  while (last - from < 1500 && last - since < need) {
    const n = await frame()
    if (n - last > 22) since = n
    last = n
  }
}

/* the frame opens along the clap line: the stick leaves with the top, the board with the bottom */
async function open() {
  await settled()
  const d = size()
  const e = (t) => smooth(t / OPEN)
  window.covered = false
  opened()
  play(TB, OPEN, (t) => `translateY(${-(d.sy + 4) * e(t)}px)`)
  play(BB, OPEN, (t) => `translateY(${(d.H - d.sy + 4) * e(t)}px)`)
  play(SK, OPEN, (t) => `rotate(${-6 * smooth(t / OPEN)}deg)`)
  play(UP, OPEN, (t) => `translateY(${-(d.sy + d.u * 14) * e(t)}px)`)
  await play(LO, OPEN, (t) => `translateY(${(d.H - d.sy + d.u * 8) * e(t)}px)`).finished.catch(() => {})
  park()
}
// back under the screen, still painted, so the next clap starts from a finished picture
function park() {
  root.classList.remove('in')
  rest()
  SH.classList.add('warm')
  cutting = false
}

if (root.classList.contains('in')) {
  history.replaceState(null, '', location.pathname + location.search)
  if (calm) {
    root.classList.remove('in')
    opened()
  } else {
    window.covered = true
    write(store('slate') || { name: document.body.dataset.slate || 'TSG', no: 'A00', take: 1, tc: tc() })
    SH.classList.add('hit')
    // after the page's own scripts have had their turn
    setTimeout(open, 0)
  }
} else {
  opened()
  // paint it once, out of sight, when the page has nothing better to do
  if (!calm)
    (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(
      async () => {
        if (cutting) return
        await primed(12)
        if (!cutting) SH.classList.remove('prime')
      },
      { timeout: 4000 },
    )
}
addEventListener('pageshow', (e) => {
  if (!e.persisted) return
  window.covered = false
  park()
})

/* ── going places ─────────────────────────────────────────────────────── */
export const goPage = (i, frag = '') =>
  slateTo(PAGES[i].name, 'A0' + (i + 1), () => (location.href = `${PAGES[i].href}#in${frag}`))
export const goHome = () => slateTo('Home', 'A00', () => (location.href = './#in'))

// any link marked data-p goes through the slate (-1 is home)
const here = PAGES.findIndex((p) => p.name === document.body.dataset.slate)
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-p]')
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return
  e.preventDefault()
  const i = +a.dataset.p
  if (i === here && here >= 0) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
  else if (i < 0) goHome()
  else goPage(i)
})
