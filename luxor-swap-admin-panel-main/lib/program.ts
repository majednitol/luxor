"use client"

import { AnchorProvider, Program, web3 } from "@coral-xyz/anchor"
import { useConnection, useWallet } from "@solana/wallet-adapter-react"
import { useMemo } from "react"
import luxorSwapIDL from "./idl/luxor_swap.json"

export type LuxorSwapIDL = typeof luxorSwapIDL

// Program configuration
export const PROGRAM_CONFIG = {
  PROGRAM_ID: new web3.PublicKey("AJ1PyUMst8JZFXe5ExGVhiAvxb2AU38iXF3nWjpkqhys"),
  // Network endpoints
  DEVNET_RPC: "https://api.devnet.solana.com",
  MAINNET_RPC: "https://api.mainnet-beta.solana.com",
}

// Create Anchor provider
export const createAnchorProvider = (connection: web3.Connection, wallet: any) => {
  if (!wallet.publicKey) {
    throw new Error("Wallet not connected")
  }

  return new AnchorProvider(connection, wallet, AnchorProvider.defaultOptions())
}

// Hook to get Anchor provider
export const useAnchorProvider = () => {
  const { connection } = useConnection()
  const wallet = useWallet()

  return useMemo(() => {
    if (!wallet.connected || !wallet.publicKey) {
      return null
    }

    try {
      return createAnchorProvider(connection, wallet)
    } catch (error) {
      console.error("Failed to create Anchor provider:", error)
      return null
    }
  }, [connection, wallet])
}

// Hook to get program instance
export const useProgram = (idl?: LuxorSwapIDL) => {
  const provider = useAnchorProvider()

  return useMemo(() => {
    if (!provider || !idl) {
      return null
    }

    try {
      return new Program(idl, provider)
    } catch (error) {
      console.error("Failed to create program instance:", error)
      return null
    }
  }, [provider, idl])
}

// Utility functions for common operations
export const programUtils = {
  // Get program accounts
  getProgramAccounts: async (program: Program, accountType: string) => {
    try {
      return await program.account[accountType].all()
    } catch (error) {
      console.error(`Failed to fetch ${accountType} accounts:`, error)
      return []
    }
  },

  // Execute program instruction
  executeInstruction: async (program: Program, instructionName: string, args: any[], accounts: any) => {
    try {
      const tx = await program.methods[instructionName](...args)
        .accounts(accounts)
        .rpc()

      return { success: true, signature: tx }
    } catch (error) {
      console.error(`Failed to execute ${instructionName}:`, error)
      return { success: false, error }
    }
  },

  // Get account info
  getAccountInfo: async (program: Program, accountType: string, publicKey: web3.PublicKey) => {
    try {
      return await program.account[accountType].fetch(publicKey)
    } catch (error) {
      console.error(`Failed to fetch ${accountType} account:`, error)
      return null
    }
  },
}

export { luxorSwapIDL }
