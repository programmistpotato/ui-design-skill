import { Component, type ReactNode, type RefObject, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { parts, PRICE, specs, variants, type PartId, type VariantId } from './data'
import { useReducedMotion } from './useReducedMotion'
import { smoothWheel } from './smoothWheel'
import type { Anchor, LightMode, Live, SceneId } from './Scene'

const Scene = lazy(() => import('./Scene'))
const embedded = new URLSearchParams(location.search).get('embed') === '1'
const eur = (n: number) => '€' + n.toLocaleString('en-GB')

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <div className="fallback" aria-hidden="true"><i /></div> : this.props.children }
}

function deliveryDate() {
  const d = new Date()
  let added = 0
  while (added < 3) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) added++ }
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
}

function CountUp({ to, still }: { to: number; still: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (still) { el.textContent = String(to); return }
    el.textContent = '0'
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1300)
        el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 4))))
        if (k < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to, still])
  return <span ref={ref} className="num" />
}

function Swatches({ value, onChange, label }: { value: VariantId; onChange: (v: VariantId) => void; label: string }) {
  return (
    <div className="swatches" role="radiogroup" aria-label={label}>
      {variants.map((v) => (
        <button key={v.id} type="button" role="radio" aria-checked={value === v.id} onClick={() => onChange(v.id)}>
          <span className="sw" style={{ background: v.fabric }} />
          <span className="sw-name">{v.name}</span>
        </button>
      ))}
    </div>
  )
}

export function App() {
  const still = useReducedMotion()
  const [variantId, setVariantId] = useState<VariantId>('sand')
  const [mode, setMode] = useState<LightMode>('glow')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [scene, setScene] = useState<SceneId>('hero')
  const [part, setPart] = useState(0)
  const [bar, setBar] = useState(false)
  const live = useRef<Live>({ scene: 'hero', explode: 0 })
  const insideRef = useRef<HTMLElement>(null)
  const chipRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const anchors = useMemo<Anchor[]>(() => parts.map((p) => ({ id: p.id as PartId, ref: { get current() { return chipRefs.current[p.id] ?? null } } as RefObject<HTMLElement | null> })), [])
  const variant = variants.find((v) => v.id === variantId)!
  const delivery = useMemo(deliveryDate, [])

  useEffect(() => smoothWheel(), [])
  useEffect(() => { document.documentElement.style.setProperty('--stage', variant.stage); document.documentElement.style.setProperty('--glow', variant.light) }, [variant])

  // Which section owns the camera, and how far the sphere has come apart.
  useEffect(() => {
    const ids: SceneId[] = ['hero', 'inside', 'light', 'specs', 'buy']
    let raf = 0
    const update = () => {
      raf = 0
      const mid = innerHeight * 0.5
      let current: SceneId = 'hero'
      for (const id of ids) {
        const el = document.querySelector<HTMLElement>(`[data-scene="${id}"]`)
        if (el && el.getBoundingClientRect().top <= mid) current = id
      }
      const inside = insideRef.current!
      const r = inside.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)))
      const pinned = new URLSearchParams(location.search).get('view') as SceneId | null
      live.current.scene = pinned ?? current
      live.current.explode = pinned === 'inside' ? 1 : Math.min(1, progress * 1.6)
      setScene(pinned ?? current)
      setPart(Math.min(parts.length - 1, Math.floor(Math.max(0, progress - 0.35) / 0.65 * parts.length)))
      setBar(scrollY > innerHeight * 0.8)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])

  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (still) { els.forEach((el) => el.classList.add('in')); return }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [still])

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="stage" aria-hidden="true">
        <SceneBoundary>
          <Suspense fallback={<div className="fallback"><i /></div>}>
            <Scene variant={variant} mode={mode} live={live} still={still} anchors={anchors} />
          </Suspense>
        </SceneBoundary>
        <div className={'labels' + (scene === 'inside' ? ' on' : '')}>
          {parts.map((p, i) => (
            <span key={p.id} className={'label3d' + (i === part ? ' on' : '')} ref={(el) => { chipRefs.current[p.id] = el }}>{p.name}</span>
          ))}
        </div>
      </div>

      <header className="top">
        {!embedded && <a className="back" href="../../index.html#examples">UI Design Skill</a>}
        <a className="brand" href="#main">Halden</a>
        <nav aria-label="Sections">
          <a href="#inside" aria-current={scene === 'inside' ? 'true' : undefined}>Inside</a>
          <a href="#light" aria-current={scene === 'light' ? 'true' : undefined}>Light</a>
          <a href="#specs" aria-current={scene === 'specs' ? 'true' : undefined}>Specs</a>
        </nav>
        <a className="buy-pill" href="#buy">Buy<span> · {eur(PRICE)}</span></a>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" data-scene="hero" aria-labelledby="title">
          <p className="eyebrow" data-reveal><span className="new">New</span>Orb One wireless speaker</p>
          <h1 id="title" data-reveal>Sound in every direction. <span>Room for nothing else.</span></h1>
          <p className="lead" data-reveal>Five tweeters around the waist, a woofer that fires into the floor. Every seat sounds the same.</p>
          <div className="hero-foot" data-reveal>
            <div className="hero-buy">
              <p className="from">From <b>{eur(PRICE)}</b></p>
              <div className="actions">
                <button type="button" className="btn black" onClick={() => go('buy')}>Buy<span className="ic" aria-hidden="true">↗</span></button>
                <button type="button" className="btn ghost" onClick={() => go('inside')}>See inside</button>
              </div>
            </div>
            <p className="hint" aria-hidden="true">Drag to turn</p>
            <Swatches value={variantId} onChange={setVariantId} label="Fabric colour" />
          </div>
        </section>

        <section className="inside" id="inside" data-scene="inside" ref={insideRef} aria-labelledby="inside-title">
          <div className="inside-pin">
            <div className="panel" data-reveal>
              <p className="eyebrow">Inside</p>
              <h2 id="inside-title">Seven parts. <span>One quiet sphere.</span></h2>
              <ol className="parts">
                {parts.map((p, i) => (
                  <li key={p.id} className={i === part ? 'on' : undefined}>
                    <span className="pn">{String(i + 1).padStart(2, '0')}</span>
                    <div><b>{p.name}</b><p>{p.note}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="light" id="light" data-scene="light" aria-labelledby="light-title">
          <div className="panel" data-reveal>
            <p className="eyebrow">Light ring</p>
            <h2 id="light-title">A ring of light <span>that keeps the beat.</span></h2>
            <p className="body">64 LEDs under a frosted lens. Let it glow softly in the colour of the fabric, pulse with the music, or switch it off for the night.</p>
            <div className="seg" role="radiogroup" aria-label="Light mode">
              {(['glow', 'beat', 'off'] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)}>{m === 'glow' ? 'Glow' : m === 'beat' ? 'Beat' : 'Off'}</button>
              ))}
            </div>
          </div>
        </section>

        <section className="specs" id="specs" data-scene="specs" aria-labelledby="specs-title">
          <div className="specs-head" data-reveal>
            <h2 id="specs-title">Small numbers. <span>Big room.</span></h2>
          </div>
          <div className="spec-grid">
            {specs.map((s, i) => (
              <div className="spec" key={s.label} data-reveal style={{ ['--d' as string]: `${i * 70}ms` }}>
                <p className="big">{s.prefix}<CountUp to={s.to} still={still} /><small>{s.unit}</small></p>
                <p>{s.label}</p>
              </div>
            ))}
            <div className="spec wide" data-reveal>
              <p className="label">In the box</p>
              <ul><li>Orb One</li><li>USB-C cable, 1.5 m</li><li>Quick start card</li></ul>
              <p className="label">Size</p>
              <p className="size">13 cm across · 14 cm tall</p>
            </div>
          </div>
        </section>

        <section className="buy" id="buy" data-scene="buy" aria-labelledby="buy-title">
          <div className="buy-card" data-reveal>
            <p className="eyebrow">Orb One</p>
            <h2 id="buy-title">Choose <span>your colour.</span></h2>
            <Swatches value={variantId} onChange={(v) => { setVariantId(v); setAdded(false) }} label="Fabric colour" />
            <div className="qty">
              <span>Quantity</span>
              <div className="stepper">
                <button type="button" aria-label="One fewer" disabled={qty <= 1} onClick={() => { setQty(qty - 1); setAdded(false) }}>−</button>
                <output aria-live="polite">{qty}</output>
                <button type="button" aria-label="One more" disabled={qty >= 4} onClick={() => { setQty(qty + 1); setAdded(false) }}>+</button>
              </div>
            </div>
            <p className="ship">Free delivery by <b>{delivery}</b>. 30 days to return.</p>
            <div className="total">
              <div><p className="label">Total</p><p className="price">{eur(PRICE * qty)}</p></div>
              <button type="button" className="btn black" onClick={() => setAdded(true)}>{added ? 'Added to bag' : 'Add to bag'}<span className="ic" aria-hidden="true">{added ? '✓' : '↗'}</span></button>
            </div>
            <p className="status" role="status">{added ? `${qty} × Orb One in ${variant.name} added. This is a demo; nothing was ordered.` : ''}</p>
          </div>
        </section>
      </main>

      <div className={'buybar' + (bar && scene !== 'buy' ? ' on' : '')} aria-hidden={!bar || scene === 'buy'}>
        <span className="dot" style={{ background: variant.fabric }} />
        <span><b>Orb One</b> · {variant.name}</span>
        <span className="bar-price">{eur(PRICE)}</span>
        <a href="#buy" tabIndex={bar && scene !== 'buy' ? 0 : -1}>Buy</a>
      </div>

      <footer className="foot">
        <p>Halden and Orb One are fictional. Specifications are sample values. The speaker is modelled and lit in real time with three.js.</p>
        <p>An example built with the UI Design Skill.</p>
      </footer>
    </>
  )
}
