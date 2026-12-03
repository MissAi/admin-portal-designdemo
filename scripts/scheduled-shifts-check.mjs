import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

async function load(relativePath) {
  const source = readFileSync(new URL(relativePath, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } })
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
}

const { demoShifts, filterShifts, formatShiftTime, localDate, shiftComplete, shiftDate, shiftMinutes } = await load('../src/apps/desktop/scheduledShiftsRules.ts')
const { getLocationSetupRoute } = await load('../src/apps/desktop/locationSettingsNavigation.ts')
const today = '2026-11-02'
const rows = demoShifts(today)
const filters = { date: '', staff: '', job: '', showPast: false }
assert.equal(localDate(new Date(2026, 10, 2)), today)
assert.equal(shiftDate('2026-12-31', 1), '2027-01-01')
assert.equal(shiftDate('2024-03-01', -1), '2024-02-29')
assert.equal(rows.length, 7)
assert.ok(rows.every(shiftComplete))
assert.equal(filterShifts(rows, filters, today).length, 6)
assert.equal(filterShifts(rows, { ...filters, showPast: true }, today).length, 7)
assert.equal(filterShifts(rows, { ...filters, date: '2026-11-01' }, today).length, 0)
assert.equal(filterShifts(rows, { ...filters, date: '2026-11-01', showPast: true }, today).length, 1)
assert.equal(filterShifts(rows, { ...filters, staff: rows[0].staff, job: rows[0].job }, today).length, 1)
assert.equal(filterShifts(rows, { ...filters, staff: rows[0].staff, job: rows[1].job }, today).length, 0)
assert.equal(filterShifts(rows, { ...filters, date: '2026-11-03' }, today).length, 0)
assert.equal(shiftMinutes(rows[0]), 750)
assert.equal(formatShiftTime(750), '12hr 30min')
assert.equal(formatShiftTime(null), '--')
assert.equal(shiftMinutes({ start: '23:30', end: '01:00' }), 90)
assert.equal(shiftMinutes({ start: '00:00', end: '08:00' }), 480)
assert.equal(shiftMinutes({ start: '', end: '08:00' }), null)
assert.equal(shiftMinutes({ start: '24:00', end: '08:00' }), null)
assert.equal(shiftMinutes({ start: '08:60', end: '12:00' }), null)
for (const patch of [{ businessDay: '' }, { businessDay: '2026-02-30' }, { staff: '' }, { job: '' }, { start: '' }, { end: '' }, { end: rows[0].start }]) {
  assert.equal(shiftComplete({ ...rows[0], ...patch }), false)
}
assert.equal(getLocationSetupRoute('Scheduled Shifts', 'A & B'), '/d/scheduled-shifts?location=A%20%26%20B')
assert.equal(getLocationSetupRoute('Payment Gateway', 'A'), '/d/payment-gateway?location=A')
assert.equal(getLocationSetupRoute('Staff', 'A'), '/d/customer-receipt?location=A&section=Staff')
console.log('PASS: scheduled shift dates, durations, required fields, combined filters, demo data, and navigation.')
