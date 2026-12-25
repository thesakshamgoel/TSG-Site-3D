import { $, $$, calm, cl, mix, smooth } from './dom'
import { SERIES, key, pairHTML } from './di-shots'

const GROW = 1.7 // seconds: the grade spreads over every shot
const STAY = 0.9
const SHRINK = 1.5 // then it draws in to a circle you carry

/** Every shot in log, with a circle of grade that follows the pointer. */
export function mountWall(root, open) {
  const list = SERIES.flatMap((f, fi) => Array.from({ length: f.n }, (_, i) => ({ f, fi, i })))
  root.innerHTML =
    list
      .map(
        ({ f, i }) =>
          `<button type="button" style="--ar:${f.ar.toFixed(3)}" aria-label="${f.name}, shot ${i + 1}">${pairHTML(key(f.id, i))}</button>`,
      )
      .join('') + '<i class="lens" aria-hidden="true"></i>'
  const tiles = $$('button', root)
  const grades = tiles.map((t) => $('.gs', t))
  const lens = $('.lens', root)
  // a last row that is nearly full is stretched to the edge; a short one is left alone
  const fill = () => {
    root.classList.remove('full')
    const t = tiles.at(-1)
    root.classList.toggle('full', t.offsetLeft + t.offsetWidth > root.clientWidth * 0.75)
  }
  new ResizeObserver(fill).observe(root)
  tiles.forEach((t, k) => (t.onclick = () => open(list[k].fi, list[k].i)))
  if (calm) return

  let geo = []
  let W = 0
  let H = 0
  let R = 160
  const last = tiles.map(() => '')
  const measure = () => {
    W = root.clientWidth
    H = root.clientHeight
    R = Math.min(190, W * 0.24)
    geo = tiles.map((t) => [t.offsetLeft, t.offsetTop, t.offsetWidth, t.offsetHeight])
    lens.style.width = lens.style.height = R * 2 + 'px'
  }
  new ResizeObserver(measure).observe(root)
  measure()

  let x = W / 2
  let y = H / 2
  let hand = null // where the visitor is pointing
  let clock = -1
  let drift = 0
  let shown = false
  root.addEventListener('pointermove', (e) => {
    const b = root.getBoundingClientRect()
    hand = [e.clientX - b.left, e.clientY - b.top]
  })
  root.addEventListener('pointerleave', () => (hand = null))
  tiles.forEach((t, k) => {
    t.addEventListener(
      'focus',
      () => t.matches(':focus-visible') && (hand = [geo[k][0] + geo[k][2] / 2, geo[k][1] + geo[k][3] / 2]),
    )
    t.addEventListener('blur', () => (hand = null))
  })

  function draw(r) {
    geo.forEach(([a, b, w, h], k) => {
      const [dx, dy] = [x - a, y - b]
      const near = Math.hypot(dx - cl(dx, 0, w), dy - cl(dy, 0, h))
      const far = Math.hypot(Math.max(dx, w - dx), Math.max(dy, h - dy))
      const c =
        near >= r
          ? 'circle(0px)'
          : far <= r
            ? 'none'
            : `circle(${r.toFixed(1)}px at ${dx.toFixed(1)}px ${dy.toFixed(1)}px)`
      if (c !== last[k]) grades[k].style.clipPath = last[k] = c
    })
    lens.style.transform = `translate(${x - R}px,${y - R}px) scale(${r / R})`
  }
  let t0 = 0
  let running = false
  const loop = (now) => {
    if (!shown) return (running = false)
    const d = Math.min(0.05, (now - t0) / 1000 || 0.016)
    t0 = now
    if (!window.covered) {
      clock += d
      drift += hand ? 0 : d
      const [gx, gy] = hand || [W * (0.5 + 0.36 * Math.sin(drift * 0.42)), H * (0.5 + 0.32 * Math.sin(drift * 0.61))]
      const f = 1 - Math.exp(-d * (hand ? 11 : 2.2))
      x += (gx - x) * f
      y += (gy - y) * f
      const all = Math.hypot(W, H)
      const r =
        clock < GROW
          ? all * smooth(clock / GROW)
          : clock < GROW + STAY
            ? all
            : mix(all, R, 1 - Math.pow(1 - cl((clock - GROW - STAY) / SHRINK), 3))
      draw(Math.max(0, r))
    }
    requestAnimationFrame(loop)
  }
  new IntersectionObserver(
    (q) => {
      shown = q[0].isIntersecting
      if (!shown || running) return
      if (clock < 0) clock = 0
      running = true
      t0 = performance.now()
      requestAnimationFrame(loop)
    },
    { threshold: 0.12 },
  ).observe(root)
  draw(0)
}
