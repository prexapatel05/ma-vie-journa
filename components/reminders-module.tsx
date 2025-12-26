"use client"

import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"
import { getReminders, addReminder, updateReminder, type Reminder } from "@/lib/db"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, Plus, ArrowLeft, Check, Clock } from "lucide-react"
import Link from "next/link"

export function RemindersModule() {
  const [user] = useState(getCurrentUser())
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newReminder, setNewReminder] = useState({
    title: "",
    description: "",
    dueDate: "",
  })

  useEffect(() => {
    if (user) {
      setReminders(getReminders(user.id))
    }
  }, [user])

  const handleAddReminder = () => {
    if (!user || !newReminder.title || !newReminder.dueDate) return

    const reminder = addReminder({
      userId: user.id,
      title: newReminder.title,
      description: newReminder.description,
      dueDate: new Date(newReminder.dueDate).toISOString(),
      completed: false,
      createdAt: new Date().toISOString(),
    })

    setReminders([...reminders, reminder])
    setIsAddDialogOpen(false)
    setNewReminder({
      title: "",
      description: "",
      dueDate: "",
    })
  }

  const handleToggleComplete = (reminderId: string, completed: boolean) => {
    if (!user) return

    const updatedReminder = updateReminder(reminderId, { completed })
    if (updatedReminder) {
      setReminders(reminders.map((r) => (r.id === reminderId ? updatedReminder : r)))
    }
  }

  const activeReminders = reminders.filter((r) => !r.completed)
  const completedReminders = reminders.filter((r) => r.completed)

  // Sort active reminders by due date
  const sortedActiveReminders = [...activeReminders].sort((a, b) => {
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  })

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date()
  }

  const formatDueDate = (dueDate: string) => {
    const date = new Date(dueDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const reminderDate = new Date(date)
    reminderDate.setHours(0, 0, 0, 0)

    if (reminderDate.getTime() === today.getTime()) {
      return "Today"
    } else if (reminderDate.getTime() === tomorrow.getTime()) {
      return "Tomorrow"
    } else if (isOverdue(dueDate)) {
      return `Overdue - ${date.toLocaleDateString()}`
    } else {
      return date.toLocaleDateString()
    }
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
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Reminders</h1>
                <p className="text-sm text-muted-foreground">{reminders.length} reminders tracked</p>
              </div>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Reminder
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card">
                <DialogHeader>
                  <DialogTitle>Create a New Reminder</DialogTitle>
                  <DialogDescription>Never forget important tasks and events.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={newReminder.title}
                      onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                      placeholder="Call dentist"
                      className="bg-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Textarea
                      id="description"
                      value={newReminder.description}
                      onChange={(e) => setNewReminder({ ...newReminder, description: e.target.value })}
                      placeholder="Schedule annual checkup appointment"
                      className="bg-input"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={newReminder.dueDate}
                      onChange={(e) => setNewReminder({ ...newReminder, dueDate: e.target.value })}
                      className="bg-input"
                    />
                  </div>
                  <Button
                    onClick={handleAddReminder}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    Create Reminder
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="active">Active ({activeReminders.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedReminders.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-6">
            {sortedActiveReminders.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Bell className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">No active reminders</p>
                  <Button onClick={() => setIsAddDialogOpen(true)} variant="outline" className="mt-4">
                    Create your first reminder
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {sortedActiveReminders.map((reminder) => (
                  <Card
                    key={reminder.id}
                    className={`border-olive-800/50 hover:border-primary/50 transition-colors ${
                      isOverdue(reminder.dueDate) ? "border-destructive/50" : ""
                    }`}
                  >
                    <CardContent className="flex items-start gap-4 p-4">
                      <Checkbox
                        checked={reminder.completed}
                        onCheckedChange={(checked) => handleToggleComplete(reminder.id, checked as boolean)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{reminder.title}</h3>
                        {reminder.description && (
                          <p className="mt-1 text-sm text-muted-foreground">{reminder.description}</p>
                        )}
                        <div className="mt-2 flex items-center gap-2 text-xs">
                          <Clock className="h-3 w-3" />
                          <span className={isOverdue(reminder.dueDate) ? "text-destructive" : "text-muted-foreground"}>
                            {formatDueDate(reminder.dueDate)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            {completedReminders.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Check className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-center text-muted-foreground">No completed reminders yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {completedReminders.map((reminder) => (
                  <Card key={reminder.id} className="border-olive-800/50 opacity-70">
                    <CardContent className="flex items-start gap-4 p-4">
                      <Checkbox
                        checked={reminder.completed}
                        onCheckedChange={(checked) => handleToggleComplete(reminder.id, checked as boolean)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground line-through">{reminder.title}</h3>
                        {reminder.description && (
                          <p className="mt-1 text-sm text-muted-foreground">{reminder.description}</p>
                        )}
                        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{formatDueDate(reminder.dueDate)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
