"use client"
import { WalletButton } from "@/components/wallet-button"
import { ProgramStatus } from "@/components/program-status"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GlobalConfig } from "@/components/global-config"
import { StakeInfo } from "@/components/stake-info"
import { AdminStakeInfo } from "@/components/admin-stake-info"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UsersList } from "@/components/users-list"
import { UpdateConfig } from "@/components/update-config"
import { ManualPurchase } from "@/components/manual-purchase"
import { EmergencyWithdraw } from "@/components/emergency-withdraw"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LoginForm } from "@/components/login-form"
import { useAuth } from "@/components/auth-provider"
import { useState } from "react"

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("global-config")
  const { isAuthenticated, logout, isAuthEnabled } = useAuth()

  if (isAuthEnabled && !isAuthenticated) {
    return <LoginForm />
  }

  const sections = [
    { value: "global-config", label: "Global Configuration", shortLabel: "Global" },
    { value: "stake-info", label: "Stake Information", shortLabel: "Stake" },
    { value: "admin-stake-info", label: "Admin Stake Info", shortLabel: "Admin" },
    { value: "users", label: "Users", shortLabel: "Users" },
    { value: "update-config", label: "Update Config", shortLabel: "Update" },
    { value: "manual-purchase", label: "Manual Purchase", shortLabel: "Purchase" },
    { value: "emergency-withdraw", label: "Emergency Withdraw", shortLabel: "Emergency" },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">L</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Luxor Swap</h1>
                <p className="text-sm text-muted-foreground">Admin Panel</p>
              </div>
            </div>
            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <Badge variant="secondary" className="bg-accent/20 text-accent-foreground">
                Mainnet
              </Badge>
              {isAuthEnabled && (
                <Button variant="outline" size="sm" onClick={logout}>
                  Logout
                </Button>
              )}
              <WalletButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid gap-4 sm:gap-6">
          {/* Program Status */}
          <ProgramStatus />

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {/* Mobile Dropdown Selector */}
            <div className="md:hidden mb-4">
              <Select value={activeTab} onValueChange={setActiveTab}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select section" />
                </SelectTrigger>
                <SelectContent>
                  {sections.map((section) => (
                    <SelectItem key={section.value} value={section.value}>
                      {section.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Desktop Tabs */}
            <div className="hidden md:block">
              <TabsList className="grid grid-cols-7 w-full">
                {sections.map((section) => (
                  <TabsTrigger key={section.value} value={section.value} className="px-4">
                    {section.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            <TabsContent value="global-config" className="mt-4 sm:mt-6">
              <GlobalConfig />
            </TabsContent>

            <TabsContent value="stake-info" className="mt-4 sm:mt-6">
              <StakeInfo />
            </TabsContent>

            <TabsContent value="admin-stake-info" className="mt-4 sm:mt-6">
              <AdminStakeInfo />
            </TabsContent>

            <TabsContent value="users" className="mt-4 sm:mt-6">
              <UsersList />
            </TabsContent>

            <TabsContent value="update-config" className="mt-4 sm:mt-6">
              <UpdateConfig />
            </TabsContent>

            <TabsContent value="manual-purchase" className="mt-4 sm:mt-6">
              <ManualPurchase />
            </TabsContent>

            <TabsContent value="emergency-withdraw" className="mt-4 sm:mt-6">
              <EmergencyWithdraw />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
