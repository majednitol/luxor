"use client"

import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { getAssociatedTokenAddress, getAccount } from "@solana/spl-token"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

const LXR_MINT = new PublicKey("EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE")

interface TokenBalanceProps {
  tokenType?: "SOL" | "LXR"
  showLabel?: boolean
  className?: string
}

export function TokenBalance({ tokenType, showLabel = true, className }: TokenBalanceProps) {
  const { connection } = useConnection()
  const { publicKey } = useWallet()
  const [solBalance, setSolBalance] = useState<number>(0)
  const [lxrBalance, setLxrBalance] = useState<number>(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!publicKey) {
      setSolBalance(0)
      setLxrBalance(0)
      return
    }

    const fetchBalances = async () => {
      setLoading(true)
      try {
        // Fetch SOL balance
        const solBalanceLamports = await connection.getBalance(publicKey)
        setSolBalance(solBalanceLamports / 1e9) // Convert lamports to SOL

        // Fetch LXR balance
        try {
          const lxrTokenAccount = await getAssociatedTokenAddress(LXR_MINT, publicKey)
          const accountInfo = await getAccount(connection, lxrTokenAccount)
          setLxrBalance(Number(accountInfo.amount) / 1e9) // Assuming 9 decimals for LXR
        } catch (error) {
          // Token account doesn't exist, balance is 0
          setLxrBalance(0)
        }
      } catch (error) {
        console.error("Error fetching balances:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchBalances()

    // Refresh balances every 30 seconds
    const interval = setInterval(fetchBalances, 30000)
    return () => clearInterval(interval)
  }, [publicKey, connection])

  if (!publicKey) return null

  if (tokenType === "SOL") {
    return (
      <div className={cn("text-sm text-muted-foreground", className)}>
        {showLabel && <span>Balance: </span>}
        <span className="text-primary font-medium">{loading ? "..." : solBalance.toFixed(4)} SOL</span>
      </div>
    )
  }

  if (tokenType === "LXR") {
    return (
      <div className={cn("text-sm text-muted-foreground", className)}>
        {showLabel && <span>Balance: </span>}
        <span className="text-primary font-medium">{loading ? "..." : lxrBalance.toFixed(4)} LXR</span>
      </div>
    )
  }

  return (
    <div className={cn("flex gap-4 text-sm text-muted-foreground", className)}>
      <div className="flex items-center gap-2">
        <span>SOL:</span>
        <span className="text-primary font-medium">{loading ? "..." : solBalance.toFixed(4)}</span>
      </div>
      <div className="flex items-center gap-2">
        <span>LXR:</span>
        <span className="text-primary font-medium">{loading ? "..." : lxrBalance.toFixed(4)}</span>
      </div>
    </div>
  )
}
