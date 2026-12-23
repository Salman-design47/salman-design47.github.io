import { useT } from './i18n.js'

const pad = (n) => String(n).padStart(2, '0')

export default function Countdown({ target, now }) {
  const { t, num } = useT()
  const ms = Math.max(0, new Date(target).getTime() - now)
  const s = Math.floor(ms / 1000)
  const parts = [
    ['days', Math.floor(s / 86400)],
    ['hours', Math.floor((s % 86400) / 3600)],
    ['minutes', Math.floor((s % 3600) / 60)],
    ['seconds', s % 60],
  ]
  const shown = parts[0][1] > 0 ? parts : parts.slice(1)
  return (
    <div className="countdown" role="timer" aria-label={t('timerLabel')}>
      {shown.map(([key, value]) => (
        <div className="cd-box" key={key}>
          <span className="cd-num">{num(pad(value))}</span>
          <span className="cd-label">{t(key)}</span>
        </div>
      ))}
    </div>
  )
}
