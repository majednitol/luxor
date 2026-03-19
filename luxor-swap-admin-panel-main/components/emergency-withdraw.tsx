"use client"

import { useState } from "react"
import { useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { getAssociatedTokenAddressSync, TOKEN_PROGRAM_ID } from "@solana/spl-token"
import { BN } from "@coral-xyz/anchor"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { AlertTriangle, Shield, DollarSign, Coins, Pause, Download } from "lucide-react"
import { useProgram } from "./program-provider"
import { toast } from "@/hooks/use-toast"

const EMERGENCY_OPERATIONS = [
  {
    param: 0,
    title: "Withdraw LXR from Vault",
    description: "Withdraw all LXR tokens from treasury or reward vault to admin wallet",
    icon: Coins,
    color: "text-orange-500",
    requiresValue: false,
    warning: "This will drain the selected LXR vault completely",
  },
  {
    param: 1,
    title: "Withdraw SOL Treasury",
    description: "Withdraw all WSOL from SOL treasury vault to admin wallet",
    icon: DollarSign,
    color: "text-yellow-500",
    requiresValue: false,
    warning: "This will empty the SOL treasury vault",
  },
  {
    param: 2,
    title: "Withdraw Admin LXR Rewards",
    description: "Withdraw LXR rewards from admin stake info (blacklisted SOL rewards)",
    icon: Shield,
    color: "text-blue-500",
    requiresValue: false,
    warning: "This withdraws accumulated rewards from blacklisted users",
  },
  {
    param: 3,
    title: "Deactivate Stake",
    description: "Deactivate delegated stake from stake account (begins cooldown period)",
    icon: Pause,
    color: "text-red-500",
    requiresValue: false,
    warning: "This begins stake deactivation - cannot be reversed immediately",
  },
  {
    param: 4,
    title: "Withdraw Staked SOL",
    description: "Withdraw SOL from stake account after deactivation cooldown",
    icon: Download,
    color: "text-purple-500",
    requiresValue: true,
    warning: "Only works after stake deactivation cooldown period",
  },
]

export function EmergencyWithdraw() {
  const { publicKey } = useWallet()
  const { program } = useProgram()
  const [selectedOperation, setSelectedOperation] = useState<number | null>(null)
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [vaultSelection, setVaultSelection] = useState<"treasury" | "reward">("treasury")
  const [isLoading, setIsLoading] = useState(false)
  const [confirmationText, setConfirmationText] = useState("")

  const handleEmergencyWithdraw = async (param: number) => {
    if (!program || !publicKey) {
      toast({
        title: "Error",
        description: "Wallet not connected or program not initialized",
        variant: "destructive",
      })
      return
    }

    // Require confirmation for all operations
    if (confirmationText !== "EMERGENCY") {
      toast({
        title: "Confirmation Required",
        description: "Type 'EMERGENCY' to confirm this dangerous operation",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      console.log(`[v0] Starting emergency withdraw with param: ${param}`)

      // Derive required PDAs
      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)

      const [authorityPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("stake_and_treasury_auth")],
        program.programId,
      )

      const [adminStakeInfoPda] = PublicKey.findProgramAddressSync([Buffer.from("admin_stake_info")], program.programId)

      // Fetch global config to get vault addresses
      const globalConfig = await program.account.globalConfig.fetch(globalConfigPda)

      // Determine which LXR vault to use for param 0
      const luxorVaultAny =
        param === 0
          ? vaultSelection === "treasury"
            ? globalConfig.lxrTreasuryVault
            : globalConfig.lxrRewardVault
          : globalConfig.lxrTreasuryVault // Default for other operations

      // Convert withdrawal amount to lamports for param 4
      const valueInLamports =
        param === 4 && withdrawAmount ? new BN(Math.floor(Number.parseFloat(withdrawAmount) * 1e9)) : new BN(0)

      const lxrMint = new PublicKey("EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE")
      const nativeMint = new PublicKey("So11111111111111111111111111111111111111112")

      const ownerLxrToken = getAssociatedTokenAddressSync(lxrMint, publicKey)
      const ownerWsolToken = getAssociatedTokenAddressSync(nativeMint, publicKey)

      console.log(`[v0] Derived PDAs:`)
      console.log(`[v0] Global Config: ${globalConfigPda.toString()}`)
      console.log(`[v0] Authority: ${authorityPda.toString()}`)
      console.log(`[v0] Admin Stake Info: ${adminStakeInfoPda.toString()}`)
      console.log(`[v0] Selected vault: ${luxorVaultAny.toString()}`)
      console.log(`[v0] Owner LXR Token: ${ownerLxrToken.toString()}`)
      console.log(`[v0] Owner WSOL Token: ${ownerWsolToken.toString()}`)

      const tx = await program.methods
        .emergencyWithdraw(param, valueInLamports)
        .accounts({
          owner: publicKey,
          globalConfig: globalConfigPda,
          authority: authorityPda,
          luxorVaultAny: luxorVaultAny,
          luxorRewardVault: globalConfig.lxrRewardVault,
          solTreasuryVault: globalConfig.solTreasuryVault,
          adminStakeInfo: adminStakeInfoPda,
          stakeInfo: globalConfig.stakeInfo,
          luxorMint: lxrMint,
          nativeMint: nativeMint,
          ownerLxrToken: ownerLxrToken,
          ownerWsolToken: ownerWsolToken,
          stakePda: globalConfig.stakeAccount,
          clock: new PublicKey("SysvarC1ock11111111111111111111111111111111"),
          stakeProgram: new PublicKey("Stake11111111111111111111111111111111111111"),
          stakeHistory: new PublicKey("SysvarStakeHistory1111111111111111111111111"),
          systemProgram: new PublicKey("11111111111111111111111111111111"),
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .rpc({ skipPreflight: true })

      console.log(`[v0] Emergency withdraw transaction: ${tx}`)

      toast({
        title: "Emergency Withdraw Successful",
        description: `Operation ${param} completed. Transaction: ${tx.slice(0, 8)}...`,
      })

      // Reset form
      setSelectedOperation(null)
      setConfirmationText("")
      setWithdrawAmount("")
    } catch (error) {
      console.error("[v0] Emergency withdraw error:", error)
      toast({
        title: "Emergency Withdraw Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!publicKey) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Emergency Withdraw
          </CardTitle>
          <CardDescription>Critical admin functions - use with extreme caution</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>Please connect your wallet to access emergency withdraw functions.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Warning Banner */}
      <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800 dark:text-red-200">
          <strong>DANGER:</strong> Emergency withdraw functions are irreversible and can drain protocol funds. Only use
          in genuine emergencies with full understanding of consequences.
        </AlertDescription>
      </Alert>

      {/* Operations Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {EMERGENCY_OPERATIONS.map((operation) => (
          <Card
            key={operation.param}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedOperation === operation.param ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setSelectedOperation(operation.param)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <operation.icon className={`h-5 w-5 ${operation.color}`} />
                <CardTitle className="text-sm">{operation.title}</CardTitle>
              </div>
              <CardDescription className="text-xs">{operation.description}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Badge variant="outline" className="text-xs">
                Param {operation.param}
              </Badge>
              <p className="text-xs text-muted-foreground mt-2">⚠️ {operation.warning}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Selected Operation Details */}
      {selectedOperation !== null && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-red-500" />
              Execute Emergency Operation {selectedOperation}
            </CardTitle>
            <CardDescription>
              {EMERGENCY_OPERATIONS.find((op) => op.param === selectedOperation)?.title}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Vault Selection for Param 0 */}
            {selectedOperation === 0 && (
              <div className="space-y-2">
                <Label>Select LXR Vault</Label>
                <div className="flex gap-2">
                  <Button
                    variant={vaultSelection === "treasury" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setVaultSelection("treasury")}
                  >
                    Treasury Vault
                  </Button>
                  <Button
                    variant={vaultSelection === "reward" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setVaultSelection("reward")}
                  >
                    Reward Vault
                  </Button>
                </div>
              </div>
            )}

            {/* Amount Input for Param 4 */}
            {selectedOperation === 4 && (
              <div className="space-y-2">
                <Label htmlFor="withdraw-amount">Withdrawal Amount (SOL)</Label>
                <Input
                  id="withdraw-amount"
                  type="number"
                  step="0.000000001"
                  placeholder="Enter SOL amount to withdraw"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                />
              </div>
            )}

            <Separator />

            {/* Confirmation */}
            <div className="space-y-2">
              <Label htmlFor="confirmation">Type "EMERGENCY" to confirm this dangerous operation</Label>
              <Input
                id="confirmation"
                placeholder="Type EMERGENCY to confirm"
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => handleEmergencyWithdraw(selectedOperation)}
                disabled={isLoading || confirmationText !== "EMERGENCY"}
                variant="destructive"
                className="flex-1"
              >
                {isLoading ? "Processing..." : "Execute Emergency Withdraw"}
              </Button>
              <Button
                onClick={() => {
                  setSelectedOperation(null)
                  setConfirmationText("")
                  setWithdrawAmount("")
                }}
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
