"use client"

import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"
import { useWallet } from "@solana/wallet-adapter-react"
import { Wallet } from "lucide-react"

export function WalletButton() {
  const { connected, publicKey } = useWallet()

  if (connected && publicKey) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-lg">
          <Wallet className="h-4 w-4 text-primary" />
          <span className="text-sm font-mono">
            {publicKey.toString().slice(0, 4)}...{publicKey.toString().slice(-4)}
          </span>
        </div>
        <WalletMultiButton className="!bg-secondary !text-secondary-foreground hover:!bg-secondary/80" />
      </div>
    )
  }

  return <WalletMultiButton className="!bg-primary !text-primary-foreground hover:!bg-primary/90" />
}
