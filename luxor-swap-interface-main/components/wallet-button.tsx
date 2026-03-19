"use client"

import { useWallet } from "@solana/wallet-adapter-react"
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui"

export function WalletButton() {
  const { connected, publicKey } = useWallet()

  if (connected && publicKey) {
    return (
      <WalletMultiButton className="!bg-secondary !text-secondary-foreground hover:!bg-secondary/80 !border-border glow-orange !rounded-lg !px-4 !py-2 !text-sm !font-medium" />
    )
  }

  return (
    <WalletMultiButton className="!bg-primary !text-primary-foreground hover:!bg-primary/90 !border-0 glow-orange-intense !rounded-lg !px-6 !py-3 !text-lg !font-semibold !w-full" />
  )
}
