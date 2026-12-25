import './viewer.css'
import { $, $$, calm } from './dom'
import { cutting } from './slate'
import { FILMS } from './data'
import { allowEmbeds, embeds } from './embeds'

export const NAME = { narrative: 'Short film', commercial: 'Commercial', 'music-video': 'Music video', reel: 'Reel' },
  KIND = { narrative: 'Short films', commercial: 'Commercials', 'music-video': 'Music videos', reel: 'Reels' }
export const films = FILMS.filter((f) => f.img),
  film = (t) => films.find((f) => f.t === t),
  big = (f) => `media/work/${f.k}.webp`,
  small = (f) => `media/work/${f.k}-s.webp`,
  work = (r) => r[0].toUpperCase() + r.slice(1),
  sub = (f) => `${NAME[f.c]}${f.s ? `, ${f.s}` : ''}${f.r ? `. ${work(f.r)}` : ''}`
export const ICO = { prev: 'M12 4l-6 6 6 6', next: 'M8 4l6 6-6 6', close: 'M5 5l10 10M15 5L5 15' },
  svg = (n) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${ICO[n]}"/></svg>`,
  PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.500v13L14 8z"/></svg>'.replace('1.500', '1.5')
export const see = (els, o = { threshold: 0.15 }) => {
  const io = new IntersectionObserver(
    (q) =>
      q.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('seen')
          io.unobserve(e.target)
        }
      }),
    o,
  )
  els.forEach((e) => io.observe(e))
}
export function swap(el, txt) {
  const old = el.lastElementChild
  if (old && old.textContent === txt) return
  const n = document.createElement('span')
  n.textContent = txt
  ;[...el.children].slice(0, -1).forEach((e) => e.remove())
  el.append(n)
  if (!old) return
  if (calm) return old.remove()
  const E = { duration: 480, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' }
  old.setAttribute('aria-hidden', 'true')
  old.animate([{ transform: 'none' }, { transform: 'translateY(-115%)' }], E).finished.then(
    () => old.remove(),
    () => {},
  )
  n.animate([{ transform: 'translateY(115%)' }, { transform: 'none' }], E)
}
let tt0
function toast(html) {
  let e = $('.toast')
  if (!e) {
    document.body.insertAdjacentHTML('beforeend', '<div class="toast" role="status"></div>')
    e = $('.toast')
    e.offsetWidth
  }
  ;($('dialog[open]') || document.body).append(e)
  e.innerHTML = html
  e.offsetWidth
  e.classList.add('on')
  clearTimeout(tt0)
  tt0 = setTimeout(() => e.classList.remove('on'), 1600)
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-hex]')
  if (!b) return
  const h = b.dataset.hex
  navigator.clipboard?.writeText(h).then(
    () => toast(`Copied <span class="mono">${h}</span>`),
    () => toast(`<span class="mono">${h}</span>`),
  )
})
export const palHTML = (p) =>
  p
    .map(
      (c) =>
        `<button type="button" data-hex="${c}" style="background-color:${c}" aria-label="Copy colour ${c}" title="${c}"></button>`,
    )
    .join('')
/* viewer: the picture you clicked grows into place, and shrinks back to where it came from */
export const asFilm = (f, el) => ({
  src: big(f),
  ar: f.ar,
  t: f.t,
  s: sub(f),
  el,
  url: f.v ? `https://vimeo.com/${f.id}` : `https://www.youtube.com/watch?v=${f.id}`,
  emb: f.v
    ? `https://player.vimeo.com/video/${f.id}?autoplay=1`
    : `https://www.youtube-nocookie.com/embed/${f.id}?autoplay=1&rel=0`,
  on: f.v ? 'Vimeo' : 'YouTube',
})
export const asGfx = (g, el) => ({
  src: `media/gfx/${g.k}.webp`,
  ar: g.a ? 1.35 : g.ar,
  t: g.t,
  s: g.s,
  bg: g.bg,
  pad: g.a,
  p: g.p,
  el,
})
document.body.insertAdjacentHTML(
  'beforeend',
  `<dialog class="lb" aria-label="Viewer"><div class="bg"></div><div class="in"><div class="top"><span class="n"></span><button class="rb x" type="button" aria-label="Close">${svg('close')}</button></div><div class="stg"></div><div class="ft"><div><strong></strong><span class="s"></span></div><div class="pal"></div><a class="btn w" target="_blank" rel="noopener"></a><button class="rb p" type="button" aria-label="Previous">${svg('prev')}</button><button class="rb q" type="button" aria-label="Next">${svg('next')}</button></div></div></dialog>`,
)
export const LB = $('.lb')
let LI = [],
  li = 0,
  fig = null,
  busy = false
const lbox = (it) => {
  const s = $('.stg', LB).getBoundingClientRect(),
    w = Math.min(s.width, s.height * it.ar),
    h = w / it.ar
  return { x: (s.width - w) / 2, y: (s.height - h) / 2, w, h, sx: s.left, sy: s.top }
}
function mount(it) {
  const b = lbox(it),
    f = document.createElement('div')
  f.className = 'fig' + (it.pad ? ' pad' : '')
  f.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;${it.bg ? `background:${it.bg}` : ''}`
  f.innerHTML = `<img src="${it.src}" alt="${it.t}">`
  $('.stg', LB).append(f)
  $('.n', LB).textContent = `${li + 1} of ${LI.length}`
  $('strong', LB).textContent = it.t
  $('.s', LB).textContent = it.s
  $('.pal', LB).innerHTML = it.p ? palHTML(it.p) : ''
  const w = $('.w', LB)
  w.hidden = !it.url
  w.style.display = it.url ? '' : 'none'
  if (it.url) {
    w.href = it.url
    w.innerHTML = PLAY + (embeds() === false ? `Watch on ${it.on}` : 'Play film')
  }
  return f
}
const from = (it, b) => {
    const el = it.el && it.el()
    if (!el || !el.isConnected) return null
    const r = el.getBoundingClientRect()
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return null
    const s = Math.max(r.width / b.w, r.height / b.h),
      ix = (b.w - r.width / s) / 2,
      iy = (b.h - r.height / s) / 2
    return {
      transform: `translate(${r.left + r.width / 2 - (b.sx + b.x + b.w / 2)}px,${r.top + r.height / 2 - (b.sy + b.y + b.h / 2)}px) scale(${s})`,
      clipPath: `inset(${iy}px ${ix}px round ${6 / s}px)`,
    }
  },
  still = { transform: 'none', clipPath: 'inset(0px 0px round 6px)' }
export function openLB(items, i) {
  if (LB.open) return
  LI = items
  li = i
  LB.showModal()
  document.documentElement.style.overflow = 'hidden'
  fig = mount(LI[li])
  const a = from(LI[li], lbox(LI[li]))
  if (calm) return
  $('.bg', LB).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' })
  $$('.top,.ft', LB).forEach((e) =>
    e.animate(
      [
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 500, delay: 220, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
    ),
  )
  fig.animate([a || { transform: 'scale(.92)', clipPath: still.clipPath, opacity: 0 }, still], {
    duration: 620,
    easing: 'cubic-bezier(.65,0,.2,1)',
  })
}
async function closeLB() {
  if (busy || !LB.open) return
  busy = true
  const it = LI[li],
    b = lbox(it),
    a = from(it, b)
  $('iframe', LB)?.remove()
  if (!calm) {
    $$('.top,.ft', LB).forEach((e) => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }))
    $('.bg', LB).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 460, easing: 'ease-in-out', fill: 'forwards' })
    await fig.animate([still, a || { transform: 'scale(.92)', clipPath: still.clipPath, opacity: 0 }], {
      duration: 480,
      easing: 'cubic-bezier(.65,0,.2,1)',
      fill: 'forwards',
    }).finished
  }
  LB.close()
  document.documentElement.style.overflow = ''
  $('.stg', LB).innerHTML = ''
  LB.getAnimations({ subtree: true }).forEach((x) => x.cancel())
  busy = false
}
async function stepLB(d) {
  if (busy || LI.length < 2) return
  busy = true
  li = (li + d + LI.length) % LI.length
  const o = fig
  fig = mount(LI[li])
  if (!calm) {
    const E = { duration: 460, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' }
    const n = fig.animate([{ transform: `translateX(${d * 105}vw)` }, { transform: 'none' }], E)
    await o.animate([{ transform: 'none' }, { transform: `translateX(${-d * 105}vw)` }], E).finished
    await n.finished
    n.cancel()
  }
  o.remove()
  busy = false
}
LB.addEventListener('cancel', (e) => {
  e.preventDefault()
  closeLB()
})
$('.x', LB).onclick = closeLB
$('.p', LB).onclick = () => stepLB(-1)
$('.q', LB).onclick = () => stepLB(1)
$('.stg', LB).addEventListener('click', (e) => e.target === e.currentTarget && closeLB())
LB.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') stepLB(1)
  if (e.key === 'ArrowLeft') stepLB(-1)
})
// YouTube and Vimeo load only once the visitor has allowed it. Until then the film asks, once.
const embed = () => {
  $('.ask', fig)?.remove()
  if (!$('iframe', fig))
    fig.insertAdjacentHTML(
      'beforeend',
      `<iframe src="${LI[li].emb}" title="${LI[li].t}" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`,
    )
}
$('.w', LB).addEventListener('click', (e) => {
  const ok = embeds()
  if (ok === false) return
  e.preventDefault()
  if (ok) return embed()
  if ($('.ask', fig)) return
  const it = LI[li]
  fig.insertAdjacentHTML(
    'beforeend',
    `<div class="ask"><p>This film plays from ${it.on}, which may set cookies.</p><div><button type="button" class="btn ok">Play here</button><a class="btn line" href="${it.url}" target="_blank" rel="noopener">Open ${it.on}</a></div></div>`,
  )
  $('.ok', fig).onclick = () => {
    allowEmbeds()
    embed()
  }
  $('.ok', fig).focus()
})
addEventListener('resize', () => {
  if (!LB.open || busy) return
  const b = lbox(LI[li])
  Object.assign(fig.style, { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' })
})
/* a wall of films: pictures open like mattes, a click opens the viewer */
export function filmWall(root, list, max) {
  root.innerHTML = list
    .map(
      (f, i) =>
        `<button type="button" class="cell" style="--ar:${f.ar};--k:${i % 4}"><span class="im mt"><img src="${max ? big(f) : small(f)}" alt="" loading="lazy"></span><b>${f.t}</b><small>${sub(f)}</small></button>`,
    )
    .join('')
  const c = $$('.cell', root)
  see(c)
  const it = list.map((f, i) => asFilm(f, () => $('.im', c[i])))
  c.forEach((b, i) => (b.onclick = () => openLB(it, i)))
}
export const busyKeys = (e) =>
  e.ctrlKey || e.metaKey || e.altKey || cutting || LB.open || /INPUT|TEXTAREA/.test(e.target.tagName)
