import './shell'
import './graphics.css'
import { $, $$, calm, wait } from './dom'
import './slate'
import { GFX } from './data'
import { LB, asGfx, openLB, palHTML, see, swap } from './viewer'

const NV = GFX.filter((g) => g.t === 'Navigoin'),
  mks = $('.mks'),
  sel = $('.selx')
mks.innerHTML = NV.map(
  (g, i) =>
    `<button type="button" class="mk" style="--k:${i}" aria-label="Navigoin, ${g.s}"><img src="media/gfx/${g.k}.webp" alt=""></button>`,
).join('')
const mk = $$('.mk'),
  ni = NV.map((g, i) => asGfx(g, () => $('img', mk[i])))
$('.board .pal').innerHTML = palHTML(['#231f20', '#fdb515', '#f36e21', '#4a235f'])
let on = -1,
  hold = false
/* measured from the resting layout, so a picture still sliding in never throws the box off */
const rest = (e) => {
  let x = 0,
    y = 0,
    q = e
  while (q && q !== $('.board')) {
    x += q.offsetLeft
    y += q.offsetTop
    q = q.offsetParent
  }
  return [x, y - 6, e.offsetWidth, e.offsetHeight]
}
function pick(i, now) {
  const e = $('img', mk[i])
  if (!e.offsetWidth) return
  const [x, y, w, h] = rest(e)
  if (now || on < 0) {
    sel.style.transition = 'none'
  }
  sel.style.cssText += `;transform:translate(${x - 14}px,${y - 14}px);width:${w + 28}px;height:${h + 28}px`
  if (now || on < 0) {
    sel.offsetWidth
    sel.style.transition = ''
  }
  sel.classList.add('r')
  if (i !== on) {
    on = i
    mk.forEach((m, j) => m.classList.toggle('on', j === i))
    swap($('.ms'), NV[i].s)
  }
}
Promise.all(
  mk.map((m) =>
    $('img', m)
      .decode()
      .catch(() => {}),
  ),
).then(async () => {
  while (window.covered || document.documentElement.classList.contains('in')) await wait(80)
  $('.board').classList.add('seen')
  await wait(calm ? 0 : 900)
  pick(0)
  if (!calm) setInterval(() => !hold && !document.hidden && !LB.open && pick((on + 1) % 4), 2600)
})
mk.forEach((m, i) => {
  m.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') {
      hold = true
      pick(i)
    }
  }
  m.onfocus = () => {
    hold = true
    pick(i)
  }
  m.onblur = () => (hold = false)
  m.onclick = () => openLB(ni, i)
})
mks.onpointerleave = () => (hold = false)
addEventListener('resize', () => on >= 0 && pick(on, true))
/* wall */
const ord = [
    'wolf-scenery',
    'rgc',
    'logo-detail',
    'informative',
    'spice',
    'creators-paradise',
    'studio',
    'sheernia',
    'logo-presentation',
    'rgc-wallpaper',
    'logo-clr',
    'outdoor',
    'image-02',
    'pen-mark',
    'mun',
    'solar',
    'logo-collection',
    'untitled-01',
    'saksham-goel-mark',
  ].map((k) => GFX.find((g) => g.k === k)),
  wall = $('.wall')
let shown = ord
wall.innerHTML = ord
  .map(
    (g, i) =>
      `<button type="button" class="cell" style="--ar:${g.a ? 1 : g.ar};--k:${i % 4}"><span class="im mt${g.a ? ' pad' : ''}" style="--bg0:${g.bg || '#111'}"><img src="media/gfx/${g.k}${g.a ? '' : '-s'}.webp" alt="" loading="lazy"></span><b>${g.t}</b><small>${g.s}</small></button>`,
  )
  .join('')
const wc = $$('.cell', wall),
  list = () => shown.map((g) => asGfx(g, () => $('.im', wc[ord.indexOf(g)])))
see(wc)
wc.forEach((c, i) => (c.onclick = () => openLB(list(), shown.indexOf(ord[i]))))
const F = ['All', 'Identity', 'Graphics', 'Photography'],
  flt = $('.flt'),
  cnt = (k) => ord.filter((g) => k === 'All' || g.c === k).length
flt.innerHTML = F.map(
  (k, i) => `<button type="button" class="pill" aria-pressed="${!i}">${k}<span>${cnt(k)}</span></button>`,
).join('')
$$('.pill', flt).forEach(
  (b, i) =>
    (b.onclick = () => {
      $$('.pill', flt).forEach((q, j) => q.setAttribute('aria-pressed', i === j))
      const r = wc.map((c) => (c.offsetWidth ? c.getBoundingClientRect() : null))
      shown = ord.filter((g) => !i || g.c === F[i])
      wc.forEach((c, j) => {
        c.classList.toggle('hide', !shown.includes(ord[j]))
        c.classList.add('seen')
      })
      if (calm) return
      wc.forEach((c, j) => {
        if (!c.offsetWidth) return
        const a = r[j],
          n = c.getBoundingClientRect()
        c.animate(
          [
            a
              ? {
                  transformOrigin: '0 0',
                  transform: `translate(${a.left - n.left}px,${a.top - n.top}px) scale(${a.width / n.width})`,
                }
              : { opacity: 0, transform: 'translateY(30px) scale(.94)' },
            { transformOrigin: a ? '0 0' : '50% 50%', opacity: 1, transform: 'none' },
          ],
          { duration: 620, easing: 'cubic-bezier(.65,0,.2,1)' },
        )
      })
    }),
)
