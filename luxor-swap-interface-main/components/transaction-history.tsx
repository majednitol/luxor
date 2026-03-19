"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X, ExternalLink, Clock, CheckCircle, XCircle, Copy } from "lucide-react"
import { useWallet } from "@solana/wallet-adapter-react"

interface Transaction {
  id: string
  type: "claim" | "purchase"
  amount: string
  token: string
  status: "success" | "failed" | "pending"
  timestamp: number
  signature?: string
}

interface TransactionHistoryProps {
  isOpen: boolean
  onClose: () => void
}

export function TransactionHistory({ isOpen, onClose }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [copiedTx, setCopiedTx] = useState<string | null>(null)
  const { publicKey } = useWallet()

  useEffect(() => {
    if (isOpen && publicKey) {
      loadTransactions()
    }
  }, [isOpen, publicKey])

  const loadTransactions = () => {
    try {
      const stored = localStorage.getItem(`luxor_transactions_${publicKey?.toString()}`)
      if (stored) {
        const parsedTransactions = JSON.parse(stored)
        setTransactions(parsedTransactions.sort((a: Transaction, b: Transaction) => b.timestamp - a.timestamp))
      }
    } catch (error) {
      console.error("Error loading transactions:", error)
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  const copyToClipboard = async (text: string, txId: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedTx(txId)
      setTimeout(() => setCopiedTx(null), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return (
          <div className="flex items-center justify-center w-8 h-8 bg-green-500/20 rounded-full">
            <CheckCircle className="w-4 h-4 text-green-500" />
          </div>
        )
      case "failed":
        return (
          <div className="flex items-center justify-center w-8 h-8 bg-red-500/20 rounded-full">
            <XCircle className="w-4 h-4 text-red-500" />
          </div>
        )
      case "pending":
        return (
          <div className="flex items-center justify-center w-8 h-8 bg-yellow-500/20 rounded-full">
            <Clock className="w-4 h-4 text-yellow-500 animate-pulse" />
          </div>
        )
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "text-green-500"
      case "failed":
        return "text-red-500"
      case "pending":
        return "text-yellow-500"
      default:
        return "text-muted-foreground"
    }
  }

  const truncateSignature = (signature: string) => {
    return `${signature.slice(0, 8)}...${signature.slice(-8)}`
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-end">
      <div className="w-full max-w-md bg-card border-l border-border h-full overflow-hidden animate-slide-in-right">
        <div className="p-6 border-b border-border bg-gradient-to-r from-orange-500/10 to-purple-500/10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Transaction History</h2>
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0 hover:bg-muted">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto h-full">
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No transactions yet</p>
              <p className="text-sm text-muted-foreground/60 mt-2">Your transaction history will appear here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((tx) => (
                <Card
                  key={tx.id}
                  className="p-5 bg-gradient-to-br from-muted/40 to-muted/20 border-border/40 hover:border-border/60 transition-all duration-200 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(tx.status)}
                      <div>
                        <h3 className="font-semibold text-foreground capitalize">{tx.type} Transaction</h3>
                        <p className={`text-sm font-medium ${getStatusColor(tx.status)} capitalize`}>{tx.status}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{formatDate(tx.timestamp)}</p>
                    </div>
                  </div>

                  <div className="mb-4 p-3 bg-background/50 rounded-lg border border-border/30">
                    <p className="text-lg font-bold text-foreground">
                      {tx.amount} <span className="text-orange-500">{tx.token}</span>
                    </p>
                  </div>

                  {tx.signature && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-background/30 rounded-lg border border-border/20">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground mb-1">Transaction ID</p>
                          <p className="text-sm font-mono text-foreground truncate">
                            {truncateSignature(tx.signature)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 ml-2 hover:bg-muted"
                          onClick={() => copyToClipboard(tx.signature!, tx.id)}
                        >
                          {copiedTx === tx.id ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full h-9 bg-gradient-to-r from-orange-500/10 to-purple-500/10 hover:from-orange-500/20 hover:to-purple-500/20 border-orange-500/30 hover:border-orange-500/50 transition-all duration-200"
                        onClick={() => window.open(`https://solscan.io/tx/${tx.signature}`, "_blank")}
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View on Solscan
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
