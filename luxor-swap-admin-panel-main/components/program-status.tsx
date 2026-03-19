"use client"

import { useProgram } from "@/components/program-provider"
import { useWallet } from "@solana/wallet-adapter-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, CheckCircle, Clock, Wallet } from "lucide-react"

export function ProgramStatus() {
  const { program, isLoading, error } = useProgram()
  const { connected } = useWallet()

  const getStatusInfo = () => {
    if (!connected) {
      return {
        status: "disconnected",
        icon: Wallet,
        message: "Wallet not connected",
        variant: "secondary" as const,
      }
    }

    if (isLoading) {
      return {
        status: "loading",
        icon: Clock,
        message: "Initializing program...",
        variant: "secondary" as const,
      }
    }

    if (error) {
      return {
        status: "error",
        icon: AlertCircle,
        message: error,
        variant: "destructive" as const,
      }
    }

    if (!program) {
      return {
        status: "no-idl",
        icon: AlertCircle,
        message: "IDL not loaded - awaiting program configuration",
        variant: "secondary" as const,
      }
    }

    return {
      status: "ready",
      icon: CheckCircle,
      message: "Program ready",
      variant: "default" as const,
    }
  }

  const { status, icon: Icon, message, variant } = getStatusInfo()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="h-5 w-5" />
          Program Status
        </CardTitle>
        <CardDescription>Luxor Swap program connection status</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <Badge variant={variant}>{status}</Badge>
          <span className="text-sm text-muted-foreground">{message}</span>
        </div>

        {status === "no-idl" && (
          <div className="mt-4 p-3 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              To enable program interactions, provide the Luxor Swap IDL file. Once loaded, you'll be able to execute
              swaps and admin operations.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
