import './cards.css'
import { calm, cl, io, mix, soft } from './dom'
import { goPage } from './slate'

export const CARDS_HTML = `<section class="stage" id="reels"><div class="room">
 <div class="tun"><div class="sky"><div class="flies" aria-hidden="true"></div>
 <div class="nums"><p aria-label="50+ projects."><b><span data-n="50">50</span>+</b> <em>projects.</em></p><p aria-label="10+ brands."><b><span data-n="10">10</span>+</b> <em>brands.</em></p></div></div></div>
 <div class="cards"><h2>Pick a reel, <b>step inside.</b></h2>
 <div class="grid">
  <a class="card di" href="di.html" data-n="DI"><div class="pic"><img id="dg" alt="Film frame, log on the left and graded on the right"><img id="dl" class="log" alt=""><i class="tag lg mono">Log</i><i class="tag gr mono">Grade</i></div><div class="rail"><img id="sg" alt=""><img id="sl" class="log" alt=""></div><span class="ln"></span>
   <div class="cap"><svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path fill-rule="evenodd" d="M24 1a23 23 0 1 1 0 46 23 23 0 0 1 0-46zm0 6a17 17 0 1 0 0 34 17 17 0 0 0 0-34z"/><circle class="d" cx="24" cy="24" r="14.5"/><path class="o" d="M24 0v8M43.9 12.5 37 16.5M43.9 35.5 37 31.5M24 48v-8M4.1 35.5 11 31.5M4.1 12.5 11 16.5"/><circle cx="24" cy="24" r="1.8" style="fill:var(--card)"/><circle class="c" id="puck" cx="24" cy="24" r="5.5"/></svg><strong>DI</strong><span class="sub">Colour grading and finishing</span></div></a>
  <a class="card ed" href="edit.html" data-n="Edit"><div class="pic"></div><div class="rail"></div><span class="ln"></span>
   <div class="cap"><svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><rect x="1" y="14" width="26" height="13" rx="3"/><rect class="d" x="29" y="14" width="18" height="13" rx="3"/><rect class="d" x="1" y="30" width="13" height="13" rx="3"/><rect x="16" y="30" width="31" height="13" rx="3"/><path class="c" id="ph" d="M20 1h12a2 2 0 0 1 2 2v5.5L27.8 14V46a1.8 1.8 0 0 1-3.600 0V14L18 8.5V3a2 2 0 0 1 2-2z"/></svg><strong>Edit</strong></div></a>
  <a class="card ci" href="cinematography.html" data-n="Cinematography"><div class="pic"></div><div class="rail"><svg viewBox="0 0 800 28" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg></div>
   <div class="cap"><svg class="ic iris" viewBox="-54 -54 108 108" aria-hidden="true"></svg><strong>Cinematography</strong></div></a>
  <a class="card gf" href="graphics.html" data-n="Graphics"><div class="pic"><div class="world"></div></div><div class="rail"></div>
   <div class="cap"><svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path class="d" d="M3 38h42v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><g class="m"><path class="c" d="M24 0 38 21 32 36H16L10 21z"/><path class="o" d="M24 2v17"/><circle cx="24" cy="22" r="4" style="fill:var(--card)"/></g></svg><strong>Graphics</strong></div></a>
  <a class="card mo" href="motion.html" data-n="Motion Design"><div class="pic"><video src="media/img/motion.mp4#t=2.6" poster="media/img/motion.webp" muted playsinline loop preload="metadata"></video></div><div class="rail"><svg viewBox="0 0 300 28" preserveAspectRatio="none" aria-hidden="true"><path d="M8 14H292" stroke="#fff" stroke-opacity=".2"/><path d="M36 14H118M168 14H262" stroke="#e9b872" stroke-width="2"/></svg><i class="k" style="left:12%"></i><i class="k" style="left:39%"></i><i class="k" style="left:56%"></i><i class="k" style="left:87%"></i></div><span class="ln"></span>
   <div class="cap"><svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path class="m m1" style="fill:#6f5836" d="M13 11 26 24 13 37 0 24z"/><path class="c m m2" style="fill:#ab8850" d="M22.5 9 37.5 24 22.5 39 7.5 24z"/><path class="c" d="M32 7 49 24 32 41 15 24z"/></svg><strong>Motion Design</strong></div></a>
  <a class="card al" href="all.html" data-n="All Works"><div class="cap"><svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><rect class="d m" x="9" y="2" width="38" height="29" rx="4"/><path class="c" fill-rule="evenodd" d="M5 12h33a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4zm12 9.5v15L29.5 29z"/></svg><strong>All Works</strong><span class="sub">Every project in one place</span></div><div class="strip" aria-hidden="true"><svg class="holes" width="100%" height="8"><defs><pattern id="h" width="18" height="8" patternUnits="userSpaceOnUse"><rect x="3" width="12" height="8" rx="2"/></pattern></defs><rect width="100%" height="8" fill="url(#h)"/></svg><div class="win"><div class="roll"></div></div><svg class="holes" width="100%" height="8"><rect width="100%" height="8" fill="url(#h)"/></svg></div></a>
 </div></div>
</div></section>`

/** Runs the six cards inside `root`. Pass `back` when the visitor returns from a reel. */
export function mountCards(root, back) {
  const $ = (s, r = root) => r.querySelector(s),
    $$ = (s, r = root) => [...r.querySelectorAll(s)]
  const stop = new AbortController(),
    signal = stop.signal
  let raf = 0
  /* ---- the six previews. Only one plays at a time: the one under the pointer, or each in turn. ---- */
  /* scr[i]: where the mouse is across card i (0 to 1), or null when it is playing by itself */
  const scr = [null, null, null, null, null, null]
  const DI = ['paro', 'madhu', 'sup'],
    di = { g: 0, s: 50, t: 0, to: null },
    put = (q, f) => {
      const e = $(q)
      if (!e.src.endsWith(f)) e.src = 'media/img/' + f
    }
  DI.forEach((d) =>
    ['-g', '-l', '-sg', '-sl'].forEach((x) => {
      new Image().src = `media/img/${d}${x}.webp`
    }),
  )
  const diSet = () => {
    put('#dg', DI[di.g] + '-g.webp')
    put('#sg', DI[di.g] + '-sg.webp')
    put('#dl', DI[di.g] + '-l.webp')
    put('#sl', DI[di.g] + '-sl.webp')
  }
  const diDraw = () => {
    const c = `inset(0 ${100 - di.s}% 0 0)`
    $$('.di img.log').forEach((e) => (e.style.clipPath = c))
    $('.di .ln').style.transform = `translateX(${di.s}%)`
    $('#puck').style.transform = ((a) => `translate(${Math.cos(a) * 7}px,${Math.sin(a) * 7}px)`)(di.s * 0.042 - 2.4)
    $('.lg').style.opacity = di.s < 20 ? 0 : 1
    $('.gr').style.opacity = di.s > 80 ? 0 : 1
  }
  // the line waits in the middle and follows the pointer
  function diRest(d) {
    const goal = di.to ?? 50
    if (Math.abs(di.s - goal) < 0.05) return
    di.s += (goal - di.s) * (1 - Math.exp(-d * 9))
    diDraw()
  }
  // while it is DI's turn, one film dissolves into the next under the line
  function diTick(d) {
    diRest(d)
    di.t += d
    if (di.t < 4 || di.to != null) return
    di.t = 0
    const old = $$('#dl, #dg, #sl, #sg').map((e) => {
      const c = e.cloneNode()
      c.removeAttribute('id')
      return [e, c]
    })
    di.g = (di.g + 1) % 3
    diSet()
    old.forEach(([e, c]) => {
      // the old frame sits right above its own successor and fades
      e.after(c)
      c.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 900,
        easing: 'cubic-bezier(.4,0,.2,1)',
        fill: 'forwards',
      }).onfinish = () => c.remove()
    })
  }
  const CUT = [
      ['e1', 1.3],
      ['e0', 1.7],
      ['e2', 1.9],
      ['e3', 1.4],
      ['e4', 1.5],
    ],
    LEN = 7.8
  $('.ed .pic').innerHTML = CUT.map((c) => `<img src="media/img/${c[0]}.webp" alt="">`).join('')
  $('.ed .rail').innerHTML = CUT.map(
    (c) => `<div style="flex:${c[1]}"><img src="media/img/${c[0]}.webp" alt=""></div>`,
  ).join('')
  const sh = $$('.ed .pic img'),
    cp = $$('.ed .rail div')
  function edTick(t) {
    t = ((t % LEN) + LEN) % LEN
    let a = 0,
      k = 0
    while (k < 4 && t >= a + CUT[k][1]) a += CUT[k++][1]
    sh.forEach((e, i) => {
      e.style.visibility = i === k ? '' : 'hidden'
      if (i === k) e.style.transform = `scale(${1.02 + 0.05 * (t - a)})`
    })
    cp.forEach((e, i) => e.classList.toggle('on', i === k))
    $('.ed .ln').style.transform = `translateX(${(t / LEN) * 100}%)`
    $('#ph').style.transform = `translateX(${mix(-11, 11, t / LEN)}px)`
  }
  const LENS = ['e2', 'c1', 'c2']
  $('.ci .pic').innerHTML = LENS.map(
    (n) => `<div class="s"><img src="media/img/${n}.webp" alt=""><img src="media/img/${n}-soft.webp" alt=""></div>`,
  ).join('')
  $('.ci .rail svg').innerHTML =
    Array.from({ length: 81 }, (_, i) => `<path d="M${i * 10} 0v${i % 5 ? 8 : 15}" stroke="#b7b5ae"/>`).join('') +
    '<path d="M400 0v28" stroke="#f6f5f2" stroke-width="2" id="fm"/>'
  /* a solid six-blade iris: each blade is one filled shape, lit from the top left */
  function iris(o) {
    const R = 52,
      r = 8 + 26 * o,
      a0 = o * 0.9,
      p = (i) => {
        const a = a0 + (i * Math.PI) / 3
        return [Math.cos(a) * r, Math.sin(a) * r]
      },
      e = (i) => {
        const [x, y] = p(i),
          [u, v] = p(i + 1),
          dx = u - x,
          dy = v - y,
          L = Math.hypot(dx, dy),
          B = (x * dx + y * dy) / L,
          k = -B + Math.sqrt(B * B - (r * r - R * R))
        return [x + (dx / L) * k, y + (dy / L) * k]
      },
      f = (q) => q.map((n) => n.toFixed(1)).join(' ')
    let s = ''
    for (let i = 0; i < 6; i++) {
      const m = e(i),
        l = 0.5 + 0.5 * Math.cos(Math.atan2(m[1], m[0]) + 2.2)
      s += `<path class="c" style="stroke-width:4;fill:color-mix(in srgb,var(--gold) ${Math.round(48 + 52 * l)}%,var(--card))" d="M${f(p(i + 1))}L${f(m)}A${R} ${R} 0 0 1 ${f(e(i + 1))}Z"/>`
    }
    $('.iris').innerHTML = s
  }
  let ciN = 0
  function ciFocus(x) {
    const c = ciN % 3,
      soft = cl(Math.abs(x - 0.6) * 2.1)
    $$('.ci .s').forEach((e, i) => {
      e.style.visibility = i === c ? '' : 'hidden'
      if (i === c) {
        e.style.opacity = 1
        e.lastChild.style.opacity = ciS += (soft - ciS) * 0.16
      }
    })
    iris(ciS)
    $('#fm').setAttribute('transform', `translate(${mix(70, -70, ciS)} 0)`)
  }
  let ciS = 0
  function ciTick(t) {
    const D = 4.2
    t += D * 0.4
    const n = Math.floor(t / D),
      u = t / D - n,
      c = n % 3,
      x = (n + 1) % 3
    ciN = n
    const soft = u < 0.34 ? 1 - io(u / 0.34) : u > 0.76 ? io((u - 0.76) / 0.24) : 0,
      sw = u > 0.88 ? io((u - 0.88) / 0.12) : 0
    $$('.ci .s').forEach((e, i) => {
      e.style.visibility = i === c || (i === x && sw > 0) ? '' : 'hidden'
      e.style.zIndex = i === x ? 2 : 1
      e.style.opacity = i === x ? sw : 1
      e.lastChild.style.opacity = i === x ? 1 : soft
      e.style.transform = `scale(${i === x ? 1.02 : 1.02 + 0.05 * u})`
    })
    ciS = soft
    iris(soft)
    $('#fm').setAttribute('transform', `translate(${mix(70, -70, soft)} 0)`)
  }
  const G = [
      ['g-wolf', 60, 120, 560, 465, '#461c35 #a85b46 #ee9b4e #fec665 #fee8b2'],
      ['g-fire', 700, 60, 360, 360, '#0a0000 #220202 #580303 #7f0203 #b00a0a'],
      ['g-solar', 1130, 130, 410, 231, '#116894 #027ec1 #0097e6 #ff8c00 #ffffff'],
      ['g-cart', 700, 470, 360, 334, '#b01e23 #ee8a22 #fbb040 #d9b285 #f5efe8'],
      ['g-spice', 1130, 420, 320, 400, '#0e0e0e #241811 #764b20 #ac7a31 #e0b45c'],
    ],
    wd = $('.world')
  G.forEach(([n, x, y, w, h]) =>
    wd.insertAdjacentHTML(
      'beforeend',
      `<img src="media/img/${n}.webp" alt="" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">`,
    ),
  )
  wd.insertAdjacentHTML(
    'beforeend',
    '<div class="sel">' +
      [
        [0, 0],
        [100, 0],
        [0, 100],
        [100, 100],
      ]
        .map(([x, y]) => `<u style="left:${x}%;top:${y}%"></u>`)
        .join('') +
      '</div>',
  )
  $('.gf .rail').innerHTML = '<span></span>'.repeat(5)
  let gk = 0,
    gs = G[0].slice(1, 5),
    gt = 0
  const pal = () => $$('.gf .rail span').forEach((s, i) => (s.style.backgroundColor = G[gk][5].split(' ')[i]))
  pal()
  /* the camera chases its target, so it can be redirected at any moment without a jump */
  function gfTick(t, d) {
    if (d && scr[3] == null && (gt += d) > 2.3) {
      gt = 0
      gk = (gk + 1) % 5
      pal()
    }
    const b = G[gk],
      f = 1 - Math.exp(-d * 5.5)
    gs = gs.map((v, i) => v + (b[i + 1] - v) * f)
    const [x, y, w, h] = gs,
      q = $('.gf .pic'),
      W = q.clientWidth,
      H = q.clientHeight * 0.7,
      far = Math.hypot(b[1] + b[3] / 2 - x - w / 2, b[2] + b[4] / 2 - y - h / 2),
      z = Math.min((W * 0.76) / w, (H * 0.8) / h) * (1 - 0.3 * cl(far / 500))
    wd.style.transform = `translate(${W / 2 - (x + w / 2) * z}px,${H / 2 - (y + h / 2) * z}px) scale(${z})`
    $('.sel').style.cssText = `transform:translate(${x - 7}px,${y - 7}px);width:${w + 14}px;height:${h + 14}px`
  }
  const vid = $('.mo video'),
    moTick = () => ($('.mo .ln').style.transform = `translateX(${(vid.currentTime / (vid.duration || 10)) * 100}%)`)
  const AL = [
    'w0',
    'w1',
    'w2',
    'w5',
    'g-wolf',
    'w8',
    'c1',
    'w3',
    'w7',
    'w4',
    'e3',
    'w9',
    'w6',
    'g-fire',
    'motion',
    'e2',
  ]
  $('.roll').innerHTML = [0, 1].map(() => AL.map((n) => `<img src="media/img/${n}.webp" alt="">`).join('')).join('')
  let rx = 0
  let rv = 0.9
  const alTick = (t, d) => {
    rv += ((scr[5] == null ? 0.9 : (scr[5] - 0.35) * 14) - rv) * 0.08
    rx = (rx + d * rv + 50) % 50
    $('.roll').style.transform = `translateX(${-rx}%)`
  }
  const cards = $$('.card'),
    tk = [(t, d) => diTick(d), edTick, ciTick, gfTick, moTick, alTick],
    T = [0, 0.4, 0, 0, 0, 0],
    TURN = [7.8, 5.2, 5, 5, 6, 4]
  let on = -1,
    held = false,
    tt = 0
  function live(i) {
    if (i === on) return
    on = i
    tt = 0
    cards.forEach((c, k) => c.classList.toggle('live', k === i))
    i === 4 && !calm ? vid.play().catch(() => {}) : vid.pause()
    scr.fill(null)
  }
  const idle = [],
    tilt = cards.map(() => [0, 0, 0, 0])
  cards.forEach((c, i) => {
    c.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || calm) return
      const r = c.getBoundingClientRect(),
        x = cl((e.clientX - r.left) / r.width),
        y = cl((e.clientY - r.top) / r.height)
      tilt[i][0] = x - 0.5
      tilt[i][1] = y - 0.5
      if (i && Math.abs(e.movementX) + Math.abs(e.movementY) > 0) {
        scr[i] = x
        if (i === 3) {
          const k = Math.min(4, Math.floor(x * 5))
          if (k !== gk) {
            gk = k
            gt = 0
            pal()
          }
        }
        if (i === 4) vid.pause()
        clearTimeout(idle[i])
        idle[i] = setTimeout(() => {
          scr[i] = null
          if (i === 4 && on === 4) vid.play().catch(() => {})
        }, 900)
      }
    })
    c.addEventListener('pointerleave', () => {
      tilt[i][0] = tilt[i][1] = 0
      scr[i] = null
      clearTimeout(idle[i])
    })
    c.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        held = true
        live(i)
      }
    })
    c.addEventListener('pointerleave', () => {
      held = false
      tt = 0
    })
    c.addEventListener('focus', () => {
      if (c.matches(':focus-visible')) {
        held = true
        live(i)
      }
    })
    c.addEventListener('blur', () => (held = false))
    c.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return
      e.preventDefault()
      enter(i)
    })
  })
  /* one transition only: the click goes straight to the slate */
  const HF = { paro: 'paro', madhu: 'madhupyaala', sup: 'supaari' }
  function enter(i) {
    goPage(i, i ? '' : '-' + HF[DI[di.g]])
  }
  const dc = cards[0]
  dc.addEventListener('pointermove', (e) => {
    const b = dc.getBoundingClientRect()
    if (e.pointerType === 'mouse') di.to = cl(((e.clientX - b.left) / b.width) * 100, 0, 100)
  })
  dc.addEventListener('pointerleave', () => {
    if (di.to == null) return
    di.to = null
  })

  /* ---- arrival: the cards are the reel's own frames, coming out of the depth and landing ---- */
  const stage = $('.stage'),
    nums = $('.nums'),
    figs = [...nums.children],
    hd = $('.cards h2'),
    FROM = [
      [-34, -10, -1900, 14],
      [22, -40, -2500, -16],
      [52, -14, -1700, -12],
      [16, 34, -2300, 15],
      [46, 40, -2900, -10],
      [-20, 46, -2100, 6],
    ]
  /* the reel hangs in depth around the numbers, and the scroll flies the camera through it */
  const rand = (i, s) => {
    const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453
    return x - Math.floor(x)
  }
  const GAP = 260,
    line = (d) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}"/></svg>`,
    ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`,
    PROPS = [
      line(ring(50, 50, 44) + ring(50, 50, 7) + ring(75, 50, 10) + ring(57.7, 73.8, 10) + ring(29.8, 64.7, 10) + ring(29.8, 35.3, 10) + ring(57.7, 26.2, 10)),
      line(ring(50, 50, 40) + ring(50, 50, 30) + ring(50, 50, 18) + 'M50 10v8M50 82v8M10 50h8M82 50h8'),
      line('M12 40h76v48H12zM12 40 84 22l4 12-72 18M30 35l6 12M48 30l6 12M66 26l6 12'),
      line('M10 38a40 12 0 1 0 80 0a40 12 0 1 0-80 0v24a40 12 0 0 0 80 0V38'),
    ],
    FL = 'w7 e3 w4 g-solar w8 c1 madhu-g e4 w9 sup-g w1 w5 c2 g-wolf e0 w6 e1 w3 paro-g e2'
      .split(' ')
      .map((n, i) => {
        const m = document.createElement('span')
        m.className = 'fly ' + ['s', 'm', 'l'][Math.floor(rand(i, 3) * 3)]
        m.innerHTML = `<img src="media/img/${n}.webp" alt="" decoding="async">`
        const s = i % 2 ? 1 : -1
        return {
          m,
          // over and under the lines of type, never behind it
          x: s * (12 + rand(i, 1) * 42),
          y: (i % 4 < 2 ? 1 : -1) * (33 + rand(i, 2) * 15),
          z: -680 - i * GAP,
          o: 1,
        }
      })
  for (let i = 0; i < 9; i++) {
    const m = document.createElement('span')
    m.className = 'fly prop'
    m.innerHTML = PROPS[i % 4]
    m.style.setProperty('--turn', 18 + rand(i, 9) * 16 + 's')
    FL.push({ m, x: (i % 2 ? 1 : -1) * (18 + rand(i, 7) * 34), y: (i % 3 ? 1 : -1) * (24 + rand(i, 8) * 20), z: -1040 - i * GAP * 2.1, o: 0.36 })
  }
  if (!calm) $('.flies').append(...FL.map((f) => f.m))
  /* everything here hangs on the scroll. v is how many screens have gone by since the top of the page. */
  const SPEED = 2600, // depth the camera covers in one screen of scroll
    OUT = 2.55, // the figures have left by here
    lean = [0, 0, 0, 0]
  /* Nothing fades in. As the hero parts, the whole reel is still a long way off, and it rushes in from there. */
  const START = 0.4,
    EYE = 1200 // the room's perspective: the camera sits this far in front of the page
  function fly(v, push) {
    const t = performance.now() / 1000,
      away = 5000 * Math.pow(1 - cl((v - START) / 0.75), 2)
    FL.forEach((f, i) => {
      const z = f.z + v * SPEED - away + push * 1500,
        // past the near frames the distance stretches, so a far one is a speck that grows, not a small picture
        far = Math.max(0, -z - EYE),
        deep = z - 800 * Math.pow(far / 1000, 2),
        turn = cl((-z - 500) / 3500),
        side = f.x < 0 ? -1 : 1,
        // far frames spread a little wider, so perspective does not gather them behind the words
        w = ((1 + (Math.max(0, -z) / 900) * 0.4) * (EYE - deep)) / (EYE - Math.min(z, EYE - 1)),
        // while the hero is up they are drawn all but invisibly, so none has to be drawn mid-flight
        q = Math.max(v > START ? f.o * cl((z + 5400) / 600) : 0, v < OUT ? 0.004 : 0) * (1 - cl((z - 780) / 150))
      f.m.style.visibility = q > 0.003 ? 'visible' : 'hidden'
      if (q <= 0.003) return
      f.m.style.opacity = q
      // it keeps floating when the scroll rests
      f.m.style.transform = `translate3d(${f.x * w + Math.sin(t * 0.5 + i * 1.7) * 0.6}vw,${f.y * w + Math.cos(t * 0.6 + i * 2.3) * 0.9}vh,${deep.toFixed(1)}px) rotateY(${(-f.x * 0.2 + side * 62 * turn + Math.sin(t * 0.4 + i) * 2).toFixed(2)}deg) rotateX(${((f.y < 0 ? 1 : -1) * 34 * turn).toFixed(2)}deg)`
    })
  }
  /* Both figures as one block, so the small line keeps its place under the big one: from far back, tilted, counting
     as they come; they straighten, drift closer, and sweep past. [starts, arrives, gone], in screens of scroll. */
  const BEAT = [START, 1.12, OUT],
    DEEP = -11000
  function figures(v, push = 0) {
    figs.forEach((e) => {
      const [a, b, c] = BEAT,
        r = Math.pow(1 - cl((v - a) / (b - a)), 2.4),
        k = cl((v - b) / (c - b)),
        z = DEEP * r + 230 * k + 560 * Math.pow(k, 2.5) + push * 700,
        q = cl((z - DEEP) / 1200) * (1 - cl((z - 400) / 330))
      e.style.visibility = q > 0 && v > a && v < c ? 'visible' : 'hidden'
      e.style.opacity = q
      // set at twice the size and scaled by half, so it is still sharp when it fills the screen
      e.style.transform = `translate(-50%,-50%) translate3d(0,0,${z.toFixed(1)}px) rotateX(${(20 * r - 10 * k * k).toFixed(2)}deg) rotateY(${(16 * r - 8 * k * k).toFixed(2)}deg) scale(.5)`
      const n = e.querySelector('[data-n]'),
        now = String(Math.round(n.dataset.n * (1 - Math.pow(1 - cl((v - a) / ((b - a) * 1.3)), 3))))
      if (n.textContent !== now) n.textContent = now
    })
  }
  function tunnel(v, push) {
    fly(v, push)
    figures(v, push)
    // the camera leans a little toward the pointer
    lean[2] += (lean[0] - lean[2]) * 0.06
    lean[3] += (lean[1] - lean[3]) * 0.06
    $('.flies').style.transform = nums.style.transform = `rotateX(${(-lean[3] * 5).toFixed(2)}deg) rotateY(${(lean[2] * 7).toFixed(2)}deg)`
  }
  if (!calm)
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return
        lean[0] = e.clientX / innerWidth - 0.5
        lean[1] = e.clientY / innerHeight - 0.5
      },
      { signal, passive: true },
    )
  const pinned = () => !calm && innerWidth > 900 && innerHeight > 640,
    ease = soft
  /* a short scroll starts the landing, then it plays by itself. Cards can be clicked from the first moment. */
  let landed = false,
    vel = 0,
    A = 0
  const LAND = 1.3
  /* a press while the cards are still flying opens the card under the pointer, or the one about to land there */
  $('.room').addEventListener('pointerdown', (e) => {
    if (e.button || calm || !pinned() || !landed || A >= LAND) return
    let i = cards.indexOf(e.target.closest('.card'))
    if (i < 0) {
      const g = $('.grid').getBoundingClientRect(),
        x = e.clientX - g.left,
        y = e.clientY - g.top
      i = cards.findIndex(
        (c) =>
          x >= c.offsetLeft - cards[0].offsetLeft &&
          x <= c.offsetLeft - cards[0].offsetLeft + c.offsetWidth &&
          y >= c.offsetTop - cards[0].offsetTop &&
          y <= c.offsetTop - cards[0].offsetTop + c.offsetHeight,
      )
    }
    if (i >= 0) enter(i)
  })
  /* the hero lies over the start of this section: the numbers come out of the depth as it parts */
  let top = 0
  const REST = 2.85, // screens of scroll at which the cards stand still, ready to pick from
    place = () => {
      top = stage.getBoundingClientRect().top + scrollY
      // where "Reels" in the page's own navigation should land: on the cards, not on the numbers before them
      stage.dataset.railOffset = ((landing() - top + 64) / innerHeight).toFixed(3)
    },
    landing = () =>
      pinned() ? top + innerHeight * REST : $('.cards').getBoundingClientRect().top + scrollY - 70
  function arrive(d = 0) {
    const P = pinned()
    if (P) {
      const v = (scrollY - top) / innerHeight
      // the cards come out of the figures' sweep
      landed = landed ? v > 2.12 : v > 2.28
      A = cl(A + (landed ? d : -d * 1.6), 0, LAND)
      tunnel(v, landed ? cl(A / 0.6) : 0)
      cards.forEach((c, i) => {
        const k = ease(cl((A - i * 0.07) / 0.9)),
          f = FROM[i],
          r = 1 - k
        const q = tilt[i]
        q[2] += (q[0] - q[2]) * 0.11
        q[3] += (q[1] - q[3]) * 0.11
        const w = i === 5 ? 1.2 : i ? 6 : 4
        c.style.transform = `translate3d(${f[0] * r}vw,${f[1] * r}vh,${f[2] * r + (Math.abs(q[2]) + Math.abs(q[3])) * 14}px) rotateY(${f[3] * r + q[2] * w}deg) rotateX(${-q[3] * w}deg)`
        c.style.setProperty('--mx', -q[2] * 10 + 'px')
        c.style.setProperty('--my', -q[3] * 8 + 'px')
        c.style.opacity = Math.max(0.004, cl((A - i * 0.07) / 0.22)) // never fully gone, so landing draws nothing new
      })
      const h = ease(cl((A - 0.55) / 0.6))
      hd.style.opacity = h
      hd.style.transform = `translateY(${(1 - h) * 24}px)`
    } else {
      if (!calm) {
        // on a phone the numbers have a pinned stretch of their own before the cards
        const v = (scrollY - top) / innerHeight
        if (v < 3.7) tunnel(v, 0)
      }
      ;[hd, ...cards].forEach((e) => {
        e.style.transform = e.style.opacity = e.style.visibility = ''
      })
      landed = true
    }
    $('.grid').style.pointerEvents = landed ? '' : 'none'
    if (P && !landed && on >= 0) live(-1)
  }

  addEventListener(
    'resize',
    () => {
      place()
      arrive()
    },
    { signal },
  )
  diSet()
  diDraw()
  T.forEach((t, i) => {
    if (i) tk[i](t, 0)
  })
  moTick()
  vid.addEventListener('loadeddata', moTick)
  place()
  if (back) {
    landed = true
    A = LAND
    history.scrollRestoration = 'manual'
    scrollTo(0, landing())
  }
  let ly = scrollY
  arrive()
  let L = 0,
    tick = 0,
    near = true
  new IntersectionObserver((q) => (near = q.at(-1).isIntersecting)).observe(root)
  if (!calm)
    raf = requestAnimationFrame(function f(n) {
      const d = Math.min(0.05, (n - L) / 1000 || 0.016)
      L = n
      raf = requestAnimationFrame(f)
      // the previews wait until the slate has cleared the screen
      if (window.covered || !near || document.documentElement.classList.contains('in')) return
      if (!(tick++ % 60)) place()
      vel += ((scrollY - ly) / (d * 60 || 1) - vel) * 0.12
      ly = scrollY
      arrive(d)
      const r = $('.grid').getBoundingClientRect(),
        vis = landed && r.top < innerHeight * 0.8 && r.bottom > innerHeight * 0.15
      if (vis) {
        if (on < 0) live(0)
        if (!held) {
          if (innerWidth <= 900) {
            let b = on,
              m = 1e9
            cards.forEach((c, i) => {
              const q = c.getBoundingClientRect(),
                y = Math.abs(q.top + q.height / 2 - innerHeight * 0.45)
              if (y < m - 4) {
                m = y
                b = i
              }
            })
            const pair = b === 1 || b === 2 ? [1, 2] : b === 3 || b === 4 ? [3, 4] : [b]
            if (!pair.includes(on)) live(pair[0])
            else if ((tt += d) > 4.5 && pair.length > 1) live(pair[(pair.indexOf(on) + 1) % 2])
          } else if ((tt += d) > TURN[on]) live((on + 1) % 6)
        }
        const v = scr[on]
        if (on === 1 && v != null) T[1] += (v * LEN * 0.999 - (((T[1] % LEN) + LEN) % LEN)) * 0.2
        else if (on === 2 && v != null) ciFocus(v)
        else if (on === 4 && v != null) {
          if (!vid.seeking) vid.currentTime = v * (vid.duration || 10) * 0.995
        } else T[on] += d
        if (!(on === 2 && v != null)) tk[on](T[on], d)
        if (on !== 0) diRest(d)
        if (on !== 5) alTick(0, d * 0.25)
      } else if (on >= 0 && !held) live(-1)
    })
  return () => {
    cancelAnimationFrame(raf)
    stop.abort()
  }
}
