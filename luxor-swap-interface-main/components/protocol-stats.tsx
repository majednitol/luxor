"use client"

import { useEffect, useState } from "react"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { PublicKey, Transaction } from "@solana/web3.js"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Program, AnchorProvider } from "@coral-xyz/anchor"
import idl from "@/lib/luxor_swap_idl.json"
import { Info } from "lucide-react"
import { fetchSolPrice, fetchLxrPrice } from "@/lib/prices"
import { TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from "@solana/spl-token"
import { SystemProgram } from "@solana/web3.js"
import { storeTransaction } from "@/lib/transaction-storage"

const STAKE_INFO_SEED = "stake_info"
const USER_STAKE_INFO_SEED = "user_stake_info"
const GLOBAL_CONFIG_SEED = "global_config"
const AUTH_SEED = "stake_and_treasury_auth"
const LXR_MINT = new PublicKey("EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE")

interface StakeInfo {
  bump: number
  totalStakedSol: number
  totalStakeCount: number
  totalSolRewardsAccrued: number
  lastTrackedSolBalance: number
  rewardPerTokenSolStored: number
  totalLuxorRewardsAccrued: number
  totalSolUsedForBuyback: number
  lastUpdateTimestamp: number
  lastBuybackTimestamp: number
  rewardPerTokenLxrStored: number
  totalLxrClaimed: number
  totalLxrForfeited: number
  buybackCount: number
  buybackRequested: boolean
}

interface GlobalConfig {
  maxStakeCountToGetBonus: number
  bonusRate: number
  minSwapAmount: number
  maxSwapAmount: number
  initialLxrAllocationVault: PublicKey | null
  lxrTreasuryVault: PublicKey
}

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

interface ProtocolStatsProps {
  showSuccess: (title: string, message: string) => void
  showError: (title: string, message: string) => void
}

export function ProtocolStats({ showSuccess, showError }: ProtocolStatsProps) {
  const { connection } = useConnection()
  const { wallet, connected, publicKey, signTransaction } = useWallet()
  const [stakeInfo, setStakeInfo] = useState<StakeInfo | null>(null)
  const [globalConfig, setGlobalConfig] = useState<GlobalConfig | null>(null)
  const [userStakeInfo, setUserStakeInfo] = useState<UserStakeInfo | null>(null)
  const [claimableRewards, setClaimableRewards] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [solPrice, setSolPrice] = useState<number | null>(null)
  const [lxrPrice, setLxrPrice] = useState<number | null>(null)
  const [claiming, setClaiming] = useState(false)

  const fetchGlobalConfig = async () => {
    try {
      const dummyWallet = {
        publicKey: PublicKey.default,
        signTransaction: async () => {
          throw new Error("Not implemented")
        },
        signAllTransactions: async () => {
          throw new Error("Not implemented")
        },
      }

      const provider = new AnchorProvider(connection, dummyWallet, {})
      const program = new Program(idl as any, provider)

      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)

      const configData = await program.account.globalConfig.fetch(globalConfigPda)

      console.log("[v0] Treasury Information:")
      console.log("[v0] globalConfig.initialLxrAllocationVault:", configData.initialLxrAllocationVault?.toNumber() || 0)

      // Fetch current LXR treasury balance
      try {
        const treasuryBalance = await connection.getTokenAccountBalance(configData.lxrTreasuryVault)
        const currentBalance = treasuryBalance.value.uiAmount || 0
        console.log("[v0] Current LXR treasury balance:", currentBalance)

        const initialAllocation = configData.initialLxrAllocationVault?.toNumber() || 0
        if (initialAllocation > 0) {
          const ratio = initialAllocation / 1e9 / currentBalance // Convert lamports to tokens
          console.log("[v0] Treasury ratio (initial/current):", ratio.toFixed(6))
          console.log(
            "[v0] Treasury depletion:",
            ((1 - currentBalance / (initialAllocation / 1e9)) * 100).toFixed(2) + "%",
          )
        }
      } catch (error) {
        console.log("[v0] Error fetching treasury balance:", error)
      }

      setGlobalConfig({
        maxStakeCountToGetBonus: configData.maxStakeCountToGetBonus.toNumber(),
        bonusRate: configData.bonusRate.toNumber(),
        minSwapAmount: configData.minSwapAmount.toNumber(),
        maxSwapAmount: configData.maxSwapAmount.toNumber(),
        initialLxrAllocationVault: configData.initialLxrAllocationVault,
        lxrTreasuryVault: configData.lxrTreasuryVault,
      })
    } catch (error) {
      console.error("Error fetching global config:", error)
      // Set default values on error
      setGlobalConfig({
        maxStakeCountToGetBonus: 100,
        bonusRate: 100000, // 10% in 4 decimals
        minSwapAmount: 10000000, // 0.01 SOL in lamports
        maxSwapAmount: 1000000000000, // 1000 SOL in lamports
        initialLxrAllocationVault: null,
        lxrTreasuryVault: PublicKey.default,
      })
    }
  }

  const getBonusPercentage = () => {
    if (!globalConfig) return 10 // fallback
    return Math.round(globalConfig.bonusRate / 10000) // Convert 4-decimal to percentage
  }

  const formatSOL = (lamports: number) => {
    return (lamports / 1e9).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    })
  }

  const formatUSD = (amount: number) => {
    return amount.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
  }

  const formatLXR = (amount: number) => {
    return (amount / 1e9).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    })
  }

  const formatDate = (timestamp: number) => {
    if (timestamp === 0) return "Never"
    return new Date(timestamp * 1000).toLocaleDateString()
  }

  const getStakedSolUsdValue = () => {
    if (!stakeInfo || !solPrice) return null
    const solAmount = stakeInfo.totalStakedSol / 1e9
    return solAmount * solPrice
  }

  const getLxrRewardsUsdValue = () => {
    if (!stakeInfo || !lxrPrice) return null
    const lxrAmount = stakeInfo.totalLuxorRewardsAccrued / 1e9
    return lxrAmount * lxrPrice
  }

  const getClaimableRewardsUsdValue = () => {
    if (!lxrPrice || claimableRewards === 0) return null
    const lxrAmount = claimableRewards / 1e9
    return lxrAmount * lxrPrice
  }

  const fetchUserStakeInfo = async () => {
    if (!connected || !publicKey) {
      setUserStakeInfo(null)
      setClaimableRewards(0)
      return
    }

    try {
      const dummyWallet = {
        publicKey: PublicKey.default,
        signTransaction: async () => {
          throw new Error("Not implemented")
        },
        signAllTransactions: async () => {
          throw new Error("Not implemented")
        },
      }

      const provider = new AnchorProvider(connection, dummyWallet, {})
      const program = new Program(idl as any, provider)

      const [userStakeInfoPda] = PublicKey.findProgramAddressSync(
        [Buffer.from(USER_STAKE_INFO_SEED), publicKey.toBuffer()],
        program.programId,
      )

      const userAccountData = await program.account.userStakeInfo.fetch(userStakeInfoPda)

      const userStakeData: UserStakeInfo = {
        bump: userAccountData.bump,
        owner: userAccountData.owner,
        totalStakedSol: userAccountData.totalStakedSol.toNumber(),
        totalLxrClaimed: userAccountData.totalLxrClaimed.toNumber(),
        totalLxrForfeited: userAccountData.totalLxrForfeited.toNumber(),
        baseLxrHoldings: userAccountData.baseLxrHoldings.toNumber(),
        lxrRewardPerTokenCompleted: userAccountData.lxrRewardPerTokenCompleted.toNumber(),
        lxrRewardsPending: userAccountData.lxrRewardsPending.toNumber(),
        blacklistedSol: userAccountData.blacklistedSol.toNumber(),
      }

      setUserStakeInfo(userStakeData)

      // Calculate claimable rewards using the provided formula
      if (stakeInfo) {
        console.log("[v0] Claimable LXR Rewards Calculation:")
        console.log("[v0] stakeInfo.rewardPerTokenLxrStored:", stakeInfo.rewardPerTokenLxrStored)
        console.log("[v0] userStakeData.lxrRewardPerTokenCompleted:", userStakeData.lxrRewardPerTokenCompleted)

        const lxrRewardsPerTokenPending = stakeInfo.rewardPerTokenLxrStored - userStakeData.lxrRewardPerTokenCompleted
        console.log("[v0] lxrRewardsPerTokenPending:", lxrRewardsPerTokenPending)

        console.log("[v0] userStakeData.lxrRewardsPending:", userStakeData.lxrRewardsPending)
        console.log("[v0] userStakeData.totalStakedSol:", userStakeData.totalStakedSol)

        const pendingFromStake = (lxrRewardsPerTokenPending * userStakeData.totalStakedSol) / 1000000000
        console.log(
          "[v0] pendingFromStake calculation:",
          `(${lxrRewardsPerTokenPending} * ${userStakeData.totalStakedSol}) / 1000000000 = ${pendingFromStake}`,
        )

        const claimableAmount = userStakeData.lxrRewardsPending + pendingFromStake
        console.log(
          "[v0] Final claimableAmount:",
          `${userStakeData.lxrRewardsPending} + ${pendingFromStake} = ${claimableAmount}`,
        )
        console.log("[v0] Claimable LXR (formatted):", formatLXR(claimableAmount))

        setClaimableRewards(claimableAmount)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)

      // Check if this is a new user (account doesn't exist) - this is expected and not an error
      if (errorMessage.includes("Account does not exist") || errorMessage.includes("has no data")) {
        // For new users, silently set default values without logging error
        setUserStakeInfo(null)
        setClaimableRewards(0)
      } else {
        // Only log actual unexpected errors
        console.error("Error fetching user stake info:", error)
        setUserStakeInfo(null)
        setClaimableRewards(0)
      }
    }
  }

  const handleClaimRewards = async () => {
    if (!connected || !publicKey || !signTransaction || claimableRewards === 0) {
      return
    }

    try {
      setClaiming(true)

      const provider = new AnchorProvider(
        connection,
        { publicKey, signTransaction, signAllTransactions: async (txs) => txs },
        {},
      )
      const program = new Program(idl as any, provider)

      // Derive PDAs
      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from(GLOBAL_CONFIG_SEED)], program.programId)
      const [userStakeInfoPda] = PublicKey.findProgramAddressSync(
        [Buffer.from(USER_STAKE_INFO_SEED), publicKey.toBuffer()],
        program.programId,
      )
      const [authorityPda] = PublicKey.findProgramAddressSync([Buffer.from(AUTH_SEED)], program.programId)
      const [stakeInfoPda] = PublicKey.findProgramAddressSync([Buffer.from(STAKE_INFO_SEED)], program.programId)

      // Get global config to fetch vault addresses
      const globalConfigData = await program.account.globalConfig.fetch(globalConfigPda)

      // Get user's LXR ATA
      const ownerLxrToken = getAssociatedTokenAddressSync(LXR_MINT, publicKey, false, TOKEN_PROGRAM_ID)

      // Build redeem instruction
      const redeemIx = await program.methods
        .redeem()
        .accounts({
          owner: publicKey,
          globalConfig: globalConfigPda,
          userStakeInfo: userStakeInfoPda,
          authority: authorityPda,
          stakeInfo: stakeInfoPda,
          luxorVault: globalConfigData.lxrTreasuryVault,
          luxorRewardVault: globalConfigData.lxrRewardVault,
          luxorMint: LXR_MINT,
          ownerLxrToken: ownerLxrToken,
          tokenProgram: TOKEN_PROGRAM_ID,
          associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
          systemProgram: SystemProgram.programId,
        })
        .instruction()

      // Create and send transaction
      const transaction = new Transaction().add(redeemIx)
      const { blockhash } = await connection.getLatestBlockhash()
      transaction.recentBlockhash = blockhash
      transaction.feePayer = publicKey

      const signedTransaction = await signTransaction(transaction)
      const txSignature = await connection.sendRawTransaction(signedTransaction.serialize())

      // Confirm transaction
      await connection.confirmTransaction(txSignature, "confirmed")

      storeTransaction(publicKey.toString(), {
        type: "claim",
        amount: (claimableRewards / 1e9).toFixed(6),
        token: "LXR",
        status: "success",
        signature: txSignature,
      })

      showSuccess(
        "Rewards Claimed Successfully!",
        `${(claimableRewards / 1e9).toFixed(6)} LXR has been claimed to your wallet.`,
      )

      // Refresh data
      await fetchUserStakeInfo()
    } catch (error) {
      console.error("Error claiming rewards:", error)

      if (publicKey) {
        storeTransaction(publicKey.toString(), {
          type: "claim",
          amount: (claimableRewards / 1e9).toFixed(6),
          token: "LXR",
          status: "failed",
        })
      }

      showError("Claim Failed", error instanceof Error ? error.message : "Failed to claim rewards. Please try again.")
    } finally {
      setClaiming(false)
    }
  }

  useEffect(() => {
    const fetchStakeInfo = async () => {
      try {
        setLoading(true)

        const dummyWallet = {
          publicKey: PublicKey.default,
          signTransaction: async () => {
            throw new Error("Not implemented")
          },
          signAllTransactions: async () => {
            throw new Error("Not implemented")
          },
        }

        const provider = new AnchorProvider(connection, dummyWallet, {})
        const program = new Program(idl as any, provider)

        const [stakeInfoPda] = PublicKey.findProgramAddressSync([Buffer.from(STAKE_INFO_SEED)], program.programId)

        const accountData = await program.account.stakeInfo.fetch(stakeInfoPda)

        setStakeInfo({
          bump: accountData.bump,
          totalStakedSol: accountData.totalStakedSol.toNumber(),
          totalStakeCount: accountData.totalStakeCount.toNumber(),
          totalSolRewardsAccrued: accountData.totalSolRewardsAccrued.toNumber(),
          lastTrackedSolBalance: accountData.lastTrackedSolBalance.toNumber(),
          rewardPerTokenSolStored: accountData.rewardPerTokenSolStored.toNumber(),
          totalLuxorRewardsAccrued: accountData.totalLuxorRewardsAccrued.toNumber(),
          totalSolUsedForBuyback: accountData.totalSolUsedForBuyback.toNumber(),
          lastUpdateTimestamp: accountData.lastUpdateTimestamp.toNumber(),
          lastBuybackTimestamp: accountData.lastBuybackTimestamp.toNumber(),
          rewardPerTokenLxrStored: accountData.rewardPerTokenLxrStored.toNumber(),
          totalLxrClaimed: accountData.totalLxrClaimed.toNumber(),
          totalLxrForfeited: accountData.totalLxrForfeited.toNumber(),
          buybackCount: accountData.buybackCount.toNumber(),
          buybackRequested: accountData.buybackRequested,
        })
      } catch (error) {
        console.error("Error fetching stake info:", error)
      } finally {
        setLoading(false)
      }
    }

    const updatePrices = async () => {
      const solPrice = await fetchSolPrice()
      const lxrPrice = await fetchLxrPrice()
      setSolPrice(solPrice)
      setLxrPrice(lxrPrice)
    }

    fetchStakeInfo()
    fetchGlobalConfig()
    updatePrices()

    const interval = setInterval(() => {
      fetchStakeInfo()
      fetchGlobalConfig()
      updatePrices()
    }, 30000)
    return () => clearInterval(interval)
  }, [connection])

  useEffect(() => {
    fetchUserStakeInfo()
  }, [connected, publicKey, stakeInfo])

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-3 bg-card/50 border-border/50 backdrop-blur-sm">
              <div className="space-y-2">
                <div className="h-3 bg-muted/50 rounded animate-pulse w-24"></div>
                <div className="h-6 bg-muted/50 rounded animate-pulse w-16"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Total SOL Swapped */}
        <Card className="p-3 bg-card/80 border-border glow-orange backdrop-blur-sm hover:bg-card/90 transition-all duration-300">
          <div className="space-y-1">
            <div className="flex items-center gap-1 group relative">
              <p className="text-sm text-muted-foreground font-medium">Total SOL Swapped</p>
              <Info className="w-3 h-3 text-muted-foreground/60 hover:text-primary transition-colors cursor-help" />
              <div className="absolute left-0 top-6 w-64 p-2 bg-card border border-border rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 text-xs text-foreground">
                Total SOL swapped by all protocol users. When users purchase LXR tokens, their SOL is used for the swap
                and automatically staked to validators to generate rewards.
              </div>
            </div>
            <p className="text-2xl font-bold text-primary">
              {stakeInfo ? (
                <>
                  {formatSOL(stakeInfo.totalStakedSol)}
                  {getStakedSolUsdValue() && (
                    <span className="text-lg text-muted-foreground/80 ml-2">
                      (~${formatUSD(getStakedSolUsdValue()!)})
                    </span>
                  )}
                </>
              ) : (
                "-"
              )}
            </p>
            <p className="text-xs text-muted-foreground">SOL</p>
          </div>
        </Card>

        {/* Total LXR Rewards */}
        <Card className="p-3 bg-card/80 border-border glow-orange backdrop-blur-sm hover:bg-card/90 transition-all duration-300">
          <div className="space-y-1">
            <div className="flex items-center gap-1 group relative">
              <p className="text-sm text-muted-foreground font-medium">Total LXR Rewards</p>
              <Info className="w-3 h-3 text-muted-foreground/60 hover:text-primary transition-colors cursor-help" />
              <div className="absolute left-0 top-6 w-64 p-2 bg-card border border-border rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 text-xs text-foreground">
                Total LXR rewards generated from buyback and are available to claim across protocol users.
              </div>
            </div>
            <p className="text-2xl font-bold text-primary">
              {stakeInfo ? (
                <>
                  {formatLXR(stakeInfo.totalLuxorRewardsAccrued)}
                  {getLxrRewardsUsdValue() && (
                    <span className="text-lg text-muted-foreground/80 ml-2">
                      (~${formatUSD(getLxrRewardsUsdValue()!)})
                    </span>
                  )}
                </>
              ) : (
                "-"
              )}
            </p>
            <p className="text-xs text-muted-foreground">LXR</p>
          </div>
        </Card>

        {/* Early User Progress */}
        <Card className="p-3 bg-card/80 border-border glow-orange backdrop-blur-sm hover:bg-card/90 transition-all duration-300 col-span-1 sm:col-span-2">
          <div className="space-y-2">
            <div className="flex items-center gap-1 group relative">
              <p className="text-sm text-muted-foreground font-medium">Early User Bonus</p>
              <Info className="w-3 h-3 text-muted-foreground/60 hover:text-primary transition-colors cursor-help" />
              <div className="absolute left-0 top-6 w-72 p-2 bg-card border border-border rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 text-xs text-foreground">
                First {globalConfig?.maxStakeCountToGetBonus || 100} users get {getBonusPercentage()}% bonus when
                purchasing LXR. After {globalConfig?.maxStakeCountToGetBonus || 100} users, there will be no bonus and
                LXR received will be proportional to LXR treasury balance.
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-primary">
                {stakeInfo && globalConfig
                  ? `${Math.min(stakeInfo.totalStakeCount, globalConfig.maxStakeCountToGetBonus)}/${globalConfig.maxStakeCountToGetBonus}`
                  : "-/100"}
              </p>
              <p className="text-sm text-muted-foreground">
                {stakeInfo && globalConfig && stakeInfo.totalStakeCount >= globalConfig.maxStakeCountToGetBonus
                  ? "Bonus Ended"
                  : `${getBonusPercentage()}% Bonus Active`}
              </p>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-muted/30 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-500 glow-orange"
                style={{
                  width:
                    stakeInfo && globalConfig
                      ? `${Math.min((stakeInfo.totalStakeCount / globalConfig.maxStakeCountToGetBonus) * 100, 100)}%`
                      : "0%",
                }}
              ></div>
            </div>
            <p className="text-xs text-muted-foreground">Early Users</p>
          </div>
        </Card>

        {/* Claimable LXR Rewards */}
        <Card className="p-3 bg-card/80 border-border glow-orange backdrop-blur-sm hover:bg-card/90 transition-all duration-300 col-span-1 sm:col-span-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <p className="text-sm text-muted-foreground font-medium">Claimable LXR Rewards</p>
              </div>
              <Button
                className="bg-primary hover:bg-primary/90 text-primary-foreground glow-orange transition-all duration-300"
                size="sm"
                disabled={!connected || claimableRewards === 0 || claiming}
                onClick={handleClaimRewards}
              >
                {claiming ? "Claiming..." : "Claim Rewards"}
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-primary">
                {connected ? (
                  <>
                    {formatLXR(claimableRewards)}
                    {getClaimableRewardsUsdValue() && (
                      <span className="text-lg text-muted-foreground/80 ml-2">
                        (~${formatUSD(getClaimableRewardsUsdValue()!)})
                      </span>
                    )}
                  </>
                ) : (
                  "Connect wallet"
                )}
              </p>
              <p className="text-sm text-muted-foreground">
                {connected ? (claimableRewards > 0 ? "Ready to claim" : "No rewards") : "Not connected"}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">LXR</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
