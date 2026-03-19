"use client"

import { useState } from "react"
import { useProgram } from "./program-provider"
import { useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle, CheckCircle2 } from "lucide-react"
import { BN } from "@coral-xyz/anchor"

interface ManualPurchaseData {
  userAddress: string
  lxrAmount: string
  solAmount: string
}

export function ManualPurchase() {
  const { program } = useProgram()
  const { publicKey: walletPublicKey, connected } = useWallet()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [formData, setFormData] = useState<ManualPurchaseData>({
    userAddress: "",
    lxrAmount: "",
    solAmount: "",
  })

  const handleInputChange = (field: keyof ManualPurchaseData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError(null)
    setSuccess(null)
  }

  const validateForm = (): string | null => {
    if (!formData.userAddress.trim()) return "User address is required"
    if (!formData.lxrAmount.trim()) return "LXR amount is required"
    if (!formData.solAmount.trim()) return "SOL amount is required"

    try {
      new PublicKey(formData.userAddress)
    } catch {
      return "Invalid user address format"
    }

    const lxrAmount = Number.parseFloat(formData.lxrAmount)
    const solAmount = Number.parseFloat(formData.solAmount)

    if (isNaN(lxrAmount) || lxrAmount <= 0) return "LXR amount must be a positive number"
    if (isNaN(solAmount) || solAmount <= 0) return "SOL amount must be a positive number"

    return null
  }

  const handleManualPurchase = async () => {
    if (!connected || !walletPublicKey) {
      setError("Please connect your wallet")
      return
    }

    if (!program) {
      setError("Program not initialized")
      return
    }

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      console.log("[v0] Starting manual purchase transaction...")

      const userPubkey = new PublicKey(formData.userAddress)

      // Convert amounts to base units
      const lxrAmountBN = new BN(Number.parseFloat(formData.lxrAmount) * 1e9) // LXR has 9 decimals
      const solAmountBN = new BN(Number.parseFloat(formData.solAmount) * 1e9) // SOL has 9 decimals (lamports)

      console.log("[v0] User:", userPubkey.toString())
      console.log("[v0] LXR Amount (base units):", lxrAmountBN.toString())
      console.log("[v0] SOL Amount (lamports):", solAmountBN.toString())

      // Derive PDAs
      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)

      const [userStakeInfoPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("user_stake_info"), userPubkey.toBuffer()],
        program.programId,
      )

      const [authorityPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("stake_and_treasury_auth")],
        program.programId,
      )

      console.log("[v0] Global Config PDA:", globalConfigPda.toString())
      console.log("[v0] User Stake Info PDA:", userStakeInfoPda.toString())
      console.log("[v0] Authority PDA:", authorityPda.toString())

      // Fetch global config to get required accounts
      const globalConfig = await program.account.globalConfig.fetch(globalConfigPda)

      console.log("[v0] Stake Account:", globalConfig.stakeAccount.toString())
      console.log("[v0] Vote Account:", globalConfig.voteAccount.toString())
      console.log("[v0] Stake Info:", globalConfig.stakeInfo.toString())

      // Call manual_purchase instruction
      const tx = await program.methods
        .manualPurchase(lxrAmountBN, solAmountBN)
        .accounts({
          owner: walletPublicKey,
          globalConfig: globalConfigPda,
          user: userPubkey,
          userStakeInfo: userStakeInfoPda,
          stakeInfo: globalConfig.stakeInfo,
          authority: authorityPda,
          stakePda: globalConfig.stakeAccount,
          voteAccount: globalConfig.voteAccount,
          stakeProgram: new PublicKey("Stake11111111111111111111111111111111111111"),
          clock: new PublicKey("SysvarC1ock11111111111111111111111111111111"),
          stakeHistory: new PublicKey("SysvarStakeHistory1111111111111111111111111"),
          stakeConfig: new PublicKey("StakeConfig11111111111111111111111111111111"),
          systemProgram: new PublicKey("11111111111111111111111111111111"),
        })
        .rpc()

      console.log("[v0] Manual purchase transaction signature:", tx)

      setSuccess(`Manual purchase successful! Transaction: ${tx.slice(0, 8)}...`)

      // Reset form
      setFormData({
        userAddress: "",
        lxrAmount: "",
        solAmount: "",
      })
    } catch (err: any) {
      console.error("[v0] Manual purchase error:", err)
      setError(err.message || "Failed to execute manual purchase")
    } finally {
      setLoading(false)
    }
  }

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-yellow-500" />
            Manual Purchase
          </CardTitle>
          <CardDescription>Admin-only function to record manual LXR purchases</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Please connect your wallet to access manual purchase functionality.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manual Purchase</CardTitle>
        <CardDescription>
          Record a manual LXR purchase for a user. This bypasses normal pricing and trusts admin inputs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="userAddress">User Address</Label>
            <Input
              id="userAddress"
              placeholder="Enter user's wallet address"
              value={formData.userAddress}
              onChange={(e) => handleInputChange("userAddress", e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lxrAmount">LXR Amount</Label>
            <Input
              id="lxrAmount"
              type="number"
              step="0.000000001"
              placeholder="Enter LXR amount (e.g., 100.5)"
              value={formData.lxrAmount}
              onChange={(e) => handleInputChange("lxrAmount", e.target.value)}
              disabled={loading}
            />
            <p className="text-xs text-muted-foreground">Amount of LXR tokens to credit to the user</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="solAmount">SOL Amount</Label>
            <Input
              id="solAmount"
              type="number"
              step="0.000000001"
              placeholder="Enter SOL amount (e.g., 1.5)"
              value={formData.solAmount}
              onChange={(e) => handleInputChange("solAmount", e.target.value)}
              disabled={loading}
            />
            <p className="text-xs text-muted-foreground">Amount of SOL to transfer and stake on behalf of the user</p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="border-green-200 bg-green-50 text-green-800">
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        <Button onClick={handleManualPurchase} disabled={loading || !program} className="w-full">
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing Manual Purchase...
            </>
          ) : (
            "Execute Manual Purchase"
          )}
        </Button>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Warning:</strong> This function bypasses normal pricing mechanisms. Ensure the LXR and SOL amounts
            reflect an externally agreed settlement.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
