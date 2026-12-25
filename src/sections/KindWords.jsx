import { useEffect, useState } from 'react'
import { thumbHiFor, thumbFallbackFor } from '../data/media'
import { useImgFallback } from '../hooks/useImgFallback'
import { useLetterbox, letterboxCrop } from '../hooks/useLetterbox'
import { useReducedMotion } from '../hooks/useReducedMotion'
import './KindWords.css'

const STAY = 8000

// the film a review is about: the title quoted in its role first, then any film
// title named in the role or the quote. A review that names no film borrows a
// highlighted one, so the screen always has a picture.
function filmFor(r, projects, i = 0) {
  const films = (projects || []).filter((p) => p.mediaType !== 'image' && (p.youtubeId || p.vimeoId))
  const norm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
  const quoted = norm((/["“”]([^"“”]+)["“”]/.exec(r.role || '') || [])[1])
  const exact = quoted && films.find((p) => norm(p.title) === quoted)
  if (exact) return exact
  const hay = ' ' + norm(`${r.role} ${r.quote}`) + ' '
  const hit = films
    .filter((p) => norm(p.title).length > 3 && hay.includes(' ' + norm(p.title) + ' '))
    .sort((a, b) => b.title.length - a.title.length)[0]
  if (hit) return hit
  const pool = films.filter((p) => p.highlight || p.featured)
  const list = pool.length ? pool : films
  return list.length ? list[i % list.length] : null
}
const plain = (role) => String(role || '').replace(/\s+—\s+/g, ', ').replace(/["“”]/g, '')

function Still({ film }) {
  const t = useImgFallback(film ? thumbHiFor(film) : '', film ? thumbFallbackFor(film) : '', film?.id)
  const bars = useLetterbox(t.broken ? '' : t.src)
  if (!film || t.broken) return null
  return <img src={t.src} alt="" loading="lazy" decoding="async" onError={t.onError} style={letterboxCrop(bars)} />
}

/** Reviews on a cinema screen: the film fills it, and what its maker said is the subtitle. */
export default function KindWords({ reviews, projects, onLeave }) {
  const reduced = useReducedMotion()
  const [[on, was], setOn] = useState([0, -1])
  const [auto, setAuto] = useState(true)
  const [held, setHeld] = useState(false)
  const [root, setRoot] = useState(null)
  const [seen, setSeen] = useState(false)
  const n = reviews?.length || 0
  const show = (i) => setOn(([a, b]) => (a === i ? [a, b] : [i, a]))
  useEffect(() => {
    if (!root) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 })
    io.observe(root)
    return () => io.disconnect()
  }, [root])
  const run = auto && seen && !held && !reduced && n > 1
  useEffect(() => {
    if (!run) return
    const t = setTimeout(() => show((on + 1) % n), STAY)
    return () => clearTimeout(t)
  }, [run, on, n])
  if (!n) return null
  const films = reviews.map((r, i) => filmFor(r, projects, i))

  return (
    <div className={`kw container ${seen ? 'is-seen' : ''} ${run ? 'is-run' : ''}`} id="reviews" ref={setRoot}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)}>
      <h2 className="about__h">Kind words</h2>
      <div className="kw__screen">
        {reviews.map((r, i) => {
          const stars = Number(r.rating) || 0
          return (
            <figure key={r.id} className={`kw__shot ${i === on ? 'is-on' : i === was ? 'is-off' : ''}`} aria-hidden={i !== on}>
              <span className="kw__still"><Still film={films[i]} /></span>
              <div className="kw__sub">
                {stars > 0 && <span className="kw__stars" aria-label={`${stars} out of 5`}>{'★'.repeat(stars)}</span>}
                <blockquote>
                  {r.quote.split(' ').map((w, k) => (
                    <span key={k}><i style={{ '--k': k }}>{w}</i> </span>
                  ))}
                </blockquote>
                <figcaption><b>{r.name}</b><span>{plain(r.role)}</span></figcaption>
              </div>
            </figure>
          )
        })}
      </div>
      <div className="kw__row" style={{ '--stay': `${STAY}ms`, '--n': n + 1 }}>
        {reviews.map((r, i) => (
          <button key={r.id} type="button" className={i === on ? 'is-on' : ''} aria-pressed={i === on} aria-label={`Review by ${r.name}`}
            onClick={() => (setAuto(false), show(i))}>
            <span className="kw__thumb"><Still film={films[i]} /></span>
            <span className="kw__who"><b>{r.name}</b><small>{films[i]?.title}</small></span>
          </button>
        ))}
        <button type="button" className="kw__leave" onClick={onLeave}>
          <span className="kw__who"><b>Worked with me?</b><small>Leave a review</small></span>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" /></svg>
        </button>
      </div>
    </div>
  )
}
