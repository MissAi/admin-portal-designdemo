export type ScheduledShift = {
  id: string
  businessDay: string
  staff: string
  job: string
  start: string
  end: string
}

export type ShiftFilters = { date: string; staff: string; job: string; showPast: boolean }
export type ShiftSortKey = 'businessDay' | 'staff' | 'job' | 'start' | 'total'

export const SHIFT_STAFF = ['Alex Morgan', 'Jamie Chen', 'Jordan Lee', 'Morgan Davis', 'Sam Taylor', 'Taylor Wilson']
export const SHIFT_JOBS = ['Bartender', 'Cashier', 'Cook', 'Host', 'Manager', 'Server']

export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function shiftDate(value: string, days: number): string {
  const date = new Date(`${value}T12:00:00`)
  date.setDate(date.getDate() + days)
  return localDate(date)
}

export function shiftMinutes(shift: Pick<ScheduledShift, 'start' | 'end'>): number | null {
  if (!/^\d{2}:\d{2}$/.test(shift.start) || !/^\d{2}:\d{2}$/.test(shift.end)) return null
  const minutes = (time: string) => {
    const [hours, mins] = time.split(':').map(Number)
    return hours < 24 && mins < 60 ? hours * 60 + mins : null
  }
  const start = minutes(shift.start)
  const end = minutes(shift.end)
  if (start === null || end === null) return null
  return (end - start + 1440) % 1440
}

export function formatShiftTime(minutes: number | null): string {
  return minutes === null ? '--' : `${Math.floor(minutes / 60)}hr ${minutes % 60}min`
}

export function shiftComplete(shift: ScheduledShift): boolean {
  const date = new Date(`${shift.businessDay}T12:00:00`)
  return /^\d{4}-\d{2}-\d{2}$/.test(shift.businessDay)
    && !Number.isNaN(date.getTime()) && localDate(date) === shift.businessDay
    && SHIFT_STAFF.includes(shift.staff) && SHIFT_JOBS.includes(shift.job)
    && shiftMinutes(shift) !== null && shiftMinutes(shift) !== 0
}

export function filterShifts(shifts: ScheduledShift[], filters: ShiftFilters, today: string): ScheduledShift[] {
  return shifts.filter((shift) =>
    (!filters.date || shift.businessDay === filters.date)
    && (!filters.staff || shift.staff === filters.staff)
    && (!filters.job || shift.job === filters.job)
    && (filters.showPast || !shift.businessDay || shift.businessDay >= today))
}

export function demoShifts(today: string): ScheduledShift[] {
  const times = [['07:00', '19:30'], ['10:00', '12:30'], ['11:00', '12:30'], ['09:00', '17:00'], ['08:00', '18:00'], ['12:00', '18:30']]
  return [
    ...times.map(([start, end], index) => ({
      id: `shift-${index + 1}`, businessDay: today, staff: SHIFT_STAFF[index], job: SHIFT_JOBS[index], start, end,
    })),
    { id: 'shift-past', businessDay: shiftDate(today, -1), staff: SHIFT_STAFF[0], job: 'Server', start: '09:00', end: '17:00' },
  ]
}
