"use client"

import { createContext, useContext, type ReactNode, useState, useEffect } from "react"
import { Program } from "@coral-xyz/anchor"
import { useAnchorProvider, type LuxorSwapIDL, luxorSwapIDL } from "@/lib/program"

interface ProgramContextType {
  program: Program | null
  isLoading: boolean
  error: string | null
  setIDL: (idl: LuxorSwapIDL) => void
}

const ProgramContext = createContext<ProgramContextType>({
  program: null,
  isLoading: false,
  error: null,
  setIDL: () => {},
})

interface ProgramProviderProps {
  children: ReactNode
  idl?: LuxorSwapIDL
}

export function ProgramProvider({ children, idl }: ProgramProviderProps) {
  const [currentIDL, setCurrentIDL] = useState<LuxorSwapIDL | undefined>(luxorSwapIDL as LuxorSwapIDL)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const provider = useAnchorProvider()
  const [program, setProgram] = useState<Program | null>(null)

  useEffect(() => {
    if (!provider || !currentIDL) {
      setProgram(null)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const programInstance = new Program(currentIDL, provider)
      setProgram(programInstance)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to initialize program")
      setProgram(null)
    } finally {
      setIsLoading(false)
    }
  }, [provider, currentIDL])

  const setIDL = (newIDL: LuxorSwapIDL) => {
    setCurrentIDL(newIDL)
  }

  return <ProgramContext.Provider value={{ program, isLoading, error, setIDL }}>{children}</ProgramContext.Provider>
}

export const useProgram = () => {
  const context = useContext(ProgramContext)
  if (!context) {
    throw new Error("useProgram must be used within a ProgramProvider")
  }
  return context
}
