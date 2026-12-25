// Small helpers shared by every reel page.
export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches

export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a, b, t) => a + (b - a) * t
/** ease in and out */
export const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
/** ease out */
export const soft = (t) => 1 - Math.pow(1 - t, 3)
/** ease in and out with no sudden change of acceleration at either end */
export const smooth = (x) => ((x = cl(x)), x * x * x * (x * (x * 6 - 15) + 10))

export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export const frame = () => new Promise((r) => requestAnimationFrame(r))
