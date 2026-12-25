import './shell'
import './all.css'
import { $, $$, calm, cl, soft, wait } from './dom'
import { goPage, opening } from './slate'
import { FILMS, GFX } from './data'
import { LB, asFilm, asGfx, big, film, films, openLB, see, small, sub } from './viewer'

/* award winners: one panel open at a time, the others make room for it */
const AW = [
    ['Supaari', 0.42],
    ['Question Mark', 0.6],
    ['Anjaan', 0.8],
    ['Bahr', 0.49],
    ['Bekarar Karke Hume', 0.52],
    ['Kasar Na Chhodna', 0.42],
  ].map(([t, x]) => ({ f: film(t), x })),
  acc = $('.acc')
acc.innerHTML = AW.map(
  (a) =>
    `<button type="button" class="pn" aria-label="${a.f.t}"><img src="${big(a.f)}" alt=""><span class="smt">${a.f.t}</span><span class="bigt">${a.f.t}<em>${sub(a.f)}</em></span></button>`,
).join('')
const pn = $$('.pn'),
  ai = AW.map((a, i) => asFilm(a.f, () => pn[i])),
  n = pn.length,
  G = 8,
  w = pn.map((_, i) => (i ? 1 : 4.6))
let on = 0,
  hov = false,
  hk = 0,
  intro = calm ? 1 : 0,
  aseen = false,
  wide = true,
  cw = 0,
  ch = 0
const size = () => {
  cw = acc.clientWidth
  ch = acc.clientHeight
  wide = innerWidth > 900
  AW.forEach((a, i) => {
    a.iw = Math.max(ch * a.f.ar, cw * 0.5)
    $('img', pn[i]).style.width = a.iw + 'px'
  })
}
function draw(d) {
  if (!wide) return
  let sum = 0
  w.forEach((v, i) => {
    w[i] += ((i === on ? 4.6 : 1) - v) * (1 - Math.exp(-d * 7))
    sum += w[i]
  })
  let x = 0
  const U = (cw - G * (n - 1)) / sum
  pn.forEach((p, i) => {
    const pw = w[i] * U,
      k = soft(cl(intro * 1.8 - i * 0.13)),
      iw = AW[i].iw,
      q = cl((w[i] - 1) / 3.6)
    p.style.width = iw + 'px'
    p.style.transform = `translateX(${x}px)`
    p.style.clipPath = `inset(${(1 - k) * 50}% ${Math.max(0, iw - pw)}px ${(1 - k) * 50}% 0 round 8px)`
    $('img', p).style.transform = `translateX(${-cl(AW[i].x * iw - pw / 2, 0, Math.max(0, iw - pw))}px)`
    const s = $('.smt', p),
      b = $('.bigt', p)
    s.style.width = (cw - G * (n - 1)) / (4.6 + n - 1) - 28 + 'px'
    s.style.opacity = cl(1 - q * 4)
    b.style.opacity = cl(q * 2.2 - 1.2)
    x += pw + G
  })
}
pn.forEach((p, i) => {
  p.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') {
      hov = true
      on = i
    }
  }
  p.onfocus = () => {
    on = i
  }
  p.onclick = () => openLB(ai, i)
})
acc.onpointerleave = () => (hov = false)
new IntersectionObserver((q) => (aseen = q[0].isIntersecting)).observe(acc)
size()
draw(1)
addEventListener('resize', () => {
  size()
  draw(0)
})
/* the index */
const PLU = { narrative: 'Short films', commercial: 'Commercials', 'music-video': 'Music videos', reel: 'Reels' }
const MO = [
  ['proview-launch', 'ProView Launch'],
  ['proview-saas', 'ProView SaaS'],
  ['shakeslip', 'Shakeslip'],
  ['shakeslip-launch', 'Shakeslip Launch'],
]
const A = [
  ...films.map((f) => ({
    id: `film-${f.v ? 'v' : ''}${f.id}`,
    t: f.t,
    s: sub(f),
    k: PLU[f.c],
    src: small(f),
    v: (e) => asFilm(f, e),
  })),
  ...MO.map((m) => ({
    t: m[1],
    s: 'Product film. Motion graphics',
    k: 'Motion design',
    src: `media/reel/${m[0]}.webp`,
    go: () => goPage(4, '-' + m[0]),
  })),
  ...GFX.map((g) => ({
    t: g.t,
    s: g.s,
    k: 'Graphics',
    src: `media/gfx/${g.k}-s.webp`,
    bg: g.a ? g.bg : '',
    v: (e) => asGfx(g, e),
  })),
]
const KS = ['All', 'Short films', 'Commercials', 'Music videos', 'Reels', 'Motion design', 'Graphics'],
  grid = $('.grid2'),
  flt = $('.flt'),
  inq = $('.q input'),
  none = $('.none'),
  fl = $('.float')
grid.innerHTML = A.map(
  (a, i) =>
    `<button type="button" class="cell" style="--k:${i % 4}"><span class="im mt${a.bg ? ' pad' : ''}" ${a.bg ? `style="background:${a.bg}"` : ''}><img src="${a.src}" alt="" loading="lazy"></span><b>${a.t}</b><small>${a.s}</small></button>`,
).join('')
const C = $$('.cell', grid)
see(C)
A.forEach((a, i) => a.v && (a.it = a.v(() => $('.im', C[i]))))
flt.innerHTML = KS.map((k) => `<button type="button" class="pill">${k}<span></span></button>`).join('')
const tally = () =>
  $$('.pill span', flt).forEach((e, i) => (e.textContent = A.filter((a) => !a.off && (!i || a.k === KS[i])).length))
tally()
let kind = 0,
  sh = A
const slug = (k) => k.toLowerCase().replace(' ', '-')
function apply(first) {
  const q = inq.value.trim().toLowerCase(),
    r =
      first || calm
        ? []
        : C.map((c) => {
            if (!c.offsetWidth) return null
            const b = c.getBoundingClientRect()
            return b.bottom < -300 || b.top > innerHeight + 300 ? null : b
          })
  sh = A.filter((a) => !a.off && (!kind || a.k === KS[kind]) && (!q || (a.t + ' ' + a.s).toLowerCase().includes(q)))
  const set = new Set(sh)
  C.forEach((c, i) => {
    c.classList.toggle('hide', !set.has(A[i]))
    if (!first) c.classList.add('seen')
  })
  $$('.pill', flt).forEach((b, i) => b.setAttribute('aria-pressed', i === kind))
  none.hidden = !!sh.length
  $('span', none).textContent = `Nothing called "${inq.value.trim()}"${kind ? ' in ' + KS[kind].toLowerCase() : ''}.`
  $('.cntx').textContent = sh.length === 1 ? '1 project' : `${sh.length} projects`
  if (!first) {
    const h = [kind && 'kind=' + slug(KS[kind]), q && 'q=' + encodeURIComponent(q)].filter(Boolean).join('&')
    history.replaceState(null, '', h ? '#' + h : location.pathname)
    if (!calm)
      C.forEach((c, i) => {
        if (!c.offsetWidth) return
        const n = c.getBoundingClientRect(),
          a = r[i]
        if (n.top > innerHeight + 200) return
        c.getAnimations().forEach((x) => x.cancel())
        c.animate(
          [
            a
              ? { transform: `translate(${a.left - n.left}px,${a.top - n.top}px)` }
              : { opacity: 0, transform: 'translateY(26px) scale(.95)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 560, easing: 'cubic-bezier(.65,0,.2,1)' },
        )
      })
  }
}
const toTop = () => {
  const y = $('.idx').getBoundingClientRect().top + scrollY + 40
  if (scrollY > y) scrollTo({ top: y, behavior: 'auto' })
}
$$('.pill', flt).forEach(
  (b, i) =>
    (b.onclick = () => {
      toTop()
      kind = i
      apply()
    }),
)
inq.addEventListener('input', () => {
  toTop()
  apply()
})
$('.none .btn').onclick = () => {
  inq.value = ''
  kind = 0
  apply()
}
const clickable = (c, i) =>
  (c.onclick = () => {
    if (A[i].go) return A[i].go()
    const l = sh.filter((a) => a.it)
    openLB(
      l.map((a) => a.it),
      l.indexOf(A[i]),
    )
  })
C.forEach(clickable)
const lb = $('.vw2')
lb.onclick = () => {
  const l = grid.classList.toggle('list')
  lb.setAttribute('aria-pressed', l)
  C.forEach((c) => c.classList.add('seen'))
  fl.classList.remove('on')
  if (!calm)
    C.filter((c) => c.offsetWidth)
      .slice(0, 40)
      .forEach((c, i) =>
        c.animate(
          [
            { opacity: 0, transform: 'translateY(18px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 480, delay: i * 14, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
        ),
      )
}
/* in the list, the picture follows the pointer */
let fx = 0,
  fy = 0,
  tx = 0,
  ty = 0
grid.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !grid.classList.contains('list')) return
  const i = C.indexOf(e.target.closest('.cell'))
  tx = Math.min(e.clientX + 26, innerWidth - 346)
  ty = cl(e.clientY - 100, 10, innerHeight - 216)
  if (i < 0) return fl.classList.remove('on')
  if (!fl.src.endsWith(A[i].src)) {
    fl.src = A[i].src
    fl.style.background = A[i].bg || '#111'
    fl.style.objectFit = A[i].bg ? 'contain' : 'cover'
  }
  if (!fl.classList.contains('on')) {
    fx = tx
    fy = ty
  }
  fl.classList.add('on')
})
grid.addEventListener('pointerleave', () => fl.classList.remove('on'))
addEventListener('scroll', () => fl.classList.remove('on'), { passive: true })
const hs = new URLSearchParams(window.START.replace(/^#(in)?/, ''))
if (hs.get('kind'))
  kind = Math.max(
    0,
    KS.findIndex((k) => slug(k) === hs.get('kind')),
  )
inq.value = hs.get('q') || ''
apply(true)
let L0 = 0
requestAnimationFrame(function f(t) {
  const d = Math.min(0.05, (t - L0) / 1000)
  L0 = t
  if ((!window.covered && !document.documentElement.classList.contains('in')) || intro) {
    if (aseen) {
      intro = Math.min(1, intro + d / 1.3)
      if (!hov && !calm && !LB.open && (hk += d) > 4) {
        hk = 0
        on = (on + 1) % n
      }
      if (hov) hk = 0
      draw(calm ? 1 : d)
    }
    if (fl.classList.contains('on')) {
      fx += (tx - fx) * 0.16
      fy += (ty - fy) * 0.16
      fl.style.transform = `translate(${fx}px,${fy}px)`
    }
  }
  requestAnimationFrame(f)
})

/* Edits made in the developer console: hidden, renamed and added projects, and confirmed roles. */
const shipped = new Set(FILMS.map((f) => `film-${f.v ? 'v' : ''}${f.id}`))
const GENERIC = 'DoP · Editor · DI Artist' // the old placeholder, still on films saved before roles were confirmed
const kindOf = (p) => (p.mediaType === 'image' ? 'Graphics' : PLU[p.subcategory] || 'Short films')
const lineOf = (p) =>
  [KS.includes(kindOf(p)) && kindOf(p).replace(/s$/, ''), p.role && p.role !== GENERIC && p.role.replace(/ · /g, ', ')]
    .filter(Boolean)
    .join(', ')
function sync({ projects }, media) {
  const by = new Map(projects.map((p) => [p.id, p]))
  A.forEach((a, i) => {
    if (!a.id) return
    const p = by.get(a.id)
    a.off = !p
    if (!p || !a.added) return
    $('b', C[i]).textContent = a.t = p.title
    $('small', C[i]).textContent = a.s = lineOf(p)
  })
  for (const p of projects) {
    const known = shipped.has(p.id) || p.id.startsWith('g-') || A.some((a) => a.id === p.id)
    const src = known ? '' : media.thumbFor(p)
    if (!src) continue
    const c = document.createElement('button')
    c.type = 'button'
    c.className = 'cell seen'
    c.innerHTML = '<span class="im mt"><img alt="" loading="lazy"></span><b></b><small></small>'
    $('img', c).src = src
    $('b', c).textContent = p.title
    $('small', c).textContent = lineOf(p)
    grid.append(c)
    const vimeo = media.isVimeo(p)
    const f = { id: vimeo ? p.vimeoId : p.youtubeId, v: vimeo, t: p.title, c: p.subcategory, ar: 16 / 9 }
    const item = p.mediaType === 'image' ? { src, ar: 1.5, t: p.title, s: '' } : asFilm(f, () => $('.im', c))
    A.push({ id: p.id, added: true, t: p.title, s: lineOf(p), k: kindOf(p), src, it: { ...item, src, s: lineOf(p) } })
    clickable(c, C.push(c) - 1)
  }
  tally()
  apply(true)
}
// fetched once the page has arrived and is at rest, so it never costs the slate a frame
opening.then(async () => {
  await wait(3200)
  await new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 3000 }) : r()))
  const [store, media] = await Promise.all([import('../data/store'), import('../data/media')])
  store.watchPortfolio((d) => sync(d, media))
})
