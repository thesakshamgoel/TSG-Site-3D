import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import Nav from './components/Nav'
import Hero from './sections/Hero'
import Marquee from './sections/Marquee'
import Reels from './sections/Reels'
import Credentials from './sections/Credentials'
import About from './sections/About'
import Footer from './components/Footer'
import Loader from './components/Loader'
import Cursor from './components/Cursor'
import ToastViewport from './components/Toast'
import FilmHUD from './components/FilmHUD'
import InstaFeed from './components/InstaFeed'
import ScrollProgress from './components/ScrollProgress'
import MobileTabBar from './components/MobileTabBar'
import ConsolePin from './console/ConsolePin'
import { usePortfolio } from './data/store'
import { thumbFor } from './data/media'
import { firebaseEnabled } from './firebase/config'
import { watchOwner } from './firebase/auth'
import { useLenis } from './hooks/useLenis'
import ConsentBar from './components/ConsentBar'
import LegalDialog from './components/LegalDialog'
import StarTunnel from './components/StarTunnel'
import './App.css'

// Code-split the heavy bits so the hero content paints first.
const DevConsole = lazy(() => import('./console/DevConsole'))

// coming back from a reel, or following a link to one part of the page: no intro
const START = window.START || ''
const BACK = START === '#in'
const DIRECT = BACK || /^#(about|credentials|reviews|contact|privacy|terms)$/.test(START)

// stars are 0.7 bright over the hero, full while the cards are pinned, and stay
// on at half strength behind the rest of the page
// The section's position is measured about once a second, never per frame, so
// this adds no layout work to scrolling.
const wall = { top: 0, h: 0, at: -1e9 }
function pageStars() {
  const now = performance.now()
  if (now - wall.at > 1000) {
    wall.at = now
    const el = document.getElementById('reels')
    if (el) {
      let y = 0
      for (let n = el; n; n = n.offsetParent) y += n.offsetTop
      wall.top = y
      wall.h = el.offsetHeight
    }
  }
  if (!wall.h) return 0.7
  const H = window.innerHeight
  const top = wall.top - window.scrollY
  // the reel can sit under the hero (top 0): then it "arrives" as the camera
  // pushes into the hero's logo, not at page load
  const arrive = wall.top < H
    ? Math.min(1, Math.max(0, (window.scrollY - wall.top - 0.4 * H) / (0.5 * H)))
    : Math.min(1, Math.max(0, 1 - top / H))
  const leave = Math.min(1, Math.max(0, (top + wall.h) / H))
  return 0.5 + (0.2 + 0.3 * arrive) * leave
}

const WORDS = ['Light', 'Story', 'Shoot', 'Editing', 'VFX', 'Sound', 'DI', 'Grade', 'Deliver']

export default function App() {
  const data = usePortfolio()
  // loaded: the hand-off has started and the page is revealed under the
  // loader; logoLanded: the loader's mark has landed on the hero logo
  const [loaded, setLoaded] = useState(DIRECT)
  const [logoLanded, setLogoLanded] = useState(DIRECT)
  const [consoleOpen, setConsoleOpen] = useState(false)
  // the console opens only for the owner's Google account (Firebase Auth)
  const [ownerAuthed, setOwnerAuthed] = useState(false)
  const consoleAuthed = firebaseEnabled && ownerAuthed

  useEffect(() => watchOwner((user) => setOwnerAuthed(!!user)), [])
  // "Get in touch" asks the About section to open a specific contact tab.
  // The bumping nonce makes repeat clicks re-trigger the switch.
  const [contactReq, setContactReq] = useState({ tab: 'project', n: 0 })

  // film frames for the loader's reel tunnel (small thumbnails, fast to fetch)
  const loaderThumbs = useMemo(
    () => data.projects.filter((p) => p.category === 'film').slice(0, 14).map((p) => thumbFor(p)),
    [data.projects]
  )
  const progressSections = useMemo(
    () => [
      { id: 'top', label: 'Intro' },
      { id: 'reels', label: 'Reels' },
      { id: 'about', label: 'About' },
      { id: 'credentials', label: 'Recognition' },
      { id: 'reviews', label: 'Kind words' },
      { id: 'contact', label: 'Contact' },
    ],
    []
  )
  // privacy notice / terms: open from the footer or a #privacy / #terms link
  const [legal, setLegal] = useState(() => (/^#(privacy|terms)$/.test(window.location.hash) ? window.location.hash.slice(1) : null))
  const openLegal = useCallback((page) => {
    setLegal(page)
    try { history.replaceState(null, '', `#${page}`) } catch {}
  }, [])
  const closeLegal = useCallback(() => {
    setLegal(null)
    try { history.replaceState(null, '', window.location.pathname + window.location.search) } catch {}
  }, [])
  const paused = !!(consoleOpen || legal)
  const { scrollToId } = useLenis(logoLanded, paused)

  // section titles reveal as they enter the viewport
  useEffect(() => {
    if (!loaded) return
    document.documentElement.classList.add('js-reveal')
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { threshold: 0.2 }
    )
    const scan = () => document.querySelectorAll('.section-title:not(.is-in)').forEach((el) => io.observe(el))
    scan()
    const t = setInterval(scan, 1500) // catches titles mounted later (galleries, tabs)
    return () => {
      clearInterval(t)
      io.disconnect()
      document.documentElement.classList.remove('js-reveal')
    }
  }, [loaded])

  // Hold the page still while the loader is up. The scroll bar stays where it
  // is (hiding it with overflow: hidden and bringing it back made the whole
  // page, loader included, jump sideways); scrolling input is blocked instead.
  useEffect(() => {
    if (logoLanded) return
    const block = (e) => { e.preventDefault(); e.stopImmediatePropagation() }
    const KEYS = [' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']
    const keys = (e) => KEYS.includes(e.key) && block(e)
    const pin = () => window.scrollY && window.scrollTo(0, 0)
    const opt = { capture: true, passive: false }
    window.addEventListener('wheel', block, opt)
    window.addEventListener('touchmove', block, opt)
    window.addEventListener('keydown', keys, opt)
    window.addEventListener('scroll', pin, { passive: true })
    return () => {
      window.removeEventListener('wheel', block, opt)
      window.removeEventListener('touchmove', block, opt)
      window.removeEventListener('keydown', keys, opt)
      window.removeEventListener('scroll', pin)
    }
  }, [logoLanded])

  // flag the body so mobile-only layout (footer bottom-padding) can make room
  // for the fixed bottom tab bar
  useEffect(() => {
    document.body.classList.add('has-mobile-tabs')
    return () => document.body.classList.remove('has-mobile-tabs')
  }, [])

  // Open the console with Ctrl/Cmd + Shift + K or the #console hash
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setConsoleOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    if (window.location.hash === '#console') setConsoleOpen(true)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setConsoleOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const navigate = useCallback(
    (id) => {
      if (id === 'contact') setContactReq((r) => ({ tab: 'project', n: r.n + 1 }))
      scrollToId(id)
    },
    [scrollToId]
  )

  // a link from a reel page to one part of this one
  useEffect(() => {
    if (!DIRECT || BACK) return
    const id = START.slice(1)
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 300)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      {!logoLanded && (
        <Loader
          name={data.profile.name}
          thumbs={loaderThumbs}
          onReveal={() => setLoaded(true)}
          onDone={() => setLogoLanded(true)}
        />
      )}

      <Cursor />
      <ToastViewport />
      {logoLanded && <FilmHUD />}
      {logoLanded && <ScrollProgress sections={progressSections} onNavigate={navigate} />}

      <div className="aurora" aria-hidden="true" />
      {/* one star field for the hero and the films wall: fixed, so it never
          scrolls away or restarts between the two */}
      <StarTunnel className="page-stars" intensity={pageStars} />

      <div id="top" className="app">
        <Nav
          name={data.profile.name}
          onOpenConsole={() => setConsoleOpen(true)}
          onNavigate={navigate}
        />

        <main>
          <Hero
            profile={data.profile}
            ready={loaded}
            logoHidden={!logoLanded}
          />

          <Reels back={BACK} onReady={() => window.homeReady?.()} />

          <Marquee words={WORDS} reverse />

          <About
            profile={data.profile}
            projects={data.projects}
            reviews={data.displayReviews}
            contactReq={contactReq}
          >
            <Credentials certificates={data.certificates} />
          </About>

          <InstaFeed profile={data.profile} />
        </main>

        <Footer profile={data.profile} onOpenConsole={() => setConsoleOpen(true)} onOpenLegal={openLegal} />
      </div>

      {logoLanded && <MobileTabBar onNavigate={navigate} />}


      {legal && <LegalDialog page={legal} onClose={closeLegal} onSwitch={openLegal} />}
      <ConsentBar onOpenLegal={openLegal} />

      {consoleOpen &&
        (consoleAuthed ? (
          <Suspense fallback={null}>
            <DevConsole data={data} onClose={() => setConsoleOpen(false)} />
          </Suspense>
        ) : (
          <ConsolePin onClose={() => setConsoleOpen(false)} />
        ))}
    </>
  )
}
