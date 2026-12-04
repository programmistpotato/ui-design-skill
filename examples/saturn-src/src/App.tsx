import { Component, type ReactNode, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { cassini, facts, MOON_KM, moons, rings, SATURN_DAY_HOURS, SATURN_RADIUS_KM, SATURN_YEAR_DAYS, type RingId } from './data'
import { useReducedMotion } from './useReducedMotion'
import { smoothWheel } from './smoothWheel'
import type { Anchor, SceneId } from './Scene'

const Scene = lazy(() => import('./Scene'))
const embedded = new URLSearchParams(location.search).get('embed') === '1'

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <div className="planet-fallback" aria-hidden="true"><i /></div> : this.props.children }
}

const km = (n: number) => n.toLocaleString('en-GB')
const DAY = 86400000

function CountUp({ to, decimals, still }: { to: number; decimals: number; still: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    const fmt = (n: number) => n.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    if (still) { el.textContent = fmt(to); return }
    el.textContent = fmt(0)
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400)
        el.textContent = fmt(to * (1 - Math.pow(1 - k, 4)))
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to, decimals, still])
  return <span ref={ref} className="num" />
}

function useActiveScene(ids: SceneId[]) {
  const [active, setActive] = useState<SceneId>('hero')
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.scene as SceneId)
    }, { rootMargin: '-48% 0px -48% 0px' })
    ids.forEach((id) => { const el = document.querySelector(`[data-scene="${id}"]`); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [ids])
  return active
}

function useReveal(still: boolean) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (still) { els.forEach((el) => el.classList.add('in')); return }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [still])
}

const SCENES: SceneId[] = ['hero', 'facts', 'rings', 'moons', 'age', 'cassini']

export function App() {
  const still = useReducedMotion()
  const scene = useActiveScene(SCENES)
  const [ring, setRing] = useState<RingId>('b')
  const [ringsOpen, setRingsOpen] = useState(false)
  const [moonId, setMoonId] = useState('titan')
  const [birth, setBirth] = useState('1998-05-14')
  const wordmark = useRef<HTMLDivElement>(null)
  const chipDay = useRef<HTMLSpanElement>(null)
  const chipHex = useRef<HTMLSpanElement>(null)
  const chipRing = useRef<HTMLSpanElement>(null)
  const anchors = useMemo<Anchor[]>(() => [
    { ref: chipHex, local: [0, 0.905, 0] },
    { ref: chipDay, local: [0.76, 0.3, 0.55] },
    { ref: chipRing, local: [1.52, 0, 1.52] },
  ], [])

  useReveal(still)
  useEffect(() => smoothWheel(), [])
  useEffect(() => {
    const onScroll = () => wordmark.current?.style.setProperty('--fade', String(Math.max(0, 1 - scrollY / (innerHeight * 0.7))))
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  const selectedRing = rings.find((r) => r.id === ring)!
  const highlight: [number, number] | null = scene === 'rings' && ringsOpen ? [selectedRing.inner / SATURN_RADIUS_KM, selectedRing.outer / SATURN_RADIUS_KM] : null
  const moon = moons.find((m) => m.id === moonId)!

  const age = useMemo(() => {
    const b = new Date(birth + 'T12:00:00')
    const now = new Date()
    if (Number.isNaN(b.getTime()) || b > now) return null
    const days = (now.getTime() - b.getTime()) / DAY
    const years = days / SATURN_YEAR_DAYS
    const next = new Date(b.getTime() + Math.ceil(years) * SATURN_YEAR_DAYS * DAY)
    return {
      years,
      saturnDays: Math.floor(days * 24 / SATURN_DAY_HOURS),
      next: next.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      nextAge: Math.floor((next.getTime() - b.getTime()) / DAY / 365.2425),
      progress: years % 1,
    }
  }, [birth])

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
  const maxMoon = moons[0].diameter

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="wordmark" ref={wordmark} aria-hidden="true">SATURN</div>
      <div className={'stage scene-' + scene} aria-hidden="true">
        <SceneBoundary>
          <Suspense fallback={<div className="planet-fallback"><i /></div>}>
            <Scene scene={scene} highlight={highlight} still={still} anchors={anchors} />
          </Suspense>
        </SceneBoundary>
        <div className={'chips' + (scene === 'hero' ? ' on' : '')}>
          <span className="chip3d" ref={chipHex}><b>Hexagon</b> storm at the north pole</span>
          <span className="chip3d" ref={chipDay}><b>10 h 33 min</b> per day</span>
          <span className="chip3d" ref={chipRing}><b>~10 m</b> thick rings</span>
        </div>
      </div>

      <header className="top">
        {!embedded && <a className="back" href="../../index.html#examples">UI Design Skill</a>}
        <a className="brand" href="#main"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="7" /><ellipse cx="16" cy="16" rx="14" ry="4.6" transform="rotate(-20 16 16)" /></svg>Ringside</a>
        <nav className="pills" aria-label="Sections">
          <a href="#rings" className={scene === 'rings' ? 'on' : undefined}>Rings</a>
          <a href="#moons" className={scene === 'moons' ? 'on' : undefined}>Moons</a>
          <a href="#age" className={scene === 'age' ? 'on' : undefined}>Your age</a>
          <a href="#cassini" className={scene === 'cassini' ? 'on' : undefined}>Cassini</a>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" data-scene="hero" aria-labelledby="title">
          <div className="hero-copy">
            <p className="eyebrow" data-reveal><span className="dot" />Sixth planet · 1.43 billion km from the Sun</p>
            <h1 id="title" data-reveal>Nine Earths wide. <span>Light enough to float.</span></h1>
            <p className="lead" data-reveal>Saturn spins in under eleven hours, carries rings that reach 282,000 km from the planet yet are mostly about ten metres thick, and has 274 known moons. Turn it, step into the rings, and find your age in Saturn years.</p>
            <div className="actions" data-reveal>
              <button type="button" className="btn gold" onClick={() => go('rings')}>Explore the rings<span className="arrow" aria-hidden="true">↗</span></button>
              <button type="button" className="btn glass" onClick={() => go('age')}>Your Saturn age</button>
            </div>
          </div>
          <p className="hint" aria-hidden="true"><span />Drag the sky to turn Saturn</p>
        </section>

        <section className="facts" data-scene="facts" aria-label="Saturn in numbers">
          <dl className="fact-row">
            {facts.map((f, i) => (
              <div className="fact" key={f.label} data-reveal style={{ ['--d' as string]: `${i * 70}ms` }}>
                <dt>{f.label}</dt>
                <dd><CountUp to={f.to} decimals={f.decimals} still={still} /><small>{f.unit}</small></dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="panel-wrap left" id="rings" data-scene="rings" aria-labelledby="rings-title">
          <div className="panel" data-reveal>
            <p className="eyebrow">The rings</p>
            <h2 id="rings-title">Seven bands, <span>one thin disc.</span></h2>
            <p className="body">Billions of pieces of water ice, from grains to boulders the size of a house. Choose a ring to light it up on the planet.</p>
            <div className="ring-list" role="radiogroup" aria-label="Rings and gaps">
              {rings.map((r) => (
                <button key={r.id} type="button" role="radio" aria-checked={ring === r.id && ringsOpen}
                  onClick={() => { setRing(r.id); setRingsOpen(true) }}>
                  {r.name}
                </button>
              ))}
            </div>
            <RingScale ring={ring} active={ringsOpen} />
            <div className="ring-detail" aria-live="polite">
              <h3>{selectedRing.name}</h3>
              <p className="range"><b>{km(selectedRing.inner)}–{km(selectedRing.outer)} km</b> from Saturn’s centre · {km(selectedRing.outer - selectedRing.inner)} km wide</p>
              <p>{selectedRing.note}</p>
            </div>
          </div>
        </section>

        <section className="panel-wrap right" id="moons" data-scene="moons" aria-labelledby="moons-title">
          <div className="panel" data-reveal>
            <p className="eyebrow">The moons</p>
            <h2 id="moons-title">274 moons. <span>Seven to meet first.</span></h2>
            <div className="moon-rail" role="radiogroup" aria-label="Major moons, drawn to scale">
              {moons.map((m) => {
                const size = Math.max(8, (m.diameter / maxMoon) * 112)
                return (
                  <button key={m.id} type="button" role="radio" aria-checked={moonId === m.id} onClick={() => setMoonId(m.id)}>
                    <span className="orb" style={{ width: size, height: size, ['--a' as string]: m.tone[0], ['--b' as string]: m.tone[1] }} />
                    <span className="mname">{m.name}</span>
                  </button>
                )
              })}
            </div>
            <div className="moon-detail" aria-live="polite">
              <div className="moon-head">
                <h3>{moon.name}</h3>
                <p><b>{km(moon.diameter)} km</b> across · orbits in {moon.orbit}</p>
              </div>
              <div className="compare" aria-label={`${moon.name} is ${Math.round((moon.diameter / MOON_KM) * 100)} percent of the width of Earth’s Moon`}>
                <span style={{ width: `${Math.min(100, (moon.diameter / maxMoon) * 100)}%` }} className="bar" />
                <span style={{ left: `${(MOON_KM / maxMoon) * 100}%` }} className="tick"><em>Earth’s Moon</em></span>
              </div>
              <p>{moon.note}</p>
            </div>
          </div>
        </section>

        <section className="panel-wrap left" id="age" data-scene="age" aria-labelledby="age-title">
          <div className="panel age" data-reveal>
            <p className="eyebrow">Your Saturn age</p>
            <h2 id="age-title">One Saturn year <span>is 29.4 of ours.</span></h2>
            <label className="field">
              <span>Your birthday</span>
              <input type="date" value={birth} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setBirth(e.target.value)} />
            </label>
            {age ? (
              <div className="age-card" aria-live="polite">
                <p className="label">You are</p>
                <p className="age-num">{age.years.toFixed(2)}<small>Saturn years old</small></p>
                <div className="orbit" role="img" aria-label={`${Math.round(age.progress * 100)} percent of the way through your current Saturn year`}>
                  <span style={{ width: `${(age.progress * 100).toFixed(1)}%` }} />
                </div>
                <ul>
                  <li><b>{km(age.saturnDays)}</b> Saturn days lived</li>
                  <li>Next Saturn birthday <b>{age.next}</b>, when you turn {age.nextAge}</li>
                </ul>
              </div>
            ) : <p className="body" role="status">Choose a date in the past to see your Saturn age.</p>}
          </div>
        </section>

        <section className="cassini" id="cassini" data-scene="cassini" aria-labelledby="cassini-title">
          <div className="cassini-head" data-reveal>
            <div>
              <p className="eyebrow">Cassini, 1997–2017</p>
              <h2 id="cassini-title">Thirteen years in orbit. <span>One last dive.</span></h2>
            </div>
            <dl className="mini-stats">
              <div><dt>Orbits</dt><dd>294</dd></div>
              <div><dt>Images</dt><dd>453,048</dd></div>
              <div><dt>Final dives</dt><dd>22</dd></div>
            </dl>
          </div>
          <ol className="timeline" data-reveal>
            {cassini.map((c, i) => (
              <li key={c.title} style={{ ['--d' as string]: `${i * 80}ms` }}>
                <time>{c.date}</time>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="foot">
        <p>Figures rounded from NASA’s <a href="https://science.nasa.gov/saturn/facts/">Saturn facts</a> and the <a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html">NSSDCA fact sheet</a>. The planet and rings are rendered procedurally with real ring radii; colours are approximate.</p>
        <p>An example built with the UI Design Skill.</p>
      </footer>
    </>
  )
}

function RingScale({ ring, active }: { ring: RingId; active: boolean }) {
  const min = 60268, max = 141000
  const x = (km: number) => ((km - min) / (max - min)) * 100
  return (
    <div className="ring-scale" aria-hidden="true">
      <span className="planet-edge" />
      {rings.map((r) => (
        <span key={r.id} className={'seg seg-' + r.id + (active && r.id === ring ? ' on' : '')}
          style={{ left: `${x(r.inner)}%`, width: `${Math.max(0.6, x(r.outer) - x(r.inner))}%` }} />
      ))}
      <span className="scale-label" style={{ left: 0 }}>60,268 km · cloud tops</span>
      <span className="scale-label end">141,000 km</span>
    </div>
  )
}
