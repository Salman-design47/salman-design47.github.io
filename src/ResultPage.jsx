import { useEffect, useMemo, useRef, useState } from 'react'
import {
  useResults, findKeyColumn, findNameColumn, findStatusColumn, findMeritColumn, norm, statusKind,
} from './useResults.js'
import Countdown from './Countdown.jsx'
import { useNow } from './useNow.js'
import { useT, formatPhone } from './i18n.js'
import { SCHOOL } from './config.js'

const PAGE = 50
const POLL_MS = 30000

function Badge({ value }) {
  return <span className={`badge ${statusKind(value)}`}>{value}</span>
}

function Pending({ config, now, checking }) {
  const { t, pick } = useT()
  const target = config.publishAt && new Date(config.publishAt).getTime()
  const before = target && now < target
  return (
    <section className="card pending">
      <div className="pending-icon" aria-hidden>{before ? '⏳' : '🔄'}</div>
      <h2>{pick(config.title)}</h2>
      <p className="lead">{pick(config.pendingText)}</p>
      {before && <Countdown target={config.publishAt} now={now} />}
      {target && !before && (
        <p className="checking" aria-live="polite">
          <span className="spinner" aria-hidden /> {checking ? t('checking') : t('publishingShortly')}
        </p>
      )}
      {before && <p className="muted small">{t('autoShow')}</p>}
    </section>
  )
}

const VERDICT = {
  ok: { icon: '🎉', heading: 'congrats' },
  wait: { icon: '⏳', heading: 'waiting' },
  bad: { icon: 'ℹ️', heading: 'result' },
  neutral: { icon: '📄', heading: 'result' },
}

function ResultCard({ row, columns, cols, onShare, shared }) {
  const { t, num } = useT()
  const status = cols.status ? row[cols.status] : ''
  const kind = statusKind(status)
  const v = VERDICT[kind]
  const merit = cols.merit && row[cols.merit]
  const rest = columns.filter((c) => c !== cols.name && c !== cols.status)
  return (
    <article className={`verdict ${kind}`} aria-live="polite">
      <div className="verdict-head">
        <span className="verdict-icon" aria-hidden>{v.icon}</span>
        <div>
          <p className="verdict-title">{t(v.heading)}</p>
          {status && <p className="verdict-status">{kind === 'wait' && merit ? t('waitingPos', { n: num(merit) }) : status}</p>}
        </div>
      </div>
      <div className="verdict-body">
        {cols.name && <p className="verdict-name">{row[cols.name]}</p>}
        <dl>
          {rest.map((c) => (
            <div key={c}>
              <dt>{c}</dt>
              <dd>{row[c] || '—'}</dd>
            </div>
          ))}
        </dl>
        <div className="verdict-actions no-print">
          <button className="secondary" onClick={() => window.print()}>🖨️ {t('print')}</button>
          <button className="secondary" onClick={onShare}>{shared ? `✓ ${t('copied')}` : `🔗 ${t('share')}`}</button>
        </div>
      </div>
    </article>
  )
}

export default function ResultPage({ config, roll, onRoll }) {
  const { t, num, pick } = useT()
  const title = pick(config.title)
  const state = useResults(config.id)
  const { status, data, reload } = state
  const now = useNow(1000)
  const [query, setQuery] = useState(roll || '')
  const [filter, setFilter] = useState('')
  const [chip, setChip] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const [shared, setShared] = useState(false)
  const [checking, setChecking] = useState(false)
  const inputRef = useRef(null)

  // Auto-check for the result once publish time has passed.
  const target = config.publishAt ? new Date(config.publishAt).getTime() : null
  const due = status === 'unpublished' && target && now >= target - 5000
  useEffect(() => {
    if (!due) return
    let t
    const check = () => {
      setChecking(true)
      reload()
      setTimeout(() => setChecking(false), 1200)
      t = setTimeout(check, POLL_MS + Math.random() * 10000)
    }
    t = setTimeout(check, Math.random() * 8000)
    return () => clearTimeout(t)
  }, [due, reload])

  // Keep the box in sync when the URL changes (e.g. back button).
  const [prevRoll, setPrevRoll] = useState(roll)
  if (roll !== prevRoll) { setPrevRoll(roll); setQuery(roll || '') }

  const columns = useMemo(() => data?.columns || [], [data])
  const cols = useMemo(() => ({
    key: findKeyColumn(columns),
    name: findNameColumn(columns),
    status: findStatusColumn(columns),
    merit: findMeritColumn(columns),
  }), [columns])

  const matches = useMemo(() => {
    if (!data || !roll) return null
    return data.rows.filter((r) => norm(r[cols.key]) === norm(roll))
  }, [data, cols.key, roll])

  const filtered = useMemo(() => {
    if (!data) return []
    const f = norm(filter)
    return data.rows.filter((r) =>
      (!chip || (r[cols.status] || '—') === chip) &&
      (!f || columns.some((c) => norm(r[c]).includes(f))))
  }, [data, filter, chip, columns, cols.status])

  const chips = useMemo(() => {
    if (!data || !cols.status) return null
    const m = new Map()
    for (const r of data.rows) {
      const v = r[cols.status] || '—'
      m.set(v, (m.get(v) || 0) + 1)
    }
    return m.size <= 6 ? [...m.entries()] : null
  }, [data, cols.status])

  if (status === 'loading') {
    return (
      <section className="card" aria-busy="true">
        <div className="skeleton h" /><div className="skeleton" /><div className="skeleton short" />
      </section>
    )
  }

  if (status === 'error') {
    return (
      <section className="card pending">
        <div className="pending-icon" aria-hidden>⚠️</div>
        <h2>{title}</h2>
        <p className="lead">{t('loadError')}</p>
        <button onClick={reload}>{t('tryAgain')}</button>
      </section>
    )
  }

  if (status === 'unpublished') return <Pending config={config} now={now} checking={checking} />

  const submit = (e) => {
    e.preventDefault()
    const q = query.trim()
    onRoll(q)
    setShared(false)
    if (!q) inputRef.current?.focus()
  }

  const share = async () => {
    const url = window.location.href
    const text = `${pick(data.title) || title} — ${cols.key} ${roll}`
    try {
      if (navigator.share) await navigator.share({ title: text, url })
      else { await navigator.clipboard.writeText(url); setShared(true) }
    } catch { /* user cancelled */ }
  }

  return (
    <>
      <section className="card search-card">
        <div className="title-row">
          <div>
            <h2>{pick(data.title) || title}</h2>
            {data.subtitle && <p className="muted">{pick(data.subtitle)}</p>}
          </div>
          <span className="pill live">● {t('published')}</span>
        </div>

        <form className="search" onSubmit={submit} role="search">
          <label htmlFor={`q-${config.id}`}>{t('enterKey', { key: cols.key })}</label>
          <div className="search-row">
            <div className="input-wrap">
              <input
                id={`q-${config.id}`}
                ref={inputRef}
                inputMode="numeric"
                autoComplete="off"
                enterKeyHint="search"
                placeholder={t('eg', { v: data.rows[0]?.[cols.key] ?? '' })}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button type="button" className="clear" aria-label={t('clear')}
                  onClick={() => { setQuery(''); onRoll(''); inputRef.current?.focus() }}>×</button>
              )}
            </div>
            <button type="submit">{t('checkResult')}</button>
          </div>
        </form>

        {matches && matches.length === 0 && (
          <div className="alert bad" role="alert">
            <strong>{t('notFound', { key: cols.key, roll })}</strong>
            <span>{t('notFoundHelp')}</span>
            {SCHOOL.contact && (
              <a className="tel" href={`tel:${SCHOOL.contact}`}>📞 {t('contactHelp', { phone: num(formatPhone(SCHOOL.contact)) })}</a>
            )}
          </div>
        )}
        {matches && matches.map((row, i) => (
          <ResultCard key={i} row={row} columns={columns} cols={cols} onShare={share} shared={shared} />
        ))}
      </section>

      <section className="card list-card">
        <div className="list-head">
          <h3>{t('fullList')} <span className="muted">({num(data.rows.length)})</span></h3>
          <input
            className="filter no-print"
            type="search"
            placeholder={t('filterPlaceholder')}
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setLimit(PAGE) }}
          />
        </div>

        {chips && chips.length > 1 && (
          <div className="chips no-print" role="group" aria-label={t('filterByStatus')}>
            <button className={`chip ${!chip ? 'on' : ''}`} onClick={() => { setChip(''); setLimit(PAGE) }}>
              {t('all')} <b>{num(data.rows.length)}</b>
            </button>
            {chips.map(([s, n]) => (
              <button key={s} className={`chip ${statusKind(s)} ${chip === s ? 'on' : ''}`}
                onClick={() => { setChip(chip === s ? '' : s); setLimit(PAGE) }}>
                {s} <b>{num(n)}</b>
              </button>
            ))}
          </div>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.slice(0, limit).map((r, i) => (
                <tr key={i} className={matches?.includes(r) ? 'hl' : ''}
                  onClick={() => { onRoll(r[cols.key]); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                  {columns.map((c) => (
                    <td key={c}>{c === cols.status && r[c] ? <Badge value={r[c]} /> : r[c]}</td>
                  ))}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={columns.length} className="empty">{t('noMatch')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > limit && (
          <button className="secondary more no-print" onClick={() => setLimit(limit + PAGE * 2)}>
            {t('showMore', { n: num(filtered.length - limit) })}
          </button>
        )}
        {data.updated && <p className="muted small">{t('lastUpdated', { v: data.updated })}</p>}
      </section>
    </>
  )
}
