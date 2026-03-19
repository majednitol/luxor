"use client"

import { useState, useEffect } from "react"
import { CheckCircle, XCircle, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Toast {
  id: string
  type: "success" | "error"
  title: string
  message: string
}

interface ToastProps {
  toasts: Toast[]
  onRemove: (id: string) => void
}

export function ToastContainer({ toasts, onRemove }: ToastProps) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  )
}

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id)
    }, 5000)

    return () => clearTimeout(timer)
  }, [toast.id, onRemove])

  return (
    <div
      className={`
      p-4 rounded-lg border shadow-lg backdrop-blur-sm animate-slide-in-right max-w-sm
      ${
        toast.type === "success"
          ? "bg-green-500/10 border-green-500/20 text-green-500"
          : "bg-red-500/10 border-red-500/20 text-red-500"
      }
    `}
    >
      <div className="flex items-start space-x-3">
        {toast.type === "success" ? (
          <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
        ) : (
          <XCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm">{toast.title}</p>
          <p className="text-xs opacity-90 mt-1">{toast.message}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => onRemove(toast.id)} className="h-6 w-6 p-0 hover:bg-white/10">
          <X className="w-3 h-3" />
        </Button>
      </div>
    </div>
  )
}

// Hook for managing toasts
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = (type: "success" | "error", title: string, message: string) => {
    const id = Math.random().toString(36).substr(2, 9)
    setToasts((prev) => [...prev, { id, type, title, message }])
  }

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }

  return {
    toasts,
    addToast,
    removeToast,
    showSuccess: (title: string, message: string) => addToast("success", title, message),
    showError: (title: string, message: string) => addToast("error", title, message),
  }
}
