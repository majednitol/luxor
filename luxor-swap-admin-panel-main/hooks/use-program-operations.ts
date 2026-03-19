"use client"

import { useState, useCallback } from "react"
import { useProgram } from "@/components/program-provider"
import { programUtils } from "@/lib/program"
import type { web3 } from "@coral-xyz/anchor"

export interface TransactionResult {
  success: boolean
  signature?: string
  error?: any
}

export const useProgramOperations = () => {
  const { program } = useProgram()
  const [isLoading, setIsLoading] = useState(false)

  const executeTransaction = useCallback(
    async (instructionName: string, args: any[], accounts: any): Promise<TransactionResult> => {
      if (!program) {
        return { success: false, error: "Program not initialized" }
      }

      setIsLoading(true)
      try {
        const result = await programUtils.executeInstruction(program, instructionName, args, accounts)
        return result
      } finally {
        setIsLoading(false)
      }
    },
    [program],
  )

  const fetchAccounts = useCallback(
    async (accountType: string) => {
      if (!program) {
        return []
      }

      setIsLoading(true)
      try {
        return await programUtils.getProgramAccounts(program, accountType)
      } finally {
        setIsLoading(false)
      }
    },
    [program],
  )

  const fetchAccount = useCallback(
    async (accountType: string, publicKey: web3.PublicKey) => {
      if (!program) {
        return null
      }

      setIsLoading(true)
      try {
        return await programUtils.getAccountInfo(program, accountType, publicKey)
      } finally {
        setIsLoading(false)
      }
    },
    [program],
  )

  return {
    executeTransaction,
    fetchAccounts,
    fetchAccount,
    isLoading,
    isReady: !!program,
  }
}

// Hook for swap operations (placeholder structure)
export const useSwapOperations = () => {
  const { executeTransaction, isLoading } = useProgramOperations()

  const initializeSwap = useCallback(
    async (params: {
      tokenA: web3.PublicKey
      tokenB: web3.PublicKey
      amount: number
    }) => {
      // Placeholder - will be implemented with actual IDL
      return await executeTransaction("initializeSwap", [params], {})
    },
    [executeTransaction],
  )

  const executeSwap = useCallback(
    async (params: {
      swapAccount: web3.PublicKey
      userTokenAccount: web3.PublicKey
      amount: number
    }) => {
      // Placeholder - will be implemented with actual IDL
      return await executeTransaction("executeSwap", [params], {})
    },
    [executeTransaction],
  )

  return {
    initializeSwap,
    executeSwap,
    isLoading,
  }
}

// Hook for admin operations (placeholder structure)
export const useAdminOperations = () => {
  const { executeTransaction, fetchAccounts, isLoading } = useProgramOperations()

  const pauseProtocol = useCallback(async () => {
    // Placeholder - will be implemented with actual IDL
    return await executeTransaction("pauseProtocol", [], {})
  }, [executeTransaction])

  const updateFees = useCallback(
    async (newFee: number) => {
      // Placeholder - will be implemented with actual IDL
      return await executeTransaction("updateFees", [newFee], {})
    },
    [executeTransaction],
  )

  const getAllSwaps = useCallback(async () => {
    // Placeholder - will be implemented with actual IDL
    return await fetchAccounts("swap")
  }, [fetchAccounts])

  return {
    pauseProtocol,
    updateFees,
    getAllSwaps,
    isLoading,
  }
}
