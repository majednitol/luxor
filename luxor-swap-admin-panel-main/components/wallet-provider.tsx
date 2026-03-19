"use client"

import { WalletAdapterNetwork } from "@solana/wallet-adapter-base"
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react"
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui"
import { useWalletConfig } from "@/lib/wallet"
import type { ReactNode } from "react"

// Import wallet adapter CSS
import "@solana/wallet-adapter-react-ui/styles.css"

interface WalletContextProviderProps {
  children: ReactNode
  network?: WalletAdapterNetwork
}

export function WalletContextProvider({
  children,
  network = WalletAdapterNetwork.Mainnet,
}: WalletContextProviderProps) {
  const { endpoint, wallets } = useWalletConfig(network)

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  )
}
