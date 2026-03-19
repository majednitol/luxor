"use client"

import { useState, useEffect } from "react"
import { useProgram } from "./program-provider"
import { useWallet } from "@solana/wallet-adapter-react"
import { PublicKey } from "@solana/web3.js"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Copy, Info, RefreshCw } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { getAssociatedTokenAddress } from "@solana/spl-token"
import { getStakeActivation } from "@anza-xyz/solana-rpc-get-stake-activation"

interface StakeInfoData {
  bump: number
  totalStakedSol: number | bigint
  totalStakeCount: number
  totalSolRewardsAccrued: number | bigint
  lastTrackedSolBalance: number | bigint
  rewardPerTokenSolStored: number | bigint
  totalLuxorRewardsAccrued: number | bigint
  totalSolUsedForBuyback: number | bigint
  lastUpdateTimestamp: number
  lastBuybackTimestamp: number
  rewardPerTokenLxrStored: number | bigint
  totalLxrClaimed: number | bigint
  totalLxrForfeited: number | bigint
  buybackCount: number
  buybackRequested: boolean
}

interface StakeSplitActivation {
  state: string
  active: number
  inactive: number
}

const formatSOL = (lamports: number | bigint) => {
  const lamportsNumber = typeof lamports === "bigint" ? Number(lamports) : lamports
  return (lamportsNumber / 1_000_000_000).toFixed(4)
}

const formatSOLPrecise = (lamports: number | bigint) => {
  const lamportsNumber = typeof lamports === "bigint" ? Number(lamports) : lamports
  return (lamportsNumber / 1_000_000_000).toFixed(9)
}

const formatTimestamp = (timestamp: number) => {
  if (timestamp === 0) return "Never"
  return new Date(timestamp * 1000).toLocaleString()
}

const formatRewardIndex = (index: number) => {
  return (index / 1_000_000_000_000).toFixed(8)
}

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
  } catch (err) {
    console.error("Failed to copy:", err)
  }
}

const InfoTooltip = ({ content }: { content: string }) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <Info className="h-4 w-4 text-muted-foreground cursor-help" />
      </TooltipTrigger>
      <TooltipContent>
        <p className="max-w-xs">{content}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
)

const formatLXR = (lamports: number) => {
  return lamports.toFixed(4)
}

const formatLXRPrecise = (lamports: number) => {
  console.log("[v0] Raw LXR value:", lamports)
  console.log("[v0] LXR value type:", typeof lamports)

  // Convert from raw LXR units to actual LXR tokens (divide by 10^9 like SOL lamports)
  const converted = lamports / 1_000_000_000
  console.log("[v0] Converted LXR value:", converted)

  return converted.toFixed(9)
}

export function StakeInfo() {
  const { program } = useProgram()
  const { connected, publicKey } = useWallet()
  const [stakeInfo, setStakeInfo] = useState<StakeInfoData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stakeInfoPda, setStakeInfoPda] = useState<string>("")
  const [buybackLoading, setBuybackLoading] = useState(false)
  const [stakeSplitInfo, setStakeSplitInfo] = useState<StakeSplitActivation | null>(null)
  const [stakeSplitPda, setStakeSplitPda] = useState<string>("")
  const [solAvailableForBuyback, setSolAvailableForBuyback] = useState<number>(0)

  const fetchStakeSplitInfo = async (buybackCount: number) => {
    if (!program) return

    try {
      const count = BigInt(buybackCount)
      const countLE = Buffer.alloc(8)
      countLE.writeBigUInt64LE(count)
      const [stakeSplitPda] = PublicKey.findProgramAddressSync([Buffer.from("stake_split"), countLE], program.programId)

      setStakeSplitPda(stakeSplitPda.toString())

      const { epoch } = await program.provider.connection.getEpochInfo()
      const activation = await getStakeActivation(program.provider.connection, stakeSplitPda, epoch)

      console.log("[v0] Stake Split State:", activation.state)
      console.log("[v0] Active lamports:", activation.active)
      console.log("[v0] Inactive lamports:", activation.inactive)

      setStakeSplitInfo({
        state: activation.state || "unknown",
        active: activation.active || 0,
        inactive: activation.inactive || 0,
      })
    } catch (err) {
      console.error("[v0] Error fetching stake split info:", err)
      setStakeSplitInfo(null)
    }
  }

  const calculateSolAvailableForBuyback = async () => {
    if (!program || !stakeInfo) return 0

    try {
      // Get stake PDA account balance
      const [stakePda] = PublicKey.findProgramAddressSync([Buffer.from("stake")], program.programId)
      const stakeAccount = await program.provider.connection.getAccountInfo(stakePda)
      const stakePdaLamports = stakeAccount?.lamports || 0

      // Calculate recorded in contract = total_sol_rewards_accrued - total_sol_used_for_buyback
      const recordedInContract = Number(stakeInfo.totalSolRewardsAccrued) - Number(stakeInfo.totalSolUsedForBuyback)

      // Calculate pending to record = stake_pda_lamports - last_tracked_sol_balance
      const pendingToRecord = stakePdaLamports - Number(stakeInfo.lastTrackedSolBalance)

      // Total SOL available = recorded + pending
      const totalAvailable = recordedInContract + pendingToRecord

      console.log("[v0] SOL Buyback Calculation:")
      console.log("[v0] Stake PDA lamports:", stakePdaLamports)
      console.log("[v0] Total SOL rewards accrued:", Number(stakeInfo.totalSolRewardsAccrued))
      console.log("[v0] Total SOL used for buyback:", Number(stakeInfo.totalSolUsedForBuyback))
      console.log("[v0] Last tracked SOL balance:", Number(stakeInfo.lastTrackedSolBalance))
      console.log("[v0] Recorded in contract:", recordedInContract)
      console.log("[v0] Pending to record:", pendingToRecord)
      console.log("[v0] Total SOL available for buyback:", totalAvailable)

      return Math.max(0, totalAvailable) // Ensure non-negative
    } catch (err) {
      console.error("[v0] Error calculating SOL available for buyback:", err)
      return 0
    }
  }

  const fetchStakeInfo = async () => {
    console.log("[v0] === StakeInfo Debug Start ===")
    console.log("[v0] Program exists:", !!program)
    console.log("[v0] Wallet connected:", connected)

    if (!program || !connected) {
      console.log("[v0] Program or wallet not ready")
      setError("Program not initialized or wallet not connected")
      setLoading(false)
      return
    }

    console.log("[v0] Program ID:", program.programId.toString())
    console.log("[v0] Program provider endpoint:", program.provider.connection.rpcEndpoint)

    try {
      setLoading(true)
      setError(null)

      const [stakeInfoPda, bump] = PublicKey.findProgramAddressSync([Buffer.from("stake_info")], program.programId)

      console.log("[v0] Derived StakeInfo PDA:", stakeInfoPda.toString())
      console.log("[v0] PDA Bump:", bump)
      console.log("[v0] Checking if account exists...")

      setStakeInfoPda(stakeInfoPda.toString())

      const accountInfo = await program.provider.connection.getAccountInfo(stakeInfoPda)
      console.log("[v0] Account info:", accountInfo ? "exists" : "does not exist")

      if (accountInfo) {
        console.log("[v0] Account owner:", accountInfo.owner.toString())
        console.log("[v0] Account data length:", accountInfo.data.length)
        console.log("[v0] Expected program owner:", program.programId.toString())
        console.log("[v0] Owner matches program:", accountInfo.owner.equals(program.programId))
      }

      console.log("[v0] Attempting to fetch StakeInfo account...")
      const stakeInfoAccount = await program.account.stakeInfo.fetch(stakeInfoPda)
      console.log("[v0] Successfully fetched StakeInfo account")

      const stakeInfoData = {
        bump: stakeInfoAccount.bump,
        totalStakedSol: stakeInfoAccount.totalStakedSol,
        totalStakeCount: stakeInfoAccount.totalStakeCount.toNumber(),
        totalSolRewardsAccrued: stakeInfoAccount.totalSolRewardsAccrued,
        lastTrackedSolBalance: stakeInfoAccount.lastTrackedSolBalance,
        rewardPerTokenSolStored: stakeInfoAccount.rewardPerTokenSolStored,
        totalLuxorRewardsAccrued: stakeInfoAccount.totalLuxorRewardsAccrued,
        totalSolUsedForBuyback: stakeInfoAccount.totalSolUsedForBuyback,
        lastUpdateTimestamp: stakeInfoAccount.lastUpdateTimestamp.toNumber(),
        lastBuybackTimestamp: stakeInfoAccount.lastBuybackTimestamp.toNumber(),
        rewardPerTokenLxrStored: stakeInfoAccount.rewardPerTokenLxrStored,
        totalLxrClaimed: stakeInfoAccount.totalLxrClaimed,
        totalLxrForfeited: stakeInfoAccount.totalLxrForfeited,
        buybackCount: stakeInfoAccount.buybackCount.toNumber(),
        buybackRequested: stakeInfoAccount.buybackRequested,
      }

      console.log("[v0] Raw totalLuxorRewardsAccrued from blockchain:", stakeInfoAccount.totalLuxorRewardsAccrued)
      console.log("[v0] Raw totalLxrClaimed from blockchain:", stakeInfoAccount.totalLxrClaimed)
      console.log("[v0] Raw totalLxrForfeited from blockchain:", stakeInfoAccount.totalLxrForfeited)
      console.log("[v0] Type of totalLuxorRewardsAccrued:", typeof stakeInfoAccount.totalLuxorRewardsAccrued)
      console.log("[v0] Type of totalLxrClaimed:", typeof stakeInfoAccount.totalLxrClaimed)

      setStakeInfo(stakeInfoData)

      if (stakeInfoData.buybackRequested) {
        await fetchStakeSplitInfo(stakeInfoData.buybackCount)
      } else {
        setStakeSplitInfo(null)
        setStakeSplitPda("")
      }

      console.log("[v0] StakeInfo data loaded successfully")
    } catch (err: any) {
      console.error("[v0] Error fetching stake info:", err)
      console.log("[v0] Error type:", err.constructor.name)
      console.log("[v0] Error message:", err.message)
      console.log("[v0] Error stack:", err.stack)

      if (err.message?.includes("Account does not exist")) {
        setError("Stake info account not found. The staking system may not be initialized yet.")
      } else {
        setError(`Failed to fetch stake info: ${err.message}`)
      }
    } finally {
      setLoading(false)
      console.log("[v0] === StakeInfo Debug End ===")
    }
  }

  useEffect(() => {
    if (program && connected) {
      fetchStakeInfo()
    } else {
      setStakeInfo(null)
      setError(null)
      setLoading(false)
    }
  }, [program, connected])

  useEffect(() => {
    if (stakeInfo && program) {
      calculateSolAvailableForBuyback().then(setSolAvailableForBuyback)
    }
  }, [stakeInfo, program])

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Stake Information</CardTitle>
          <CardDescription>Connect your wallet to view stake information</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 animate-spin" />
            Loading Stake Information...
          </CardTitle>
        </CardHeader>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-destructive">Stake Information Error</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={fetchStakeInfo} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!stakeInfo) {
    return null
  }

  const handleRequestBuyback = async () => {
    if (!program || !publicKey || !stakeInfo) {
      console.error("[v0] Program, wallet, or stake info not available")
      return
    }

    try {
      setBuybackLoading(true)
      console.log("[v0] Starting request buyback...")

      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)
      const globalConfig = await program.account.globalConfig.fetch(globalConfigPda)

      const [stakeInfoPda] = PublicKey.findProgramAddressSync([Buffer.from("stake_info")], program.programId)

      const [stakePda] = PublicKey.findProgramAddressSync([Buffer.from("stake")], program.programId)

      const count = BigInt(stakeInfo.buybackCount) // u64
      const countLE = Buffer.alloc(8)
      countLE.writeBigUInt64LE(count)
      const [stakeSplitPda] = PublicKey.findProgramAddressSync([Buffer.from("stake_split"), countLE], program.programId)

      const [authorityPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("stake_and_treasury_auth")],
        program.programId,
      )

      const WSOL_MINT = new PublicKey("So11111111111111111111111111111111111111112")
      const LXR_MINT = new PublicKey("EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE")

      const userWsolAta = await getAssociatedTokenAddress(WSOL_MINT, publicKey)
      const userLxrAta = await getAssociatedTokenAddress(LXR_MINT, publicKey)

      const TOKEN_0_VAULT = new PublicKey("Bhdvn1DU6fNyECsaJ4e4tfj6TChwPkk8KckRVDgkSuRN")
      const TOKEN_1_VAULT = new PublicKey("ADboLyta1pzGNAb6ZF9x6PZbjEYUaN7LyvVJAZSZsviH")
      const POOL_STATE = new PublicKey("J7qwfj5wmLNFTN7XYyv1BfQa6xkqo94pohBPPrVEavz7")
      const RAYDIUM_AUTHORITY = new PublicKey("GpMZbSM2GgvTKHJirzeGfMFoaZ8UR2X7F4v8vHTvxFbL")
      const AMM_CONFIG = new PublicKey("D4FPEruKEHrG5TenZ2mpDGEfu1iUvTiqBxvpU8HLBvC2")
      const OBSERVATION_STATE = new PublicKey("G5opEaP2MSZW8wahnrt2tyWPn7astGWPUHMeVSaVhded")
      const RAYDIUM_CPMM_PROGRAM = new PublicKey("CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C")

      const tx = await program.methods
        .buyback()
        .accounts({
          owner: publicKey,
          globalConfig: globalConfigPda,
          stakeInfo: stakeInfoPda,
          voteAccount: globalConfig.voteAccount,
          stakePda: stakePda,
          stakeSplitPda: stakeSplitPda,
          authority: authorityPda,
          luxorRewardVault: globalConfig.lxrRewardVault, // Use actual address from global config
          solTreasuryVault: globalConfig.solTreasuryVault, // Use actual address from global config
          token0Account: userWsolAta,
          token1Account: userLxrAta,
          token0Vault: TOKEN_0_VAULT,
          token1Vault: TOKEN_1_VAULT,
          vault0Mint: WSOL_MINT,
          vault1Mint: LXR_MINT,
          poolState: POOL_STATE,
          raydiumAuthority: RAYDIUM_AUTHORITY,
          ammConfig: AMM_CONFIG,
          observationState: OBSERVATION_STATE,
          raydiumCpmmProgram: RAYDIUM_CPMM_PROGRAM,
          stakeProgram: new PublicKey("Stake11111111111111111111111111111111111111"),
          clock: new PublicKey("SysvarC1ock11111111111111111111111111111111"),
          stakeHistory: new PublicKey("SysvarStakeHistory1111111111111111111111111"),
          stakeConfig: new PublicKey("StakeConfig11111111111111111111111111111111"),
          tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
          associatedTokenProgram: new PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"),
          systemProgram: new PublicKey("11111111111111111111111111111111"),
        })
        .rpc()

      console.log("[v0] Request buyback transaction signature:", tx)

      await fetchStakeInfo()
    } catch (err: any) {
      console.error("[v0] Error requesting buyback:", err)

      if (err.signature) {
        try {
          const txLogs = await program.provider.connection.getTransaction(err.signature, {
            commitment: "confirmed",
            maxSupportedTransactionVersion: 0,
          })
          console.log("[v0] Transaction logs:", txLogs?.meta?.logMessages)
        } catch (logErr) {
          console.error("[v0] Failed to fetch transaction logs:", logErr)
        }
      }

      setError(`Failed to request buyback: ${err.message}`)
    } finally {
      setBuybackLoading(false)
    }
  }

  const handleExecuteBuyback = async () => {
    if (!program || !publicKey || !stakeInfo) {
      console.error("[v0] Program, wallet, or stake info not available")
      return
    }

    try {
      setBuybackLoading(true)
      console.log("[v0] Starting execute buyback...")

      const [globalConfigPda] = PublicKey.findProgramAddressSync([Buffer.from("global_config")], program.programId)
      const globalConfig = await program.account.globalConfig.fetch(globalConfigPda)

      console.log("[v0] Raw globalConfig.lxrRewardVault:", globalConfig.lxrRewardVault)
      console.log("[v0] Type of lxrRewardVault:", typeof globalConfig.lxrRewardVault)
      console.log("[v0] Raw globalConfig.solTreasuryVault:", globalConfig.solTreasuryVault)
      console.log("[v0] Type of solTreasuryVault:", typeof globalConfig.solTreasuryVault)
      console.log("[v0] Raw globalConfig.voteAccount:", globalConfig.voteAccount)
      console.log("[v0] Type of voteAccount:", typeof globalConfig.voteAccount)

      if (!globalConfig.lxrRewardVault || !globalConfig.solTreasuryVault || !globalConfig.voteAccount) {
        throw new Error("Missing required addresses in global config")
      }

      let lxrRewardVault: PublicKey
      let solTreasuryVault: PublicKey
      let voteAccount: PublicKey

      try {
        if (typeof globalConfig.lxrRewardVault === "string") {
          console.log("[v0] Converting lxrRewardVault string to PublicKey:", globalConfig.lxrRewardVault)
          lxrRewardVault = new PublicKey(globalConfig.lxrRewardVault)
        } else {
          console.log("[v0] Using lxrRewardVault as PublicKey directly")
          lxrRewardVault = globalConfig.lxrRewardVault
        }
        console.log("[v0] lxrRewardVault PublicKey created successfully:", lxrRewardVault.toString())
      } catch (err) {
        console.error("[v0] Error creating lxrRewardVault PublicKey:", err)
        throw new Error(`Invalid lxrRewardVault address: ${globalConfig.lxrRewardVault}`)
      }

      try {
        if (typeof globalConfig.solTreasuryVault === "string") {
          console.log("[v0] Converting solTreasuryVault string to PublicKey:", globalConfig.solTreasuryVault)
          solTreasuryVault = new PublicKey(globalConfig.solTreasuryVault)
        } else {
          console.log("[v0] Using solTreasuryVault as PublicKey directly")
          solTreasuryVault = globalConfig.solTreasuryVault
        }
        console.log("[v0] solTreasuryVault PublicKey created successfully:", solTreasuryVault.toString())
      } catch (err) {
        console.error("[v0] Error creating solTreasuryVault PublicKey:", err)
        throw new Error(`Invalid solTreasuryVault address: ${globalConfig.solTreasuryVault}`)
      }

      try {
        if (typeof globalConfig.voteAccount === "string") {
          console.log("[v0] Converting voteAccount string to PublicKey:", globalConfig.voteAccount)
          voteAccount = new PublicKey(globalConfig.voteAccount)
        } else {
          console.log("[v0] Using voteAccount as PublicKey directly")
          voteAccount = globalConfig.voteAccount
        }
        console.log("[v0] voteAccount PublicKey created successfully:", voteAccount.toString())
      } catch (err) {
        console.error("[v0] Error creating voteAccount PublicKey:", err)
        throw new Error(`Invalid voteAccount address: ${globalConfig.voteAccount}`)
      }

      const [stakeInfoPda] = PublicKey.findProgramAddressSync([Buffer.from("stake_info")], program.programId)

      const [stakePda] = PublicKey.findProgramAddressSync([Buffer.from("stake")], program.programId)

      const count = BigInt(stakeInfo.buybackCount) // u64
      const countLE = Buffer.alloc(8)
      countLE.writeBigUInt64LE(count)
      const [stakeSplitPda] = PublicKey.findProgramAddressSync([Buffer.from("stake_split"), countLE], program.programId)

      const [authorityPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("stake_and_treasury_auth")],
        program.programId,
      )

      const WSOL_MINT = new PublicKey("So11111111111111111111111111111111111111112")
      const LXR_MINT = new PublicKey("EBHC7XpycnQhCd3zq8iWmSuhvpGVyM6krjb6pvwgZ4zE")

      const userWsolAta = await getAssociatedTokenAddress(WSOL_MINT, publicKey)
      const userLxrAta = await getAssociatedTokenAddress(LXR_MINT, publicKey)

      const TOKEN_0_VAULT = new PublicKey("Bhdvn1DU6fNyECsaJ4e4tfj6TChwPkk8KckRVDgkSuRN")
      const TOKEN_1_VAULT = new PublicKey("ADboLyta1pzGNAb6ZF9x6PZbjEYUaN7LyvVJAZSZsviH")
      const POOL_STATE = new PublicKey("J7qwfj5wmLNFTN7XYyv1BfQa6xkqo94pohBPPrVEavz7")
      const RAYDIUM_AUTHORITY = new PublicKey("GpMZbSM2GgvTKHJirzeGfMFoaZ8UR2X7F4v8vHTvxFbL")
      const AMM_CONFIG = new PublicKey("D4FPEruKEHrG5TenZ2mpDGEfu1iUvTiqBxvpU8HLBvC2")
      const OBSERVATION_STATE = new PublicKey("G5opEaP2MSZW8wahnrt2tyWPn7astGWPUHMeVSaVhded")
      const RAYDIUM_CPMM_PROGRAM = new PublicKey("CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C")

      console.log("[v0] Calling buyback instruction for execution...")

      console.log("[v0] === All Account Addresses ===")
      console.log("[v0] owner:", publicKey.toString())
      console.log("[v0] globalConfig:", globalConfigPda.toString())
      console.log("[v0] stakeInfo:", stakeInfoPda.toString())
      console.log("[v0] voteAccount:", voteAccount.toString())
      console.log("[v0] stakePda:", stakePda.toString())
      console.log("[v0] stakeSplitPda:", stakeSplitPda.toString())
      console.log("[v0] authority:", authorityPda.toString())
      console.log("[v0] luxorRewardVault:", lxrRewardVault.toString())
      console.log("[v0] solTreasuryVault:", solTreasuryVault.toString())
      console.log("[v0] token0Account (userWsolAta):", userWsolAta.toString())
      console.log("[v0] token1Account (userLxrAta):", userLxrAta.toString())
      console.log("[v0] token0Vault:", TOKEN_0_VAULT.toString())
      console.log("[v0] token1Vault:", TOKEN_1_VAULT.toString())
      console.log("[v0] vault0Mint (WSOL):", WSOL_MINT.toString())
      console.log("[v0] vault1Mint (LXR):", LXR_MINT.toString())
      console.log("[v0] poolState:", POOL_STATE.toString())
      console.log("[v0] raydiumAuthority:", RAYDIUM_AUTHORITY.toString())
      console.log("[v0] ammConfig:", AMM_CONFIG.toString())
      console.log("[v0] observationState:", OBSERVATION_STATE.toString())
      console.log("[v0] raydiumCpmmProgram:", RAYDIUM_CPMM_PROGRAM.toString())
      console.log("[v0] stakeProgram:", "Stake11111111111111111111111111111111111111")
      console.log("[v0] clock:", "SysvarC1ock11111111111111111111111111111111")
      console.log("[v0] stakeHistory:", "SysvarStakeHistory111111111111111111111111111")
      console.log("[v0] stakeConfig:", "StakeConfig11111111111111111111111111111111")
      console.log("[v0] tokenProgram:", "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA")
      console.log("[v0] associatedTokenProgram:", "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL")
      console.log("[v0] systemProgram:", "11111111111111111111111111111111")
      console.log("[v0] === End Account Addresses ===")

      console.log("[v0] Creating buyback instruction...")

      const tx = await program.methods
        .buyback()
        .accounts({
          owner: publicKey,
          globalConfig: globalConfigPda,
          stakeInfo: stakeInfoPda,
          voteAccount: voteAccount,
          stakePda: stakePda,
          stakeSplitPda: stakeSplitPda,
          authority: authorityPda,
          luxorRewardVault: lxrRewardVault, // Use converted PublicKey
          solTreasuryVault: solTreasuryVault, // Use converted PublicKey
          token0Account: userWsolAta,
          token1Account: userLxrAta,
          token0Vault: TOKEN_0_VAULT,
          token1Vault: TOKEN_1_VAULT,
          vault0Mint: WSOL_MINT,
          vault1Mint: LXR_MINT,
          poolState: POOL_STATE,
          raydiumAuthority: RAYDIUM_AUTHORITY,
          ammConfig: AMM_CONFIG,
          observationState: OBSERVATION_STATE,
          raydiumCpmmProgram: RAYDIUM_CPMM_PROGRAM,
          stakeProgram: new PublicKey("Stake11111111111111111111111111111111111111"),
          clock: new PublicKey("SysvarC1ock11111111111111111111111111111111"),
          stakeHistory: new PublicKey("SysvarStakeHistory1111111111111111111111111"),
          stakeConfig: new PublicKey("StakeConfig11111111111111111111111111111111"),
          tokenProgram: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
          associatedTokenProgram: new PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"),
          systemProgram: new PublicKey("11111111111111111111111111111111"),
        })
        .rpc()

      console.log("[v0] Execute buyback transaction signature:", tx)

      await fetchStakeInfo()
    } catch (err: any) {
      console.error("[v0] Error executing buyback:", err)

      if (err.signature) {
        try {
          const txLogs = await program.provider.connection.getTransaction(err.signature, {
            commitment: "confirmed",
            maxSupportedTransactionVersion: 0,
          })
          console.log("[v0] Transaction logs:", txLogs?.meta?.logMessages)
        } catch (logErr) {
          console.error("[v0] Failed to fetch transaction logs:", logErr)
        }
      }

      setError(`Failed to execute buyback: ${err.message}`)
    } finally {
      setBuybackLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stake Information</CardTitle>
        <CardDescription>Global staking data and reward tracking information</CardDescription>
        {stakeInfoPda && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Account:</span>
            <code className="bg-muted px-2 py-1 rounded text-xs font-mono">{stakeInfoPda}</code>
            <Button variant="ghost" size="sm" onClick={() => copyToClipboard(stakeInfoPda)} className="h-6 w-6 p-0">
              <Copy className="h-3 w-3" />
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">Staking Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Total Staked SOL</span>
                <InfoTooltip content="Total amount of SOL staked across all users in the protocol" />
              </div>
              <p className="text-2xl font-bold text-primary">{formatSOL(stakeInfo.totalStakedSol)} SOL</p>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Total Stake Count</span>
                <InfoTooltip content="Total number of distinct stakes made (used for early-bird bonus logic)" />
              </div>
              <p className="text-2xl font-bold text-primary">{stakeInfo.totalStakeCount.toLocaleString()}</p>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Last Tracked Balance</span>
                <InfoTooltip content="Last observed SOL balance of the stake PDA, used to detect newly accrued rewards" />
              </div>
              <p className="text-2xl font-bold text-primary">{formatSOL(stakeInfo.lastTrackedSolBalance)} SOL</p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Rewards Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Total SOL Rewards Accrued</span>
                <InfoTooltip content="Cumulative SOL rewards accrued by the stake PDA since inception" />
              </div>
              <p className="text-xl font-bold text-green-600">{formatSOL(stakeInfo.totalSolRewardsAccrued)} SOL</p>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Total LXR Rewards Accrued</span>
                <InfoTooltip content="Cumulative amount of LXR bought back from rewards and accrued globally" />
              </div>
              <p className="text-xl font-bold text-green-600">
                {formatLXRPrecise(Number(stakeInfo.totalLuxorRewardsAccrued))} LXR
              </p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Buyback Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">SOL Used for Buyback</span>
                <InfoTooltip content="Cumulative amount of SOL used for buybacks (subset of total accrued SOL)" />
              </div>
              <p className="text-xl font-bold text-orange-600">{formatSOL(stakeInfo.totalSolUsedForBuyback)} SOL</p>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Buyback Count</span>
                <InfoTooltip content="Total number of buyback operations executed" />
              </div>
              <p className="text-xl font-bold text-orange-600">{stakeInfo.buybackCount.toLocaleString()}</p>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Buyback Status</span>
                <InfoTooltip content="Whether a buyback operation has been requested" />
              </div>
              <Badge variant={stakeInfo.buybackRequested ? "default" : "secondary"}>
                {stakeInfo.buybackRequested ? "Requested" : "Not Requested"}
              </Badge>
            </div>
          </div>

          {stakeInfo.buybackRequested && stakeSplitInfo && (
            <div className="mt-4 p-4 bg-muted/30 rounded-lg border">
              <h4 className="text-md font-semibold mb-3 flex items-center gap-2">
                Stake Split PDA Information
                <InfoTooltip content="Information about the split stake account created during buyback request" />
              </h4>

              {stakeSplitPda && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <span>Split Account:</span>
                  <code className="bg-muted px-2 py-1 rounded text-xs font-mono">{stakeSplitPda}</code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(stakeSplitPda)}
                    className="h-6 w-6 p-0"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-muted/50 p-3 rounded">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">State</span>
                    <InfoTooltip content="Current state of the stake split account" />
                  </div>
                  <Badge variant={stakeSplitInfo.state === "inactive" ? "secondary" : "default"}>
                    {stakeSplitInfo.state}
                  </Badge>
                </div>
                <div className="bg-muted/50 p-3 rounded">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">Active Stake</span>
                    <InfoTooltip content="Amount of SOL still actively staked and earning rewards" />
                  </div>
                  <p className="text-lg font-bold text-green-600">{formatSOLPrecise(stakeSplitInfo.active)} SOL</p>
                </div>
                <div className="bg-muted/50 p-3 rounded">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">Inactive Stake</span>
                    <InfoTooltip content="Amount of SOL that has been deactivated and is ready for withdrawal" />
                  </div>
                  <p className="text-lg font-bold text-orange-600">{formatSOLPrecise(stakeSplitInfo.inactive)} SOL</p>
                </div>
              </div>

              {stakeSplitInfo.active > 0 && (
                <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded">
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    ⏳ Stake is still deactivating. Execute buyback will be available when active stake reaches 0.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="mt-4 flex justify-center">
            {stakeInfo.buybackRequested ? (
              <Button
                onClick={handleExecuteBuyback}
                className="bg-green-600 hover:bg-green-700"
                disabled={buybackLoading || (stakeSplitInfo && stakeSplitInfo.active > 0)}
              >
                {buybackLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Executing...
                  </>
                ) : stakeSplitInfo && stakeSplitInfo.active > 0 ? (
                  "Waiting for Stake Deactivation"
                ) : (
                  "Execute Buyback"
                )}
              </Button>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                      SOL Available for Buyback
                    </span>
                    <InfoTooltip content="Even if SOL available for buyback is 0, you can request buyback and then execute buyback so that any inactive stake will become active stake." />
                  </div>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {formatSOLPrecise(solAvailableForBuyback)} SOL
                  </p>
                </div>
                <Button onClick={handleRequestBuyback} variant="outline" disabled={buybackLoading}>
                  {buybackLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Requesting...
                    </>
                  ) : (
                    "Request Buyback"
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">LXR Claims Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Total LXR Claimed</span>
                <InfoTooltip content="Total LXR claimed by all users (sum of successful redemptions)" />
              </div>
              <p className="text-xl font-bold text-blue-600">
                {formatLXRPrecise(Number(stakeInfo.totalLxrClaimed))} LXR
              </p>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Total LXR Forfeited</span>
                <InfoTooltip content="Total LXR forfeited by users (sent to treasury due to under-holdings)" />
              </div>
              <p className="text-xl font-bold text-red-600">
                {formatLXRPrecise(Number(stakeInfo.totalLxrForfeited))} LXR
              </p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Timestamps</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Last Update</span>
                <InfoTooltip content="Last UNIX timestamp when any update was made to this account" />
              </div>
              <p className="text-sm text-muted-foreground">{formatTimestamp(stakeInfo.lastUpdateTimestamp)}</p>
            </div>
            <div className="bg-muted/50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Last Buyback</span>
                <InfoTooltip content="Last UNIX timestamp when a buyback was executed" />
              </div>
              <p className="text-sm text-muted-foreground">{formatTimestamp(stakeInfo.lastBuybackTimestamp)}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={fetchStakeInfo} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
