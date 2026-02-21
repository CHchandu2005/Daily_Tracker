"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MONTHS, YEAR_RANGE } from "@/lib/tracker"

interface MonthSelectorProps {
  month: number
  year: number
  onMonthChange: (month: number) => void
  onYearChange: (year: number) => void
}

export function MonthSelector({
  month,
  year,
  onMonthChange,
  onYearChange,
}: MonthSelectorProps) {
  return (
    <div className="flex items-center gap-3">
      <Select
        value={month.toString()}
        onValueChange={(v) => onMonthChange(Number(v))}
      >
        <SelectTrigger className="w-[140px]" aria-label="Select month">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MONTHS.map((name, idx) => (
            <SelectItem key={name} value={(idx + 1).toString()}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={year.toString()}
        onValueChange={(v) => onYearChange(Number(v))}
      >
        <SelectTrigger className="w-[100px]" aria-label="Select year">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {YEAR_RANGE.map((y) => (
            <SelectItem key={y} value={y.toString()}>
              {y}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
