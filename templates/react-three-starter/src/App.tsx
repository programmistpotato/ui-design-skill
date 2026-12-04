import { Component, type ReactNode, Suspense, lazy } from 'react'

// The 3D scene is code-split: text and actions render immediately, the scene streams in.
const Experience = lazy(() => import('./Experience'))

// If WebGL throws at runtime, keep the page and show the poster instead.
class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

const poster = <img className="poster" src="/poster.webp" alt="" />

export function App() {
  return (
    <main>
      <section className="hero">
        <div className="stage" aria-hidden="true">
          <SceneBoundary fallback={poster}>
            <Suspense fallback={poster}>
              <Experience />
            </Suspense>
          </SceneBoundary>
        </div>
        <div className="copy">
          <p className="kicker">Model 01 · Frosted glass, turned aluminium</p>
          <h1>Light you can hold.</h1>
          <p className="lead">A table lamp with a hand-blown globe and a base turned from one piece of aluminium. Replace this with your product’s promise; keep it in HTML.</p>
          <a className="button" href="#buy">Choose yours</a>
        </div>
      </section>
    </main>
  )
}
