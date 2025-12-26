import { getHabits, getHabitLogs } from "@/lib/db"

export interface StreakData {
  current: number
  longest: number
  lastCompletedDate?: string
}

export function calculateHabitStreak(habitId: string, userId: string): StreakData {
  const logs = getHabitLogs(userId, habitId)

  if (logs.length === 0) {
    return { current: 0, longest: 0 }
  }

  // Sort logs by date (most recent first)
  const sortedLogs = [...logs].sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime())

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let currentStreak = 0
  let longestStreak = 0
  let tempStreak = 0
  const expectedDate = new Date(today)

  // Calculate current streak
  for (const log of sortedLogs) {
    const logDate = new Date(log.completedAt)
    logDate.setHours(0, 0, 0, 0)

    if (logDate.getTime() === expectedDate.getTime()) {
      currentStreak++
      expectedDate.setDate(expectedDate.getDate() - 1)
    } else {
      break
    }
  }

  // Calculate longest streak
  let previousDate: Date | null = null
  for (const log of sortedLogs) {
    const logDate = new Date(log.completedAt)
    logDate.setHours(0, 0, 0, 0)

    if (!previousDate) {
      tempStreak = 1
    } else {
      const dayDiff = Math.floor((previousDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24))

      if (dayDiff === 1) {
        tempStreak++
      } else {
        longestStreak = Math.max(longestStreak, tempStreak)
        tempStreak = 1
      }
    }

    previousDate = logDate
  }
  longestStreak = Math.max(longestStreak, tempStreak)

  return {
    current: currentStreak,
    longest: longestStreak,
    lastCompletedDate: sortedLogs[0]?.completedAt,
  }
}

export function calculateUniversalStreak(userId: string): StreakData {
  const habits = getHabits(userId)
  const allLogs = getHabitLogs(userId)

  if (allLogs.length === 0) {
    return { current: 0, longest: 0 }
  }

  // Group logs by date
  const logsByDate = new Map<string, boolean>()
  allLogs.forEach((log) => {
    const date = new Date(log.completedAt)
    date.setHours(0, 0, 0, 0)
    const dateStr = date.toISOString().split("T")[0]
    logsByDate.set(dateStr, true)
  })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let currentStreak = 0
  let longestStreak = 0
  let tempStreak = 0
  const checkDate = new Date(today)

  // Calculate current streak
  while (true) {
    const dateStr = checkDate.toISOString().split("T")[0]
    if (logsByDate.has(dateStr)) {
      currentStreak++
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      break
    }
  }

  // Calculate longest streak
  const sortedDates = Array.from(logsByDate.keys()).sort().reverse()
  let previousDate: Date | null = null

  for (const dateStr of sortedDates) {
    const currentDate = new Date(dateStr)

    if (!previousDate) {
      tempStreak = 1
    } else {
      const dayDiff = Math.floor((previousDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24))

      if (dayDiff === 1) {
        tempStreak++
      } else {
        longestStreak = Math.max(longestStreak, tempStreak)
        tempStreak = 1
      }
    }

    previousDate = currentDate
  }
  longestStreak = Math.max(longestStreak, tempStreak)

  return {
    current: currentStreak,
    longest: longestStreak,
    lastCompletedDate: sortedDates[0] ? new Date(sortedDates[0]).toISOString() : undefined,
  }
}
