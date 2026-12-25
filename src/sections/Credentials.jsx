import { useEffect, useRef, useState } from 'react'
import { CERTIFICATES } from '../data/seed'
import { useReducedMotion } from '../hooks/useReducedMotion'
import './Credentials.css'

const n = (v) => +v.toFixed(2)
const polar = (r, deg) => [n(Math.cos((deg * Math.PI) / 180) * r), n(Math.sin((deg * Math.PI) / 180) * r)]

/* ── laurel: two branches, each leaf a solid shape in two tones ────────── */
const LEAVES = Array.from({ length: 11 }, (_, i) => {
  const a = 103 + i * 13.2 // from the foot of the wreath, up the left side
  const [x, y] = polar(100, a)
  const s = 1 - Math.abs(i - 5) * 0.035
  return [
    { x, y, turn: a + 180 + 34, s, i }, // the outer leaf of each pair, then the inner
    { x, y, turn: a + 180 - 40, s: s * 0.86, i: i + 0.5 },
  ]
}).flat()

function Branch({ mirror }) {
  const [x0, y0] = polar(100, 96)
  const [x1, y1] = polar(100, 240)
  return (
    <g transform={mirror ? 'scale(-1 1)' : undefined}>
      <path className="crd__stem" pathLength="1" d={`M${x0} ${y0}A100 100 0 0 1 ${x1} ${y1}`} />
      {LEAVES.map((l, k) => (
        <g key={k} transform={`translate(${l.x} ${l.y}) rotate(${n(l.turn)}) scale(${n(l.s)})`}>
          <g className="crd__leaf" style={{ '--i': l.i }}>
            <path className={mirror ? 'crd__lo' : 'crd__hi'} d="M0 0C-9-8-9-24 0-36z" />
            <path className={mirror ? 'crd__hi' : 'crd__lo'} d="M0 0C9-8 9-24 0-36z" />
          </g>
        </g>
      ))}
    </g>
  )
}

function Laurel({ title, children, order, medal }) {
  return (
    <figure className={`crd__laurel ${medal ? 'is-main' : ''}`} style={{ '--o': order }}>
      <svg viewBox="-142 -128 284 256" aria-hidden="true">
        <Branch />
        <Branch mirror />
        {medal && (
          <g className="crd__coin" transform="translate(0 100)">
            <circle r="17" fill="#0a0908" />
            <circle r="13.5" fill="#d9a863" />
            <circle r="10" fill="none" stroke="#7a5424" strokeWidth="1" />
            <path d="M-3-4.5 0-6.5V6.5M-3.5 6.5h7" fill="none" stroke="#5b3c16" strokeWidth="2" />
          </g>
        )}
      </svg>
      <figcaption>
        <strong>{title}</strong>
        <span>{children}</span>
      </figcaption>
    </figure>
  )
}

/* ── training: a certificate each, engraved like the paper ones ───────── */
// fine-line seal: one closed wave, turned a little each time
const seal = (k, depth) =>
  Array.from({ length: 7 }, (_, j) => {
    const pts = Array.from({ length: 241 }, (_, i) => {
      const a = i * 1.5
      const r = 47 - depth + depth * Math.sin(((a * k + j * (360 / 7)) * Math.PI) / 180)
      return polar(r, a).join(' ')
    })
    return `M${pts.join('L')}Z`
  })
const SEAL = seal(10, 10)

function Paper({ cert, i, onOpen }) {
  return (
    <li className="crd__paper" data-in style={{ '--i': i }}>
      <svg className="crd__seal" viewBox="-50 -50 100 100" aria-hidden="true">
        <g>
          {SEAL.map((d, j) => (
            <path key={j} d={d} pathLength="1" style={{ '--j': j }} />
          ))}
        </g>
      </svg>
      <span className="crd__yr">{cert.year}</span>
      <div className="crd__what">
        <h3>{cert.title}</h3>
        <p>{cert.issuer.split(' · ')[0]}</p>
        {cert.scan && (
          <button type="button" data-scan={cert.id} aria-label={`View original certificate: ${cert.title}`} onClick={() => onOpen(cert)}>
            <img src={cert.thumb} width="240" height="170" alt="" loading="lazy" />
            View original
          </button>
        )}
      </div>
    </li>
  )
}

/* ── the real document, grown out of the thumbnail you pressed ─────────── */
const EASE = 'cubic-bezier(0.65, 0, 0.2, 1)'
function Certificate({ cert, onClose }) {
  const box = useRef(null)
  const img = useRef(null)
  const reduced = useReducedMotion()
  const fromThumb = () => {
    const a = document.querySelector(`[data-scan="${cert.id}"] img`).getBoundingClientRect()
    const b = img.current.getBoundingClientRect()
    return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})`
  }
  useEffect(() => {
    const d = box.current
    d.showModal()
    document.documentElement.style.overflow = 'hidden'
    if (!reduced) {
      d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' })
      const el = img.current
      el.style.opacity = 0
      // grows once the picture is ready, so it never arrives half drawn
      el.decode().catch(() => {}).then(() => {
        el.style.opacity = ''
        el.animate([{ transform: fromThumb() }, { transform: 'none' }], { duration: 620, easing: EASE })
      })
    }
    return () => (document.documentElement.style.overflow = '')
    // runs once: the document is mounted open
  }, [])
  const closing = useRef(false)
  const close = async () => {
    if (closing.current) return
    closing.current = true
    if (!reduced) {
      box.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 220, easing: 'ease-in', fill: 'both' })
      await img.current.animate([{ transform: 'none' }, { transform: fromThumb() }], { duration: 480, easing: EASE, fill: 'forwards' }).finished
    }
    box.current?.close()
    onClose()
  }
  return (
    <dialog className="crd__doc" ref={box} aria-label={`Certificate: ${cert.title}`} data-lenis-prevent
      onCancel={(e) => (e.preventDefault(), close())} onClick={(e) => e.target !== img.current && close()}>
      <img ref={img} src={cert.scan} width="1800" height={cert.scanHeight} alt={`${cert.course}, certificate awarded to Saksham Goel`} />
      <button type="button" aria-label="Close" onClick={close}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
      </button>
    </dialog>
  )
}

/** Recognition: the gold medal between the two festival awards, then the training behind them. */
export default function Credentials({ certificates }) {
  const ref = useRef(null)
  // the degree is the medal itself, so it is not listed twice
  const training = certificates.filter((c) => c.id !== 'cert-wwi-degree').map((c) => ({ ...CERTIFICATES.find((s) => s.id === c.id), ...c }))
  const [doc, setDoc] = useState(null)

  useEffect(() => {
    const root = ref.current
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { threshold: 0.35 }
    )
    root.querySelectorAll('[data-in]').forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [])

  return (
    <section className="crd container" id="credentials" ref={ref} aria-labelledby="crd-h">
      <h2 className="about__h" id="crd-h">Recognition</h2>
      <div className="crd__top" data-in>
        <Laurel title="Best Film" order={0}>Parda Short Film Festival, 2025</Laurel>
        <Laurel title={<>Gold<br />Medalist</>} order={1} medal>BSc. in Filmmaking, Whistling Woods International, 2025</Laurel>
        <Laurel title="Best Editor" order={2}>Parda Short Film Festival, 2025</Laurel>
      </div>
      <ul className="crd__list">
        {training.map((c, i) => (
          <Paper key={c.id} cert={c} i={i} onOpen={setDoc} />
        ))}
      </ul>
      {doc && <Certificate cert={doc} onClose={() => setDoc(null)} />}
    </section>
  )
}
