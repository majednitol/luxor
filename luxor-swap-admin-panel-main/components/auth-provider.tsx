"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface AuthContextType {
  isAuthenticated: boolean
  login: (username: string, password: string) => boolean
  logout: () => void
  isAuthEnabled: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthEnabled, setIsAuthEnabled] = useState(true)

  useEffect(() => {
    // Check if authentication is disabled via environment variable
    const authDisabled = process.env.NEXT_PUBLIC_DISABLE_AUTH === "true"
    setIsAuthEnabled(!authDisabled)

    if (authDisabled) {
      setIsAuthenticated(true)
      return
    }

    // Check if user is already authenticated
    const authStatus = localStorage.getItem("luxor-admin-auth")
    if (authStatus === "authenticated") {
      setIsAuthenticated(true)
    }
  }, [])

  const login = (username: string, password: string): boolean => {
    const validUsername = process.env.NEXT_PUBLIC_ADMIN_USERNAME || "admin"
    const validPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "password"

    if (username === validUsername && password === validPassword) {
      setIsAuthenticated(true)
      localStorage.setItem("luxor-admin-auth", "authenticated")
      return true
    }
    return false
  }

  const logout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem("luxor-admin-auth")
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, isAuthEnabled }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
