import { useEffect, useMemo, useState } from 'react'
import { SCHOOL, NOTICES, RESULTS } from './config.js'
import ResultPage from './ResultPage.jsx'
import { useResults } from './useResults.js'
import { LANGS, LangContext, initialLang, makeT, useT, formatPhone } from './i18n.js'

const YEAR = new Date().getFullYear()

const FbIcon = () => (
  <svg className="fb-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.23 2.68.23v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"/></svg>
)

// Routes: #home, #admission, #admission/1003
function parseHash() {
  const [tab = '', ...rest] = decodeURIComponent(window.location.hash.replace(/^#\/?/, '')).split('/')
  const valid = RESULTS.some((r) => r.id === tab)
  return { tab: valid ? tab : 'home', roll: valid ? rest.join('/') : '' }
}

function ResultTile({ r }) {
  const { t, pick, locale } = useT()
  const { status } = useResults(r.id)
  const date = r.publishAt && new Date(r.publishAt).toLocaleString(locale, {
    timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true,
  })
  const pill =
    status === 'ready' ? <span className="pill live">● {t('published')}</span>
      : status === 'loading' ? <span className="pill">…</span>
        : <span className="pill soon">{date ? t('comingOn', { date }) : t('comingSoon')}</span>
  return (
    <a className="tile" href={`#${r.id}`}>
      <div className="tile-top">
        <span className="tile-icon" aria-hidden>{r.icon}</span>
        {pill}
      </div>
      <h3>{pick(r.label)}</h3>
      <p className="muted">{pick(r.description)}</p>
      <span className="tile-cta">{status === 'ready' ? t('checkNow') : t('viewDetails')}</span>
    </a>
  )
}

function Home() {
  const { t, pick } = useT()
  return (
    <>
      <section className="hero">
        <img className="hero-logo" src="./logo-192.png" alt={pick(SCHOOL.name)} width="96" height="96" />
        <div>
          <h2>{t('portalTitle')}</h2>
          <p>{t('portalIntro', { school: pick(SCHOOL.name) })}</p>
        </div>
      </section>
      <div className="tiles">
        {RESULTS.map((r) => <ResultTile key={r.id} r={r} />)}
      </div>
      {NOTICES.length > 0 && (
        <section className="card">
          <h3>📢 {t('notices')}</h3>
          <ul className="notices">
            {NOTICES.map((n, i) => (
              <li key={i}><span className="date">{pick(n.date)}</span><span>{pick(n.text)}</span></li>
            ))}
          </ul>
          {SCHOOL.facebook && (
            <a className="fb-link" href={SCHOOL.facebook} target="_blank" rel="noopener noreferrer">
              <FbIcon /> {t('followFb')} →
            </a>
          )}
        </section>
      )}
      <section className="card help">
        <h3>{t('howTo')}</h3>
        <ol>
          <li>{t('howTo1')}</li>
          {/* howTo2 contains <b> from our own strings table only */}
          <li dangerouslySetInnerHTML={{ __html: t('howTo2') }} />
          <li>{t('howTo3')}</li>
        </ol>
      </section>
    </>
  )
}

function LangSwitch({ lang, setLang }) {
  return (
    <div className="lang-switch no-print" role="group" aria-label="Language / ভাষা">
      {Object.entries(LANGS).map(([code, label]) => (
        <button key={code} type="button" lang={code} aria-pressed={lang === code}
          className={lang === code ? 'on' : ''} onClick={() => setLang(code)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export default function App() {
  const [route, setRoute] = useState(parseHash)
  const [lang, setLangState] = useState(initialLang)
  const i18n = useMemo(() => makeT(lang), [lang])
  const { t, pick } = i18n

  const setLang = (code) => {
    setLangState(code)
    try { localStorage.setItem('lang', code) } catch { /* storage blocked */ }
  }

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const active = RESULTS.find((r) => r.id === route.tab)

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = active ? `${pick(active.label)} — ${pick(SCHOOL.name)}` : pick(SCHOOL.name)
  }, [lang, active, pick])

  const setRoll = (input) => {
    // Bangla digits -> ASCII so shared links stay readable.
    const roll = String(input ?? '').trim().replace(/[\u09E6-\u09EF]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    const h = roll ? `#${route.tab}/${encodeURIComponent(roll)}` : `#${route.tab}`
    if (window.location.hash !== h) window.location.hash = h
  }

  return (
    <LangContext.Provider value={i18n}>
      <div className="app">
        <header className="site-header">
          <div className="header-inner">
            <a className="brand" href="#home">
              <img className="logo" src="./logo-192.png" alt="" width="56" height="56" />
              <div>
                <h1>{pick(SCHOOL.name)}</h1>
                <p>{pick(SCHOOL.tagline)}</p>
              </div>
            </a>
            <LangSwitch lang={lang} setLang={setLang} />
          </div>
        </header>
        <nav className="no-print" aria-label="Main">
          <div className="nav-inner">
            <a href="#home" className={route.tab === 'home' ? 'active' : ''}>{t('home')}</a>
            {RESULTS.map((r) => (
              <a key={r.id} href={`#${r.id}`} className={route.tab === r.id ? 'active' : ''}>{pick(r.label)}</a>
            ))}
          </div>
        </nav>

        <main>
          {active
            ? <ResultPage key={active.id} config={active} roll={route.roll} onRoll={setRoll} />
            : <Home />}
        </main>

        <footer className="site-footer">
          <p><b>{pick(SCHOOL.name)}</b></p>
          {(SCHOOL.address || SCHOOL.eiin || SCHOOL.phone) && (
            <p>{[pick(SCHOOL.address), SCHOOL.eiin && `EIIN: ${SCHOOL.eiin}`, SCHOOL.phone].filter(Boolean).join(' · ')}</p>
          )}
          {SCHOOL.contact && (
            <p>{t('contact')}: <a className="tel" href={`tel:${SCHOOL.contact}`}>📞 {i18n.num(formatPhone(SCHOOL.contact))}</a></p>
          )}
          {SCHOOL.facebook && (
            <p><a className="fb-link" href={SCHOOL.facebook} target="_blank" rel="noopener noreferrer"><FbIcon /> {t('facebook')}</a></p>
          )}
          <p className="small">© {i18n.num(YEAR)} · {t('footerNote')}</p>
        </footer>
      </div>
    </LangContext.Provider>
  )
}
