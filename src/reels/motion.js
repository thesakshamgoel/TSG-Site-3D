import './shell'
import './motion.css'
import { $, $$, calm, cl, soft } from './dom'
import './slate'
import { busyKeys, swap } from './viewer'

const M = [
    ['proview-launch', 'ProView Launch', '#1c120a'],
    ['proview-saas', 'ProView SaaS', '#07101f'],
    ['shakeslip', 'Shakeslip', '#0c0e14'],
    ['shakeslip-launch', 'Shakeslip Launch', '#06131a'],
  ],
  vids = $('.vids'),
  lst = $('.lst'),
  D = 30
$('.amb').innerHTML = M.map((m) => `<i style="background:${m[2]}"></i>`).join('')
vids.innerHTML = M.map(
  (m, i) =>
    `<video src="media/reel/${m[0]}.mp4" poster="media/reel/${m[0]}.webp" muted loop playsinline preload="${i ? 'metadata' : 'auto'}" aria-label="${m[1]}"></video>`,
).join('')
lst.innerHTML = M.map(
  (m) =>
    `<button type="button"><span class="t"><img src="media/reel/${m[0]}.webp" alt=""></span><b>${m[1]}</b></button>`,
).join('')
const V = $$('video', vids),
  Q = $$('button', lst),
  amb = $$('.amb i'),
  pp = $('.pp'),
  ln = $('.str>i'),
  inp = $('.str input'),
  secs = $('.secs')
$('.cells').innerHTML = '<i></i>'.repeat(15)
secs.innerHTML = Array.from(
  { length: D },
  (_, i) =>
    `<button type="button" style="--k:${(i % 10) + Math.floor(i / 10) * 3}" aria-label="Go to second ${i}"></button>`,
).join('')
const cells = $$('.cells i'),
  sq = $$('button', secs),
  P = (d) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`
$('.fs').innerHTML = P('M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5')
let on = -1,
  want = !calm,
  seek = null,
  snd = false
const icon = () => {
    pp.innerHTML = P(want ? 'M7 5v10M13 5v10' : 'M7 4.5v11l8-5.5z')
    pp.setAttribute('aria-label', want ? 'Pause' : 'Play')
  },
  spk = () => {
    const b = $('.snd')
    b.innerHTML = P(
      snd
        ? 'M3 8v4h3l4 3.5v-11L6 8zM13 7.5q2 2.5 0 5M15.5 5.5q3.5 4.5 0 9'
        : 'M3 8v4h3l4 3.5v-11L6 8zM13.5 8l4 4M17.5 8l-4 4',
    )
    b.setAttribute('aria-pressed', snd)
    b.setAttribute('aria-label', snd ? 'Turn sound off' : 'Turn sound on')
  }
const go = (v) => {
  v.muted = !snd
  want &&
    v.play().catch(() => {
      if (snd) {
        snd = false
        spk()
        v.muted = true
        v.play().catch(() => {})
      }
    })
}
/* changing film pushes the old one up and out while the new one follows, like film through a gate */
function show(i, quiet) {
  if (i === on) return
  const o = V[on],
    n = V[i],
    dir = i > on ? 1 : -1
  on = i
  seek = null
  Q.forEach((b, j) => {
    b.classList.toggle('on', j === i)
    j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')
  })
  amb.forEach((a, j) => a.classList.toggle('on', j === i))
  const bg = `url(media/reel/${M[i][0]}-strip.webp)`
  cells.forEach((c, k) => {
    c.style.backgroundImage = bg
    c.style.backgroundPosition = `${((k * 2) / 29) * 100}% 0`
    if (!quiet && !calm)
      c.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], {
        duration: 520,
        delay: k * 24,
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'backwards',
      })
  })
  sq.forEach((c, k) => {
    c.style.backgroundImage = bg
    c.style.backgroundPosition = `${(k / 29) * 100}% 0`
  })
  swap($('.every'), `Every second of ${M[i][1]}`)
  V.forEach((v) => {
    v.getAnimations().forEach((a) => a.cancel())
    v.style.visibility = v === n || (v === o && !quiet && !calm) ? 'visible' : 'hidden'
    v.style.zIndex = v === n ? 2 : 1
    if (v !== n) v.pause()
  })
  n.currentTime = 0
  go(n)
  if (o && !quiet && !calm) {
    const E = { duration: 720, easing: 'cubic-bezier(.7,0,.2,1)' }
    o.animate([{ transform: 'none' }, { transform: `translateY(${-dir * 40}%)` }], {
      ...E,
      fill: 'forwards',
    }).finished.then(
      () => {
        if (V[on] !== o) o.style.visibility = 'hidden'
      },
      () => {},
    )
    n.animate([{ transform: `translateY(${dir * 100}%)` }, { transform: 'none' }], E)
  }
}
Q.forEach((b, i) => (b.onclick = () => show(i)))
const toggle = () => {
  want = !want
  icon()
  want ? go(V[on]) : V[on].pause()
}
pp.onclick = toggle
vids.onclick = toggle
$('.snd').onclick = () => {
  snd = !snd
  spk()
  V[on].muted = !snd
  if (snd && !want) toggle()
}
$('.fs').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : vids.requestFullscreen?.().catch(() => {})
const jump = (t) => {
  seek = cl(t, 0, D - 0.05)
}
inp.addEventListener('input', () => jump((inp.value / 1000) * D))
sq.forEach(
  (b, i) =>
    (b.onclick = () => {
      jump(i)
      $('.show').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    }),
)
$('.show').style.scrollMarginTop = '70px'
addEventListener('keydown', (e) => {
  if (e.target === inp || (busyKeys(e) && e.target !== inp)) return
  const k = e.key.toLowerCase()
  if (k === ' ' && e.target === document.body) {
    e.preventDefault()
    toggle()
  } else if (k === 'm') $('.snd').click()
  else if (k === 'f') $('.fs').click()
  else if (k === 'arrowright' || k === 'arrowleft') {
    e.preventDefault()
    jump(V[on].currentTime + (k === 'arrowright' ? 1 : -1))
  }
})
/* the wall of seconds swells under the pointer */
let mx = -1e4,
  my = -1e4,
  geo = []
const sc = sq.map(() => 0),
  measure = () => {
    geo = sq.map((b) => [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2])
  }
secs.style.position = 'relative'
secs.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return
  const r = secs.getBoundingClientRect()
  mx = e.clientX - r.left
  my = e.clientY - r.top
})
secs.addEventListener('pointerleave', () => (mx = my = -1e4))
addEventListener('resize', measure)
measure()
let vis = false,
  rise = calm ? 1 : 0,
  cur = -1
new IntersectionObserver(
  (q) => {
    vis = q[0].isIntersecting
    if (vis) secs.classList.add('seen')
  },
  { threshold: 0.1 },
).observe(secs)
let pv = true
new IntersectionObserver(
  (q) => {
    pv = q[0].isIntersecting
    if (on < 0) return
    pv ? go(V[on]) : V[on].pause()
  },
  { threshold: 0.1 },
).observe(vids)
let L0 = 0
requestAnimationFrame(function f(n) {
  const d = Math.min(0.05, (n - L0) / 1000)
  L0 = n
  const v = V[on]
  if (v && !window.covered) {
    if (seek != null && !v.seeking && v.readyState) {
      v.currentTime = seek
      seek = null
    }
    const t = seek ?? v.currentTime,
      p = t / D
    ln.style.transform = `translateX(${p * 100}%)`
    Q[on].style.setProperty('--p', p)
    if (document.activeElement !== inp) inp.value = p * 1000
    const s = t.toFixed(1).padStart(4, '0')
    if ($('.tm').textContent !== s) $('.tm').textContent = s
    if (vis) {
      const c = Math.floor(t)
      if (c !== cur) {
        cur = c
        sq.forEach((b, i) => b.classList.toggle('on', i === c))
      }
      rise = Math.min(1, rise + d / 1.1)
      const R = geo[1] ? (geo[1][0] - geo[0][0]) * 2 : 200
      sq.forEach((b, i) => {
        const g = cl(1 - Math.hypot(geo[i][0] - mx, geo[i][1] - my) / R),
          w = calm ? 0 : g * g * (3 - 2 * g)
        sc[i] += (w - sc[i]) * 0.18
        const k = cl(rise * 1.9 - (((i % 10) + Math.floor(i / 10) * 3) / 16) * 0.9)
        b.style.transform = `translateY(${(1 - soft(k)) * 30}px) scale(${1 + sc[i] * 0.42})`
        b.style.zIndex = Math.round(sc[i] * 20)
      })
    }
  }
  requestAnimationFrame(f)
})
icon()
spk()
const k0 = M.findIndex((m) => window.START === '#in-' + m[0] || window.START === '#' + m[0])
show(Math.max(0, k0), true)
