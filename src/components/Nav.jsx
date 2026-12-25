import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import AuthPortal from './AuthPortal'
import { PAGES } from '../reels/routes'
import './Nav.css'
import { asset } from '../data/asset'
import { useReducedMotion } from '../hooks/useReducedMotion'


export default function Nav({ name, onOpenConsole, onNavigate }) {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const reduced = useReducedMotion()
  // a thin gold line slides to whatever you point at
  const [hover, setHover] = useState(null)

  useEffect(() => {
    let raf = null
    let lastY = window.scrollY
    let travel = 0 // how far the page has moved in the current direction
    const onScroll = () => {
      if (raf != null) return
      raf = requestAnimationFrame(() => {
        raf = null
        const y = window.scrollY
        setScrolled(y > 40)
        // Down hides the bar, up brings it back. It takes a deliberate move
        // (not a twitch) to flip it, and it always shows near the top.
        const dy = y - lastY
        lastY = y
        travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy
        if (y < 90) setHidden(false)
        else if (travel > 36) setHidden(true)
        else if (travel < -14) setHidden(false)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (e, id) => {
    if (onNavigate) {
      e.preventDefault()
      onNavigate(id)
    }
  }

  return (
    <header
      className={`nav ${scrolled ? 'nav--scrolled' : ''} ${hidden ? 'nav--hidden' : ''}`}
      onFocusCapture={() => setHidden(false)}
    >
      <div className="nav__inner">
        <a href="#top" className="nav__brand" onClick={(e) => go(e, 'top')}>
          <img className="nav__logo" src={asset('/logo.svg')} alt={name} />
          <span className="nav__name">TSG Studios</span>
        </a>

        <nav className="nav__links" aria-label="Reels" onPointerLeave={() => setHover(null)}>
          {PAGES.map((p, i) => (
            // data-p: the slate handles the click
            <a
              key={p.href}
              href={p.href}
              data-p={i}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            >
              {p.name}
              {hover === i && (
                <motion.span
                  layoutId="nav-line"
                  className="nav__line"
                  transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 38, mass: 0.7 }}
                />
              )}
            </a>
          ))}
        </nav>

        <div className="nav__right">
          <button
            className="nav__cta"
            onClick={() => onNavigate && onNavigate('contact')}
          >
            Get in touch
          </button>
          <AuthPortal onOpenConsole={onOpenConsole} />
        </div>
      </div>
    </header>
  )
}
