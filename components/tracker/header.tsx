"use client"

import { useTheme } from "next-themes"
import { Sun, Moon, CalendarCheck } from "lucide-react"
import { Button } from "@/components/ui/button"

export function TrackerHeader() {
  const { theme, setTheme } = useTheme()

  return (
    <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
          <CalendarCheck className="size-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-lg font-semibold leading-tight text-card-foreground">
            Daily Tracker
          </h1>
          <p className="text-xs text-muted-foreground">
            Track your habits, build consistency
          </p>
        </div>
      </div>

      <Button
        variant="outline"
        size="icon"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label="Toggle theme"
      >
        {theme === "dark" ? (
          <Sun className="size-4" />
        ) : (
          <Moon className="size-4" />
        )}
      </Button>
    </header>
  )
}
