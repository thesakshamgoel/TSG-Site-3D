import { useEffect, useState } from 'react'
import { asset } from '../data/asset'
import './MobileTabBar.css'

/**
 * Phone navigation: his mark goes home, four words go to the sections, and a
 * gold plate slides under the one on screen. It tucks away while you scroll
 * down and returns the moment you scroll up. Transform only.
 */
const TABS = [
  { id: 'top', label: 'Home' },
  { id: 'reels', label: 'Reels' },
  { id: 'about', label: 'About' },
  { id: 'credentials', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
]

function layoutTop(el) {
  let y = 0
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop
  // a section that starts under another (the reel sits beneath the hero) says
  // how far in, in screen heights, it really begins
  return y + (parseFloat(el.dataset?.railOffset) || 0) * window.innerHeight
}

export default function MobileTabBar({ onNavigate }) {
  const [active, setActive] = useState(0)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let raf = null
    let lastY = window.scrollY
    const update = () => {
      raf = null
      const y = window.scrollY
      const vh = window.innerHeight
      const max = Math.max(1, document.documentElement.scrollHeight - vh)
      // section you are in = the last one whose top has passed mid-screen.
      // Layout offsets, not getBoundingClientRect: the page's entrance
      // animation tilts <main> in 3D, which distorts on-screen rects.
      let a = 0
      TABS.forEach((t, i) => {
        if (i === 0) return
        const el = document.getElementById(t.id)
        if (el && layoutTop(el) < y + vh * 0.5) a = i
      })
      setActive(a)
      // tuck away on the way down, back on the way up, always shown at the ends
      const dy = y - lastY
      if (Math.abs(dy) > 6) {
        setHidden(dy > 0 && y > vh * 0.6 && y < max - 40)
        lastY = y
      }
    }
    const onScroll = () => { if (raf == null) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    // the page is still settling when the dock mounts (pinned sections take
    // their heights a moment later), so re-check whenever the layout resizes
    const ro = window.ResizeObserver ? new ResizeObserver(onScroll) : null
    ro?.observe(document.body)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      ro?.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const go = (i) => {
    setActive(i)
    setHidden(false)
    try { navigator.vibrate?.(8) } catch { /* not supported */ }
    onNavigate(TABS[i].id)
  }

  return (
    <nav className={`mtab ${hidden ? 'is-hidden' : ''} ${active ? '' : 'is-home'}`} aria-label="Primary" style={{ '--i': Math.max(0, active - 1) }}>
      <button type="button" className="mtab__home" onClick={() => go(0)} aria-label="Home" aria-current={active ? undefined : 'page'}>
        <img src={asset('/logo.svg')} alt="" width="34" height="34" />
      </button>
      <div className="mtab__row">
        <span className="mtab__plate" aria-hidden="true" />
        {TABS.slice(1).map((t, k) => (
          <button key={t.id} type="button" className={active === k + 1 ? 'is-active' : ''} onClick={() => go(k + 1)} aria-current={active === k + 1 ? 'page' : undefined}>
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  )
}
