import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource/dm-mono/400.css'
import './base.css'
import { $ } from './dom'
import { PAGES } from './routes'

// The frame every reel page shares: navigation on top, the next reel and the legal links at the bottom.
const cur = PAGES.findIndex((p) => p.name === document.body.dataset.slate)
const next = (cur + 1) % PAGES.length

$('#nav').outerHTML =
  `<nav class="nav" aria-label="Reels"><a class="home" href="./" data-p="-1" aria-label="TSG Studios, back to home"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4l-6 6 6 6"/></svg><span>TSG Studios</span></a><div class="reels">${PAGES.map((p, i) => `<a href="${p.href}" data-p="${i}"${i === cur ? ' aria-current="page"' : ''}>${p.name}</a>`).join('')}</div></nav>`

const n = PAGES[next]
$('#next').outerHTML =
  `<footer><div class="next"><a href="${n.href}" data-p="${next}"><span class="nx"><img src="${n.img}" alt="" loading="lazy"></span><span><small>Next reel</small><strong>${n.name}</strong><em>${n.line}</em></span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg></a></div>
<div class="legal"><span>&copy; ${new Date().getFullYear()} Saksham Goel</span><a href="./#contact">Contact</a><a href="./#privacy">Privacy notice</a><a href="./#terms">Terms</a></div></footer>`

// on a phone the reels scroll sideways: bring the current one into view
requestAnimationFrame(() => {
  const r = $('.reels')
  const a = $('[aria-current]', r)
  if (a) r.scrollLeft = a.offsetLeft - r.offsetLeft - r.clientWidth / 2 + a.offsetWidth / 2
})
