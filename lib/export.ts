/* ------------------------------------------------------------------ */
/*  Excel export helper using SheetJS (xlsx)                          */
/* ------------------------------------------------------------------ */

import * as XLSX from "xlsx"
import { type TrackerStore, type CellStatus, getDaysInMonth, pad, MONTHS } from "./tracker"

/** Map status to Unicode symbol for export */
function statusToSymbol(status: CellStatus): string {
  switch (status) {
    case "done":
      return "\u2714"  // heavy check mark
    case "wrong":
      return "\u2718"  // heavy ballot X
    case "na":
      return "\u2014"  // em dash (not applicable)
    default:
      return ""
  }
}

/**
 * Exports the currently selected month as an .xlsx file.
 * Rows = tasks, Columns = dates (1...N), Cells = icons for done/wrong/na.
 */
export function exportToExcel(
  store: TrackerStore,
  year: number,
  month: number,
): void {
  const days = getDaysInMonth(year, month)
  const yStr = year.toString()
  const mStr = pad(month)

  /* Build header row: ["Task", "1", "2", ... ] */
  const header = ["Task", ...Array.from({ length: days }, (_, i) => `${i + 1}`)]

  /* Build data rows */
  const rows = store.tasks.map((task) => {
    const row: string[] = [task]
    for (let d = 1; d <= days; d++) {
      const dStr = pad(d)
      const val = store.data?.[yStr]?.[mStr]?.[dStr]?.[task]
      // Handle legacy boolean values during export
      if (typeof val === "boolean") {
        row.push(val ? "\u2714" : "")
      } else {
        row.push(statusToSymbol((val as CellStatus) || ""))
      }
    }
    return row
  })

  /* Create workbook */
  const wsData = [header, ...rows]
  const ws = XLSX.utils.aoa_to_sheet(wsData)

  /* Auto-size columns */
  ws["!cols"] = header.map((_, idx) => ({ wch: idx === 0 ? 24 : 6 }))

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, `${MONTHS[month - 1]} ${year}`)

  /* Trigger download */
  XLSX.writeFile(wb, `DailyTracker_${yStr}_${mStr}.xlsx`)
}
