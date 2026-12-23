#!/usr/bin/env node
// Convert an Excel-exported CSV into a result file the website reads.
//
// Usage:
//   node scripts/csv-to-json.mjs <input.csv> <admission|exam> ["Title"] ["Subtitle"]
//
// Example:
//   node scripts/csv-to-json.mjs ~/Downloads/admission.csv admission "Admission Result 2027" "Class Six"
//
// In Excel: File > Save As > "CSV UTF-8 (Comma delimited)" so Bangla text is kept.
// The first row must be the column headers (e.g. Roll, Name, Class, Status, Merit Position).
// Include a column with "Roll" in its name: that is what students search by.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const [input, name, title = '', subtitle = ''] = process.argv.slice(2)
if (!input || !['admission', 'exam'].includes(name)) {
  console.error('Usage: node scripts/csv-to-json.mjs <input.csv> <admission|exam> ["Title"] ["Subtitle"]')
  process.exit(1)
}

function parseCSV(text) {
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

const table = parseCSV(readFileSync(input, 'utf8'))
if (table.length < 2) {
  console.error('CSV has no data rows.')
  process.exit(1)
}
const columns = table[0].map((h) => h.trim())
if (columns.some((c) => !c)) {
  console.error('Every column needs a header. Headers found:', columns)
  process.exit(1)
}
const rows = table.slice(1).map((r) =>
  Object.fromEntries(columns.map((c, i) => [c, (r[i] ?? '').trim()])),
)

const out = {
  title,
  subtitle,
  updated: new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'long', timeStyle: 'short' }),
  columns,
  rows,
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dest = resolve(root, 'public/results', `${name}.json`)
mkdirSync(dirname(dest), { recursive: true })
writeFileSync(dest, JSON.stringify(out, null, 2) + '\n')

const key = columns.find((c) => /roll/i.test(c))
const sci = key && rows.filter((r) => /e\+/i.test(r[key]))
if (sci?.length) console.warn(`WARNING: ${sci.length} "${key}" values look like Excel scientific notation (e.g. ${sci[0][key]}). Format that column as Text in Excel and re-export.`)
console.log(`Wrote ${rows.length} rows to ${dest}`)
console.log(`Columns: ${columns.join(' | ')}`)
console.log(key ? `Search column: ${key}` : `WARNING: no "Roll" column; search will use "${columns[0]}"`)
