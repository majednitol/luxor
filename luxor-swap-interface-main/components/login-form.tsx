"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image"

interface LoginFormProps {
  onLogin: (success: boolean) => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    const correctUsername = process.env.NEXT_PUBLIC_AUTH_USERNAME || "admin"
    const correctPassword = process.env.NEXT_PUBLIC_AUTH_PASSWORD || "password"

    // Simulate a small delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 500))

    if (username === correctUsername && password === correctPassword) {
      onLogin(true)
    } else {
      setError("Invalid username or password")
      onLogin(false)
    }

    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-20 w-32 h-32 border-2 border-primary rotate-45 animate-pulse-glow"></div>
        <div className="absolute top-40 right-32 w-24 h-24 border-2 border-secondary rotate-12 animate-pulse-glow animation-delay-1000"></div>
        <div className="absolute bottom-32 left-1/3 w-40 h-40 border-2 border-accent rotate-[30deg] animate-pulse-glow animation-delay-2000"></div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-card/20"></div>

      <Card className="w-full max-w-md p-8 bg-card/90 border-border glow-orange backdrop-blur-xl relative z-10">
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Image src="/icons/luxor-logo.png" alt="LUXOR" width={32} height={32} className="rounded-full" />
              <h1 className="text-2xl font-bold text-foreground">LUXOR Swap</h1>
            </div>
            <p className="text-muted-foreground">Please sign in to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
                className="bg-muted/50 border-border/50 focus:border-primary"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="bg-muted/50 border-border/50 focus:border-primary"
              />
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white font-semibold glow-orange-intense"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </div>
      </Card>
    </div>
  )
}
