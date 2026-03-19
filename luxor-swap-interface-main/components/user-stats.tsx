"use client"

import { useEffect, useState } from "react"
import { useWallet, useConnection } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { Program, AnchorProvider } from "@coral-xyz/anchor"
import { Card } from "@/components/ui/card"
import { Info } from "lucide-react"
import idl from "@/lib/luxor_swap_idl.json"
import { fetchLxrPrice } from "@/lib/prices"

const USER_STAKE_INFO_SEED = "user_stake_info"

interface UserStakeInfo {
  bump: number
  owner: PublicKey
  totalStakedSol: number
  totalLxrClaimed: number
  totalLxrForfeited: number
  baseLxrHoldings: number
  lxrRewardPerTokenCompleted: number
  lxrRewardsPending: number
  blacklistedSol: number
}

export function UserStats() {
  const { publicKey, wallet } = useWallet()
  const { connection } = useConnection()
  const [userStats, setUserStats] = useState<UserStakeInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [lxrPrice, setLxrPrice] = useState<number>(0)

  useEffect(() => {
    if (!publicKey || !wallet) {
      setUserStats(null)
      return
    }

    const fetchUserStats = async () => {
      try {
        setLoading(true)

        const provider = new AnchorProvider(connection, wallet.adapter as any, {})
        const program = new Program(idl as any, provider)

        const [userStakeInfoPda] = PublicKey.findProgramAddressSync(
          [Buffer.from(USER_STAKE_INFO_SEED), publicKey.toBuffer()],
          program.programId,
        )

        const accountInfo = await connection.getAccountInfo(userStakeInfoPda)

        if (!accountInfo) {
          // User hasn't staked yet
          setUserStats(null)
          return
        }

        const userStakeInfo = await program.account.userStakeInfo.fetch(userStakeInfoPda)

        setUserStats({
          bump: userStakeInfo.bump,
          owner: userStakeInfo.owner,
          totalStakedSol: userStakeInfo.totalStakedSol.toNumber() / 1e9, // Convert lamports to SOL
          totalLxrClaimed: userStakeInfo.totalLxrClaimed.toNumber() / 1e9, // Convert to LXR
          totalLxrForfeited: userStakeInfo.totalLxrForfeited.toNumber() / 1e9,
          baseLxrHoldings: userStakeInfo.baseLxrHoldings.toNumber() / 1e9,
          lxrRewardPerTokenCompleted: userStakeInfo.lxrRewardPerTokenCompleted.toNumber(),
          lxrRewardsPending: userStakeInfo.lxrRewardsPending.toNumber() / 1e9,
          blacklistedSol: userStakeInfo.blacklistedSol.toNumber() / 1e9,
        })
      } catch (error) {
        console.error("Error fetching user stats:", error)
        setUserStats(null)
      } finally {
        setLoading(false)
      }
    }

    const updateLxrPrice = async () => {
      const price = await fetchLxrPrice()
      setLxrPrice(price || 0)
    }

    fetchUserStats()
    updateLxrPrice()

    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetchUserStats()
      updateLxrPrice()
    }, 30000)
    return () => clearInterval(interval)
  }, [publicKey, wallet, connection])

  const formatUSD = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  if (!publicKey) {
    return (
      <div className="space-y-6">
        <Card className="p-3 bg-card/80 border-border glow-orange backdrop-blur-sm">
          <div className="text-center text-muted-foreground py-8">Connect your wallet to view your stats</div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* LXR Claimed */}
        <Card className="p-3 bg-card/80 border-border glow-orange backdrop-blur-sm hover:bg-card/90 transition-all duration-300">
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <p className="text-sm text-muted-foreground font-medium">LXR Claimed</p>
              <div className="group relative">
                <Info className="w-3 h-3 text-muted-foreground/60 hover:text-primary cursor-help" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-popover border border-border rounded-lg text-xs text-popover-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  These are the LXR claimed by you
                </div>
              </div>
            </div>
            <p className="text-2xl font-bold text-primary">
              {loading ? (
                <div className="w-16 h-6 bg-muted/50 animate-pulse rounded"></div>
              ) : userStats ? (
                <>
                  {userStats.totalLxrClaimed.toFixed(6)}{" "}
                  {lxrPrice > 0 && (
                    <span className="text-sm text-muted-foreground ml-1">
                      (~${formatUSD(userStats.totalLxrClaimed * lxrPrice)})
                    </span>
                  )}
                </>
              ) : (
                "0.00"
              )}
            </p>
            <p className="text-xs text-muted-foreground">LXR</p>
          </div>
        </Card>

        <Card className="p-3 bg-card/80 border-border glow-orange backdrop-blur-sm hover:bg-card/90 transition-all duration-300">
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <p className="text-sm text-muted-foreground font-medium">Total LXR Purchased</p>
              <div className="group relative">
                <Info className="w-3 h-3 text-muted-foreground/60 hover:text-primary cursor-help" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-popover border border-border rounded-lg text-xs text-popover-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  These are total LXR purchased by you
                </div>
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {loading ? (
                <div className="w-16 h-6 bg-muted/50 animate-pulse rounded"></div>
              ) : userStats ? (
                <>
                  {userStats.baseLxrHoldings.toFixed(6)}{" "}
                  {lxrPrice > 0 && (
                    <span className="text-sm text-muted-foreground ml-1">
                      (~${formatUSD(userStats.baseLxrHoldings * lxrPrice)})
                    </span>
                  )}
                </>
              ) : (
                "0.00"
              )}
            </p>
            <p className="text-xs text-muted-foreground">LXR</p>
          </div>
        </Card>

        {/* LXR Forfeited - only show if > 0 */}
        {userStats && userStats.totalLxrForfeited > 0 && (
          <Card className="p-3 bg-card/80 border-border glow-orange backdrop-blur-sm hover:bg-card/90 transition-all duration-300">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground font-medium">LXR Forfeited</p>
              <p className="text-2xl font-bold text-red-400">{userStats.totalLxrForfeited.toFixed(4)}</p>
              <p className="text-xs text-muted-foreground">LXR</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
