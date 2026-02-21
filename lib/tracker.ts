/* ------------------------------------------------------------------ */
/*  Tracker data helpers                                              */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "daily-tracker-data"

/** Canonical month names */
export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const

/** Year range shown in the selector */
export const YEAR_RANGE = Array.from({ length: 12 }, (_, i) => 2024 + i)

/** Possible statuses for each task-day cell */
export type CellStatus = "done" | "wrong" | "na" | ""

/** Status cycle order: empty -> done -> wrong -> na -> empty */
const STATUS_CYCLE: CellStatus[] = ["", "done", "wrong", "na"]

/* ---- Date helpers ------------------------------------------------ */

/** Returns the number of days in a given month (1-indexed month). */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

/** Zero-pad a number to two digits. */
export function pad(n: number): string {
  return n.toString().padStart(2, "0")
}

/** Check if a given date is in the future (after today). */
export function isFutureDate(year: number, month: number, day: number): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(year, month - 1, day)
  target.setHours(0, 0, 0, 0)
  return target.getTime() > today.getTime()
}

/* ---- Data types -------------------------------------------------- */

export interface TrackerStore {
  tasks: string[]
  data: Record<string, Record<string, Record<string, Record<string, CellStatus>>>>
  // data[YYYY][MM][DD][taskName] = "done" | "wrong" | "na" | ""
}

/* ---- localStorage I/O ------------------------------------------- */

export function loadFromLocalStorage(): TrackerStore {
  if (typeof window === "undefined") return { tasks: [], data: {} }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.tasks) && parsed.data) {
        // Migrate old boolean data to new string-based statuses
        const migrated = migrateData(parsed)
        return migrated
      }
    }
  } catch {
    /* corrupt - start fresh */
  }
  return { tasks: [], data: {} }
}

/** Migrate old boolean-based data to new CellStatus format */
function migrateData(parsed: { tasks: string[]; data: Record<string, unknown> }): TrackerStore {
  const newData: TrackerStore["data"] = {}
  const oldData = parsed.data as Record<string, Record<string, Record<string, Record<string, boolean | CellStatus>>>>

  for (const year of Object.keys(oldData)) {
    newData[year] = {}
    for (const month of Object.keys(oldData[year])) {
      newData[year][month] = {}
      for (const day of Object.keys(oldData[year][month])) {
        newData[year][month][day] = {}
        for (const task of Object.keys(oldData[year][month][day])) {
          const val = oldData[year][month][day][task]
          if (typeof val === "boolean") {
            newData[year][month][day][task] = val ? "done" : ""
          } else if (typeof val === "string") {
            newData[year][month][day][task] = val as CellStatus
          } else {
            newData[year][month][day][task] = ""
          }
        }
      }
    }
  }

  return { tasks: parsed.tasks, data: newData }
}

export function saveToLocalStorage(store: TrackerStore): void {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

/* ---- Data mutation helpers --------------------------------------- */

/** Ensure nested path exists down to the day level and return the day record. */
function ensureDay(
  data: TrackerStore["data"],
  year: string,
  month: string,
  day: string,
): Record<string, CellStatus> {
  if (!data[year]) data[year] = {}
  if (!data[year][month]) data[year][month] = {}
  if (!data[year][month][day]) data[year][month][day] = {}
  return data[year][month][day]
}

/** Cycle the status of a single task for a specific date. Returns a new store object. */
export function cycleStatus(
  store: TrackerStore,
  year: number,
  month: number,
  day: number,
  taskName: string,
): TrackerStore {
  const newData = structuredClone(store.data)
  const yStr = year.toString()
  const mStr = pad(month)
  const dStr = pad(day)
  const dayRecord = ensureDay(newData, yStr, mStr, dStr)

  const current = dayRecord[taskName] || ""
  const currentIdx = STATUS_CYCLE.indexOf(current)
  const nextIdx = (currentIdx + 1) % STATUS_CYCLE.length
  dayRecord[taskName] = STATUS_CYCLE[nextIdx]

  return { ...store, data: newData }
}

/** Read a cell value. */
export function getCellValue(
  store: TrackerStore,
  year: number,
  month: number,
  day: number,
  taskName: string,
): CellStatus {
  const yStr = year.toString()
  const mStr = pad(month)
  const dStr = pad(day)
  const val = store.data?.[yStr]?.[mStr]?.[dStr]?.[taskName]
  if (val === undefined || val === null) return ""
  // Handle legacy boolean values
  if (typeof val === "boolean") return val ? "done" : ""
  return val as CellStatus
}

/** Initialize blank month data for all tasks (fills missing days). */
export function initializeMonthData(
  store: TrackerStore,
  year: number,
  month: number,
): TrackerStore {
  const days = getDaysInMonth(year, month)
  const newData = structuredClone(store.data)
  const yStr = year.toString()
  const mStr = pad(month)
  for (let d = 1; d <= days; d++) {
    const dStr = pad(d)
    const dayRecord = ensureDay(newData, yStr, mStr, dStr)
    for (const task of store.tasks) {
      if (dayRecord[task] === undefined) {
        dayRecord[task] = ""
      }
    }
  }
  return { ...store, data: newData }
}
