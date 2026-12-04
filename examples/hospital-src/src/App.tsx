import { Component, type ReactNode, Suspense, lazy, useMemo, useRef, useState } from 'react'
import { bookable, days, departments, places, slotsFor, visiting, type PlaceId } from './data'
import { useReducedMotion } from './useReducedMotion'
import { Icon } from './Icon'
import type { Anchor } from './Campus'

const Campus = lazy(() => import('./Campus'))
const embedded = new URLSearchParams(location.search).get('embed') === '1'

class MapBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <p className="map-fallback">The 3D map could not load. Use the list of places to find your entrance.</p>
      : this.props.children
  }
}

function goTo(id: string, still: boolean) {
  const section = document.getElementById(id)
  section?.focus({ preventScroll: true })
  section?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
}

const deptIcon: Record<string, string> = {
  Cardiology: 'heart', Dermatology: 'drop', 'Eye clinic': 'eye', Maternity: 'bump', Neurology: 'brain',
  Oncology: 'ribbon', Orthopaedics: 'bone', Paediatrics: 'smile', Physiotherapy: 'move', 'Radiology and imaging': 'scan',
}

const emergencyWait = 38
// Sample urgent-treatment waits from 08:00 to 09:40, ten minutes apart.
const waits = [36, 35, 33, 31, 32, 30, 28, 26, 25, 24, 22]
const currentWait = waits[waits.length - 1]
const tints = ['lilac', 'mint', 'lemon', 'sky'] as const

export function App() {
  const still = useReducedMotion()
  const [place, setPlace] = useState<PlaceId | null>(null)
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState('Cardiology')
  const [dept, setDept] = useState(bookable[0].name)
  const [visit, setVisit] = useState<'new' | 'follow-up'>('new')
  const [day, setDay] = useState('tue')
  const [time, setTime] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<string | null>(null)
  const confirmation = useRef<HTMLDivElement>(null)
  const pinLabel = useRef<HTMLSpanElement>(null)
  const erChip = useRef<HTMLSpanElement>(null)
  const mainChip = useRef<HTMLSpanElement>(null)
  const parkChip = useRef<HTMLSpanElement>(null)
  const anchors = useMemo<Anchor[]>(() => [
    { ref: erChip, pos: [4.0, 1.05, -1.4] },
    { ref: mainChip, pos: [-0.8, 2.55, -0.8] },
    { ref: parkChip, pos: [3.9, 0.7, 3.0] },
  ], [])

  const current = place ? places.find((p) => p.id === place)! : null
  const shown = useMemo(() => departments.filter((d) => d.name.toLowerCase().includes(query.trim().toLowerCase())), [query])
  const pickedInfo = shown.find((d) => d.name === picked) ?? shown[0]
  const slots = slotsFor(dept, day)
  const deptInfo = departments.find((d) => d.name === dept)!
  const dayInfo = days.find((d) => d.id === day)!
  const placeName = (id: PlaceId) => places.find((p) => p.id === id)!.name

  const showOnMap = (id: PlaceId) => { setPlace(id); goTo('find', still) }
  const book = (name: string) => { setDept(name); setTime(null); setConfirmed(null); goTo('book', still) }

  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      {!embedded && (
        <nav className="demo-strip" aria-label="Demo">
          <a href="../../index.html#examples">UI Design Skill</a>
          <span><a href="../without-skill/hospital.html">Open without skill</a><a href="../compare.html?ex=7">Compare layouts</a></span>
        </nav>
      )}

      <div className="frame">
        <header className="top">
          <a className="brand" href="#main"><span className="mark" aria-hidden="true"><Icon name="cross" size={14} /></span>Calder Bay</a>
          <nav className="pill-nav" aria-label="Main">
            <a href="#find">Find your way</a>
            <a href="#departments">Departments</a>
            <a href="#book">Appointments</a>
            <a href="#visiting">Visiting</a>
          </nav>
          <a className="sos" href="tel:112"><span className="dot" aria-hidden="true" />Emergency 112</a>
        </header>

        <main id="main" tabIndex={-1}>
          <section className="bento hero" aria-labelledby="title">
            <div className="card intro">
              <p className="chip"><span className="live" aria-hidden="true" />Calder Avenue · open 24 hours</p>
              <h1 id="title">Know where to go <span>before you arrive.</span></h1>
              <p className="lead">Emergency care day and night, clinics Monday to Saturday, and a campus model that shows the right door.</p>
              <div className="actions">
                <button type="button" className="btn cobalt" onClick={() => goTo('book', still)}>
                  Book an appointment<span className="btn-ic"><Icon name="arrow" size={16} /></span>
                </button>
                <button type="button" className="btn light" onClick={() => showOnMap('emergency')}>Find Entrance E</button>
              </div>
            </div>

            <div className="card dark er">
              <div className="er-top">
                <span className="ic-circle red"><Icon name="cross" size={16} /></span>
                <p className="label">Emergency Department</p>
              </div>
              <p className="big">{emergencyWait}<small>min</small></p>
              <p className="er-copy">Sample wait · Entrance E, Harbour Road. Life-threatening? <strong>Call 112.</strong></p>
              <button type="button" className="btn white" onClick={() => showOnMap('emergency')}>Show the way<span className="btn-ic"><Icon name="arrow" size={16} /></span></button>
            </div>

            <div className="card trend">
              <div className="trend-top">
                <p className="label">Urgent treatment</p>
                <span className="delta">−6 min since 09:00</span>
              </div>
              <p className="big">{currentWait}<small>min</small></p>
              <div className="bars" role="img" aria-label={`Urgent treatment waits from 08:00 to 09:40 in minutes, ten minutes apart. ${waits.join(', ')}.`}>
                {waits.map((w, i) => (
                  <span key={i} className={i === waits.length - 1 ? 'now' : undefined} style={{ height: `${w * 2.4}%`, ['--i' as string]: i }} />
                ))}
              </div>
              <p className="foot-note">Sample figures · 09:40</p>
            </div>

            <section className="card map-card" id="find" tabIndex={-1} aria-labelledby="find-title">
              <h2 id="find-title" className="sr-only">Find your way around the campus</h2>
              <div className={'map-stage' + (place ? ' focused' : '')} aria-hidden="true">
                <MapBoundary>
                  <Suspense fallback={<div className="map-loading">Loading the campus…</div>}>
                    <Campus selected={place} onSelect={setPlace} still={still} labelRef={pinLabel} anchors={anchors} />
                  </Suspense>
                </MapBoundary>
                <span className="pin-label" ref={pinLabel} />
                <span className="float-chip" ref={erChip} onClick={() => setPlace('emergency')}><i className="ic red"><Icon name="clock" size={14} /></i><b>{emergencyWait} min</b> ER wait</span>
                <span className="float-chip" ref={mainChip} onClick={() => setPlace('main')}><i className="ic"><Icon name="bed" size={14} /></i><b>24</b> beds free</span>
                <span className="float-chip" ref={parkChip} onClick={() => setPlace('parking')}><i className="ic"><Icon name="car" size={14} /></i><b>112</b> spaces</span>
              </div>

              <div className="map-head">
                <p className="label">Campus map</p>
                <p className="hint">{current ? current.entrance : 'Choose a place to see its entrance'}</p>
              </div>

              <p className="sr-only">Sample campus data. {emergencyWait} minute emergency wait, 24 beds free, 112 parking spaces.</p>
              <p className="sr-only" role="status">{current ? `${current.name}. ${current.entrance}. ${current.note}` : ''}</p>
              <div className="places" role="group" aria-label="Places on the campus">
                {places.map((p) => (
                  <button key={p.id} id={'place-' + p.id} type="button" aria-pressed={place === p.id} className={p.id === 'emergency' ? 'urgent' : undefined} onClick={() => setPlace(place === p.id ? null : p.id)}>
                    {p.short}
                  </button>
                ))}
              </div>

              {current && (
                <div className="place-panel">
                  <p className="label">{current.hours}</p>
                  <h3>{current.name}</h3>
                  <p className="entrance">{current.entrance}</p>
                  <p>{current.note}</p>
                  <button type="button" className="text-btn" onClick={() => {
                    document.getElementById('place-' + current.id)?.focus({ preventScroll: true })
                    setPlace(null)
                  }}>Back to overview</button>
                </div>
              )}
            </section>
          </section>

          <section className="card section" id="departments" tabIndex={-1} aria-labelledby="dep-title">
            <div className="section-head">
              <div>
                <h2 id="dep-title">Departments <span>by building and floor</span></h2>
              </div>
              <label className="search">
                <Icon name="search" size={18} />
                <span className="sr-only">Find a department</span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search, for example eye" />
              </label>
            </div>

            <div className="rail" role="group" aria-label="Departments">
              {shown.map((d) => (
                <button key={d.name} type="button" aria-pressed={pickedInfo?.name === d.name} onClick={() => setPicked(d.name)}>
                  <span className="circle"><Icon name={deptIcon[d.name]} size={24} /></span>
                  <span className="rail-name">{d.name === 'Radiology and imaging' ? 'Imaging' : d.name}</span>
                </button>
              ))}
            </div>
            <p className={pickedInfo ? 'sr-only' : 'empty'} role="status">
              {pickedInfo ? `${pickedInfo.name}. ${placeName(pickedInfo.place)}, ${pickedInfo.floor}.` : `No department matches “${query}”.`}
            </p>
            {pickedInfo && (
              <div className="dept-detail">
                <span className="circle big-ic"><Icon name={deptIcon[pickedInfo.name]} size={28} /></span>
                <div className="dept-text">
                  <h3>{pickedInfo.name}</h3>
                  <p>{placeName(pickedInfo.place)} · {pickedInfo.floor}</p>
                </div>
                <a className="btn light" href={'tel:' + pickedInfo.phone.replace(/\s/g, '')}><Icon name="phone" size={16} />{pickedInfo.phone}</a>
                <button type="button" className="btn light" onClick={() => showOnMap(pickedInfo.place)}><Icon name="pin" size={16} />Show on map</button>
                {bookable.some((b) => b.name === pickedInfo.name) && <button type="button" className="btn black" onClick={() => book(pickedInfo.name)}>Book</button>}
              </div>
            )}
          </section>

          <section className="bento booking" id="book" tabIndex={-1} aria-labelledby="book-title">
            <div className="card book-intro">
              <h2 id="book-title">Book an <span>appointment</span></h2>
              <p className="lead small">Choose an outpatient clinic and time to preview an appointment.</p>
              <ul className="facts">
                <li><span className="ic-circle"><Icon name="pin" size={16} /></span><div><b>Where</b>{placeName(deptInfo.place)}, {deptInfo.floor}</div></li>
                <li><span className="ic-circle"><Icon name="clock" size={16} /></span><div><b>Arrive</b>15 minutes early, check in at the kiosks</div></li>
                <li><span className="ic-circle"><Icon name="check" size={16} /></span><div><b>Bring</b>Referral letter and your medicines list</div></li>
              </ul>
            </div>

            <form
              className="card book-card"
              onSubmit={(e) => {
                e.preventDefault()
                if (!time) return
                const hash = [...(dept + visit + day + time)].reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 90000, 5381)
                const ref = 'CB-' + (hash + 10000)
                setConfirmed(ref)
                requestAnimationFrame(() => confirmation.current?.focus())
              }}
            >
              <div className="row2">
                <div className="field">
                  <label htmlFor="dept" className="label">Clinic</label>
                  <select id="dept" value={dept} onChange={(e) => { setDept(e.target.value); setTime(null); setConfirmed(null) }}>
                    {bookable.map((b) => <option key={b.name}>{b.name}</option>)}
                  </select>
                </div>
                <fieldset className="field">
                  <legend className="label">Visit</legend>
                  <div className="seg">
                    {(['new', 'follow-up'] as const).map((v) => (
                      <label key={v}><input type="radio" name="visit" checked={visit === v} onChange={() => { setVisit(v); setConfirmed(null) }} /><span>{v === 'new' ? 'First visit' : 'Follow-up'}</span></label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <fieldset className="field">
                <legend className="label">December</legend>
                <div className="days">
                  {days.map((d) => (
                    <label key={d.id} className={d.closed ? 'closed' : undefined}>
                      <input type="radio" name="day" disabled={d.closed} checked={day === d.id} onChange={() => { setDay(d.id); setTime(null); setConfirmed(null) }} />
                      <small>{d.label}</small><span>{d.date.split(' ')[0]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="field">
                <legend className="label">Time on {dayInfo.label} {dayInfo.date}</legend>
                <div className="times">
                  {slots.map((s) => (
                    <label key={s.time} className={s.free ? undefined : 'taken'}>
                      <input type="radio" name="time" disabled={!s.free} checked={time === s.time} onChange={() => { setTime(s.time); setConfirmed(null) }} />
                      <span>{s.time}</span>
                    </label>
                  ))}
                </div>
                {slots.every((s) => !s.free) && <p className="empty">No times left this day. Try another day, or call {deptInfo.phone}.</p>}
              </fieldset>

              <div className="book-action">
                <p>{time ? <><strong>{dept}</strong> · {dayInfo.label} {dayInfo.date}, {time}</> : 'Choose a time to continue'}</p>
                <button type="submit" className="btn cobalt" disabled={!time}>Preview request<span className="btn-ic"><Icon name="arrow" size={16} /></span></button>
              </div>

              {confirmed && (
                <div className="confirmed" ref={confirmation} tabIndex={-1} role="status">
                  <span className="ic-circle ok"><Icon name="check" size={18} /></span>
                  <div>
                    <strong>Appointment preview · {confirmed}</strong>
                    <p>{visit === 'new' ? 'First visit' : 'Follow-up'} at {dept}, {dayInfo.label} {dayInfo.date}, {time}. This is a demo appointment.</p>
                    <button type="button" className="text-btn" onClick={() => showOnMap(deptInfo.place)}>Show the entrance on the map</button>
                  </div>
                </div>
              )}
            </form>
          </section>

          <section className="section-plain" id="visiting" tabIndex={-1} aria-labelledby="visit-title">
            <div className="section-head">
              <h2 id="visit-title">Visiting <span>hours</span></h2>
              <p className="lead small">Please stay at home if you have had a cough, fever or sickness in the last 48 hours.</p>
            </div>
            <ul className="visit-grid">
              {visiting.map((v, i) => (
                <li key={v.ward} className={'card tint ' + tints[i]}>
                  <p className="label">{v.ward}</p>
                  <p className="hours">{v.hours}</p>
                  <p>{v.note}</p>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer className="card foot">
          <div><strong>Calder Bay Hospital</strong><span>Calder Avenue, Calder Bay</span></div>
          <div><strong>Switchboard</strong><span><a href="tel:01414960000">0141 496 0000</a>, 24 hours</span></div>
          <div><strong>Emergency</strong><span><a href="tel:112">Call 112</a></span></div>
          <div><strong>Example</strong><span>Fictional hospital. Sample data. Not medical advice.</span></div>
        </footer>
      </div>
    </>
  )
}
