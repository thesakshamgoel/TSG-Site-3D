import { $, $$, calm, cl, io, mix, soft } from './dom'
import { Look, scopeHTML, tween } from './look'
import { gripHTML, key, pairHTML, palette, tintGrip } from './di-shots'

const icon = (d) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`

const html = ({ id, name, work, n, ar }, first) => `
<section class="film ${ar < 1.9 ? 'beside' : ''} ${ar < 1.5 ? 'sq' : ''}" id="${id}" style="--ar:${ar.toFixed(4)};--n:${n};--s:50">
 <header>
  <h2 aria-label="${name}">${[...name].map((c, i) => `<span aria-hidden="true"><i style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</i></span>`).join('')}</h2>
  <p class="did">${work}</p>
  <span class="count" aria-live="polite">1 of ${n}</span>
  <div class="pal" role="group" aria-label="Colours of this shot">${'<button type="button"></button>'.repeat(5)}</div>
  <div class="seg" role="group" aria-label="View"><button type="button" aria-pressed="true">Wipe</button><button type="button" aria-pressed="false">Side by side</button></div>
  <div class="step"><button type="button" class="bf" aria-label="Fullscreen">${icon('M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5')}</button><button type="button" class="bp" aria-label="Previous shot">${icon('M12 4l-6 6 6 6')}</button><button type="button" class="bn" aria-label="Next shot">${icon('M8 4l6 6-6 6')}</button></div>
 </header>
 <div class="body">
  <div class="vw"><div class="view"><img class="g" alt=""><img class="l" alt=""><canvas class="cv" aria-hidden="true"></canvas><span class="tag tl mono">Log</span><span class="tag tr mono">Grade</span><div class="hand">${gripHTML}</div><input type="range" min="0" max="100" value="50" aria-label="${name}: wipe between log and grade"></div>${scopeHTML()}</div>
  <div class="shots"><span class="gate" aria-hidden="true"></span>${Array.from({ length: n }, (_, i) => `<button type="button" style="--i:${i}" aria-label="Shot ${i + 1}">${pairHTML(key(id, i))}</button>`).join('')}</div>
 </div>${first ? '<p class="hint">Drag to compare, double-click to zoom, arrow keys for the next shot.</p>' : ''}
</section>`

/** One film: a wipe viewer, its shots, and the colours of the shot on screen. */
export function mountFilm(root, film, first) {
  const { id, name, n } = film
  root.insertAdjacentHTML('beforeend', html(film, first))
  const el = $('#' + id)
  const v = $('.view', el)
  const vw = $('.vw', el)
  const [g, l, range, gate, box] = ['.g', '.l', 'input', '.gate', '.shots'].map((s) => $(s, el))
  const thumbs = $$('.shots button', el)
  const chips = $$('.pal button', el)
  const seg = $$('.seg button', el)
  const [tl, tr] = [$('.tl', v), $('.tr', v)]
  let X = null // the GPU picture
  let at = -1 // shot on screen
  let want = 0 // shot asked for
  let s = 50 // wipe position, and where it is heading
  let to = 50
  let raf = 0
  let busy = false
  let hold = false
  const side = () => v.classList.contains('side')

  /* the wipe */
  const paint = () => {
    el.style.setProperty('--s', s.toFixed(2))
    tl.style.opacity = !side() && s < 12 ? 0 : 1
    tr.style.opacity = !side() && s > 88 ? 0 : 1
    if (X?.ok) X.set({ wipe: hold ? 1.01 : s <= 0 ? -1 : s / 100 })
  }
  const chase = () => {
    s += (to - s) * 0.17
    if (Math.abs(to - s) < 0.05) s = to
    paint()
    raf = s !== to ? requestAnimationFrame(chase) : 0
  }
  const move = (x, now) => {
    to = cl(x, 0, 100)
    range.value = Math.round(to)
    if (now || calm) {
      s = to
      paint()
    } else if (!raf) raf = requestAnimationFrame(chase)
  }

  /* the shots */
  const place = (jump) => {
    const q = thumbs[want]
    if (jump) gate.style.transition = 'none'
    gate.style.width = q.offsetWidth + 'px'
    gate.style.height = q.offsetHeight + 'px'
    gate.style.transform = `translate(${q.offsetLeft}px,${q.offsetTop}px)`
    if (jump) {
      void gate.offsetWidth
      gate.style.transition = ''
    }
  }
  const colours = () => {
    const { log, grade } = palette(key(id, want))
    tintGrip(v, key(id, want))
    chips.forEach((c, i) => {
      c.style.setProperty('--l', log[i])
      c.style.setProperty('--g', grade[i])
      c.dataset.hex = grade[i]
      c.setAttribute('aria-label', `Copy colour ${grade[i]}`)
    })
  }
  const still = (k, i) => {
    g.src = `media/di/${k}-g.webp`
    l.src = `media/di/${k}-l.webp`
    g.alt = `${name}, shot ${i + 1}, graded`
    l.alt = `${name}, shot ${i + 1}, log`
  }
  // quick clicks never queue: when one move ends, it goes straight to the latest shot asked for
  async function go(dir) {
    if (busy) return
    busy = true
    while (at !== want) {
      const i = want
      const k = key(id, i)
      const fresh = at < 0
      if (!X?.ok) still(k, i)
      else {
        const p = await X.load(k)
        if (fresh || side() || calm) {
          X.set({ a: p, b: null, slide: 0, vel: 0, dA: 1 })
          still(k, i)
        } else {
          unzoom()
          X.set({ b: p, dB: 1, dir: dir || 1 })
          let last = 0
          await tween(id + 's', 620, io, (t) => {
            X.set({ slide: t, vel: Math.min(0.09, Math.abs(t - last) * 1.1) })
            last = t
          })
          X.set({ a: p, b: null, slide: 0, vel: 0, dA: 1 })
          still(k, i)
        }
        X.load(key(id, (i + 1) % n))
      }
      at = i
    }
    busy = false
  }
  function shot(i, quiet) {
    i = (i + n) % n
    const old = want
    want = i
    thumbs.forEach((q, j) => {
      q.classList.toggle('on', j === i)
      if (j === i) {
        q.setAttribute('aria-current', 'true')
        q.classList.add('been')
      } else q.removeAttribute('aria-current')
    })
    $('.count', el).textContent = `${i + 1} of ${n}`
    colours()
    place(quiet)
    if (!quiet) {
      history.replaceState(null, '', `#${id}-${i + 1}`)
      if (box.scrollWidth > box.clientWidth)
        box.scrollTo({ left: thumbs[i].offsetLeft - box.clientWidth / 2 + 40, behavior: calm ? 'auto' : 'smooth' })
    }
    go(quiet ? 0 : (i - old + n) % n <= n / 2 ? 1 : -1)
  }
  thumbs.forEach((q, i) => (q.onclick = () => shot(i)))
  $('.bp', el).onclick = () => shot(want - 1)
  $('.bn', el).onclick = () => shot(want + 1)

  /* side by side, fullscreen, zoom */
  seg.forEach(
    (q, i) =>
      (q.onclick = () => {
        unzoom()
        v.classList.toggle('side', i === 1)
        el.classList.toggle('sided', i === 1)
        range.disabled = i === 1
        seg.forEach((z, j) => z.setAttribute('aria-pressed', j === i))
        if (!i && X?.a) X.set({ dA: 1 })
        paint()
      }),
  )
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : vw.requestFullscreen?.().catch(() => {}))
  $('.bf', el).onclick = full
  vw.addEventListener('fullscreenchange', () =>
    X?.set({ fit: document.fullscreenElement === vw ? 'contain' : 'cover' }),
  )
  const zoom = (z, x = X.zx, y = X.zy) => {
    const [a, p, q] = [X.z, X.zx, X.zy]
    return tween(id + 'z', 520, soft, (t) =>
      X.set({ z: mix(a, z, t), zx: mix(p, x, a > 1 ? t : 1), zy: mix(q, y, a > 1 ? t : 1) }),
    )
  }
  function unzoom() {
    if (!X?.ok || X.z <= 1) return
    v.classList.remove('zm')
    zoom(1)
  }
  v.addEventListener('dblclick', (e) => {
    if (!X?.ok || side()) return
    if (X.z > 1.01) return unzoom()
    const q = v.getBoundingClientRect()
    v.classList.add('zm')
    zoom(2.6, (e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height)
  })

  /* dragging the line */
  let down = false
  let x0 = 0
  const pct = (e) => {
    const q = v.getBoundingClientRect()
    return ((e.clientX - q.left) / q.width) * 100
  }
  v.addEventListener('pointerdown', (e) => {
    if (side() || e.button) return
    down = true
    x0 = e.clientX
    v.setPointerCapture(e.pointerId)
  })
  v.addEventListener('pointermove', (e) => {
    if (!down || (!v.classList.contains('drag') && Math.abs(e.clientX - x0) < 4)) return
    v.classList.add('drag')
    move(pct(e), Math.abs(pct(e) - s) < 5)
  })
  const up = () => {
    down = false
    v.classList.remove('drag')
  }
  v.addEventListener('pointerup', up)
  v.addEventListener('pointercancel', up)
  range.addEventListener('input', () => move(+range.value))

  /* nothing is loaded until the film is close */
  let ready = false
  const init = (i = 0) => {
    if (ready) return
    ready = true
    X = new Look($('.cv', v), $('.wv', el), $('.vc', el))
    if (!X.ok) v.classList.add('nogl')
    paint()
    shot(i, true)
    new ResizeObserver(() => place(true)).observe(box)
  }
  new IntersectionObserver((q, o) => q[0].isIntersecting && (o.disconnect(), init()), { rootMargin: '500px' }).observe(
    el,
  )
  // arriving: the matte opens on the finished picture, with the line in the middle
  new IntersectionObserver(
    (q, o) => {
      if (!q[0].isIntersecting) return
      o.disconnect()
      el.classList.add('seen')
      init()
    },
    { threshold: 0.35 },
  ).observe(vw)

  return {
    el,
    init,
    shot,
    full,
    by: (d) => shot(want + d),
    log: (h) => {
      if (h === hold) return
      hold = h
      v.classList.toggle('hold', h)
      paint()
    },
  }
}
