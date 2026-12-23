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
import { csvToTable, nowDhaka } from '../src/csv.js'

const [input, name, title = '', subtitle = ''] = process.argv.slice(2)
if (!input || !['admission', 'exam'].includes(name)) {
  console.error('Usage: node scripts/csv-to-json.mjs <input.csv> <admission|exam> ["Title"] ["Subtitle"]')
  process.exit(1)
}

let columns, rows
try {
  ({ columns, rows } = csvToTable(readFileSync(input, 'utf8')))
} catch (e) {
  console.error(e.message)
  process.exit(1)
}

const out = {
  title,
  subtitle,
  updated: nowDhaka(),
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
