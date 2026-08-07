import { Navigate, Outlet, useLocation } from "react-router-dom"

import { useIsAuthenticated } from "@/stores/auth-store"

export function AuthLayout() {
  const isAuthenticated = useIsAuthenticated()
  const location = useLocation()

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
      <span className="sr-only">path:{location.pathname}</span>
    </div>
  )
}
