"use client"

import { useState, useCallback } from "react"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface TaskInputProps {
  existingTasks: string[]
  onAdd: (task: string) => void
}

export function TaskInput({ existingTasks, onAdd }: TaskInputProps) {
  const [value, setValue] = useState("")

  const handleAdd = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed) {
      toast.error("Please enter a task name", {
        description: "Task name cannot be empty.",
      })
      return
    }
    if (existingTasks.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      toast.warning("Duplicate task", {
        description: `"${trimmed}" already exists in your list.`,
      })
      return
    }
    onAdd(trimmed)
    setValue("")
    toast.success("Task added", {
      description: `"${trimmed}" has been added to your tracker.`,
    })
  }, [value, existingTasks, onAdd])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault()
        handleAdd()
      }
    },
    [handleAdd],
  )

  return (
    <div className="flex items-center gap-2">
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Add a new task..."
        className="max-w-xs"
        aria-label="New task name"
      />
      <Button onClick={handleAdd} size="sm">
        <Plus className="size-4" />
        <span className="sr-only md:not-sr-only">Add Task</span>
      </Button>
    </div>
  )
}
