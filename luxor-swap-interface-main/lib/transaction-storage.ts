interface Transaction {
  id: string
  type: "claim" | "purchase"
  amount: number
  token: string
  receivedAmount?: number
  receivedToken?: string
  status: "success" | "failed" | "pending"
  timestamp: number
  signature: string
  walletAddress: string
}

export function storeTransaction(
  walletAddress: string,
  transaction: Omit<Transaction, "id" | "timestamp" | "walletAddress">,
) {
  try {
    const id = Math.random().toString(36).substr(2, 9)
    const timestamp = Date.now()

    const newTransaction: Transaction = {
      id,
      timestamp,
      walletAddress,
      ...transaction,
    }

    const key = `luxor_transactions_${walletAddress}`
    const existing = localStorage.getItem(key)
    const transactions = existing ? JSON.parse(existing) : []

    transactions.push(newTransaction)

    // Keep only last 50 transactions
    if (transactions.length > 50) {
      transactions.splice(0, transactions.length - 50)
    }

    localStorage.setItem(key, JSON.stringify(transactions))
  } catch (error) {
    console.error("Error storing transaction:", error)
  }
}

export function addTransaction(transaction: Omit<Transaction, "id">) {
  try {
    const { walletAddress, ...transactionData } = transaction
    storeTransaction(walletAddress, transactionData)
  } catch (error) {
    console.error("Error adding transaction:", error)
  }
}

export function getTransactions(walletAddress: string): Transaction[] {
  try {
    const key = `luxor_transactions_${walletAddress}`
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error("Error loading transactions:", error)
    return []
  }
}
