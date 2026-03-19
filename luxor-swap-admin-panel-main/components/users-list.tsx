"use client"

import { useState, useEffect } from "react"
import { useProgram } from "./program-provider"
import { useWallet } from "@solana/wallet-adapter-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Copy, RefreshCw, Users, AlertTriangle, Filter } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PublicKey } from "@solana/web3.js"
import { getAssociatedTokenAddress } from "@solana/spl-token"
import { Badge } from "@/components/ui/badge"

interface UserStakeInfoData {
  bump: number
  owner: string
  totalStakedSol: string
  totalLxrClaimed: string
  totalLxrForfeited: string
  baseLxrHoldings: string
  lxrRewardPerTokenCompleted: string
  lxrRewardsPending: string
  blacklistedSol: string
  currentLxrHoldings?: string
}

export function UsersList() {
  const { program } = useProgram()
  const { connected } = useWallet()
  const [users, setUsers] = useState<UserStakeInfoData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showBlacklistableOnly, setShowBlacklistableOnly] = useState(false)

  const LXR_MINT = new PublicKey("EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE")

  const formatSOL = (lamports: string) => {
    const sol = Number.parseInt(lamports, 16) / 1e9
    return sol.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 9 })
  }

  const formatLXR = (amount: string) => {
    const lxr = Number.parseInt(amount, 16) / 1e9
    return lxr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 9 })
  }

  const formatLXRFromBalance = (balance: number) => {
    const lxr = balance / 1e9
    return lxr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 9 })
  }

  const formatRewardIndex = (index: string) => {
    const value = Number.parseInt(index, 16)
    return value.toLocaleString()
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const fetchCurrentLxrHoldings = async (usersData: UserStakeInfoData[]) => {
    if (!program) return usersData

    try {
      console.log("[v0] Fetching current LXR holdings for", usersData.length, "users")

      const ataAddresses = await Promise.all(
        usersData.map(async (user) => {
          const userPubkey = new PublicKey(user.owner)
          return await getAssociatedTokenAddress(LXR_MINT, userPubkey)
        }),
      )

      console.log(
        "[v0] Derived ATA addresses:",
        ataAddresses.map((addr) => addr.toString()),
      )

      const batchSize = 100
      const updatedUsers = [...usersData]

      for (let i = 0; i < ataAddresses.length; i += batchSize) {
        const batch = ataAddresses.slice(i, i + batchSize)
        console.log(`[v0] Fetching batch ${Math.floor(i / batchSize) + 1}, addresses:`, batch.length)

        try {
          const accountInfos = await program.provider.connection.getMultipleAccountsInfo(batch)

          for (let j = 0; j < batch.length; j++) {
            const userIndex = i + j
            const accountInfo = accountInfos[j]

            if (accountInfo && accountInfo.data) {
              const balance = accountInfo.data.readBigUInt64LE(64)
              updatedUsers[userIndex].currentLxrHoldings = balance.toString()
              console.log(`[v0] User ${userIndex + 1} current LXR balance:`, balance.toString())
            } else {
              updatedUsers[userIndex].currentLxrHoldings = "0"
              console.log(`[v0] User ${userIndex + 1} has no LXR token account`)
            }
          }
        } catch (batchError) {
          console.error(`[v0] Error fetching batch ${Math.floor(i / batchSize) + 1}:`, batchError)
          for (let j = 0; j < batch.length; j++) {
            const userIndex = i + j
            if (userIndex < updatedUsers.length) {
              updatedUsers[userIndex].currentLxrHoldings = "0"
            }
          }
        }
      }

      return updatedUsers
    } catch (error) {
      console.error("[v0] Error fetching current LXR holdings:", error)
      return usersData.map((user) => ({ ...user, currentLxrHoldings: "0" }))
    }
  }

  const fetchUsers = async () => {
    if (!program || !connected) {
      setError("Wallet not connected or program not initialized")
      return
    }

    setLoading(true)
    setError(null)

    try {
      console.log("[v0] === Users List Debug Start ===")
      console.log("[v0] Program exists:", !!program)
      console.log("[v0] Program ID:", program.programId?.toString())

      const [adminStakeInfoPda] = PublicKey.findProgramAddressSync([Buffer.from("admin_stake_info")], program.programId)
      console.log("[v0] Admin Stake Info PDA to filter:", adminStakeInfoPda.toString())

      const userAccounts = await program.account.userStakeInfo.all()
      console.log("[v0] Found user accounts (before filtering):", userAccounts.length)

      const filteredUserAccounts = userAccounts.filter((account) => !account.publicKey.equals(adminStakeInfoPda))
      console.log("[v0] Found user accounts (after filtering):", filteredUserAccounts.length)

      const usersData: UserStakeInfoData[] = filteredUserAccounts.map((account, index) => {
        console.log(`[v0] User ${index + 1} data:`, account.account)

        return {
          bump: account.account.bump,
          owner: account.account.owner.toString(),
          totalStakedSol: account.account.totalStakedSol.toString(16),
          totalLxrClaimed: account.account.totalLxrClaimed.toString(16),
          totalLxrForfeited: account.account.totalLxrForfeited.toString(16),
          baseLxrHoldings: account.account.baseLxrHoldings.toString(16),
          lxrRewardPerTokenCompleted: account.account.lxrRewardPerTokenCompleted.toString(16),
          lxrRewardsPending: account.account.lxrRewardsPending.toString(16),
          blacklistedSol: account.account.blacklistedSol.toString(16),
        }
      })

      const usersWithCurrentHoldings = await fetchCurrentLxrHoldings(usersData)

      setUsers(usersWithCurrentHoldings)
      console.log("[v0] Users data processed successfully with current LXR holdings")
    } catch (err) {
      console.error("[v0] Error fetching users:", err)
      setError(err instanceof Error ? err.message : "Failed to fetch users")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (program && connected) {
      fetchUsers()
    }
  }, [program, connected])

  const canBeBlacklisted = (user: UserStakeInfoData) => {
    if (user.currentLxrHoldings === undefined) return false

    const currentLxr = Number(user.currentLxrHoldings) / 1e9
    const baseLxr = Number.parseInt(user.baseLxrHoldings, 16) / 1e9

    return currentLxr < baseLxr
  }

  const handleBlacklist = async (user: UserStakeInfoData) => {
    if (!program || !connected) {
      setError("Wallet not connected or program not initialized")
      return
    }

    try {
      console.log("[v0] Starting blacklist process for user:", user.owner)
      setLoading(true)

      const userPubkey = new PublicKey(user.owner)

      // Derive required PDAs
      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)

      const [userStakeInfoPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("user_stake_info"), userPubkey.toBuffer()],
        program.programId,
      )

      const [adminStakeInfoPda] = PublicKey.findProgramAddressSync([Buffer.from("admin_stake_info")], program.programId)

      // Get global config to access stake info
      const globalConfig = await program.account.globalConfig.fetch(globalConfigPda)
      const stakeInfoPubkey = globalConfig.stakeInfo

      console.log("[v0] Blacklist accounts:")
      console.log("[v0] - Global Config:", globalConfigPda.toString())
      console.log("[v0] - User:", userPubkey.toString())
      console.log("[v0] - User Stake Info:", userStakeInfoPda.toString())
      console.log("[v0] - Admin Stake Info:", adminStakeInfoPda.toString())
      console.log("[v0] - Stake Info:", stakeInfoPubkey.toString())

      // Call blacklist instruction
      const tx = await program.methods
        .blacklist()
        .accounts({
          globalConfig: globalConfigPda,
          user: userPubkey,
          userStakeInfo: userStakeInfoPda,
          adminStakeInfo: adminStakeInfoPda,
          stakeInfo: stakeInfoPubkey,
          systemProgram: new PublicKey("11111111111111111111111111111111"),
        })
        .rpc()

      console.log("[v0] Blacklist transaction signature:", tx)

      // Refresh users list after successful blacklist
      await fetchUsers()

      alert(`User ${user.owner} has been successfully blacklisted. Transaction: ${tx}`)
    } catch (err) {
      console.error("[v0] Error blacklisting user:", err)
      setError(err instanceof Error ? err.message : "Failed to blacklist user")
      alert(`Failed to blacklist user: ${err instanceof Error ? err.message : "Unknown error"}`)
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = showBlacklistableOnly ? users.filter(canBeBlacklisted) : users

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Users List
          </CardTitle>
          <CardDescription>Connect your wallet to view all user stake information</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Users List Error
          </CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={fetchUsers} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Users List
            </CardTitle>
            <CardDescription>
              All users with stake information ({filteredUsers.length} of {users.length} users shown)
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              onClick={() => setShowBlacklistableOnly(!showBlacklistableOnly)}
              variant={showBlacklistableOnly ? "default" : "outline"}
              size="sm"
              className="flex-1 sm:flex-none"
            >
              <Filter className="h-4 w-4 mr-2" />
              {showBlacklistableOnly ? "Show All" : "Blacklistable Only"}
            </Button>
            <Button
              onClick={fetchUsers}
              variant="outline"
              size="sm"
              disabled={loading}
              className="flex-1 sm:flex-none bg-transparent"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin mr-2" />
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {showBlacklistableOnly ? "No blacklistable users found" : "No users found"}
          </div>
        ) : (
          <>
            <div className="block sm:hidden space-y-4">
              {filteredUsers.map((user, index) => {
                const isBlacklistable = canBeBlacklisted(user)

                return (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm">
                            {user.owner.slice(0, 8)}...{user.owner.slice(-8)}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(user.owner)}
                            className="h-6 w-6 p-0"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        {isBlacklistable && (
                          <Badge variant="destructive" className="text-xs">
                            Blacklistable
                          </Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Staked SOL:</span>
                          <div className="font-mono">{formatSOL(user.totalStakedSol)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">LXR Claimed:</span>
                          <div className="font-mono">{formatLXR(user.totalLxrClaimed)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Base LXR:</span>
                          <div className="font-mono">{formatLXR(user.baseLxrHoldings)}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Current LXR:</span>
                          <div className={`font-mono ${isBlacklistable ? "text-destructive" : "text-green-600"}`}>
                            {user.currentLxrHoldings !== undefined
                              ? formatLXRFromBalance(Number(user.currentLxrHoldings))
                              : "Loading..."}
                          </div>
                        </div>
                      </div>

                      {isBlacklistable && (
                        <Button
                          onClick={() => handleBlacklist(user)}
                          variant="destructive"
                          size="sm"
                          className="w-full"
                        >
                          Blacklist User
                        </Button>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[200px]">User Address</TableHead>
                    <TableHead className="min-w-[120px]">Staked SOL</TableHead>
                    <TableHead className="min-w-[120px]">LXR Claimed</TableHead>
                    <TableHead className="min-w-[120px]">LXR Forfeited</TableHead>
                    <TableHead className="min-w-[140px]">Base LXR Holdings</TableHead>
                    <TableHead className="min-w-[150px]">Current LXR Holdings</TableHead>
                    <TableHead className="min-w-[120px]">Blacklisted SOL</TableHead>
                    <TableHead className="min-w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user, index) => {
                    const isBlacklistable = canBeBlacklisted(user)

                    return (
                      <TableRow key={index}>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-sm">
                                    {user.owner.slice(0, 8)}...{user.owner.slice(-8)}
                                  </span>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => copyToClipboard(user.owner)}
                                    className="h-6 w-6 p-0"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                  {isBlacklistable && (
                                    <Badge variant="destructive" className="text-xs">
                                      Blacklistable
                                    </Badge>
                                  )}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Click to copy full address</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <span className="font-mono">{formatSOL(user.totalStakedSol)} SOL</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Total SOL staked by this user</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <span className="font-mono">{formatLXR(user.totalLxrClaimed)} LXR</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Total LXR tokens claimed by user</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <span className="font-mono text-destructive">
                                  {formatLXR(user.totalLxrForfeited)} LXR
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>LXR forfeited due to under-holdings</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <span className="font-mono">{formatLXR(user.baseLxrHoldings)} LXR</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Baseline LXR holdings at purchase time</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <span
                                  className={`font-mono ${isBlacklistable ? "text-destructive" : "text-green-600"}`}
                                >
                                  {user.currentLxrHoldings !== undefined
                                    ? formatLXRFromBalance(Number(user.currentLxrHoldings))
                                    : "Loading..."}{" "}
                                  LXR
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Current LXR tokens in user's wallet</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <span className="font-mono text-destructive">{formatSOL(user.blacklistedSol)} SOL</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>SOL from blacklisted user</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                        <TableCell>
                          {isBlacklistable ? (
                            <Button onClick={() => handleBlacklist(user)} variant="destructive" size="sm">
                              Blacklist
                            </Button>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
