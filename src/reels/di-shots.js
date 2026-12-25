import PAL from './palettes.json'

/** The graded films: id, title, number of shots, picture shape, and the shot that stands for the film. */
export const SERIES = [
  { id: 'supaari', name: 'Supaari', work: 'Cinematography, edit, DI, VFX, motion graphics and DIT', n: 12, ar: 1920 / 954, lead: 10, tint: '#06171b' },
  { id: 'madhupyaala', name: 'Madhupyaala', work: 'Edit and DI', n: 8, ar: 1920 / 954, lead: 5, tint: '#1a0b1d' },
  { id: 'paro', name: 'Paro', work: 'Cinematography, edit and DI', n: 5, ar: 16 / 9, lead: 4, tint: '#200708' },
  { id: 'sunona', name: 'Suno Na', work: 'Cinematography and DI', n: 9, ar: 1434 / 1080, lead: 4, tint: '#0a1a15' },
]
export const key = (id, i) => `${id}-${String(i + 1).padStart(2, '0')}`
/** five colours of a shot: what they were in log, and what the grade made of them */
export const palette = (k) => ({ log: PAL[k][0], grade: PAL[k][1] })
/** a film's shots as one strip of its own graded colours */
export const barcode = ({ id, n }) => {
  const c = Array.from({ length: n }, (_, i) => PAL[key(id, i)][1].slice(1)).flat()
  return `linear-gradient(90deg,${c.map((h, i) => `${h} ${((i / c.length) * 100).toFixed(2)}% ${(((i + 1) / c.length) * 100).toFixed(2)}%`).join(',')})`
}
/** The wipe's handle: a ring of the shot's own colours, log on the left half and grade on the right. */
const R = 21.5
const at = (deg) => {
  const a = ((deg - 90) * Math.PI) / 180
  return `${(28 + R * Math.cos(a)).toFixed(2)} ${(28 + R * Math.sin(a)).toFixed(2)}`
}
const arc = (from, to) => `<path class="arc" d="M${at(from)}A${R} ${R} 0 0 1 ${at(to)}"/>`
const five = [0, 1, 2, 3, 4]
export const gripHTML = `<b class="grip"><svg viewBox="0 0 56 56" aria-hidden="true"><circle class="disc" cx="28" cy="28" r="26.5"/>${
  five.map((i) => arc(324 - i * 36 + 1.5, 360 - i * 36 - 1.5)).join('') + five.map((i) => arc(i * 36 + 1.5, i * 36 + 34.5)).join('')
}<path class="ar" d="M23 22l-6 6 6 6"/><path class="ar" d="M33 22l6 6-6 6"/></svg></b>`
export const tintGrip = (root, k) => {
  const { log, grade } = palette(k)
  root.querySelectorAll('.arc').forEach((p, i) => (p.style.stroke = [...log, ...grade][i]))
}
/** small log and grade pictures, one on top of the other */
export const pairHTML = (k) =>
  `<img src="media/di/${k}-ls.webp" alt="" loading="lazy"><img class="gs" src="media/di/${k}-gs.webp" alt="" loading="lazy">`
