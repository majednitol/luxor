"use client"

import { useEffect, useState } from "react"
import { useProgram } from "./program-provider"
import { useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { getAssociatedTokenAddress, createTransferInstruction } from "@solana/spl-token"
import { getStakeActivation } from "@anza-xyz/solana-rpc-get-stake-activation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2, Settings, Wallet, Shield, Copy, Info, Check, Plus } from "lucide-react"

const LXR_MINT = new PublicKey("EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE")

interface GlobalConfigData {
  bump: number
  admin: PublicKey
  lxrTreasuryVault: PublicKey
  lxrRewardVault: PublicKey
  solTreasuryVault: PublicKey
  stakeAccount: PublicKey
  voteAccount: PublicKey
  stakeInfo: PublicKey
  bonusRate: number
  maxStakeCountToGetBonus: number
  minSwapAmount: number
  maxSwapAmount: number
  feeTreasuryRate: number
  purchaseEnabled: boolean
  redeemEnabled: boolean
  initialLxrAllocationVault: number
}

interface StakeAccountInfo {
  balance: number
  state: string
  delegatedAmount: number
  activeBalance: number
  inactiveBalance: number
  activationEpoch: number | null
  deactivationEpoch: number | null
  delegatedVoteAccount: string | null
  creditsObserved: number | null
  rentExemptReserve: number
}

export function GlobalConfig() {
  const { program } = useProgram()
  const { connected, wallet, publicKey } = useWallet()
  const [configData, setConfigData] = useState<GlobalConfigData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [globalConfigPda, setGlobalConfigPda] = useState<PublicKey | null>(null)
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null)
  const [lxrTreasuryBalance, setLxrTreasuryBalance] = useState<number | null>(null)
  const [lxrRewardBalance, setLxrRewardBalance] = useState<number | null>(null)
  const [solTreasuryBalance, setSolTreasuryBalance] = useState<number | null>(null)
  const [depositAmount, setDepositAmount] = useState("")
  const [depositing, setDepositing] = useState(false)
  const [stakeAccountInfo, setStakeAccountInfo] = useState<StakeAccountInfo | null>(null)
  const [loadingStakeInfo, setLoadingStakeInfo] = useState(false)

  useEffect(() => {
    if (!program || !connected) {
      setConfigData(null)
      setGlobalConfigPda(null)
      return
    }

    const fetchGlobalConfig = async () => {
      setLoading(true)
      setError(null)

      try {
        const [pda, bump] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)

        setGlobalConfigPda(pda)

        const accountInfo = await program.provider.connection.getAccountInfo(pda)

        if (!accountInfo) {
          throw new Error("Account does not exist at derived PDA address")
        }

        if (!accountInfo.owner.equals(program.programId)) {
          throw new Error(
            `Account owner mismatch. Expected: ${program.programId.toString()}, Got: ${accountInfo.owner.toString()}`,
          )
        }

        const accountData = await program.account.globalConfig.fetch(pda)

        const configDataResult = {
          bump: accountData.bump,
          admin: accountData.admin,
          lxrTreasuryVault: accountData.lxrTreasuryVault,
          lxrRewardVault: accountData.lxrRewardVault,
          solTreasuryVault: accountData.solTreasuryVault,
          stakeAccount: accountData.stakeAccount,
          voteAccount: accountData.voteAccount,
          stakeInfo: accountData.stakeInfo,
          bonusRate: accountData.bonusRate.toNumber(),
          maxStakeCountToGetBonus: accountData.maxStakeCountToGetBonus.toNumber(),
          minSwapAmount: accountData.minSwapAmount.toNumber(),
          maxSwapAmount: accountData.maxSwapAmount.toNumber(),
          feeTreasuryRate: accountData.feeTreasuryRate.toNumber(),
          purchaseEnabled: accountData.purchaseEnabled,
          redeemEnabled: accountData.redeemEnabled,
          initialLxrAllocationVault: accountData.initialLxrAllocationVault.toNumber(),
        }

        setConfigData(configDataResult)

        await fetchStakeAccountInfo(accountData.stakeAccount)

        try {
          // LXR Treasury Vault balance
          const treasuryAccountInfo = await program.provider.connection.getAccountInfo(accountData.lxrTreasuryVault)
          if (treasuryAccountInfo && treasuryAccountInfo.data.length >= 64) {
            const amount = treasuryAccountInfo.data.readBigUInt64LE(64)
            setLxrTreasuryBalance(Number(amount))
          } else {
            setLxrTreasuryBalance(0)
          }

          // LXR Reward Vault balance
          const rewardAccountInfo = await program.provider.connection.getAccountInfo(accountData.lxrRewardVault)
          if (rewardAccountInfo && rewardAccountInfo.data.length >= 64) {
            const amount = rewardAccountInfo.data.readBigUInt64LE(64)
            setLxrRewardBalance(Number(amount))
          } else {
            setLxrRewardBalance(0)
          }

          // SOL Treasury Vault balance (WSOL token account)
          const solTreasuryAccountInfo = await program.provider.connection.getAccountInfo(accountData.solTreasuryVault)
          if (solTreasuryAccountInfo && solTreasuryAccountInfo.data.length >= 64) {
            const amount = solTreasuryAccountInfo.data.readBigUInt64LE(64)
            setSolTreasuryBalance(Number(amount))
          } else {
            setSolTreasuryBalance(0)
          }
        } catch (balanceError) {
          console.error("Failed to fetch vault balances:", balanceError)
          setLxrTreasuryBalance(null)
          setLxrRewardBalance(null)
          setSolTreasuryBalance(null)
        }
      } catch (err) {
        if (err instanceof Error) {
          if (err.message.includes("Account does not exist")) {
            setError(
              `Global configuration account not found at PDA: ${globalConfigPda?.toString()}. The protocol may not be initialized on mainnet yet.`,
            )
          } else if (err.message.includes("owner mismatch")) {
            setError(`Account ownership error: ${err.message}`)
          } else if (err.message.includes("Plugin Closed")) {
            setError("Wallet connection error. Please reconnect your wallet and try again.")
          } else {
            setError(`Failed to load global configuration: ${err.message}`)
          }
        } else {
          setError("Unknown error occurred while loading configuration.")
        }
      } finally {
        setLoading(false)
      }
    }

    const fetchStakeAccountInfo = async (stakeAccountPubkey: PublicKey) => {
      setLoadingStakeInfo(true)
      try {
        const epochInfo = await program.provider.connection.getEpochInfo()
        const activation = await getStakeActivation(program.provider.connection, stakeAccountPubkey, epochInfo.epoch)
        console.log("[v0] Stake State:", activation.state)
        console.log("[v0] Active lamports:", activation.active)
        console.log("[v0] Inactive lamports:", activation.inactive)

        const accountInfo = await program.provider.connection.getParsedAccountInfo(stakeAccountPubkey)

        if (!accountInfo.value) {
          setStakeAccountInfo(null)
          return
        }

        const balance = accountInfo.value.lamports / 1e9
        const parsedData = accountInfo.value.data

        if (parsedData && typeof parsedData === "object" && "parsed" in parsedData) {
          const stakeData = parsedData.parsed

          const activeStake = Number(activation.active) / 1e9
          const inactiveStake = Number(activation.inactive) / 1e9

          setStakeAccountInfo({
            balance,
            state: activation.state || "Unknown",
            delegatedAmount: activeStake,
            activeBalance: activeStake,
            inactiveBalance: inactiveStake,
            activationEpoch: stakeData.info?.stake?.delegation?.activationEpoch || null,
            deactivationEpoch: stakeData.info?.stake?.delegation?.deactivationEpoch || null,
            delegatedVoteAccount: stakeData.info?.stake?.delegation?.voter || null,
            creditsObserved: stakeData.info?.stake?.delegation?.creditsObserved || null,
            rentExemptReserve: stakeData.info?.meta?.rentExemptReserve
              ? Number(stakeData.info.meta.rentExemptReserve) / 1e9
              : 0,
          })
        } else {
          const activeStake = Number(activation.active) / 1e9
          const inactiveStake = Number(activation.inactive) / 1e9

          setStakeAccountInfo({
            balance,
            state: activation.state || "Unknown",
            delegatedAmount: activeStake,
            activeBalance: activeStake,
            inactiveBalance: inactiveStake,
            activationEpoch: null,
            deactivationEpoch: null,
            delegatedVoteAccount: null,
            creditsObserved: null,
            rentExemptReserve: 0,
          })
        }
      } catch (err) {
        console.error("Failed to fetch stake account info:", err)
        setStakeAccountInfo(null)
      } finally {
        setLoadingStakeInfo(false)
      }
    }

    fetchGlobalConfig()
  }, [program, connected, publicKey, wallet])

  const handleDepositLXR = async () => {
    if (!program || !publicKey || !configData || !depositAmount) return

    setDepositing(true)
    try {
      const amount = Number.parseFloat(depositAmount) * 1e9

      const userLxrAta = await getAssociatedTokenAddress(LXR_MINT, publicKey)

      const transferInstruction = createTransferInstruction(
        userLxrAta,
        configData.lxrTreasuryVault,
        publicKey,
        BigInt(Math.floor(amount)),
      )

      const transaction = await program.provider.sendAndConfirm(
        new (await import("@solana/web3.js")).Transaction().add(transferInstruction),
        [],
        { skipPreflight: false },
      )

      console.log("[v0] LXR deposit successful:", transaction)
      setDepositAmount("")

      const treasuryAccountInfo = await program.provider.connection.getAccountInfo(configData.lxrTreasuryVault)
      if (treasuryAccountInfo && treasuryAccountInfo.data.length >= 64) {
        const newAmount = treasuryAccountInfo.data.readBigUInt64LE(64)
        setLxrTreasuryBalance(Number(newAmount))
      }
    } catch (err) {
      console.error("[v0] LXR deposit failed:", err)
      setError(`Failed to deposit LXR: ${err instanceof Error ? err.message : "Unknown error"}`)
    } finally {
      setDepositing(false)
    }
  }

  const formatAmount = (amount: number) => {
    return (amount / 1e9).toLocaleString(undefined, { maximumFractionDigits: 9 })
  }

  const formatLXRAmount = (amount: number) => {
    return (amount / 1e9).toLocaleString(undefined, { maximumFractionDigits: 9 })
  }

  const formatRate = (rate: number) => {
    return `${(rate / 10000).toFixed(2)}%`
  }

  const formatAddress = (address: PublicKey) => {
    return address.toString()
  }

  const copyToClipboard = async (address: string) => {
    try {
      await navigator.clipboard.writeText(address)
      setCopiedAddress(address)
      setTimeout(() => setCopiedAddress(null), 2000)
    } catch (err) {
      console.error("Failed to copy address:", err)
    }
  }

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Global Configuration
          </CardTitle>
          <CardDescription>Connect your wallet to view global configuration</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Global Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading configuration...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Global Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="text-destructive mb-2">{error}</div>
            {error.includes("not found") && (
              <div className="text-sm text-muted-foreground">
                The global configuration account needs to be initialized by the program admin.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!configData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Global Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">No configuration data available</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Global Configuration
          </CardTitle>
          <CardDescription>Current protocol configuration and settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="flex items-center gap-2 font-semibold mb-3">
              <Shield className="h-4 w-4" />
              Admin & Core Accounts
            </h3>
            <div className="grid gap-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Admin</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Address which can update configuration</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex items-center gap-2">
                  <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                    {formatAddress(configData.admin)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(formatAddress(configData.admin))}
                    className="h-6 w-6 p-0"
                  >
                    {copiedAddress === formatAddress(configData.admin) ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Stake Account</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Global stake account where all SOL will be delegated to validator</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex items-center gap-2">
                  <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                    {formatAddress(configData.stakeAccount)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(formatAddress(configData.stakeAccount))}
                    className="h-6 w-6 p-0"
                  >
                    {copiedAddress === formatAddress(configData.stakeAccount) ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Vote Account</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Validator vote account current is helius</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex items-center gap-2">
                  <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                    {formatAddress(configData.voteAccount)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(formatAddress(configData.voteAccount))}
                    className="h-6 w-6 p-0"
                  >
                    {copiedAddress === formatAddress(configData.voteAccount) ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Stake Info</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Stores data regarding global staking info</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex items-center gap-2">
                  <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                    {formatAddress(configData.stakeInfo)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(formatAddress(configData.stakeInfo))}
                    className="h-6 w-6 p-0"
                  >
                    {copiedAddress === formatAddress(configData.stakeInfo) ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="flex items-center gap-2 font-semibold mb-3">
              <Wallet className="h-4 w-4" />
              Treasury Vaults
            </h3>
            <div className="grid gap-3">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Stake Account</span>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Global stake account where all SOL will be delegated to validator</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                      {formatAddress(configData.stakeAccount)}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(formatAddress(configData.stakeAccount))}
                      className="h-6 w-6 p-0"
                    >
                      {copiedAddress === formatAddress(configData.stakeAccount) ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
                {loadingStakeInfo ? (
                  <div className="pl-4 text-xs text-muted-foreground flex items-center gap-2">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Loading stake details...
                  </div>
                ) : stakeAccountInfo ? (
                  <div className="pl-4 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Balance:</span>
                      <span className="font-mono">{stakeAccountInfo.balance.toFixed(9)} SOL</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Active Stake:</span>
                      <span className="font-mono text-green-400">{stakeAccountInfo.activeBalance.toFixed(9)} SOL</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Inactive Stake:</span>
                      <span className="font-mono text-orange-400">
                        {stakeAccountInfo.inactiveBalance.toFixed(9)} SOL
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">State:</span>
                      <Badge
                        variant={stakeAccountInfo.state === "Delegated" ? "default" : "secondary"}
                        className="h-4 text-xs"
                      >
                        {stakeAccountInfo.state}
                      </Badge>
                    </div>
                    {stakeAccountInfo.state === "Delegated" && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Delegated Amount:</span>
                          <span className="font-mono">{stakeAccountInfo.delegatedAmount.toFixed(9)} SOL</span>
                        </div>
                        {stakeAccountInfo.delegatedVoteAccount && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Delegated To:</span>
                            <code className="text-xs bg-muted px-1 rounded font-mono">
                              {stakeAccountInfo.delegatedVoteAccount.slice(0, 8)}...
                              {stakeAccountInfo.delegatedVoteAccount.slice(-8)}
                            </code>
                          </div>
                        )}
                        {stakeAccountInfo.activationEpoch !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Activation Epoch:</span>
                            <span className="font-mono">{stakeAccountInfo.activationEpoch}</span>
                          </div>
                        )}
                        {stakeAccountInfo.deactivationEpoch !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Deactivation Epoch:</span>
                            <span className="font-mono">{stakeAccountInfo.deactivationEpoch}</span>
                          </div>
                        )}
                        {stakeAccountInfo.creditsObserved !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Credits Observed:</span>
                            <span className="font-mono">{stakeAccountInfo.creditsObserved.toLocaleString()}</span>
                          </div>
                        )}
                      </>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Rent Exempt Reserve:</span>
                      <span className="font-mono">{stakeAccountInfo.rentExemptReserve.toFixed(9)} SOL</span>
                    </div>
                  </div>
                ) : (
                  <div className="pl-4 text-xs text-muted-foreground">Stake account details unavailable</div>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">LXR Treasury Vault</span>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Vault used to send LXR to user when user purchase LXR via SOL</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                      {formatAddress(configData.lxrTreasuryVault)}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(formatAddress(configData.lxrTreasuryVault))}
                      className="h-6 w-6 p-0"
                    >
                      {copiedAddress === formatAddress(configData.lxrTreasuryVault) ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center pl-4">
                  <span className="text-xs text-muted-foreground">Current Balance:</span>
                  <span className="text-xs font-mono">
                    {lxrTreasuryBalance !== null ? `${formatLXRAmount(lxrTreasuryBalance)} LXR` : "Loading..."}
                  </span>
                </div>
                <div className="flex gap-2 pl-4">
                  <Input
                    type="number"
                    placeholder="Amount to deposit"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="h-8 text-xs"
                    step="0.000000001"
                    min="0"
                  />
                  <Button
                    size="sm"
                    onClick={handleDepositLXR}
                    disabled={!depositAmount || depositing || !connected}
                    className="h-8"
                  >
                    {depositing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
                    Deposit
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">LXR Reward Vault</span>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>After buyback, LXR sent to this vault</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                      {formatAddress(configData.lxrRewardVault)}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(formatAddress(configData.lxrRewardVault))}
                      className="h-6 w-6 p-0"
                    >
                      {copiedAddress === formatAddress(configData.lxrRewardVault) ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center pl-4">
                  <span className="text-xs text-muted-foreground">Current Balance:</span>
                  <span className="text-xs font-mono">
                    {lxrRewardBalance !== null ? `${formatLXRAmount(lxrRewardBalance)} LXR` : "Loading..."}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">SOL Treasury Vault</span>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>In buyback some % of SOL transferred to this vault</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                      {formatAddress(configData.solTreasuryVault)}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(formatAddress(configData.solTreasuryVault))}
                      className="h-6 w-6 p-0"
                    >
                      {copiedAddress === formatAddress(configData.solTreasuryVault) ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center pl-4">
                  <span className="text-xs text-muted-foreground">Current Balance:</span>
                  <span className="text-xs font-mono">
                    {solTreasuryBalance !== null ? `${formatAmount(solTreasuryBalance)} SOL` : "Loading..."}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-3">Protocol Parameters</h3>
            <div className="grid gap-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Initial LXR Allocation Vault</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Initial allocation of LXR tokens for the vault</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <span className="text-sm font-mono">{formatLXRAmount(configData.initialLxrAllocationVault)} LXR</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Fee Treasury Rate</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Percentage fee rate for treasury operations (10000 = 1%)</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <span className="text-sm font-mono">{formatRate(configData.feeTreasuryRate)}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Min Swap Amount</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Minimum SOL amount required for swaps</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <span className="text-sm font-mono">{formatAmount(configData.minSwapAmount)} SOL</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Max Swap Amount</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Maximum SOL amount allowed for swaps</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <span className="text-sm font-mono">{formatAmount(configData.maxSwapAmount)} SOL</span>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-3">Protocol Status</h3>
            <div className="flex gap-3">
              <Badge variant={configData.purchaseEnabled ? "default" : "destructive"}>
                Purchase {configData.purchaseEnabled ? "Enabled" : "Disabled"}
              </Badge>
              <Badge variant={configData.redeemEnabled ? "default" : "destructive"}>
                Redeem {configData.redeemEnabled ? "Enabled" : "Disabled"}
              </Badge>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex justify-between items-center text-xs text-muted-foreground">
              <span>PDA Bump: {configData.bump}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}
