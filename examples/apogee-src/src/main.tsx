import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { missionIds, missions, type MissionId } from './missions'
import './styles.css'

const measures = [
  { key: 'distance', label: 'Дистанция маршрута' },
  { key: 'duration', label: 'Время до прибытия' },
  { key: 'arrival', label: 'Как прибываем' },
] as const

function FlightAtlas() {
  const [selected, setSelected] = useState<MissionId>('moon')
  const [step, setStep] = useState(0)
  const [pair, setPair] = useState<readonly [MissionId, MissionId]>(['moon', 'mars'])
  const mission = missions[selected]

  function chooseMission(id: MissionId) {
    setSelected(id)
    setStep(0)
  }

  function chooseComparison(index: 0 | 1, id: MissionId) {
    setPair(([first, second]) => index === 0 ? [id, second] : [first, id])
  }

  return (
    <>
      <a className="skip" href="#main">К содержанию</a>
      <header className="site-header" id="top">
        <div className="shell header-layout">
          <a className="brand" href="#top"><span className="brand-mark" aria-hidden="true" />АПОГЕЙ</a>
          <nav aria-label="Основная навигация">
            <a href="#missions">Миссии</a>
            <a href="#compare">Сравнение</a>
          </nav>
          <a className="about-link" href="#about">О проекте</a>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <img className="hero-image" src={missions.moon.image} alt="" fetchPriority="high" decoding="async" />
          <div className="shell hero-layout">
            <div className="hero-content">
              <p className="kicker hero-kicker">Атлас космических миссий</p>
              <h1 id="hero-title">За пределы <em>Земли.</em></h1>
              <p className="hero-description">Луна, Марс и Европа. Выбери цель, проследи путь от старта до прибытия и сравни маршруты.</p>
              <div className="hero-actions">
                <a className="button primary" href="#missions">Выбрать миссию</a>
                <a className="button secondary" href="#compare">Сравнить маршруты</a>
              </div>
            </div>
            <div className="hero-caption">
              <span className="caption-line" aria-hidden="true" />
              <span><strong>Луна</strong><small>Спутник Земли</small></span>
            </div>
          </div>
        </section>

        <section className="shell content-section" id="missions" tabIndex={-1} aria-labelledby="missions-title">
          <div className="section-heading">
            <h2 id="missions-title">Выбери маршрут</h2>
            <p>Меняются цель, время в пути и этапы полёта.</p>
          </div>
          <fieldset className="destinations">
            <legend className="sr-only">Цель миссии</legend>
            {missionIds.map(id => (
              <label className="destination" key={id} data-destination={id}>
                <input type="radio" name="destination" value={id} checked={selected === id} onChange={() => chooseMission(id)} />
                <span className="destination-copy">
                  <img className="destination-image" src={missions[id].image} alt="" loading="lazy" decoding="async" />
                  <span><strong>{missions[id].name}</strong><small>{missions[id].kind}</small></span>
                  <span className="radio-dot" aria-hidden="true" />
                </span>
              </label>
            ))}
          </fieldset>

          <article className="mission-card" aria-labelledby="mission-title">
            <div className="mission-visual" key={selected} data-destination={selected}>
              <img src={mission.image} alt={mission.imageText} loading="lazy" decoding="async" />
              <span className="visual-caption">{mission.kind}</span>
            </div>
            <div className="mission-info">
              <h3 id="mission-title">{mission.name}</h3>
              <p>{mission.description}</p>
              <dl className="mission-facts">
                {measures.map(({ key, label }) => (
                  <div key={key}><dt>{label}</dt><dd>{mission[key]}</dd></div>
                ))}
              </dl>
            </div>
          </article>

          <section className="flight" aria-labelledby="flight-title">
            <h3 id="flight-title">Этапы полёта</h3>
            <ol className="flight-steps">
              {mission.phases.map((phase, index) => (
                <li key={phase.label}>
                  <button type="button" aria-current={index === step ? 'step' : undefined} aria-controls="phase-description" onClick={() => setStep(index)}>
                    <span className="step-count" aria-hidden="true">{index + 1}</span> {phase.label}
                  </button>
                </li>
              ))}
            </ol>
            <p className="phase-description" id="phase-description" aria-live="polite">{mission.phases[step].description}</p>
          </section>
        </section>

        <section className="shell content-section compare" id="compare" tabIndex={-1} aria-labelledby="compare-title">
          <div className="compare-intro">
            <h2 id="compare-title">Сравни маршруты</h2>
            <p>Выбери две цели, чтобы сопоставить дистанцию, время в пути и способ прибытия.</p>
          </div>
          <div className="compare-panel">
            <div className="compare-controls">
              {pair.map((id, index) => (
                <label key={index} className="select-field">
                  <span>{index === 0 ? 'Первый маршрут' : 'Второй маршрут'}</span>
                  <select value={id} onChange={event => chooseComparison(index === 0 ? 0 : 1, event.target.value as MissionId)}>
                    {missionIds.map(option => <option key={option} value={option} disabled={option === pair[index === 0 ? 1 : 0]}>{missions[option].name}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <table>
              <caption className="sr-only">Сравнение выбранных маршрутов</caption>
              <thead>
                <tr><th scope="col">Параметр</th>{pair.map(id => <th key={id} scope="col">{missions[id].name}</th>)}</tr>
              </thead>
              <tbody>
                {measures.map(({ key, label }) => (
                  <tr key={key}><th scope="row">{label}</th>{pair.map(id => <td key={id}>{missions[id][key]}</td>)}</tr>
                ))}
              </tbody>
            </table>
            <p className="scenario-note">Дистанции и сроки приведены для учебного сценария.</p>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="about">
        <div className="shell footer-layout">
          <div>
            <a className="brand" href="#top"><span className="brand-mark" aria-hidden="true" />АПОГЕЙ</a>
            <p>Пример использования <a href="../../index.html#examples">UI Design Skill</a>.</p>
          </div>
          <details className="design-notes">
            <summary>Как сделан этот пример</summary>
            <p>Крупный объект и тёмное поле первого экрана подсмотрены в <a href="https://dribbble.com/shots/19667619-Star-Website">Star Website</a>. Выбор цели рядом с параметрами миссии опирается на <a href="https://dribbble.com/shots/26037194-Space-Travel-Web-Design">AETHER</a>. Иллюстрации для атласа созданы в ImageGen.</p>
            <a href="../../index.html#prompt-apogee">Открыть исходный промпт</a>
          </details>
        </div>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><FlightAtlas /></StrictMode>)
