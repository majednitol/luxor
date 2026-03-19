"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RefreshCw, AlertTriangle } from "lucide-react"
import { useProgram } from "./program-provider"
import { useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface AdminStakeInfoData {
  bump: number
  owner: string
  totalStakedSol: string
  totalLxrClaimed: string
  totalLxrForfeited: string
  baseLxrHoldings: string
  lxrRewardPerTokenCompleted: string
  lxrRewardsPending: string
  blacklistedSol: string
}

export function AdminStakeInfo() {
  const { program } = useProgram()
  const { connected } = useWallet()
  const [adminStakeInfo, setAdminStakeInfo] = useState<AdminStakeInfoData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null)

  const fetchAdminStakeInfo = async () => {
    if (!program || !connected) {
      setError("Wallet not connected or program not initialized")
      return
    }

    console.log("[v0] === AdminStakeInfo Debug Start ===")
    console.log("[v0] Program exists:", !!program)
    console.log("[v0] Program object keys:", Object.keys(program))
    console.log("[v0] Program programId exists:", !!program.programId)
    console.log("[v0] Program programId type:", typeof program.programId)
    console.log("[v0] Program programId value:", program.programId)

    if (program.programId) {
      console.log("[v0] Program ID toString:", program.programId.toString())
    } else {
      console.log("[v0] Program ID is undefined/null")
      setError("Program ID not available - program object exists but programId is undefined")
      return
    }

    if (!program.programId) {
      setError("Program ID not available")
      return
    }

    setLoading(true)
    setError(null)

    try {
      console.log("[v0] Program provider:", program.provider.connection.rpcEndpoint)

      // Derive AdminStakeInfo PDA using "admin_stake_info" seed
      const [adminStakeInfoPda, bump] = PublicKey.findProgramAddressSync(
        [Buffer.from("admin_stake_info")],
        program.programId,
      )

      console.log("[v0] Derived Admin Stake Info PDA:", adminStakeInfoPda.toString())
      console.log("[v0] PDA Bump:", bump)
      console.log("[v0] Checking if account exists...")

      // Check if account exists first
      const accountInfo = await program.provider.connection.getAccountInfo(adminStakeInfoPda)

      if (!accountInfo) {
        console.log("[v0] Account does not exist")
        setError("Admin stake info account not found. The account may not be initialized yet.")
        return
      }

      console.log("[v0] Account exists, data length:", accountInfo.data.length)
      console.log("[v0] Account owner:", accountInfo.owner.toString())

      // Verify account is owned by our program
      if (!accountInfo.owner.equals(program.programId)) {
        console.log("[v0] Account owner mismatch")
        setError("Account is not owned by the Luxor Swap program")
        return
      }

      // Fetch the account data using Anchor
      const accountData = await program.account.userStakeInfo.fetch(adminStakeInfoPda)
      console.log("[v0] Successfully fetched admin stake info:", accountData)

      // Format the data for display
      const formattedData: AdminStakeInfoData = {
        bump: accountData.bump,
        owner: accountData.owner.toString(),
        totalStakedSol: formatSOL(Number(accountData.totalStakedSol.toString())),
        totalLxrClaimed: formatLXR(Number(accountData.totalLxrClaimed.toString())),
        totalLxrForfeited: formatLXR(Number(accountData.totalLxrForfeited.toString())),
        baseLxrHoldings: formatLXR(Number(accountData.baseLxrHoldings.toString())),
        lxrRewardPerTokenCompleted: formatLXR(Number(accountData.lxrRewardPerTokenCompleted.toString())),
        lxrRewardsPending: formatLXR(Number(accountData.lxrRewardsPending.toString())),
        blacklistedSol: formatSOL(Number(accountData.blacklistedSol.toString())),
      }

      setAdminStakeInfo(formattedData)
      console.log("[v0] === AdminStakeInfo Debug End ===")
    } catch (err: any) {
      console.error("[v0] Error fetching admin stake info:", err)

      if (err.message?.includes("Account does not exist")) {
        setError("Admin stake info account not found. The account may not be initialized yet.")
      } else if (err.message?.includes("failed to get account")) {
        setError("Failed to fetch account data. Please check your connection.")
      } else {
        setError(`Failed to fetch admin stake info: ${err.message}`)
      }
    } finally {
      setLoading(false)
    }
  }

  const formatSOL = (lamports: any): string => {
    if (!lamports) return "0"
    const sol = Number(lamports) / 1_000_000_000
    return sol.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 9,
    })
  }

  const formatLXR = (amount: number): string => {
    if (!amount) return "0"
    const lxr = amount / 1_000_000_000 // 9 decimals
    return lxr.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 9,
    })
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedAddress(type)
      setTimeout(() => setCopiedAddress(null), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  useEffect(() => {
    if (connected && program) {
      fetchAdminStakeInfo()
    }
  }, [connected, program])

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            Admin Stake Information
          </CardTitle>
          <CardDescription>Connect your wallet to view admin stake information</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (!program) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Admin Stake Information Error
          </CardTitle>
          <CardDescription>Program not initialized</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Admin Stake Information
                {adminStakeInfo && (
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    Active
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>Admin stake account containing SOL from blacklisted users</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={fetchAdminStakeInfo} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2 text-red-800">
                <AlertTriangle className="h-4 w-4" />
                <span className="font-medium">Error</span>
              </div>
              <p className="text-red-700 mt-1">{error}</p>
            </div>
          )}

          {loading && (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Loading admin stake information...</span>
            </div>
          )}

          {adminStakeInfo && (
            <div className="grid gap-6">
              {/* Admin Account Information */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 mb-2">Admin Stake Account Information</h4>
                    <p className="text-sm text-blue-800 mb-2">
                      This account contains SOL that has been transferred from blacklisted users. When a user is
                      blacklisted by the admin, their staked SOL is moved to this admin account and continues to be
                      staked on behalf of the admin.
                    </p>
                    <p className="text-sm text-blue-800">
                      The admin can claim LXR rewards generated from this staked SOL. LXR rewards from this account can
                      be claimed through the <strong>Emergency Withdraw</strong> section.
                    </p>
                  </div>
                </div>
              </div>

              {/* Admin Account Information */}
              <div className="grid gap-4">
                <h3 className="text-lg font-semibold text-foreground">Admin Account Information</h3>
                <div className="grid gap-3">
                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <p className="text-sm font-medium text-muted-foreground cursor-help">Owner Address</p>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Admin address that owns this stake info account</p>
                        </TooltipContent>
                      </Tooltip>
                      <p className="text-sm font-mono text-foreground break-all">{adminStakeInfo.owner}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(adminStakeInfo.owner, "owner")}
                      className="ml-2"
                    >
                      {copiedAddress === "owner" ? "Copied!" : "Copy"}
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">PDA Bump</p>
                      <p className="text-sm font-mono text-foreground">{adminStakeInfo.bump}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* SOL Information */}
              <div className="grid gap-4">
                <h3 className="text-lg font-semibold text-foreground">SOL Information</h3>
                <div className="grid gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <p className="text-sm font-medium text-muted-foreground cursor-help">Total Staked SOL</p>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Total SOL staked on behalf of admin (includes SOL from blacklisted users)</p>
                          </TooltipContent>
                        </Tooltip>
                        <p className="text-2xl font-bold text-foreground">{adminStakeInfo.totalStakedSol} SOL</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* LXR Token Information */}
              <div className="grid gap-4">
                <h3 className="text-lg font-semibold text-foreground">LXR Token Information</h3>
                <div className="grid gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <p className="text-sm font-medium text-muted-foreground cursor-help">Total LXR Claimed</p>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Total LXR tokens claimed by admin from staking rewards</p>
                          </TooltipContent>
                        </Tooltip>
                        <p className="text-2xl font-bold text-foreground">{adminStakeInfo.totalLxrClaimed} LXR</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <p className="text-sm font-medium text-muted-foreground cursor-help">LXR Rewards Pending</p>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Pending LXR rewards available for admin to claim</p>
                          </TooltipContent>
                        </Tooltip>
                        <p className="text-2xl font-bold text-foreground">{adminStakeInfo.lxrRewardsPending} LXR</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}
