import { useEffect, useRef, useState } from 'react'
import { VegaButton, VegaDatePicker, VegaModal } from '@globalpayments/vega-react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Clock3, Copy, Plus, Printer, Trash2 } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import DiscardChangesIcon from '../../components/DiscardChangesIcon'
import PageSaveButton from '../../components/PageSaveButton'
import ResponsiveActionGroup from '../../components/ResponsiveActionGroup'
import { DesktopPageLayout } from './DesktopPageLayout'
import { DesktopSettingsArea } from './DesktopSettingsArea'
import { DesktopSideNavigation } from './DesktopSideNavigation'
import { getLocationSetupRoute, LOCATION_SETTINGS_NAV, LOCATION_SETUP_LOCATIONS } from './locationSettingsNavigation'
import {
  demoShifts, filterShifts, formatShiftTime, localDate, shiftComplete, shiftDate, shiftMinutes,
  SHIFT_JOBS, SHIFT_STAFF, type ScheduledShift, type ShiftFilters, type ShiftSortKey,
} from './scheduledShiftsRules'
import './ScheduledShiftsApp.css'

function ShiftSelect({ label, value, options, placeholder, onChange, required = false }: Readonly<{
  label: string; value: string; options: string[]; placeholder: string; onChange: (value: string) => void; required?: boolean
}>) {
  return <select aria-label={label} value={value} required={required} onChange={(event) => onChange(event.target.value)}>
    <option value="">{placeholder}</option>
    {options.map((option) => <option key={option} value={option}>{option}</option>)}
  </select>
}

export default function ScheduledShiftsApp() {
  const [params] = useSearchParams()
  const location = params.get('location') || 'HPOS BA Demo'
  return <ScheduledShiftsSettings key={location} location={location} />
}

function ScheduledShiftsSettings({ location }: Readonly<{ location: string }>) {
  const navigate = useNavigate()
  const [today] = useState(() => localDate())
  const [saved, setSaved] = useState(() => demoShifts(today))
  const [draft, setDraft] = useState(saved)
  const [filters, setFilters] = useState<ShiftFilters>({ date: '', staff: '', job: '', showPast: false })
  const [sort, setSort] = useState<{ key: ShiftSortKey; ascending: boolean }>({ key: 'businessDay', ascending: true })
  const [selected, setSelected] = useState<string[]>([])
  const [pendingRoute, setPendingRoute] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [focusId, setFocusId] = useState<string | null>(null)
  const tableRef = useRef<HTMLTableElement>(null)
  const isDirty = JSON.stringify(saved) !== JSON.stringify(draft)
  const isComplete = draft.every(shiftComplete)
  const visible = filterShifts(draft, filters, today).sort((a, b) => {
    const comparison = sort.key === 'total'
      ? (shiftMinutes(a) ?? -1) - (shiftMinutes(b) ?? -1)
      : a[sort.key].localeCompare(b[sort.key])
    return sort.ascending ? comparison : -comparison
  })

  useEffect(() => {
    const preventClose = (event: BeforeUnloadEvent) => {
      if (isDirty) { event.preventDefault(); event.returnValue = '' }
    }
    window.addEventListener('beforeunload', preventClose)
    return () => window.removeEventListener('beforeunload', preventClose)
  }, [isDirty])

  useEffect(() => {
    if (!focusId) return
    const row = tableRef.current?.querySelector<HTMLTableRowElement>(`[data-shift-id="${focusId}"]`)
    row?.querySelector<HTMLInputElement>('input[type="date"]')?.focus()
    row?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    setFocusId(null)
  }, [focusId])

  const visit = (route: string) => {
    if (isDirty) setPendingRoute(route)
    else void navigate(route)
  }
  const update = (id: string, patch: Partial<ScheduledShift>) => {
    setDraft((rows) => rows.map((row) => row.id === id ? { ...row, ...patch } : row))
    setStatus('')
  }
  const addShift = () => {
    const id = crypto.randomUUID()
    setDraft((rows) => [...rows, {
      id, businessDay: filters.date || today, staff: filters.staff, job: filters.job, start: '', end: '',
    }])
    if (filters.date && filters.date < today) setFilters((current) => ({ ...current, showPast: true }))
    setFocusId(id)
    setStatus('New shift added. Complete the required fields, then Save.')
  }
  const discard = () => {
    setDraft(saved)
    setSelected([])
    setStatus('Changes discarded.')
  }
  const discardButton = (showLabel: boolean) => <button type="button" className="shifts-action" aria-label="Discard changes" title="Discard changes" disabled={!isDirty} onClick={discard}>
    <DiscardChangesIcon disabled={!isDirty} tone={isDirty ? 'action' : 'neutral'} />{showLabel && <span>Discard Changes</span>}
  </button>
  const historyButton = (showLabel: boolean) => <button type="button" className="shifts-action" aria-label="History (coming soon)" title="History interaction will be added later" disabled>
    <Clock3 size={16} />{showLabel && <span>History</span>}
  </button>
  const sortHeader = (key: ShiftSortKey, label: string) => <th scope="col" aria-sort={sort.key === key ? (sort.ascending ? 'ascending' : 'descending') : 'none'}>
    <button type="button" onClick={() => setSort({ key, ascending: sort.key === key ? !sort.ascending : true })}>
      <span><span className="shifts-required">*</span>{label}</span>
      {sort.key !== key ? <ArrowUpDown size={12} /> : sort.ascending ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
    </button>
  </th>
  const changeDate = (date: string) => setFilters((current) => ({ ...current, date }))

  return <DesktopPageLayout
    headerProps={{ title: 'Redwood Grill', subtitle: 'Location Setup', location, locations: LOCATION_SETUP_LOCATIONS,
      onLocationSelect: (next) => {
        if (next !== location) visit(next === 'All locations' ? '/d/account-permissions' : getLocationSetupRoute('Scheduled Shifts', next))
      } }}
    currentFeatureName="Scheduled Shifts"
    primaryNavigation={{ scope: 'location', activeItem: 'Location Setup' }}
    onNavigate={visit}
    navigation={<DesktopSideNavigation items={LOCATION_SETTINGS_NAV} selectedItem="Scheduled Shifts" ariaLabel="Location setup sections"
      onSelect={(section) => { if (section !== 'Scheduled Shifts') visit(getLocationSetupRoute(section, location)) }} />}
  >
    <DesktopSettingsArea className="shifts-settings" ariaLabel="Scheduled shifts settings"
      header={<div className="shifts-page-actions">
        <ResponsiveActionGroup ariaLabel="Scheduled shifts actions"
          collapsed={<details className="shifts-actions-menu"><summary>Actions</summary><div>{discardButton(true)}{historyButton(true)}</div></details>}
          icons={<>{discardButton(false)}{historyButton(false)}</>}
          labels={<>{discardButton(true)}{historyButton(true)}</>} />
        <PageSaveButton size="small" isDirty={isDirty && isComplete} onSave={() => {
          setSaved(draft)
          setStatus('Scheduled shifts saved for this session.')
        }} />
      </div>}
    >
      <div className="shifts-content">
        <div className="shifts-toolbar">
          <div className="shifts-filters" role="group" aria-label="Shift filters">
            <div className="shifts-date-filter">
              <button type="button" className="shifts-action" aria-label="Previous day" title="Previous day" onClick={() => changeDate(shiftDate(filters.date || today, -1))}><ChevronLeft size={16} /></button>
              <VegaDatePicker aria-label="Filter by date" mode="single" size="small" format="YYYY-MM-DD"
                placeholder="All Date" value={filters.date} showClearIcon clearButton
                onVegaChange={(event: CustomEvent<string | string[]>) => {
                  if (typeof event.detail === 'string') changeDate(event.detail)
                }} />
              <button type="button" className="shifts-action" aria-label="Next day" title="Next day" onClick={() => changeDate(shiftDate(filters.date || today, 1))}><ChevronRight size={16} /></button>
            </div>
            <ShiftSelect label="Filter by staff" value={filters.staff} options={SHIFT_STAFF} placeholder="All Staff"
              onChange={(staff) => setFilters((current) => ({ ...current, staff }))} />
            <ShiftSelect label="Filter by job type" value={filters.job} options={SHIFT_JOBS} placeholder="All Job Types"
              onChange={(job) => setFilters((current) => ({ ...current, job }))} />
            <label className="shifts-past-toggle">
              <input type="checkbox" role="switch" checked={filters.showPast} onChange={(event) => setFilters((current) => ({ ...current, showPast: event.target.checked }))} />
              <span className="shifts-switch" aria-hidden="true" />
              Show Past Shifts
            </label>
          </div>
          <div className="shifts-table-actions" role="toolbar" aria-label="Table actions">
            <button type="button" className="shifts-action" aria-label="Print shifts (coming soon)" title="Print interaction will be added later" disabled><Printer size={16} /></button>
            <button type="button" className="shifts-action" aria-label="Copy shifts (coming soon)" title="Copy interaction will be added later" disabled><Copy size={16} /></button>
            <button type="button" className="shifts-action" aria-label="Add scheduled shift" title="Add scheduled shift" onClick={addShift}><Plus size={19} /></button>
          </div>
        </div>
        <div className="shifts-table-scroll">
          <table className="shifts-table" ref={tableRef} aria-label="Scheduled shifts">
            <colgroup><col className="shifts-select-col" /><col className="shifts-date-col" /><col /><col /><col className="shifts-time-col" /><col className="shifts-total-col" /><col className="shifts-delete-col" /></colgroup>
            <thead><tr>
              <th scope="col"><span className="shifts-sr-only">Select</span></th>
              {sortHeader('businessDay', 'Business Day')}
              {sortHeader('staff', 'Staff Member')}
              {sortHeader('job', 'Job Type')}
              {sortHeader('start', 'Time Range')}
              {sortHeader('total', 'Total Time')}
              <th scope="col"><span className="shifts-sr-only">Delete</span></th>
            </tr></thead>
            <tbody>
              {visible.map((row) => <tr key={row.id} data-shift-id={row.id} className={selected.includes(row.id) ? 'is-selected' : undefined}>
                <td><input type="checkbox" aria-label={`Select shift ${row.id}`} checked={selected.includes(row.id)}
                  onChange={(event) => setSelected((current) => event.target.checked ? [...current, row.id] : current.filter((id) => id !== row.id))} /></td>
                <td><input type="date" aria-label={`Business day ${row.id}`} required value={row.businessDay} onChange={(event) => update(row.id, { businessDay: event.target.value })} /></td>
                <td><ShiftSelect label={`Staff member ${row.id}`} value={row.staff} options={SHIFT_STAFF} placeholder="Select staff" required onChange={(staff) => update(row.id, { staff })} /></td>
                <td><ShiftSelect label={`Job type ${row.id}`} value={row.job} options={SHIFT_JOBS} placeholder="Select job type" required onChange={(job) => update(row.id, { job })} /></td>
                <td><div className="shifts-time-range">
                  <Clock3 size={13} aria-hidden="true" />
                  <input type="time" aria-label={`Start time ${row.id}`} required value={row.start} onChange={(event) => update(row.id, { start: event.target.value })} />
                  <span className="shifts-time-divider" aria-hidden="true" />
                  <input type="time" aria-label={`End time ${row.id}`} required value={row.end} onChange={(event) => update(row.id, { end: event.target.value })} />
                </div>
                  {row.start && row.end && row.end < row.start && <span className="shifts-time-note">Ends next day</span>}
                  {row.start && row.start === row.end && <span className="shifts-field-error">End time must differ from start time.</span>}
                </td>
                <td className="shifts-total">{formatShiftTime(shiftMinutes(row))}</td>
                <td><button type="button" className="shifts-action shifts-delete" aria-label={`Delete shift ${row.id}`} title="Delete shift" onClick={() => setDeleteId(row.id)}><Trash2 size={15} /></button></td>
              </tr>)}
              {visible.length === 0 && <tr><td colSpan={7} className="shifts-empty">
                <strong>No scheduled shifts</strong>
                <span>No shifts match these filters. Change the filters or add a new shift.</span>
              </td></tr>}
            </tbody>
          </table>
        </div>
        <div className="shifts-feedback">
          <span role="status">{status}</span>
          {isDirty && !isComplete && <span className="shifts-validation">Complete all required fields with a non-zero time range before saving, including rows hidden by filters.</span>}
        </div>
      </div>
    </DesktopSettingsArea>
    <VegaModal open={pendingRoute !== null} size={480} backdrop="static" corners="rounded-8" showCloseButton handleClose={() => true} onVegaClose={() => setPendingRoute(null)}>
      <div slot="modal-title">Leave without saving?</div>
      <div slot="modal-content">Your changes to Scheduled Shifts will be lost if you leave this page.</div>
      <div slot="modal-footer" className="shifts-dialog-actions">
        <VegaButton label="Stay" variant="secondary" size="small" onVegaClick={() => setPendingRoute(null)} />
        <VegaButton label="Leave Without Saving" variant="primary" size="small" onVegaClick={() => {
          if (pendingRoute) { void navigate(pendingRoute); setPendingRoute(null) }
        }} />
      </div>
    </VegaModal>
    <VegaModal open={deleteId !== null} size={480} backdrop="static" corners="rounded-8" showCloseButton handleClose={() => true} onVegaClose={() => setDeleteId(null)}>
      <div slot="modal-title">Delete scheduled shift?</div>
      <div slot="modal-content">This shift will be removed from the table. Save to apply the change, or discard to restore your last saved shifts.</div>
      <div slot="modal-footer" className="shifts-dialog-actions">
        <VegaButton label="Cancel" variant="secondary" size="small" onVegaClick={() => setDeleteId(null)} />
        <VegaButton label="Delete" variant="primary" size="small" onVegaClick={() => {
          setDraft((rows) => rows.filter((row) => row.id !== deleteId))
          setSelected((ids) => ids.filter((id) => id !== deleteId))
          setDeleteId(null)
          setStatus('Shift removed. Save to apply the change.')
        }} />
      </div>
    </VegaModal>
  </DesktopPageLayout>
}
