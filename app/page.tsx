"use client"

import { useState, useCallback, useEffect } from "react"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/sonner"
import { TrackerHeader } from "@/components/tracker/header"
import { MonthSelector } from "@/components/tracker/month-selector"
import { TaskInput } from "@/components/tracker/task-input"
import { TrackerGrid } from "@/components/tracker/tracker-grid"
import { StatsBar } from "@/components/tracker/stats-bar"
import {
  type TrackerStore,
  loadFromLocalStorage,
  saveToLocalStorage,
  cycleStatus,
  initializeMonthData,
  MONTHS,
} from "@/lib/tracker"
import { exportToExcel } from "@/lib/export"

export default function DailyTrackerPage() {
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [store, setStore] = useState<TrackerStore>({ tasks: [], data: {} })
  const [loaded, setLoaded] = useState(false)

  /* Load data from localStorage on mount */
  useEffect(() => {
    const data = loadFromLocalStorage()
    setStore(data)
    setLoaded(true)
  }, [])

  /* Persist to localStorage whenever store changes */
  useEffect(() => {
    if (loaded) {
      saveToLocalStorage(store)
    }
  }, [store, loaded])

  /* Initialize month data when month/year changes */
  useEffect(() => {
    if (loaded && store.tasks.length > 0) {
      setStore((prev) => initializeMonthData(prev, year, month))
    }
  }, [year, month, loaded]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- Handlers ---- */

  const handleAddTask = useCallback(
    (taskName: string) => {
      setStore((prev) => {
        const updated = { ...prev, tasks: [...prev.tasks, taskName] }
        return initializeMonthData(updated, year, month)
      })
    },
    [year, month],
  )

  const handleDeleteTask = useCallback(
    (taskName: string) => {
      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t !== taskName),
      }))
    },
    [],
  )

  const handleCycle = useCallback(
    (day: number, task: string) => {
      setStore((prev) => cycleStatus(prev, year, month, day, task))
    },
    [year, month],
  )

  const handleExport = useCallback(() => {
    exportToExcel(store, year, month)
  }, [store, year, month])

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <TrackerHeader />

      <main className="mx-auto flex w-full  flex-1 flex-col gap-6 px-6 py-3">
        {/* Toolbar: selectors, add task, export */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Period
              </label>
              <MonthSelector
                month={month}
                year={year}
                onMonthChange={setMonth}
                onYearChange={setYear}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                New task
              </label>
              <TaskInput
                existingTasks={store.tasks}
                onAdd={handleAddTask}
              />
            </div>
          </div>

          {store.tasks.length > 0 && (
            <Button variant="outline" onClick={handleExport}>
              <Download className="size-4" />
              Export {MONTHS[month - 1]} {year}
            </Button>
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="font-medium text-card-foreground">Legend:</span>
          <span className="flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded bg-success/15 text-success">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            </span>
            Done
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded bg-destructive/10 text-destructive">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </span>
            Not Done
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded bg-muted text-muted-foreground">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>
            </span>
            N/A
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-flex size-5 items-center justify-center rounded bg-muted/40 text-muted-foreground/50">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </span>
            Future (locked)
          </span>
        </div>

        {/* Stats */}
        <StatsBar store={store} year={year} month={month} />

        {/* Tracker grid */}
        <TrackerGrid
          store={store}
          year={year}
          month={month}
          onCycle={handleCycle}
          onDeleteTask={handleDeleteTask}
        />
      </main>

      <footer className="border-t border-border bg-card px-6 py-3">
        <p className="text-center text-xs text-muted-foreground">
          Daily Tracker — Data stored locally in your browser
        </p>
      </footer>

      <Toaster position="bottom-right" richColors closeButton />
    </div>
  )
}
