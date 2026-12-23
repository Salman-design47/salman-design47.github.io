import { useEffect, useState } from 'react'
import { SCHOOL, NOTICES, RESULTS } from './config.js'
import ResultPage from './ResultPage.jsx'
import { useResults } from './useResults.js'

const YEAR = new Date().getFullYear()

// Routes: #home, #admission, #admission/1003
function parseHash() {
  const [tab = '', ...rest] = decodeURIComponent(window.location.hash.replace(/^#\/?/, '')).split('/')
  const valid = RESULTS.some((r) => r.id === tab)
  return { tab: valid ? tab : 'home', roll: valid ? rest.join('/') : '' }
}

const fmtDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true,
  })

function ResultTile({ r }) {
  const { status } = useResults(r.id)
  const pill =
    status === 'ready' ? <span className="pill live">● Published</span>
      : status === 'loading' ? <span className="pill">…</span>
        : <span className="pill soon">{r.publishAt ? `Coming ${fmtDate(r.publishAt)}` : 'Coming soon'}</span>
  return (
    <a className="tile" href={`#${r.id}`}>
      <div className="tile-top">
        <span className="tile-icon" aria-hidden>{r.id === 'admission' ? '🎓' : '📝'}</span>
        {pill}
      </div>
      <h3>{r.label}</h3>
      <p className="muted">{r.description}</p>
      <span className="tile-cta">{status === 'ready' ? 'Check now →' : 'View details →'}</span>
    </a>
  )
}

function Home() {
  return (
    <>
      <section className="hero">
        <h2>Results Portal</h2>
        <p>Check admission and examination results of {SCHOOL.name} using your roll number.</p>
      </section>
      <div className="tiles">
        {RESULTS.map((r) => <ResultTile key={r.id} r={r} />)}
      </div>
      {NOTICES.length > 0 && (
        <section className="card">
          <h3>📢 Notices</h3>
          <ul className="notices">
            {NOTICES.map((n, i) => (
              <li key={i}><span className="date">{n.date}</span><span>{n.text}</span></li>
            ))}
          </ul>
        </section>
      )}
      <section className="card help">
        <h3>How to check your result</h3>
        <ol>
          <li>Open the result page (Admission or Exam).</li>
          <li>Type your roll number and press <b>Check Result</b>.</li>
          <li>Print it or share the link if you need to.</li>
        </ol>
      </section>
    </>
  )
}

export default function App() {
  const [route, setRoute] = useState(parseHash)

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const r = RESULTS.find((x) => x.id === route.tab)
    document.title = r ? `${r.label} — ${SCHOOL.name}` : SCHOOL.name
  }, [route.tab])

  const setRoll = (input) => {
    // Bangla digits -> ASCII so shared links stay readable.
    const roll = String(input ?? '').trim().replace(/[\u09E6-\u09EF]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    const h = roll ? `#${route.tab}/${encodeURIComponent(roll)}` : `#${route.tab}`
    if (window.location.hash !== h) window.location.hash = h
  }

  const active = RESULTS.find((r) => r.id === route.tab)

  return (
    <div className="app">
      <header className="site-header">
        <a className="brand" href="#home">
          <div className="logo" aria-hidden>MHS</div>
          <div>
            <h1>{SCHOOL.name}</h1>
            <p>{SCHOOL.tagline}</p>
          </div>
        </a>
      </header>
      <nav className="no-print" aria-label="Main">
        <div className="nav-inner">
          <a href="#home" className={route.tab === 'home' ? 'active' : ''}>Home</a>
          {RESULTS.map((r) => (
            <a key={r.id} href={`#${r.id}`} className={route.tab === r.id ? 'active' : ''}>{r.label}</a>
          ))}
        </div>
      </nav>

      <main>
        {active
          ? <ResultPage key={active.id} config={active} roll={route.roll} onRoll={setRoll} />
          : <Home />}
      </main>

      <footer className="site-footer">
        <p><b>{SCHOOL.name}</b></p>
        {(SCHOOL.address || SCHOOL.eiin || SCHOOL.phone) && (
          <p>{[SCHOOL.address, SCHOOL.eiin && `EIIN: ${SCHOOL.eiin}`, SCHOOL.phone].filter(Boolean).join(' · ')}</p>
        )}
        <p className="small">© {YEAR} · For any correction, please contact the school office.</p>
      </footer>
    </div>
  )
}
