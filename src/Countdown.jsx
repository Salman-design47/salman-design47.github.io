import { useEffect, useState } from 'react'

const pad = (n) => String(n).padStart(2, '0')

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export default function Countdown({ target, now }) {
  const ms = Math.max(0, new Date(target).getTime() - now)
  const s = Math.floor(ms / 1000)
  const parts = [
    ['Days', Math.floor(s / 86400)],
    ['Hours', Math.floor((s % 86400) / 3600)],
    ['Minutes', Math.floor((s % 3600) / 60)],
    ['Seconds', s % 60],
  ]
  const shown = parts[0][1] > 0 ? parts : parts.slice(1)
  return (
    <div className="countdown" role="timer" aria-label="Time until publication">
      {shown.map(([label, value]) => (
        <div className="cd-box" key={label}>
          <span className="cd-num">{pad(value)}</span>
          <span className="cd-label">{label}</span>
        </div>
      ))}
    </div>
  )
}
