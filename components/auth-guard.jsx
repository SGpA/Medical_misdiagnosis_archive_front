"use client"

import React from "react"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "../hooks/use-auth"

// interface AuthGuardProps {
//   children: React.ReactNode
//   requireAuth?: boolean
//   requireAdmin?: boolean
// }

export function AuthGuard({ children, requireAuth = false, requireAdmin = false }) {
  const { user, isLoading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) {
      if (requireAuth && !isAuthenticated) {
        router.push("/auth/login")
        return
      }

      if (requireAdmin && (!user || user.role !== "ADMIN")) {
        router.push("/")
        return
      }
    }
  }, [user, isLoading, isAuthenticated, requireAuth, requireAdmin, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    )
  }

  if (requireAuth && !isAuthenticated) {
    return null
  }

  if (requireAdmin && (!user || user.role !== "ADMIN")) {
    return null
  }

  return <>{children}</>
}
