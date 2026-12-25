/**
 * Walks the built site in Edge and prints one line per check.
 *   npm run build && npm run preview      (in one terminal)
 *   npm run check [http://localhost:4173/]
 * Exits with 1 if anything failed.
 */
import puppeteer from 'puppeteer-core'

const URL_ = process.argv[2] || 'http://localhost:4173/'
const PAGES = ['di', 'edit', 'cinematography', 'graphics', 'motion', 'all']
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await puppeteer.launch({
  executablePath: process.env.BROWSER || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: 'new',
})
let failed = 0
const ok = (what, pass, more = '') => {
  if (!pass) failed++
  console.log(pass ? 'ok  ' : 'FAIL', what, more)
}
async function open(path, { w = 1440, h = 900, phone = false, still = false, ms = 3000 } = {}) {
  const p = await (await browser.createBrowserContext().catch(() => browser.createBrowserContext())).newPage()
  if (still) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await p.setViewport({ width: w, height: h, isMobile: phone, hasTouch: phone })
  p.on('pageerror', (e) => ok(`${path} script error`, false, e.message.slice(0, 160)))
  p.on('response', (r) => r.status() >= 400 && r.url().startsWith(URL_) && ok(`${path} missing file`, false, r.url()))
  await p.goto(URL_ + path)
  await sleep(ms)
  return p
}
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim())
const at = (p, s) => p.waitForFunction((s) => location.pathname.endsWith(s), { timeout: 9000 }, s)
const click = (p, s) => p.$eval(s, (e) => e.click())
const landed = async (p) => {
  await p.waitForFunction(() => !document.documentElement.classList.contains('in'), { timeout: 9000 })
  await sleep(300)
}

const jobs = {
  // every card opens its page through the slate, and the way back lands on the cards
  async cards() {
    const p = await open('', { ms: 6000 })
    for (const [i, name] of PAGES.entries()) {
      await p.evaluate((i) => document.querySelectorAll('.rh .card')[i].click(), i)
      await at(p, name + '.html')
      await landed(p)
      const h1 = await text(p, 'h1')
      await p.click('.nav a[data-p="-1"], a.home')
      await at(p, '/')
      await landed(p)
      const y = await p.$eval('.rh .cards', (e) => Math.round(e.getBoundingClientRect().top))
      ok(`card ${name} and back`, h1.length > 1 && Math.abs(y) < 250, `h1 "${h1.slice(0, 20)}", cards at ${y}px`)
    }
  },
  async back() {
    const p = await open('di.html')
    await click(p, 'a[data-p="1"]')
    await at(p, 'edit.html')
    await landed(p)
    await p.goBack()
    await sleep(2500)
    const s = await p.evaluate(() => {
      const r = document.querySelector('.shut .bt').getBoundingClientRect()
      return { path: location.pathname, clear: r.bottom <= 0 || getComputedStyle(document.querySelector('.shut')).visibility === 'hidden' }
    })
    ok('browser back is not stuck behind the slate', s.path.endsWith('di.html') && s.clear, JSON.stringify(s))
  },
  async links() {
    for (const id of ['about', 'credentials', 'contact']) {
      const p = await open('#' + id, { ms: 5000 })
      const y = await p.$eval('#' + id, (e) => Math.round(e.getBoundingClientRect().top))
      ok(`link to #${id}`, y > -60 && y < 300, `${y}px`)
      await p.close()
    }
  },
  async di() {
    const p = await open('di.html', { ms: 4500 })
    const count = () => p.$$eval('.scp', (l) => l.filter((e) => e.querySelector('.scw').offsetWidth && getComputedStyle(e.querySelector('.scw')).visibility !== 'hidden' && getComputedStyle(e.querySelector('.scw')).opacity > 0.5).length)
    const [b, words] = await p.evaluate(() => [document.querySelectorAll('.hero .scp button').length, document.querySelector('.hero .scp').innerText.trim()])
    ok('scopes: one button, no text', b === 1 && !words)
    const was = await count()
    await click(p, '.hero .sbt')
    await sleep(900)
    ok('scopes switch', was !== (await count()), `${was} to ${await count()}`)
    await click(p, '.hero .sbt')
    await p.evaluate(() => document.querySelector('#supaari').scrollIntoView())
    await sleep(3500)
    await p.keyboard.press('ArrowRight')
    await sleep(900)
    ok('next shot', /^2 of/.test(await text(p, '#supaari .count')), await text(p, '#supaari .count'))
    await p.evaluate(() => document.querySelector('.wall').scrollIntoView())
    await sleep(1500)
    await p.evaluate(() => document.querySelectorAll('.wall button')[15].click())
    await sleep(2500)
    ok('wall opens the shot', /^4 of 8/.test(await text(p, '#madhupyaala .count')), await text(p, '#madhupyaala .count'))
  },
  async viewer() {
    const p = await open('edit.html')
    await click(p, '.go')
    await sleep(900)
    const a = await text(p, '.lb strong')
    await p.keyboard.press('ArrowRight')
    await sleep(800)
    const b = await text(p, '.lb strong')
    await click(p, '.lb .w')
    await sleep(400)
    ok('viewer asks before loading YouTube', !!(await p.$('.ask')) && !(await p.$('.lb iframe')))
    await click(p, '.ask .ok')
    await sleep(400)
    ok('then plays here', !!(await p.$('.lb iframe')))
    await p.keyboard.press('Escape')
    await sleep(900)
    ok('viewer steps and closes', a !== b && !(await p.$eval('.lb', (e) => e.open)), `${a} to ${b}`)
  },
  async all() {
    const p = await open('all.html')
    await p.type('.q input', 'door ja')
    await sleep(700)
    ok('search', (await text(p, '.cntx')) === '1 project', await text(p, '.cntx'))
    await p.type('.q input', 'zzz')
    await sleep(300)
    ok('empty search explains itself', /Nothing called/.test(await text(p, '.none span')))
    const q = await open('all.html#kind=reels')
    ok('filter link', /8 projects/.test(await text(q, '.cntx')), await text(q, '.cntx'))
  },
  async certificate() {
    const p = await open('#credentials', { ms: 4500 })
    await p.focus('[data-scan]')
    await p.keyboard.press('Enter')
    await sleep(900)
    const up = await p.$eval('.crd__doc', (e) => e.open)
    await p.keyboard.press('Escape')
    await sleep(900)
    const gone = !(await p.$('.crd__doc'))
    ok('certificate opens, closes, returns focus', up && gone && (await p.evaluate(() => 'scan' in document.activeElement.dataset)))
  },
  async still() {
    for (const f of ['', ...PAGES.map((x) => x + '.html')]) {
      const p = await open(f, { still: true, ms: 2600 })
      const n = await p.evaluate(() => [...document.querySelectorAll('h1,h2')].filter((e) => e.offsetWidth && !e.closest('dialog') && +getComputedStyle(e).opacity < 0.9).length)
      ok(`reduced motion ${f || 'home'}`, n === 0, n ? `${n} headings hidden` : '')
      await p.close()
    }
  },
}
// every page at each width, one job per width so they run side by side
for (const [w, h] of [[320, 640], [390, 844], [820, 1180], [1920, 1080]])
  jobs[`width${w}`] = async () => {
    for (const f of ['', ...PAGES.map((x) => x + '.html')]) {
      const p = await open(f, { w, h, phone: w < 900, ms: 1800 })
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      if (over > 1) ok(`${f || 'home'} fits ${w}px`, false, `${over}px too wide`)
      await p.close()
    }
    console.log(`ok   width ${w} checked`)
  }
const only = process.argv[3]?.split(',')
const queue = Object.entries(jobs).filter(([k]) => !only || only.includes(k))
const work = async () => {
  while (queue.length) {
    const [name, run] = queue.shift()
    await run().catch((e) => ok(name, false, e.message.slice(0, 160)))
  }
}
await Promise.all([work(), work(), work(), work(), work()])
await browser.close()
console.log(failed ? `${failed} failed` : 'everything passed')
process.exit(failed ? 1 : 0)
