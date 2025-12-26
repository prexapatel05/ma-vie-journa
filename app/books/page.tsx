"use client"

import { AuthGate } from "@/components/auth-gate"
import { BooksModule } from "@/components/books-module"

export default function BooksPage() {
  return (
    <AuthGate>
      <BooksModule />
    </AuthGate>
  )
}
