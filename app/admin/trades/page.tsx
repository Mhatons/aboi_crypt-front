"use client"

import { TradeManagement } from "@/components/trade-management"
import { AdminHeader } from "@/components/admin-header"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"

export default function AdminTradesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <AdminHeader />
      
      {/* Back to Dashboard Button */}
      <div className="container mx-auto px-4 py-4">
        <Link href="/admin/dashboard">
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
      
      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Trade Management</h1>
          <p className="text-gray-300">Monitor and manage all user trading activities</p>
        </div>
        <Suspense fallback={<div className="text-white">Loading trade management...</div>}>
          <TradeManagement />
        </Suspense>
      </main>
    </div>
  )
} 