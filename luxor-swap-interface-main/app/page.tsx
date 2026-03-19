"use client"

import type React from 'react';
import {
  useEffect,
  useState,
} from 'react';

import Image from 'next/image';
import Link from 'next/link';

import { LoginForm } from '@/components/login-form';
import { ProtocolStats } from '@/components/protocol-stats';
import {
  ToastContainer,
  useToast,
} from '@/components/toast';
import { TokenBalance } from '@/components/token-balance';
import { TransactionHistory } from '@/components/transaction-history';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { UserStats } from '@/components/user-stats';
import { WalletButton } from '@/components/wallet-button';
import idl from '@/lib/luxor_swap_idl.json';
import { addTransaction } from '@/lib/transaction-storage';
import {
  AnchorProvider,
  BN,
  Program,
} from '@coral-xyz/anchor';
import {
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import {
  useConnection,
  useWallet,
} from '@solana/wallet-adapter-react';
import {
  PublicKey,
  SystemProgram,
  SYSVAR_CLOCK_PUBKEY,
  SYSVAR_STAKE_HISTORY_PUBKEY,
} from '@solana/web3.js';

const SOL_MINT = "So11111111111111111111111111111111111111112"
const LXR_MINT = "EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE"
const SLIPPAGE_BPS = 50 // 0.5%

const POOL_STATE = "J7qwfj5wmLNFTN7XYyv1BfQa6xkqo94pohBPPrVEavz7"
const TOKEN_0_VAULT = "Bhdvn1DU6fNyECsaJ4e4tfj6TChwPkk8KckRVDgkSuRN"
const TOKEN_1_VAULT = "ADboLyta1pzGNAb6ZF9x6PZbjEYUaN7LyvVJAZSZsviH"
const STAKE_CONFIG_ID = "StakeConfig11111111111111111111111111111111"

export default function LuxorSwap() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

  const [solAmount, setSolAmount] = useState("1")
  const [lxrAmount, setLxrAmount] = useState("")
  const [isCalculating, setIsCalculating] = useState(false)
  const [isPurchasing, setIsPurchasing] = useState(false)
  const [minimumReceived, setMinimumReceived] = useState<string>("")
  const [raydiumOutput, setRaydiumOutput] = useState<string>("")
  const [stakeCount, setStakeCount] = useState<number>(0)
  const [maxStakeCountForBonus, setMaxStakeCountForBonus] = useState<number>(100)
  const [bonusRate, setBonusRate] = useState<number>(100000) // 10% in 4 decimals
  const [minSwapAmount, setMinSwapAmount] = useState<number>(0.01) // in SOL
  const [maxSwapAmount, setMaxSwapAmount] = useState<number>(1000) // in SOL
  const [solBalance, setSolBalance] = useState<number>(0)
  const [isNewUser, setIsNewUser] = useState<boolean>(false)
  const [treasuryVaultBalance, setTreasuryVaultBalance] = useState<number>(0)
  const [initialLxrAllocation, setInitialLxrAllocation] = useState<number>(0)
  const { connected, wallet } = useWallet()
  const { connection } = useConnection()
  const [showTransactionHistory, setShowTransactionHistory] = useState(false)
  const [showDisclaimer, setShowDisclaimer] = useState(false)
  const { toasts, removeToast, showSuccess, showError } = useToast()

  const fetchGlobalConfig = async () => {
    try {
      const provider = new AnchorProvider(connection, {} as any, {})
      const program = new Program(idl as any, provider)

      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)

      const globalConfig = await program.account.globalConfig.fetch(globalConfigPda)

      setMaxStakeCountForBonus(Number(globalConfig.maxStakeCountToGetBonus) || 100)
      setBonusRate(Number(globalConfig.bonusRate) || 100000)
      setMinSwapAmount(Number(globalConfig.minSwapAmount) / 1e9 || 0.01) // Convert from lamports to SOL
      setMaxSwapAmount(Number(globalConfig.maxSwapAmount) / 1e9 || 1000) // Convert from lamports to SOL
      setInitialLxrAllocation(Number(globalConfig.initialLxrAllocationVault) / 1e9 || 0)
    } catch (error) {
      console.error("Error fetching global config:", error)
      // Keep default values on error
    }
  }

  const fetchTreasuryVaultBalance = async () => {
    try {
      const provider = new AnchorProvider(connection, {} as any, {})
      const program = new Program(idl as any, provider)

      const [luxorVaultPda] = PublicKey.findProgramAddressSync([Buffer.from("luxor_vault")], program.programId)

      const balance = await connection.getTokenAccountBalance(luxorVaultPda)
      setTreasuryVaultBalance(Number(balance.value.amount) / 1e9) // Convert to LXR with 9 decimals
    } catch (error) {
      console.error("Error fetching treasury vault balance:", error)
      setTreasuryVaultBalance(0)
    }
  }

  const fetchStakeCount = async () => {
    try {
      const provider = new AnchorProvider(connection, {} as any, {})
      const program = new Program(idl as any, provider)

      const [stakeInfoPda] = PublicKey.findProgramAddressSync([Buffer.from("stake_info")], program.programId)

      const stakeInfo = await program.account.stakeInfo.fetch(stakeInfoPda)
      setStakeCount(Number(stakeInfo.totalStakeCount) || 0)
    } catch (error) {
      console.error("Error fetching stake count:", error)
      setStakeCount(0)
    }
  }

  const fetchSolBalance = async () => {
    if (!wallet?.adapter.publicKey) {
      setSolBalance(0)
      return
    }

    try {
      const balance = await connection.getBalance(wallet.adapter.publicKey)
      setSolBalance(balance / 1e9) // Convert lamports to SOL
    } catch (error) {
      console.error("Error fetching SOL balance:", error)
      setSolBalance(0)
    }
  }

  const checkIfNewUser = async () => {
    if (!wallet?.adapter.publicKey) {
      setIsNewUser(false)
      return
    }

    try {
      const provider = new AnchorProvider(connection, {} as any, {})
      const program = new Program(idl as any, provider)

      const [userStakeInfoPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("user_stake_info"), wallet.adapter.publicKey.toBuffer()],
        program.programId,
      )

      const userStakeInfo = await program.account.userStakeInfo.fetch(userStakeInfoPda)

      // Check if owner is default pubkey (new user)
      const defaultPubkey = new PublicKey("11111111111111111111111111111111")
      setIsNewUser(userStakeInfo.owner.equals(defaultPubkey))
    } catch (error) {
      // If account doesn't exist, user is new
      setIsNewUser(true)
    }
  }

  const calculateSwapOutput = async (inputAmount: string) => {
    if (!inputAmount || Number.parseFloat(inputAmount) <= 0) {
      setLxrAmount("")
      setMinimumReceived("")
      setRaydiumOutput("")
      return
    }

    const inputAmountNum = Number.parseFloat(inputAmount)
    if (inputAmountNum < minSwapAmount || inputAmountNum > maxSwapAmount) {
      setLxrAmount("")
      setMinimumReceived("")
      setRaydiumOutput("")
      return
    }

    setIsCalculating(true)
    try {
      const amountInSmallestUnits = Math.floor(Number.parseFloat(inputAmount) * 1e9).toString()

      const response = await fetch(
        `https://transaction-v1.raydium.io/compute/swap-base-in?inputMint=${SOL_MINT}&outputMint=${LXR_MINT}&amount=${amountInSmallestUnits}&slippageBps=${SLIPPAGE_BPS}&txVersion=V0`,
      )

      if (!response.ok) {
        throw new Error("Failed to calculate swap")
      }

      const data = await response.json()

      if (data.success && data.data) {
        const raydiumOutputAmount = Number.parseFloat(data.data.outputAmount) / 1e9

        setRaydiumOutput(raydiumOutputAmount.toFixed(6))

        let finalOutputAmount = raydiumOutputAmount

        const qualifiesForBonus = (connected ? isNewUser : true) && stakeCount < maxStakeCountForBonus

        if (qualifiesForBonus) {
          // Apply bonus to new users if eligible
          const bonusMultiplier = 1 + bonusRate / 1000000 // Convert 4-decimal rate to multiplier
          finalOutputAmount = raydiumOutputAmount * bonusMultiplier
        } else {
          // Apply penalty for non-qualifying users based on treasury vault balance
          if (treasuryVaultBalance > 0 && initialLxrAllocation > 0) {
            const penaltyMultiplier = treasuryVaultBalance / initialLxrAllocation
            finalOutputAmount = raydiumOutputAmount * penaltyMultiplier
          }
        }

        // Calculate minimum received with slippage from final amount
        const minReceived = finalOutputAmount * (1 - SLIPPAGE_BPS / 10000)

        setLxrAmount(finalOutputAmount.toFixed(6))
        setMinimumReceived(minReceived.toFixed(8))
      } else {
        setLxrAmount("")
        setMinimumReceived("")
        setRaydiumOutput("")
      }
    } catch (error) {
      console.error("Error calculating swap:", error)
      setLxrAmount("")
      setMinimumReceived("")
      setRaydiumOutput("")
    } finally {
      setIsCalculating(false)
    }
  }

  const handlePurchaseLXR = async () => {
    if (!connected || !wallet?.adapter.publicKey || !solAmount || !lxrAmount) {
      showError("Please connect wallet and enter valid amounts")
      return
    }

    setIsPurchasing(true)
    try {
      const provider = new AnchorProvider(connection, wallet.adapter as any, {})
      const program = new Program(idl as any, provider)

      const lxrToPurchaseAmount = Math.floor(Number.parseFloat(lxrAmount) * 1e9)
      const maxSolAmountValue = Math.floor(Number.parseFloat(solAmount) * 1.1 * 1e9)

      const lxrToPurchase = new BN(lxrToPurchaseAmount.toString())
      const maxSolAmount = new BN(maxSolAmountValue.toString())

      // Derive PDAs
      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)

      const [userStakeInfoPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("user_stake_info"), wallet.adapter.publicKey.toBuffer()],
        program.programId,
      )

      const [authorityPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("stake_and_treasury_auth")],
        program.programId,
      )

      // Fetch global config to get required addresses
      const globalConfig = await program.account.globalConfig.fetch(globalConfigPda)

      // Get user's LXR ATA
      const ownerLxrToken = getAssociatedTokenAddressSync(
        new PublicKey(LXR_MINT),
        wallet.adapter.publicKey,
        false,
        TOKEN_PROGRAM_ID,
      )

      // Build purchase instruction
      const tx = await program.methods
        .purchase(lxrToPurchase, maxSolAmount)
        .accounts({
          owner: wallet.adapter.publicKey,
          globalConfig: globalConfigPda,
          luxorVault: globalConfig.lxrTreasuryVault,
          userStakeInfo: userStakeInfoPda,
          stakeInfo: globalConfig.stakeInfo,
          authority: authorityPda,
          luxorMint: new PublicKey(LXR_MINT),
          ownerLxrToken: ownerLxrToken,
          stakePda: globalConfig.stakeAccount,
          voteAccount: globalConfig.voteAccount,
          stakeProgram: new PublicKey("Stake11111111111111111111111111111111111111"),
          clock: SYSVAR_CLOCK_PUBKEY,
          stakeHistory: SYSVAR_STAKE_HISTORY_PUBKEY,
          stakeConfig: new PublicKey(STAKE_CONFIG_ID),
          poolState: new PublicKey(POOL_STATE),
          token0Vault: new PublicKey(TOKEN_0_VAULT),
          token1Vault: new PublicKey(TOKEN_1_VAULT),
          tokenProgram: TOKEN_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .transaction()

      // Send and confirm transaction
      const signature = await wallet.adapter.sendTransaction(tx, connection)

      showSuccess("Transaction sent! Confirming...")

      const confirmation = await connection.confirmTransaction(signature, "confirmed")

      if (confirmation.value.err) {
        throw new Error("Transaction failed")
      }

      // Store transaction in local storage
      addTransaction({
        signature,
        type: "purchase",
        amount: Number.parseFloat(solAmount),
        token: "SOL",
        receivedAmount: Number.parseFloat(lxrAmount),
        receivedToken: "LXR",
        timestamp: Date.now(),
        status: "success",
        walletAddress: wallet.adapter.publicKey.toString(),
      })

      showSuccess(`Successfully purchased ${lxrAmount} LXR with ${solAmount} SOL!`)

      // Reset form and refresh data
      setSolAmount("1")
      setLxrAmount("")
      setMinimumReceived("")
      setRaydiumOutput("")
      fetchStakeCount()
      fetchSolBalance()
    } catch (error: any) {
      console.error("Error purchasing LXR:", error)

      // Store failed transaction
      if (wallet?.adapter.publicKey) {
        addTransaction({
          signature: "",
          type: "purchase",
          amount: Number.parseFloat(solAmount),
          token: "SOL",
          receivedAmount: Number.parseFloat(lxrAmount || "0"),
          receivedToken: "LXR",
          timestamp: Date.now(),
          status: "failed",
          walletAddress: wallet.adapter.publicKey.toString(),
        })
      }

      showError(`Failed to purchase LXR: ${error.message || "Unknown error"}`)
    } finally {
      setIsPurchasing(false)
    }
  }

  useEffect(() => {
    const isPasswordDisabled = process.env.NEXT_PUBLIC_DISABLE_PASSWORD_PROTECTION === "true"
    const storedAuth = localStorage.getItem("luxor-authenticated")

    if (isPasswordDisabled || storedAuth === "true") {
      setIsAuthenticated(true)
    }
    setIsCheckingAuth(false)
  }, [])

  const handleLogin = (success: boolean) => {
    if (success) {
      setIsAuthenticated(true)
      localStorage.setItem("luxor-authenticated", "true")
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchGlobalConfig()
      fetchStakeCount()
      fetchTreasuryVaultBalance()
      if (connected) {
        fetchSolBalance()
        checkIfNewUser()
      }
    }
  }, [isAuthenticated, connected])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (isAuthenticated) {
        calculateSwapOutput(solAmount)
      }
    }, 500) // 500ms debounce

    return () => clearTimeout(timeoutId)
  }, [solAmount, isAuthenticated])

  useEffect(() => {
    if (
      isAuthenticated &&
      solAmount &&
      maxStakeCountForBonus &&
      bonusRate &&
      treasuryVaultBalance &&
      initialLxrAllocation
    ) {
      calculateSwapOutput(solAmount)
    }
  }, [
    isAuthenticated,
    maxStakeCountForBonus,
    bonusRate,
    minSwapAmount,
    maxSwapAmount,
    solAmount,
    treasuryVaultBalance,
    initialLxrAllocation,
  ])

  const handleSolAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setSolAmount(value)
    }
  }

  const setQuickAmount = (percentage: number) => {
    if (percentage === 100) {
      const maxAmount = Math.max(0, solBalance - 0.001)
      setSolAmount(maxAmount > 0 ? maxAmount.toFixed(6) : "0")
    }
  }

  const getBonusPercentage = () => {
    return Math.round(bonusRate / 10000) // Convert 4-decimal to percentage
  }

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginForm onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-20 w-32 h-32 border-2 border-primary rotate-45 animate-pulse-glow"></div>
        <div className="absolute top-40 right-32 w-24 h-24 border-2 border-secondary rotate-12 animate-pulse-glow animation-delay-1000"></div>
        <div className="absolute bottom-32 left-1/3 w-40 h-40 border-2 border-accent rotate-[30deg] animate-pulse-glow animation-delay-2000"></div>
        <div className="absolute top-1/2 right-1/4 w-28 h-28 border-2 border-primary rotate-[60deg] animate-pulse-glow animation-delay-3000"></div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-card/20"></div>

      <div className="relative z-10 flex-1 flex flex-col lg:flex-row min-h-screen animate-fade-in">
        <div className="lg:hidden flex justify-end items-center space-x-3 p-3 animate-pulse-glow">
          <WalletButton />
          {connected && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTransactionHistory(true)}
              className="h-10 px-3 border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50 glow-orange bg-transparent"
            >
              History
            </Button>
          )}
        </div>

        <div className="w-full lg:w-1/2 flex items-start justify-center p-4 lg:p-8 lg:pt-16">
          <div className="w-full max-w-md animate-slide-up">
            <Card className="p-8 bg-card/90 border-border glow-orange backdrop-blur-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"></div>

              <div className="relative space-y-4">
                <div className="p-4 bg-muted/30 rounded-xl border border-border/30 backdrop-blur-sm">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-medium text-muted-foreground">From</span>
                    <div className="flex items-center space-x-2">
                      <TokenBalance tokenType="SOL" showLabel={false} className="text-xs text-muted-foreground" />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setQuickAmount(100)}
                        className="h-6 px-2 text-xs text-muted-foreground hover:text-primary"
                      >
                        Max
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2 bg-muted/50 rounded-lg px-3 py-2">
                      <Image src="/icons/sol-token.png" alt="SOL" width={24} height={24} className="rounded-full" />
                      <span className="font-medium text-sm">SOL</span>
                    </div>
                    <div className="flex-1 text-right">
                      <input
                        type="text"
                        placeholder="0.0"
                        value={solAmount}
                        onChange={handleSolAmountChange}
                        className="w-full bg-transparent text-2xl font-bold outline-none placeholder:text-muted-foreground/50 text-right"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-center -my-2 relative z-10">
                  <div className="w-10 h-10 bg-muted/80 rounded-full flex items-center justify-center border border-border/50 backdrop-blur-sm">
                    <svg
                      className="w-5 h-5 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                      />
                    </svg>
                  </div>
                </div>

                <div className="p-4 bg-muted/30 rounded-xl border border-border/30 backdrop-blur-sm">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-medium text-muted-foreground">To</span>
                    <div className="flex items-center space-x-2">
                      <TokenBalance tokenType="LXR" showLabel={false} className="text-xs text-muted-foreground" />
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2 bg-muted/50 rounded-lg px-3 py-2">
                      <Image src="/icons/luxor-logo.png" alt="LXR" width={24} height={24} className="rounded-full" />
                      <span className="font-medium text-sm">LXR</span>
                    </div>
                    <div className="flex-1 text-right">
                      <div className="text-2xl font-bold text-right">{isCalculating ? "..." : lxrAmount || "0.0"}</div>
                    </div>
                  </div>
                </div>

                {lxrAmount && solAmount && (
                  <div className="p-4 bg-muted/20 rounded-xl border border-border/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">
                          1 SOL ≈{" "}
                          {lxrAmount && solAmount
                            ? (Number.parseFloat(lxrAmount) / Number.parseFloat(solAmount)).toFixed(6)
                            : "0"}{" "}
                          LXR
                        </span>
                      </div>
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Raydium Pool Output</span>
                      <span className="text-sm font-medium">{raydiumOutput} LXR</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Final Received</span>
                      <div className="text-right">
                        <span className="text-sm font-medium">{lxrAmount} LXR</span>
                        {(connected ? isNewUser : true) && stakeCount < maxStakeCountForBonus ? (
                          <div className="text-xs text-green-500 font-medium">
                            +{getBonusPercentage()}% Early User Bonus {!connected && "(new users only)"}
                          </div>
                        ) : (
                          connected && (
                            <div className="text-xs text-orange-500 font-medium">
                              Price of LXR is{" "}
                              {treasuryVaultBalance > 0 && initialLxrAllocation > 0
                                ? (initialLxrAllocation / treasuryVaultBalance).toFixed(3)
                                : "N/A"}
                              X as of raydium
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {solAmount &&
                  (Number.parseFloat(solAmount) < minSwapAmount || Number.parseFloat(solAmount) > maxSwapAmount) && (
                    <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-sm text-destructive">
                        Swap amount must be between {minSwapAmount} SOL and {maxSwapAmount} SOL
                      </p>
                    </div>
                  )}

                {connected ? (
                  <Button
                    className="w-full h-12 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white font-semibold text-lg glow-orange-intense"
                    disabled={
                      !solAmount ||
                      !lxrAmount ||
                      isCalculating ||
                      isPurchasing ||
                      (solAmount &&
                        (Number.parseFloat(solAmount) < minSwapAmount || Number.parseFloat(solAmount) > maxSwapAmount))
                    }
                    onClick={handlePurchaseLXR}
                  >
                    {isPurchasing ? "Purchasing..." : isCalculating ? "Calculating..." : "Purchase LXR"}
                  </Button>
                ) : (
                  <div className="lg:hidden">
                    <WalletButton className="w-full h-12 text-lg" />
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        <div className="w-full lg:w-1/2 p-4 lg:p-8">
          <div className="space-y-8 animate-slide-up animation-delay-200">
            <div className="hidden lg:flex justify-end">
              <div className="animate-pulse-glow">
                <div className="flex items-center space-x-3">
                  <WalletButton />
                  {connected && (
                    <Button
                      variant="outline"
                      onClick={() => setShowTransactionHistory(true)}
                      className="h-10 px-4 border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50 glow-orange bg-transparent"
                    >
                      Transaction History
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="animate-slide-up animation-delay-300">
              <Card className="p-5 bg-card/80 border-border glow-orange backdrop-blur-sm">
                <div className="space-y-3">
                  <div className="w-16 h-px bg-gradient-to-r from-primary to-transparent mb-4" />

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Luxor is a next-generation project. Featuring a unique staking mechanism that rewards long-term investors while giving you full control. By combining active staking with a fixed token supply, Luxor establishes a strongly deflationary model that grows stronger with every staked SOL.
                  </p>

                  <p className="text-sm leading-relaxed font-medium text-foreground/90 pt-1">
                    Be part of the deflationary revolution. Swap SOL for LXR and start staking with full control and complete transparency.
                  </p>
                </div>
              </Card>
            </div>

            <div className="animate-slide-up animation-delay-400">
              <ProtocolStats showSuccess={showSuccess} showError={showError} />
            </div>

            <div className="animate-slide-up animation-delay-600">
              <UserStats />
            </div>

            <div className="animate-slide-up animation-delay-800">
              <Card className="p-5 bg-card/80 border-border glow-orange backdrop-blur-sm">
                <div className="space-y-4">
                  <div className="w-16 h-px bg-gradient-to-r from-primary to-transparent mb-4" />

                  <h3 className="text-base font-semibold text-foreground">How Luxor Works</h3>

                  <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                    <p>
                      Users exchange SOL for LXR tokens, which automatically participate in the staking process. The rewards
                      generated through Solana staking are used to buy back LXR from the market and distribute them to
                      holders.
                    </p>

                    <p>
                      As these buybacks continuously reduce the circulating supply, a strong deflationary effect is created —
                      increasing the value of LXR over time and rewarding long-term stakers.
                    </p>

                    <p className="font-medium text-foreground/90">
                      All processes are fully transparent, verifiable, and visible on-chain.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Button
                      variant="outline"
                      asChild
                      className="flex-1 h-10 border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50 glow-orange bg-transparent"
                    >
                      <Link href="https://github.com/Luxor-Foundation/luxor-swap" target="_blank" rel="noopener noreferrer">
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                        </svg>
                        GitHub Repository
                      </Link>
                    </Button>

                    <Button
                      variant="outline"
                      asChild
                      className="flex-1 h-10 border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50 glow-orange bg-transparent"
                    >
                      <Link
                        href="https://solscan.io/account/LuxnEkqEwYi9VGxGd5oyc7ddHHYCEhnq42ZrGeYfzgg#programVerification"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        Verified Smart Contract
                      </Link>
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            <div className="animate-slide-up animation-delay-1000">
              <Card className="p-5 bg-card/80 border-border glow-orange backdrop-blur-sm">
                <div className="space-y-3">
                  <div className="w-16 h-px bg-gradient-to-r from-primary to-transparent mb-4" />

                  <h3 className="text-base font-semibold text-foreground">Security &amp; Transparency</h3>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Luxor relies on publicly accessible smart contracts. Every transaction, buyback, and distribution can be
                    viewed directly on Solscan or SolanaFM. The code is fully open-source and can be reviewed by anyone at
                    any time.
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <TransactionHistory isOpen={showTransactionHistory} onClose={() => setShowTransactionHistory(false)} />
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <Dialog open={showDisclaimer} onOpenChange={setShowDisclaimer}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Disclaimer</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              The information provided on this website does not constitute investment advice, financial advice, trading
              advice, or any other type of advice and should not be treated as such. The content, including but not
              limited to token descriptions, mechanisms, or future plans, is for informational purposes only and does
              not represent a binding promise or offer.
            </p>
            <p>
              Participation in staking or interaction with any blockchain-based components involves significant risk. By
              using this platform or interacting with the smart contracts, you acknowledge and accept that:
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>You may lose part or all of your investment.</li>
              <li>The token has no guaranteed value or return.</li>
              <li>No liability is assumed for potential damages, losses, or incorrect information.</li>
              <li>All users act independently and at their own risk.</li>
            </ul>
            <p>
              We do not guarantee the accuracy, completeness, or timeliness of any information provided. Past
              performance is not indicative of future results. The protocol may change at any time without prior notice.
            </p>
            <p>
              Please consult with a qualified financial advisor before making investment decisions. Use of this website
              and its features is at your own discretion and responsibility.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <footer className="relative z-10 border-t border-border/20 bg-card/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-4 mb-4">
            {/* Left: Social Links */}
            <div className="flex flex-col sm:flex-row items-center lg:items-start lg:justify-start space-y-2 sm:space-y-0 sm:space-x-4">
              <Link
                href="https://x.com/LuxorFoundation"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span>X (formerly Twitter)</span>
              </Link>
              <Link
                href="https://t.me/luxorportal"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.5 1.201-.82 1.23-.697.064-1.226-.461-1.901-.903-1.056-.693-1.653-1.124-2.678-1.8-1.185-.781-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.139-5.062 3.345-.479.329-.913.489-1.302.481-.428-.008-1.252-.241-1.865-.44-.752-.244-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.831-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635.099-.002.321.023.465.14.121.099.155.232.171.325.016.093.036.305.02.469z" />
                </svg>
                <span>Telegram</span>
              </Link>
            </div>

            {/* Center: Resources */}
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-4">
              <Link
                href="/luxor-whitepaper.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                Whitepaper
              </Link>
              <Link
                href="https://github.com/Luxor-Foundation"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                <span>GitHub</span>
              </Link>
              <Link
                href="https://solscan.io/account/LuxnEkqEwYi9VGxGd5oyc7ddHHYCEhnq42ZrGeYfzgg#programVerification"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"
              >
                Luxor Swap Solscan
              </Link>
              <Link
                href="https://solscan.io/account/6BtsN2jo6ijrwCUnMPzXcB8G4hYpASgpHaKWQmHbubV9"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"
              >
                LP Locker Solscan
              </Link>
            </div>

            {/* Right: Legal */}
            <div className="flex flex-col sm:flex-row items-center lg:items-end lg:justify-end space-y-2 sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => setShowDisclaimer(true)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                Disclaimer
              </button>
              <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Privacy Policy
              </Link>
              <Link href="/imprint" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Imprint
              </Link>
            </div>
          </div>

          {/* Bottom: Copyright */}
          <div className="text-center pt-4 border-t border-border/10">
            <span className="text-xs text-muted-foreground">© 2025 LXR Network. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
