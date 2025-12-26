"use client"

import { AuthGate } from "@/components/auth-gate"
import { MoviesModule } from "@/components/movies-module"

export default function MoviesPage() {
  return (
    <AuthGate>
      <MoviesModule />
    </AuthGate>
  )
}
