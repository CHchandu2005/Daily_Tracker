"use client"

import { useMemo } from "react"
import { Target, TrendingUp, Calendar } from "lucide-react"
import {
  type TrackerStore,
  getDaysInMonth,
  isFutureDate,
  pad,
} from "@/lib/tracker"

interface StatsBarProps {
  store: TrackerStore
  year: number
  month: number
}

export function StatsBar({ store, year, month }: StatsBarProps) {
  const stats = useMemo(() => {
    const days = getDaysInMonth(year, month)
    const yStr = year.toString()
    const mStr = pad(month)
    let totalApplicable = 0
    let completed = 0
    let wrong = 0

    for (let d = 1; d <= days; d++) {
      // Only count up to today (not future)
      if (isFutureDate(year, month, d)) continue
      const dStr = pad(d)
      for (const task of store.tasks) {
        const val = store.data?.[yStr]?.[mStr]?.[dStr]?.[task]
        // "na" doesn't count towards applicable total
        if (val === "na") continue
        totalApplicable++
        if (val === "done") completed++
        if (val === "wrong") wrong++
      }
    }

    const rate = totalApplicable > 0 ? Math.round((completed / totalApplicable) * 100) : 0
    return { totalApplicable, completed, wrong, rate, taskCount: store.tasks.length }
  }, [store, year, month])

  if (store.tasks.length === 0) return null

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
          <Target className="size-4 text-primary" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Completion</p>
          <p className="text-lg font-semibold leading-tight text-card-foreground">
            {stats.rate}%
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
        <div className="flex size-8 items-center justify-center rounded-md bg-success/10">
          <TrendingUp className="size-4 text-success" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Completed</p>
          <p className="text-lg font-semibold leading-tight text-card-foreground">
            {stats.completed}
            <span className="text-xs font-normal text-muted-foreground">
              {" "}/ {stats.totalApplicable}
            </span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
        <div className="flex size-8 items-center justify-center rounded-md bg-accent">
          <Calendar className="size-4 text-accent-foreground" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Tracking</p>
          <p className="text-lg font-semibold leading-tight text-card-foreground">
            {stats.taskCount}
            <span className="text-xs font-normal text-muted-foreground">
              {" "}task{stats.taskCount !== 1 ? "s" : ""}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
