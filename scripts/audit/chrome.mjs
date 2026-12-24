// Drives an installed Chrome, Chromium or Edge over the DevTools pipe. No packages, Node 18+.
import { spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { homedir, tmpdir } from 'node:os'
import { delimiter, dirname, extname, join, normalize, resolve, sep } from 'node:path'

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ---------- finding a browser ----------
const NAMES = /^(chrome|chrome\.exe|Chromium|Google Chrome for Testing|headless_shell|chrome-headless-shell(\.exe)?)$/
function searchCache(dir, depth = 7) {
  let entries = []
  try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return null }
  const file = entries.find((e) => e.isFile() && NAMES.test(e.name))
  if (file) return join(dir, file.name)
  if (!depth) return null
  for (const e of entries.filter((e) => e.isDirectory() && !/^(locales|resources|Frameworks|_CodeSignature)$/i.test(e.name)).sort((a, b) => b.name.localeCompare(a.name, 'en', { numeric: true }))) {
    const hit = searchCache(join(dir, e.name), depth - 1)
    if (hit) return hit
  }
  return null
}
export function findChrome() {
  const local = process.env.LOCALAPPDATA || '', home = homedir()
  const fixed = [process.env.CHROME, process.env.CHROME_PATH, process.env.PUPPETEER_EXECUTABLE_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    join(home, 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    local && join(local, 'Google\\Chrome\\Application\\chrome.exe'),
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe']
  const onPath = (process.env.PATH || '').split(delimiter).flatMap((d) => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'].map((n) => join(d, n)))
  const direct = [...fixed, ...onPath].find((c) => c && existsSync(c))
  if (direct) return direct
  // browsers that Playwright or Puppeteer already downloaded
  for (const dir of [process.env.PLAYWRIGHT_BROWSERS_PATH, join(home, 'Library/Caches/ms-playwright'), join(home, '.cache/ms-playwright'), local && join(local, 'ms-playwright'), join(home, '.cache/puppeteer')]) {
    const hit = dir && searchCache(dir)
    if (hit) return hit
  }
  return null
}

// ---------- the browser ----------
export async function launch() {
  const path = findChrome()
  if (!path) throw new Error('No Chrome, Chromium or Edge found. Set CHROME=/path/to/browser, or run: npx playwright install chromium')
  const profile = mkdtempSync(join(tmpdir(), 'ui-audit-'))
  const flags = ['--headless=new', '--remote-debugging-pipe', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check',
    '--hide-scrollbars', '--mute-audio', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', '--enable-unsafe-swiftshader', '--force-color-profile=srgb']
  if (process.getuid?.() === 0) flags.push('--no-sandbox', '--disable-dev-shm-usage')   // containers
  const child = spawn(path, [...flags, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
  const browser = new Browser(child, profile)
  process.on('exit', () => browser.close())
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130))
  await Promise.race([browser.send('Browser.getVersion'), sleep(20000).then(() => { throw new Error('Chrome did not start: ' + path) })])
  await browser.send('Browser.setDownloadBehavior', { behavior: 'deny' }).catch(() => {})
  return browser
}

class Browser {
  constructor(child, profile) {
    this.child = child; this.profile = profile; this.seq = 0; this.pending = new Map(); this.listeners = new Set(); this.closed = false
    let buf = Buffer.alloc(0)
    child.stdio[4].on('data', (d) => {
      buf = Buffer.concat([buf, d])
      for (let i = buf.indexOf(0); i >= 0; i = buf.indexOf(0)) { const msg = JSON.parse(buf.subarray(0, i).toString()); buf = buf.subarray(i + 1); this.receive(msg) }
    })
    const gone = () => { for (const { rej } of this.pending.values()) rej(new Error('Chrome closed')); this.pending.clear() }
    child.on('exit', gone); child.on('error', gone); child.stdio[3].on('error', () => {}); child.stdio[4].on('error', () => {})
  }
  receive(msg) {
    if (msg.id && this.pending.has(msg.id)) {
      const { res, rej } = this.pending.get(msg.id); this.pending.delete(msg.id)
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result)
    } else for (const fn of [...this.listeners]) fn(msg)
  }
  send(method, params = {}, sessionId) {
    return new Promise((res, rej) => {
      const id = ++this.seq; this.pending.set(id, { res, rej })
      this.child.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0')
    })
  }
  async page() {
    const { targetId } = await this.send('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await this.send('Target.attachToTarget', { targetId, flatten: true })
    const page = new Page(this, targetId, sessionId)
    await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable', 'DOM.enable', 'CSS.enable'].map((m) => page.send(m)))
    await page.send('Emulation.setFocusEmulationEnabled', { enabled: true })   // focus styles need a focused window
    return page
  }
  close() {
    if (this.closed) return
    this.closed = true
    try { this.child.kill('SIGKILL') } catch {}
    try { rmSync(this.profile, { recursive: true, force: true, maxRetries: 4, retryDelay: 60 }) } catch {}
  }
}

class Page {
  constructor(browser, targetId, sessionId) {
    Object.assign(this, { browser, targetId, sessionId, errors: [], failed: [], requests: 0, dialogs: [], opened: 0, navigated: 0 })
    const urls = new Map()
    const handlers = {
      'Runtime.exceptionThrown': (p) => this.errors.push(p.exceptionDetails.exception?.description?.split('\n')[0] || p.exceptionDetails.text),
      'Runtime.consoleAPICalled': (p) => { if (p.type === 'error') this.errors.push(p.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 160)) },
      'Network.loadingFailed': (p) => { if (!p.canceled && !p.blockedReason && !/BLOCKED_BY_CLIENT|ERR_ABORTED/.test(p.errorText)) this.failed.push({ url: urls.get(p.requestId) || '', why: p.errorText.replace('net::', '') }) },
      'Network.responseReceived': (p) => { if (p.response.status >= 400) this.failed.push({ url: p.response.url, why: String(p.response.status) }) },
      'Network.requestWillBeSent': (p) => { urls.set(p.requestId, p.request.url); if (!/^data:|^blob:/.test(p.request.url)) this.requests++ },
      'Page.frameNavigated': (p) => { if (!p.frame.parentId) this.navigated++ },
      'Page.windowOpen': () => { this.opened++ },
      // a native dialog freezes the page until someone answers it
      'Page.javascriptDialogOpening': (p) => { this.dialogs.push({ type: p.type, message: p.message }); this.send('Page.handleJavaScriptDialog', { accept: p.type === 'beforeunload' }).catch(() => {}) },
    }
    this.off = this.on((m) => handlers[m.method]?.(m.params))
  }
  on(fn) { const wrap = (m) => { if (m.sessionId === this.sessionId) fn(m) }; this.browser.listeners.add(wrap); return () => this.browser.listeners.delete(wrap) }
  send(method, params) { return this.browser.send(method, params, this.sessionId) }
  waitFor(method, ms) {
    return new Promise((res) => {
      const t = setTimeout(() => { off(); res(null) }, ms)
      const off = this.on((m) => { if (m.method === method) { clearTimeout(t); off(); res(m.params) } })
    })
  }
  // run a function (or an expression) in the page and bring its value back
  async eval(fn, ...args) {
    const expression = typeof fn === 'function' ? '(' + fn + ')(' + args.map((a) => JSON.stringify(a) ?? 'undefined').join(',') + ')' : fn
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
    return r.result.value
  }
  async size({ w, h, dpr = 1, mobile = false }) {
    this.view = { w, h, dpr, mobile }
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile })
    await this.send('Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false })
  }
  prefer(features) { return this.send('Emulation.setEmulatedMedia', { features: Object.entries(features).map(([name, value]) => ({ name, value })) }) }
  async goto(url) {
    const loaded = this.waitFor('Page.loadEventFired', 30000)
    const nav = await this.send('Page.navigate', { url })
    if (nav.errorText) throw new Error('Could not open ' + url + ': ' + nav.errorText)
    await loaded
    await this.eval('Promise.race([document.fonts.ready.then(() => 1), new Promise((r) => setTimeout(r, 4000))])')
  }
  async image(extra = {}) { return (await this.send('Page.captureScreenshot', { format: 'png', ...extra })).data }
  async shot(file, extra) { writeFileSync(file, Buffer.from(await this.image(extra), 'base64')) }
  mouse(type, x, y, extra = {}) { return this.send('Input.dispatchMouseEvent', { type, x, y, ...extra }) }
  async click(x, y) {
    await this.mouse('mousePressed', x, y, { button: 'left', buttons: 1, clickCount: 1 })
    await this.mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 })
  }
  async key(key, code = key, keyCode = 0) {
    for (const type of ['keyDown', 'keyUp']) await this.send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: keyCode })
  }
  async close() { this.off(); await this.browser.send('Target.closeTarget', { targetId: this.targetId }).catch(() => {}) }
}

// ---------- local files ----------
const TYPES = { html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', map: 'application/json',
  svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', ico: 'image/x-icon',
  woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg',
  md: 'text/markdown; charset=utf-8', csv: 'text/csv; charset=utf-8', tsv: 'text/tab-separated-values; charset=utf-8', vtt: 'text/vtt', geojson: 'application/geo+json',
  hdr: 'image/vnd.radiance', exr: 'image/x-exr', ktx2: 'image/ktx2', basis: 'application/octet-stream', bin: 'application/octet-stream', drc: 'application/octet-stream', obj: 'text/plain', mtl: 'text/plain', stl: 'model/stl', fbx: 'application/octet-stream', usdz: 'model/vnd.usdz+zip', riv: 'application/octet-stream', splinecode: 'application/octet-stream',
  glb: 'model/gltf-binary', gltf: 'model/gltf+json', wasm: 'application/wasm', txt: 'text/plain; charset=utf-8', xml: 'application/xml', webmanifest: 'application/manifest+json' }

// A page opened from disk cannot load modules or fetch data, so a local file is served from a
// throwaway server on this machine only. "../" links and root-absolute build paths both work.
export async function serve(target) {
  const abs = resolve(target)
  const index = statSync(abs).isDirectory() ? join(abs, 'index.html') : abs
  if (!existsSync(index)) throw new Error('No such file: ' + index)
  const home = dirname(index)
  const ups = Math.min(5, Math.max(0, ...[...readFileSync(index, 'utf8').matchAll(/(?:["'(=]\s*)((?:\.\.\/)+)/g)].map((m) => m[1].length / 3)))
  const root = resolve(home, '../'.repeat(ups))
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    if (/(^|\/)\.[^/]/.test(path)) { res.writeHead(403).end(); return }
    const file = [root, home].map((base) => ({ base, f: normalize(join(base, path)) }))
      .filter(({ base, f }) => f === base || f.startsWith(base.endsWith(sep) ? base : base + sep))
      .map(({ f }) => (existsSync(f) && statSync(f).isDirectory() ? join(f, 'index.html') : f)).find((f) => existsSync(f))
    const type = file && TYPES[extname(file).slice(1).toLowerCase()]
    if (!type) { res.writeHead(404).end(); return }   // web files only: a page must not be able to read the rest of the folder
    const size = statSync(file).size
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '')
    const head = { 'content-type': type, 'accept-ranges': 'bytes', 'cache-control': 'no-store' }
    if (range && size) {
      const start = range[1] ? +range[1] : Math.max(0, size - +range[2]), end = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1
      if (start > end) { res.writeHead(416, { 'content-range': 'bytes */' + size }).end(); return }
      res.writeHead(206, { ...head, 'content-range': 'bytes ' + start + '-' + end + '/' + size, 'content-length': end - start + 1 })
      createReadStream(file, { start, end }).pipe(res)
    } else { res.writeHead(200, { ...head, 'content-length': size }); createReadStream(file).pipe(res) }
  })
  await new Promise((r, j) => { server.on('error', j); server.listen(0, '127.0.0.1', r) })
  server.unref()
  const rel = index.slice(root.length).split(sep).map(encodeURIComponent).join('/').replace(/^\/?/, '/')
  return { url: 'http://127.0.0.1:' + server.address().port + rel, close: () => server.close() }
}
