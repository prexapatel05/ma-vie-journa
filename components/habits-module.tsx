"use client"

import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"
import { getHabits, addHabit, getHabitLogs, addHabitLog, type Habit } from "@/lib/db"
import { calculateHabitStreak } from "@/lib/utils/streak"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Target, Plus, ArrowLeft, Check, Flame } from "lucide-react"
import Link from "next/link"

const HABIT_COLORS = [
  { name: "Warm", value: "rgb(210 130 85)" },
  { name: "Cool", value: "rgb(100 160 170)" },
  { name: "Olive", value: "rgb(120 105 75)" },
  { name: "Sage", value: "rgb(140 180 160)" },
  { name: "Terracotta", value: "rgb(180 120 90)" },
]

export function HabitsModule() {
  const [user] = useState(getCurrentUser())
  const [habits, setHabits] = useState<Habit[]>([])
  const [habitStreaks, setHabitStreaks] = useState<Record<string, { current: number; longest: number }>>({})
  const [completedToday, setCompletedToday] = useState<Set<string>>(new Set())
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newHabit, setNewHabit] = useState({
    name: "",
    description: "",
    frequency: "daily" as Habit["frequency"],
    color: HABIT_COLORS[0].value,
  })

  useEffect(() => {
    if (user) {
      const userHabits = getHabits(user.id)
      setHabits(userHabits)

      // Calculate streaks
      const streaks: Record<string, { current: number; longest: number }> = {}
      userHabits.forEach((habit) => {
        streaks[habit.id] = calculateHabitStreak(habit.id, user.id)
      })
      setHabitStreaks(streaks)

      // Check which habits are completed today
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const todayStr = today.toISOString().split("T")[0]

      const completed = new Set<string>()
      userHabits.forEach((habit) => {
        const logs = getHabitLogs(user.id, habit.id)
        const hasCompletedToday = logs.some((log) => {
          const logDate = new Date(log.completedAt)
          logDate.setHours(0, 0, 0, 0)
          return logDate.toISOString().split("T")[0] === todayStr
        })
        if (hasCompletedToday) {
          completed.add(habit.id)
        }
      })
      setCompletedToday(completed)
    }
  }, [user])

  const handleAddHabit = () => {
    if (!user || !newHabit.name) return

    const habit = addHabit({
      userId: user.id,
      name: newHabit.name,
      description: newHabit.description,
      frequency: newHabit.frequency,
      color: newHabit.color,
      createdAt: new Date().toISOString(),
    })

    setHabits([...habits, habit])
    setHabitStreaks({ ...habitStreaks, [habit.id]: { current: 0, longest: 0 } })
    setIsAddDialogOpen(false)
    setNewHabit({
      name: "",
      description: "",
      frequency: "daily",
      color: HABIT_COLORS[0].value,
    })
  }

  const handleCompleteHabit = (habitId: string) => {
    if (!user) return

    // Check if already completed today
    if (completedToday.has(habitId)) {
      return
    }

    addHabitLog({
      habitId,
      userId: user.id,
      completedAt: new Date().toISOString(),
    })

    // Update completed state
    setCompletedToday(new Set([...completedToday, habitId]))

    // Recalculate streak
    const newStreak = calculateHabitStreak(habitId, user.id)
    setHabitStreaks({ ...habitStreaks, [habitId]: newStreak })
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Habits</h1>
                <p className="text-sm text-muted-foreground">{habits.length} habits tracked</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Habit
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card">
                <DialogHeader>
                  <DialogTitle>Create a New Habit</DialogTitle>
                  <DialogDescription>Build a consistent routine to track daily, weekly, or monthly.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Habit Name</Label>
                    <Input
                      id="name"
                      value={newHabit.name}
                      onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                      placeholder="Meditate"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Textarea
                      id="description"
                      value={newHabit.description}
                      onChange={(e) => setNewHabit({ ...newHabit, description: e.target.value })}
                      placeholder="10 minutes of mindfulness meditation"
                      className="bg-input"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select
                      value={newHabit.frequency}
                      onValueChange={(value: Habit["frequency"]) => setNewHabit({ ...newHabit, frequency: value })}
                    >
                      <SelectTrigger className="bg-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="flex gap-2">
                      {HABIT_COLORS.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => setNewHabit({ ...newHabit, color: color.value })}
                          className={`h-10 w-10 rounded-lg border-2 transition-all ${
                            newHabit.color === color.value ? "border-foreground scale-110" : "border-transparent"
                          }`}
                          style={{ backgroundColor: color.value }}
                          aria-label={color.name}
                        />
                      ))}
                    </div>
                  </div>
                  <Button
                    onClick={handleAddHabit}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    Create Habit
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {habits.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Target className="mb-4 h-12 w-12 text-muted-foreground" />
              <p className="mb-2 text-center text-muted-foreground">No habits yet</p>
              <p className="mb-4 text-center text-sm text-muted-foreground">
                Start building consistency with your first habit
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)} variant="outline">
                Create your first habit
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {habits.map((habit) => {
              const isCompleted = completedToday.has(habit.id)
              const streak = habitStreaks[habit.id] || { current: 0, longest: 0 }

              return (
                <Card
                  key={habit.id}
                  className="border-olive-800/50 hover:border-primary/50 transition-colors relative overflow-hidden"
                >
                  {/* Color accent */}
                  <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: habit.color }} />

                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{habit.name}</CardTitle>
                        {habit.description && <CardDescription className="mt-1">{habit.description}</CardDescription>}
                      </div>
                      <div className="ml-2 flex flex-col items-center gap-1">
                        <Flame className="h-5 w-5 text-accent" />
                        <span className="text-sm font-semibold" style={{ color: habit.color }}>
                          {streak.current}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Frequency</span>
                        <span className="capitalize text-foreground">{habit.frequency}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Longest streak</span>
                        <span className="text-foreground">{streak.longest} days</span>
                      </div>
                      <Button
                        onClick={() => handleCompleteHabit(habit.id)}
                        disabled={isCompleted}
                        className="w-full"
                        style={{
                          backgroundColor: isCompleted ? habit.color : undefined,
                          opacity: isCompleted ? 0.7 : 1,
                        }}
                      >
                        {isCompleted ? (
                          <>
                            <Check className="mr-2 h-4 w-4" />
                            Completed Today
                          </>
                        ) : (
                          "Mark as Done"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
