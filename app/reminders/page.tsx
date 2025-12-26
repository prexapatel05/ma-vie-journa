"use client"

import { AuthGate } from "@/components/auth-gate"
import { RemindersModule } from "@/components/reminders-module"

export default function RemindersPage() {
  return (
    <AuthGate>
      <RemindersModule />
    </AuthGate>
  )
}
