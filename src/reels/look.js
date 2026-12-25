/* Look: draws a log/grade pair on the GPU. A small copy is drawn at once and sharpens when the full one arrives. */
import { $$, calm, cl } from './dom'

const LOOKS = []
let VTINT = null
/* Scopes: a waveform and a vectorscope, switched together by one icon. The choice is remembered for the whole page. */
const KEY = 'tsg_scopes_open'
const SCOPE = {
  on: (() => {
    try {
      return localStorage.getItem(KEY) === 'yes'
    } catch {
      return false
    }
  })(),
}
const GRAT = (() => {
  const k = 88,
    at = ([r, g, b]) => {
      const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
      return [50 + ((b - y) / 1.8556) * k * 0.75, 50 - ((r - y) / 1.5748) * k * 0.75]
    },
    a = (123 * Math.PI) / 180
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><path d="M50 4v92M4 50h92" stroke-opacity=".5"/><path class="skin" d="M50 50L${50 + 46 * Math.cos(a)} ${50 - 46 * Math.sin(a)}"/>${[
    [1, 0, 0],
    [1, 1, 0],
    [0, 1, 0],
    [0, 1, 1],
    [0, 0, 1],
    [1, 0, 1],
  ]
    .map((c) => {
      const [x, y] = at(c)
      return `<rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5"/>`
    })
    .join('')}</svg>`
})()
export const scopeHTML = () =>
  `<div class="scp"><div class="sco scw"><canvas class="wv" aria-hidden="true"></canvas></div><div class="sco scv"><canvas class="vc" aria-hidden="true"></canvas>${GRAT}</div><button type="button" class="sbt" aria-label="Waveform and vectorscope"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M5.6 13.2c1.300 0 1.500-5.400 2.900-5.400 1.600 0 1.500 8.600 3.100 8.600 1.500 0 1.500-6.300 2.900-6.300 1.200 0 1.300 3.100 3.900 3.100"/></svg></button></div>`
export function setScope(on = SCOPE.on) {
  SCOPE.on = on
  document.documentElement.classList.toggle('no-scopes', !on)
  $$('.sbt').forEach((b) => b.setAttribute('aria-pressed', on))
  LOOKS.forEach((l) => l.ok && l.set({ scope: on }))
}
export const toggleScope = () => {
  setScope(!SCOPE.on)
  try {
    localStorage.setItem(KEY, SCOPE.on ? 'yes' : 'no')
  } catch {}
}
document.addEventListener('click', (e) => {
  if (e.target.closest('.sbt')) toggleScope()
})
const pairSrc = (k, s = '') => ({ l: `media/di/${k}-l${s}.webp`, g: `media/di/${k}-g${s}.webp` })
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D aL,aG,bL,bG;uniform vec2 fA,fB,zc;uniform float slide,dir,vel,dA,dB,wipe,lx,z;uniform int mode;
const float GAP=.035;
float Y(vec3 c){return clamp((dot(c,vec3(.2126,.7152,.0722))-.1)/.62,0.,1.);}
vec3 pr(sampler2D L,sampler2D G,vec2 f,vec2 u,float d,float sx){u=(u-.5)*f+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec3(0);vec3 l=texture(L,u).rgb;if(sx<wipe)return l;if(d>=1.)return texture(G,u).rgb;if(d<=0.)return l;return mix(l,texture(G,u).rgb,smoothstep(0.,1.,(d*1.4-Y(l))/.4));}
vec3 at(vec2 u,float sx){if(slide<=0.)return pr(aL,aG,fA,u,dA,sx);float x=u.x+dir*slide*(1.+GAP);if(x>=0.&&x<=1.)return pr(aL,aG,fA,vec2(x,u.y),dA,sx);x-=dir*(1.+GAP);if(x>=0.&&x<=1.)return pr(bL,bG,fB,vec2(x,u.y),dB,sx);return vec3(.02);}
void main(){vec2 u=(v-zc)/z+zc;vec3 c;
 if(mode==1){c=pr(aL,aG,fA,u,dA,v.x);if(lx>0.){vec3 b=pr(bL,bG,fB,u,dB,v.x);c=mix(c,b,smoothstep(0.,1.,(lx*1.4-(1.-Y(c)))/.4));}}
 else if(vel>.001){c=vec3(0);for(int i=0;i<9;i++)c+=at(u+vec2((float(i)-4.)/8.*vel,0),v.x);c/=9.;}
 else c=at(u,v.x);
 o=vec4(c,1);}`
export class Look {
  constructor(cv, sc, vc) {
    this.cv = cv
    this.sc = sc
    this.vc = vc
    LOOKS.push(this)
    const g = (this.g = cv.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    }))
    this.ok = !!g
    if (!g) return
    const p = g.createProgram()
    for (const [t, s] of [
      [
        g.VERTEX_SHADER,
        '#version 300 es\nout vec2 v;uniform float flip;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;v=vec2(q.x,flip>0.?q.y:1.-q.y);gl_Position=vec4(q*2.-1.,0,1);}',
      ],
      [g.FRAGMENT_SHADER, FS],
    ]) {
      const h = g.createShader(t)
      g.shaderSource(h, s)
      g.compileShader(h)
      if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h))
      g.attachShader(p, h)
    }
    g.linkProgram(p)
    g.useProgram(p)
    this.u = (n) => g.getUniformLocation(p, n)
    this.U = {}
    for (const n of ['fA', 'fB', 'zc', 'slide', 'dir', 'vel', 'dA', 'dB', 'wipe', 'lx', 'z', 'mode', 'flip'])
      this.U[n] = this.u(n)
    ;['aL', 'aG', 'bL', 'bG'].forEach((n, i) => g.uniform1i(this.u(n), i))
    g.bindVertexArray(g.createVertexArray())
    Object.assign(this, {
      slide: 0,
      dir: 1,
      vel: 0,
      dA: 1,
      dB: 0,
      wipe: 0,
      lx: 0,
      z: 1,
      zx: 0.5,
      zy: 0.5,
      mode: 0,
      a: null,
      b: null,
      fit: 'cover',
      cache: new Map(),
      dirty: true,
      scope: SCOPE.on,
    })
    this.fw = 256
    this.fh = 128
    this.ft = g.createTexture()
    g.activeTexture(g.TEXTURE4)
    g.bindTexture(g.TEXTURE_2D, this.ft)
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, this.fw, this.fh, 0, g.RGBA, g.UNSIGNED_BYTE, null)
    this.fb = g.createFramebuffer()
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb)
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ft, 0)
    g.bindFramebuffer(g.FRAMEBUFFER, null)
    this.px = new Uint8Array(this.fw * this.fh * 4)
    new ResizeObserver(() => this.size()).observe(cv)
    cv.addEventListener('webglcontextlost', () => {
      this.ok = false
      cv.hidden = true
    })
    const f = () => {
      if (this.dirty && this.a && this.ok && !document.hidden) {
        this.dirty = false
        this.draw()
      }
      requestAnimationFrame(f)
    }
    f()
  }
  size() {
    const d = Math.min(devicePixelRatio || 1, 2),
      w = Math.round(this.cv.clientWidth * d),
      h = Math.round(this.cv.clientHeight * d)
    if (w && h && (w !== this.cv.width || h !== this.cv.height)) {
      this.cv.width = w
      this.cv.height = h
      this.dirty = true
      if (this.a && this.ok) this.draw()
    }
  }
  async load(k) {
    if (this.cache.has(k)) {
      const p = this.cache.get(k)
      this.cache.delete(k)
      this.cache.set(k, p)
      return p
    }
    const job = (async () => {
      const g = this.g
      const texture = async (src) => {
        const i = new Image()
        i.src = src
        await i.decode()
        const b = await createImageBitmap(i)
        const t = g.createTexture()
        g.activeTexture(g.TEXTURE5)
        g.bindTexture(g.TEXTURE_2D, t)
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, b)
        g.generateMipmap(g.TEXTURE_2D)
        for (const [a, v] of [
          [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR],
          [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE],
          [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE],
        ])
          g.texParameteri(g.TEXTURE_2D, a, v)
        const ar = b.width / b.height
        b.close()
        return [t, ar]
      }
      const pair = async (size) => {
        const s = pairSrc(k, size)
        const [l, G] = await Promise.all([texture(s.l), texture(s.g)])
        return { L: l[0], G: G[0], ar: l[1], small: !!size }
      }
      const full = pair('')
      // whichever is ready first: the full pair if it is already here, otherwise the small one
      const p = { k, ...(await Promise.any([full, pair('s')])) }
      if (p.small)
        full
          .then((f) => {
            const old = [p.L, p.G]
            if (p.gone) old.splice(0, 2, f.L, f.G)
            else Object.assign(p, f)
            old.forEach((t) => g.deleteTexture(t))
            this.dirty = true
          })
          .catch(() => {})
      return p
    })()
    this.cache.set(k, job)
    if (this.cache.size > 5) {
      for (const [q, j] of this.cache) {
        const p = await j
        if (this.cache.size <= 5) break
        if (p !== this.a && p !== this.b && q !== k) {
          this.cache.delete(q)
          p.gone = true
          this.g.deleteTexture(p.L)
          this.g.deleteTexture(p.G)
        }
      }
    }
    return job
  }
  fitOf(p, w, h) {
    const c = w / h,
      i = p.ar,
      k = this.fit === 'cover' ? c > i : c < i
    return k ? [1, i / c] : [c / i, 1]
  }
  pass(w, h, flip) {
    const g = this.g,
      U = this.U,
      b = this.b || this.a
    ;[this.a.L, this.a.G, b.L, b.G].forEach((t, i) => {
      g.activeTexture(g.TEXTURE0 + i)
      g.bindTexture(g.TEXTURE_2D, t)
    })
    const W = this.cv.width || w,
      H = this.cv.height || h
    g.uniform2fv(U.fA, this.fitOf(this.a, W, H))
    g.uniform2fv(U.fB, this.fitOf(b, W, H))
    g.uniform2f(U.zc, this.zx, this.zy)
    for (const n of ['slide', 'dir', 'vel', 'dA', 'dB', 'wipe', 'lx', 'z']) g.uniform1f(U[n], this[n])
    g.uniform1i(U.mode, this.mode)
    g.uniform1f(U.flip, flip)
    g.viewport(0, 0, w, h)
    g.drawArrays(g.TRIANGLES, 0, 3)
  }
  draw() {
    const g = this.g
    this.pass(this.cv.width, this.cv.height, 0)
    if (this.scope && this.sc) {
      g.bindFramebuffer(g.FRAMEBUFFER, this.fb)
      this.pass(this.fw, this.fh, 1)
      g.readPixels(0, 0, this.fw, this.fh, g.RGBA, g.UNSIGNED_BYTE, this.px)
      g.bindFramebuffer(g.FRAMEBUFFER, null)
      this.wave()
      this.vector()
    }
  }
  wave() {
    const W = this.fw,
      H = 128,
      x = this.sc.getContext('2d'),
      n = this.acc || (this.acc = new Float32Array(W * H * 3)),
      im = this.im || ((this.sc.width = W), (this.sc.height = H), (this.im = x.createImageData(W, H)))
    n.fill(0)
    const p = this.px
    for (let i = 0, q = 0; i < p.length; i += 4, q++) {
      const c = q % W
      n[((H - 1 - (p[i] >> 1)) * W + c) * 3]++
      n[((H - 1 - (p[i + 1] >> 1)) * W + c) * 3 + 1]++
      n[((H - 1 - (p[i + 2] >> 1)) * W + c) * 3 + 2]++
    }
    const d = im.data
    for (let i = 0; i < W * H; i++) {
      const r = Math.min(1, Math.sqrt(n[i * 3] * 0.13)),
        a = Math.min(1, Math.sqrt(n[i * 3 + 1] * 0.13)),
        b = Math.min(1, Math.sqrt(n[i * 3 + 2] * 0.13))
      d[i * 4] = 255 * Math.min(1, r + a * 0.25 + b * 0.25)
      d[i * 4 + 1] = 255 * Math.min(1, r * 0.22 + a + b * 0.45)
      d[i * 4 + 2] = 255 * Math.min(1, r * 0.2 + a * 0.35 + b)
      d[i * 4 + 3] = 255
    }
    x.putImageData(im, 0, 0)
  }
  // vectorscope: Rec.709 colour difference, Cb to the right and Cr up. Distance from the centre is saturation, angle is hue.
  vector() {
    if (!this.vc) return
    const N = 160,
      R = (N * 0.44) / 0.5,
      x = this.vx || ((this.vc.width = this.vc.height = N), (this.vx = this.vc.getContext('2d'))),
      n = this.va || (this.va = new Float32Array(N * N)),
      im = this.vi || (this.vi = x.createImageData(N, N)),
      p = this.px
    n.fill(0)
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i] / 255,
        g = p[i + 1] / 255,
        b = p[i + 2] / 255,
        y = 0.2126 * r + 0.7152 * g + 0.0722 * b,
        u = (N / 2 + ((b - y) / 1.8556) * R) | 0,
        v = (N / 2 - ((r - y) / 1.5748) * R) | 0
      if (u >= 0 && v >= 0 && u < N && v < N) n[v * N + u]++
    }
    const t =
        VTINT ||
        (VTINT = (() => {
          const a = new Uint8Array(N * N * 3)
          for (let v = 0; v < N; v++)
            for (let u = 0; u < N; u++) {
              let cb = (u - N / 2) / R,
                cr = (N / 2 - v) / R
              const q = Math.hypot(cb, cr) || 1,
                k = (Math.min(1, q / 0.1) * 0.34) / q
              cb *= k
              cr *= k
              const r = 0.66 + 1.5748 * cr,
                b = 0.66 + 1.8556 * cb,
                g = (0.66 - 0.2126 * r - 0.0722 * b) / 0.7152
              ;[r, g, b].forEach((c, i) => (a[(v * N + u) * 3 + i] = 255 * cl(c)))
            }
          return a
        })()),
      d = im.data
    for (let i = 0; i < N * N; i++) {
      const a = n[i] ? Math.min(1, 0.16 + Math.sqrt(n[i] * 0.09)) : 0
      d[i * 4] = t[i * 3]
      d[i * 4 + 1] = t[i * 3 + 1]
      d[i * 4 + 2] = t[i * 3 + 2]
      d[i * 4 + 3] = 255 * a
    }
    x.putImageData(im, 0, 0)
  }
  set(o) {
    Object.assign(this, o)
    this.dirty = true
  }
}
/* one clock for all tweens; starting a new one on the same key takes over from where the old one is */
const TW = new Map()
export const stopTween = (k) => TW.get(k)?.()
export function tween(key, ms, ease, fn) {
  TW.get(key)?.()
  return new Promise((r) => {
    let t0,
      stop = false
    TW.set(key, () => {
      stop = true
      r(false)
    })
    if (calm) {
      fn(1)
      return r(true)
    }
    requestAnimationFrame(function f(n) {
      if (stop) return
      t0 ??= n
      const t = Math.min(1, (n - t0) / ms)
      fn(ease(t), t)
      t < 1 ? requestAnimationFrame(f) : r(true)
    })
  })
}
