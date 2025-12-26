// Mock authentication system for prototype
export interface User {
  id: string
  email: string
  name: string
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null

  const userJson = localStorage.getItem("ma_vie_user")
  if (!userJson) return null

  try {
    return JSON.parse(userJson)
  } catch {
    return null
  }
}

export function signIn(email: string, password: string): User | null {
  // Mock sign in - in prototype, any email/password works
  const user: User = {
    id: "1",
    email,
    name: email.split("@")[0],
  }

  localStorage.setItem("ma_vie_user", JSON.stringify(user))
  return user
}

export function signUp(email: string, password: string, name: string): User {
  // Mock sign up
  const user: User = {
    id: Date.now().toString(),
    email,
    name,
  }

  localStorage.setItem("ma_vie_user", JSON.stringify(user))
  return user
}

export function signOut(): void {
  localStorage.removeItem("ma_vie_user")
}
