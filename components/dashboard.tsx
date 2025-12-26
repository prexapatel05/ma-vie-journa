"use client"

import { useEffect, useState } from "react"
import { getCurrentUser, signOut } from "@/lib/auth"
import { getBooks, getMovies, getHabits, getReminders } from "@/lib/db"
import { calculateUniversalStreak } from "@/lib/utils/streak"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Book, Film, Target, Bell, LogOut, Plus } from "lucide-react"
import Link from "next/link"

export function Dashboard() {
  const [user, setUser] = useState(getCurrentUser())
  const [stats, setStats] = useState({
    booksReading: 0,
    booksCompleted: 0,
    moviesWatched: 0,
    activeHabits: 0,
    upcomingReminders: 0,
  })
  const [universalStreak, setUniversalStreak] = useState({ current: 0, longest: 0 })

  useEffect(() => {
    if (!user) return

    const books = getBooks(user.id)
    const movies = getMovies(user.id)
    const habits = getHabits(user.id)
    const reminders = getReminders(user.id)

    setStats({
      booksReading: books.filter((b) => b.status === "reading").length,
      booksCompleted: books.filter((b) => b.status === "completed").length,
      moviesWatched: movies.filter((m) => m.status === "watched").length,
      activeHabits: habits.length,
      upcomingReminders: reminders.filter((r) => !r.completed).length,
    })

    setUniversalStreak(calculateUniversalStreak(user.id))
  }, [user])

  const handleSignOut = () => {
    signOut()
    window.location.reload()
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Ma-Vie.Journa</h1>
              <p className="text-sm text-muted-foreground">Welcome back, {user.name}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-5 w-5" />
              <span className="sr-only">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Universal Streak */}
        <Card className="mb-8 border-primary/20 bg-gradient-to-br from-card to-card/50">
          <CardHeader>
            <CardTitle className="text-2xl">Universal Streak</CardTitle>
            <CardDescription>Your consistency across all activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-8">
              <div>
                <div className="text-5xl font-bold text-primary">{universalStreak.current}</div>
                <div className="text-sm text-muted-foreground">Current Streak</div>
              </div>
              <div className="h-16 w-px bg-border" />
              <div>
                <div className="text-3xl font-semibold text-muted-foreground">{universalStreak.longest}</div>
                <div className="text-sm text-muted-foreground">Longest Streak</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-olive-800/50 hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Books</CardTitle>
              <Book className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.booksReading}</div>
              <p className="text-xs text-muted-foreground">Currently reading • {stats.booksCompleted} completed</p>
            </CardContent>
          </Card>

          <Card className="border-olive-800/50 hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Movies</CardTitle>
              <Film className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.moviesWatched}</div>
              <p className="text-xs text-muted-foreground">Watched this year</p>
            </CardContent>
          </Card>

          <Card className="border-olive-800/50 hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Habits</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeHabits}</div>
              <p className="text-xs text-muted-foreground">Active habits</p>
            </CardContent>
          </Card>

          <Card className="border-olive-800/50 hover:border-primary/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Reminders</CardTitle>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.upcomingReminders}</div>
              <p className="text-xs text-muted-foreground">Upcoming</p>
            </CardContent>
          </Card>
        </div>

        {/* Module Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/books">
            <Card className="border-olive-800/50 hover:border-primary/50 transition-all hover:shadow-lg cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Book className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Books</CardTitle>
                      <CardDescription>Track your reading journey</CardDescription>
                    </div>
                  </div>
                  <Plus className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {stats.booksReading > 0
                    ? `You're currently reading ${stats.booksReading} book${stats.booksReading > 1 ? "s" : ""}`
                    : "Start tracking your reading"}
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/movies">
            <Card className="border-olive-800/50 hover:border-primary/50 transition-all hover:shadow-lg cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Film className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Movies</CardTitle>
                      <CardDescription>Log what you watch</CardDescription>
                    </div>
                  </div>
                  <Plus className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {stats.moviesWatched > 0
                    ? `You've watched ${stats.moviesWatched} movie${stats.moviesWatched > 1 ? "s" : ""} this year`
                    : "Start logging your movie collection"}
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/habits">
            <Card className="border-olive-800/50 hover:border-primary/50 transition-all hover:shadow-lg cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Target className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Habits</CardTitle>
                      <CardDescription>Build consistent routines</CardDescription>
                    </div>
                  </div>
                  <Plus className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {stats.activeHabits > 0
                    ? `Tracking ${stats.activeHabits} habit${stats.activeHabits > 1 ? "s" : ""}`
                    : "Create your first habit"}
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/reminders">
            <Card className="border-olive-800/50 hover:border-primary/50 transition-all hover:shadow-lg cursor-pointer">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Bell className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>Reminders</CardTitle>
                      <CardDescription>Never forget important things</CardDescription>
                    </div>
                  </div>
                  <Plus className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {stats.upcomingReminders > 0
                    ? `${stats.upcomingReminders} upcoming reminder${stats.upcomingReminders > 1 ? "s" : ""}`
                    : "Set your first reminder"}
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </main>
    </div>
  )
}
