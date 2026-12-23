// Shared by the admin panel (browser) and scripts/csv-to-json.mjs (Node).

export function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '') // strip Excel BOM
  const rows = []
  let row = [], field = '', inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (ch === '"') inQuotes = false
      else field += ch
    } else if (ch === '"') inQuotes = true
    else if (ch === ',') { row.push(field); field = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(field); rows.push(row); row = []; field = ''
    } else field += ch
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row) }
  return rows.filter((r) => r.some((c) => c.trim() !== ''))
}

// CSV text -> { columns, rows } (throws Error with a readable message)
export function csvToTable(text) {
  const table = parseCSV(text)
  if (table.length < 2) throw new Error('CSV has no data rows.')
  const columns = table[0].map((h) => h.trim())
  if (columns.some((c) => !c)) throw new Error(`Every column needs a header. Found: ${columns.join(' | ')}`)
  if (new Set(columns).size !== columns.length) throw new Error(`Column headers must be unique. Found: ${columns.join(' | ')}`)
  const rows = table.slice(1).map((r) => Object.fromEntries(columns.map((c, i) => [c, (r[i] ?? '').trim()])))
  return { columns, rows }
}

export function tableToCSV(columns, rows) {
  const esc = (v) => {
    const s = String(v ?? '')
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return '\uFEFF' + [columns.map(esc).join(','), ...rows.map((r) => columns.map((c) => esc(r[c])).join(','))].join('\r\n') + '\r\n'
}

export const nowDhaka = () =>
  new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'long', timeStyle: 'short' })
