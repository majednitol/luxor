"use client"

import { useState } from "react"
import { useProgram } from "./program-provider"
import { useWallet } from "@solana/wallet-adapter-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Settings, Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { PublicKey } from "@solana/web3.js"
import { BN } from "@coral-xyz/anchor"

type UpdateConfigProps = {}

export function UpdateConfig({}: UpdateConfigProps) {
  const { program } = useProgram()
  const { publicKey: walletPublicKey, connected } = useWallet()

  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Form states for different config updates
  const [newAdmin, setNewAdmin] = useState("")
  const [minSwapAmount, setMinSwapAmount] = useState("")
  const [maxSwapAmount, setMaxSwapAmount] = useState("")
  const [feeRate, setFeeRate] = useState("")
  const [purchaseEnabled, setPurchaseEnabled] = useState(true)
  const [redeemEnabled, setRedeemEnabled] = useState(true)

  const updateConfig = async (param: number, value: number | boolean, newAdminKey?: string) => {
    if (!program || !walletPublicKey || !connected) {
      setError("Wallet not connected or program not initialized")
      return
    }

    try {
      setLoading(`param-${param}`)
      setError(null)
      setSuccess(null)

      console.log("[v0] Updating config param:", param, "value:", value)

      // Derive global config PDA
      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)

      const accounts = {
        owner: walletPublicKey,
        globalConfig: globalConfigPda,
        systemProgram: PublicKey.default,
      }

      let remainingAccounts = []
      const valueToSend = typeof value === "boolean" ? (value ? 1 : 0) : value

      // For admin update (param 0), add new admin to remaining accounts
      if (param === 0 && newAdminKey) {
        try {
          const newAdminPubkey = new PublicKey(newAdminKey)
          remainingAccounts = [{ pubkey: newAdminPubkey, isSigner: false, isWritable: false }]
        } catch (err) {
          throw new Error("Invalid admin public key format")
        }
      }

      console.log("[v0] Calling updateConfig with accounts:", accounts)
      console.log("[v0] Remaining accounts:", remainingAccounts)

      const tx = await program.methods
        .updateConfig(param, new BN(valueToSend))
        .accounts(accounts)
        .remainingAccounts(remainingAccounts)
        .rpc()

      console.log("[v0] Update config transaction:", tx)
      setSuccess(`Configuration updated successfully! Transaction: ${tx.slice(0, 8)}...`)

      // Clear form fields after successful update
      if (param === 0) setNewAdmin("")
      if (param === 1) setMinSwapAmount("")
      if (param === 2) setMaxSwapAmount("")
      if (param === 3) setFeeRate("")
    } catch (err: any) {
      console.error("[v0] Error updating config:", err)
      setError(`Failed to update configuration: ${err.message || err.toString()}`)
    } finally {
      setLoading(null)
    }
  }

  const handleAdminUpdate = () => {
    if (!newAdmin.trim()) {
      setError("Please enter a valid admin public key")
      return
    }
    updateConfig(0, 0, newAdmin.trim())
  }

  const handleMinSwapUpdate = () => {
    const amount = Number.parseFloat(minSwapAmount)
    if (isNaN(amount) || amount < 0) {
      setError("Please enter a valid minimum swap amount")
      return
    }
    // Convert SOL to lamports
    updateConfig(1, Math.floor(amount * 1e9))
  }

  const handleMaxSwapUpdate = () => {
    const amount = Number.parseFloat(maxSwapAmount)
    if (isNaN(amount) || amount < 0) {
      setError("Please enter a valid maximum swap amount")
      return
    }
    // Convert SOL to lamports
    updateConfig(2, Math.floor(amount * 1e9))
  }

  const handleFeeRateUpdate = () => {
    const rate = Number.parseFloat(feeRate)
    if (isNaN(rate) || rate < 0 || rate > 200000) {
      setError("Please enter a valid fee rate (0-200000 basis points, where 10000 = 1%)")
      return
    }
    updateConfig(3, Math.floor(rate))
  }

  const handlePurchaseEnabledToggle = () => {
    updateConfig(4, purchaseEnabled)
  }

  const handleRedeemEnabledToggle = () => {
    updateConfig(5, redeemEnabled)
  }

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Update Configuration
          </CardTitle>
          <CardDescription>Modify protocol configuration parameters</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Please connect your wallet to update configuration settings.</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Update Configuration
          </CardTitle>
          <CardDescription>
            Modify protocol configuration parameters. Only authorized admins can make changes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="border-green-200 bg-green-50 text-green-800">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          {/* Admin Update */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="new-admin">Update Admin</Label>
              <Badge variant="outline">Param 0</Badge>
            </div>
            <div className="flex gap-2">
              <Input
                id="new-admin"
                placeholder="Enter new admin public key"
                value={newAdmin}
                onChange={(e) => setNewAdmin(e.target.value)}
                className="font-mono text-sm"
              />
              <Button onClick={handleAdminUpdate} disabled={loading === "param-0"} size="sm">
                {loading === "param-0" && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Update
              </Button>
            </div>
          </div>

          {/* Min Swap Amount */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="min-swap">Minimum Swap Amount (SOL)</Label>
              <Badge variant="outline">Param 1</Badge>
            </div>
            <div className="flex gap-2">
              <Input
                id="min-swap"
                type="number"
                step="0.001"
                placeholder="Enter minimum swap amount in SOL"
                value={minSwapAmount}
                onChange={(e) => setMinSwapAmount(e.target.value)}
              />
              <Button onClick={handleMinSwapUpdate} disabled={loading === "param-1"} size="sm">
                {loading === "param-1" && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Update
              </Button>
            </div>
          </div>

          {/* Max Swap Amount */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="max-swap">Maximum Swap Amount (SOL)</Label>
              <Badge variant="outline">Param 2</Badge>
            </div>
            <div className="flex gap-2">
              <Input
                id="max-swap"
                type="number"
                step="0.001"
                placeholder="Enter maximum swap amount in SOL"
                value={maxSwapAmount}
                onChange={(e) => setMaxSwapAmount(e.target.value)}
              />
              <Button onClick={handleMaxSwapUpdate} disabled={loading === "param-2"} size="sm">
                {loading === "param-2" && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Update
              </Button>
            </div>
          </div>

          {/* Fee Rate */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="fee-rate">Treasury Fee Rate (Basis Points)</Label>
              <Badge variant="outline">Param 3</Badge>
            </div>
            <div className="flex gap-2">
              <Input
                id="fee-rate"
                type="number"
                placeholder="Enter fee rate (e.g., 10000 = 1%, 200000 = 20%)"
                value={feeRate}
                onChange={(e) => setFeeRate(e.target.value)}
              />
              <Button onClick={handleFeeRateUpdate} disabled={loading === "param-3"} size="sm">
                {loading === "param-3" && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Update
              </Button>
            </div>
          </div>

          {/* Purchase Enabled Toggle */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label htmlFor="purchase-enabled">Purchase Enabled</Label>
                <Badge variant="outline">Param 4</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="purchase-enabled" checked={purchaseEnabled} onCheckedChange={setPurchaseEnabled} />
                <Button onClick={handlePurchaseEnabledToggle} disabled={loading === "param-4"} size="sm">
                  {loading === "param-4" && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Update
                </Button>
              </div>
            </div>
          </div>

          {/* Redeem Enabled Toggle */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label htmlFor="redeem-enabled">Redeem Enabled</Label>
                <Badge variant="outline">Param 5</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="redeem-enabled" checked={redeemEnabled} onCheckedChange={setRedeemEnabled} />
                <Button onClick={handleRedeemEnabledToggle} disabled={loading === "param-5"} size="sm">
                  {loading === "param-5" && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                  Update
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
