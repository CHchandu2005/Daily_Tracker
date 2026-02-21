"use client"

import { useMemo, useCallback } from "react"
import { Check, X, Minus, Trash2, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import {
  type TrackerStore,
  type CellStatus,
  getDaysInMonth,
  getCellValue,
  isFutureDate,
  MONTHS,
} from "@/lib/tracker"

interface TrackerGridProps {
  store: TrackerStore
  year: number
  month: number
  onCycle: (day: number, task: string) => void
  onDeleteTask: (task: string) => void
}

/** Day-of-week abbreviation for a specific date. */
function getDayLabel(year: number, month: number, day: number): string {
  const d = new Date(year, month - 1, day)
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]
}

/** Check if a date is today */
function isToday(year: number, month: number, day: number): boolean {
  const today = new Date()
  return (
    today.getFullYear() === year &&
    today.getMonth() + 1 === month &&
    today.getDate() === day
  )
}

/** Render the appropriate icon for a status */
function StatusIcon({ status }: { status: CellStatus }) {
  switch (status) {
    case "done":
      return <Check className="size-4" strokeWidth={2.5} />
    case "wrong":
      return <X className="size-4" strokeWidth={2.5} />
    case "na":
      return <Minus className="size-4" strokeWidth={2.5} />
    default:
      return null
  }
}

/** Get cell styling based on status */
function getCellStyles(status: CellStatus): string {
  switch (status) {
    case "done":
      return "bg-success/15 text-success"
    case "wrong":
      return "bg-destructive/10 text-destructive"
    case "na":
      return "bg-muted text-muted-foreground"
    default:
      return "text-transparent"
  }
}

export function TrackerGrid({
  store,
  year,
  month,
  onCycle,
  onDeleteTask,
}: TrackerGridProps) {
  const days = useMemo(() => getDaysInMonth(year, month), [year, month])
  const dayNumbers = useMemo(
    () => Array.from({ length: days }, (_, i) => i + 1),
    [days],
  )

  const handleCellClick = useCallback(
    (day: number, task: string) => {
      if (isFutureDate(year, month, day)) return
      onCycle(day, task)
    },
    [onCycle, year, month],
  )

  /* Empty state */
  if (store.tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card py-16">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <Check className="size-5 text-muted-foreground" />
        </div>
        <p className="mt-4 text-sm font-medium text-card-foreground">
          No tasks yet
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Add your first task above to start tracking
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {/* Sticky task-name column header */}
            <th className="sticky left-0 z-20 min-w-[180px] border-b border-r border-border bg-muted px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Task
            </th>
            {dayNumbers.map((d) => {
              const isWeekend = [0, 6].includes(
                new Date(year, month - 1, d).getDay(),
              )
              const today = isToday(year, month, d)
              const future = isFutureDate(year, month, d)
              return (
                <th
                  key={d}
                  className={`sticky top-0 z-10 min-w-[44px] border-b border-border px-1 py-2 text-center text-xs font-medium ${
                    today
                      ? "bg-primary/10 text-primary"
                      : future
                        ? "bg-muted/40 text-muted-foreground/50"
                        : isWeekend
                          ? "bg-muted/60 text-muted-foreground"
                          : "bg-muted text-muted-foreground"
                  }`}
                >
                  <div className="leading-tight">{d}</div>
                  <div className={`text-[10px] font-normal ${today ? "opacity-80" : "opacity-60"}`}>
                    {getDayLabel(year, month, d)}
                  </div>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {store.tasks.map((task, taskIdx) => (
            <tr
              key={task}
              className={
                taskIdx % 2 === 0 ? "bg-card" : "bg-muted/30"
              }
            >
              {/* Sticky task-name cell */}
              <td className="sticky left-0 z-10 border-r border-border bg-inherit px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-card-foreground">
                    {task}
                  </span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onDeleteTask(task)}
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label={`Delete task ${task}`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Remove task</TooltipContent>
                  </Tooltip>
                </div>
              </td>

              {/* Day cells */}
              {dayNumbers.map((d) => {
                const status = getCellValue(store, year, month, d, task)
                const isWeekend = [0, 6].includes(
                  new Date(year, month - 1, d).getDay(),
                )
                const future = isFutureDate(year, month, d)
                const today = isToday(year, month, d)

                const statusLabel =
                  status === "done" ? "done" :
                  status === "wrong" ? "not done" :
                  status === "na" ? "not applicable" :
                  "unmarked"

                return (
                  <td
                    key={d}
                    className={`border-b border-border p-0 text-center ${
                      today
                        ? "bg-primary/5"
                        : future
                          ? "bg-muted/10"
                          : isWeekend
                            ? "bg-muted/20"
                            : ""
                    }`}
                  >
                    {future ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div
                            className="flex min-h-[36px] min-w-[44px] cursor-not-allowed items-center justify-center opacity-30"
                            aria-label={`${task} on ${MONTHS[month - 1]} ${d} - future date, locked`}
                          >
                            <Lock className="size-3 text-muted-foreground" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>Future date - cannot mark</TooltipContent>
                      </Tooltip>
                    ) : (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            onClick={() => handleCellClick(d, task)}
                            className={`flex size-full min-h-[36px] min-w-[44px] items-center justify-center transition-colors hover:bg-accent ${getCellStyles(status)}`}
                            aria-label={`${task} on ${MONTHS[month - 1]} ${d} - ${statusLabel}. Click to change.`}
                          >
                            <StatusIcon status={status} />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {status === ""
                            ? "Click to mark as done"
                            : status === "done"
                              ? "Click to mark as not done"
                              : status === "wrong"
                                ? "Click to mark as N/A"
                                : "Click to clear"}
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
