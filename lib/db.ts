// Mock database layer using localStorage for prototype

export interface Book {
  id: string
  userId: string
  title: string
  author: string
  status: "reading" | "completed" | "want-to-read"
  rating?: number
  startDate?: string
  completedDate?: string
  notes?: string
  coverUrl?: string
}

export interface Movie {
  id: string
  userId: string
  title: string
  director?: string
  status: "watched" | "want-to-watch"
  rating?: number
  watchedDate?: string
  notes?: string
  posterUrl?: string
}

export interface Habit {
  id: string
  userId: string
  name: string
  description?: string
  frequency: "daily" | "weekly" | "monthly"
  color: string
  icon?: string
  createdAt: string
}

export interface HabitLog {
  id: string
  habitId: string
  userId: string
  completedAt: string
  notes?: string
}

export interface Reminder {
  id: string
  userId: string
  title: string
  description?: string
  dueDate: string
  completed: boolean
  createdAt: string
}

// Helper functions for localStorage
function getFromStorage<T>(key: string): T[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : []
}

function saveToStorage<T>(key: string, data: T[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(data))
}

// Books
export function getBooks(userId: string): Book[] {
  return getFromStorage<Book>("ma_vie_books").filter((b) => b.userId === userId)
}

export function addBook(book: Omit<Book, "id">): Book {
  const books = getFromStorage<Book>("ma_vie_books")
  const newBook = { ...book, id: Date.now().toString() }
  books.push(newBook)
  saveToStorage("ma_vie_books", books)
  return newBook
}

export function updateBook(id: string, updates: Partial<Book>): Book | null {
  const books = getFromStorage<Book>("ma_vie_books")
  const index = books.findIndex((b) => b.id === id)
  if (index === -1) return null

  books[index] = { ...books[index], ...updates }
  saveToStorage("ma_vie_books", books)
  return books[index]
}

// Movies
export function getMovies(userId: string): Movie[] {
  return getFromStorage<Movie>("ma_vie_movies").filter((m) => m.userId === userId)
}

export function addMovie(movie: Omit<Movie, "id">): Movie {
  const movies = getFromStorage<Movie>("ma_vie_movies")
  const newMovie = { ...movie, id: Date.now().toString() }
  movies.push(newMovie)
  saveToStorage("ma_vie_movies", movies)
  return newMovie
}

// Habits
export function getHabits(userId: string): Habit[] {
  return getFromStorage<Habit>("ma_vie_habits").filter((h) => h.userId === userId)
}

export function addHabit(habit: Omit<Habit, "id">): Habit {
  const habits = getFromStorage<Habit>("ma_vie_habits")
  const newHabit = { ...habit, id: Date.now().toString() }
  habits.push(newHabit)
  saveToStorage("ma_vie_habits", habits)
  return newHabit
}

export function getHabitLogs(userId: string, habitId?: string): HabitLog[] {
  const logs = getFromStorage<HabitLog>("ma_vie_habit_logs").filter((l) => l.userId === userId)
  return habitId ? logs.filter((l) => l.habitId === habitId) : logs
}

export function addHabitLog(log: Omit<HabitLog, "id">): HabitLog {
  const logs = getFromStorage<HabitLog>("ma_vie_habit_logs")
  const newLog = { ...log, id: Date.now().toString() }
  logs.push(newLog)
  saveToStorage("ma_vie_habit_logs", logs)
  return newLog
}

// Reminders
export function getReminders(userId: string): Reminder[] {
  return getFromStorage<Reminder>("ma_vie_reminders").filter((r) => r.userId === userId)
}

export function addReminder(reminder: Omit<Reminder, "id">): Reminder {
  const reminders = getFromStorage<Reminder>("ma_vie_reminders")
  const newReminder = { ...reminder, id: Date.now().toString() }
  reminders.push(newReminder)
  saveToStorage("ma_vie_reminders", reminders)
  return newReminder
}

export function updateReminder(id: string, updates: Partial<Reminder>): Reminder | null {
  const reminders = getFromStorage<Reminder>("ma_vie_reminders")
  const index = reminders.findIndex((r) => r.id === id)
  if (index === -1) return null

  reminders[index] = { ...reminders[index], ...updates }
  saveToStorage("ma_vie_reminders", reminders)
  return reminders[index]
}
