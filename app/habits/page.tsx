"use client"

import { AuthGate } from "@/components/auth-gate"
import { HabitsModule } from "@/components/habits-module"

export default function HabitsPage() {
  return (
    <AuthGate>
      <HabitsModule />
    </AuthGate>
  )
}
