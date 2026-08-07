import { Navigate, Outlet, useLocation } from "react-router-dom"

import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { useIsAuthenticated } from "@/stores/auth-store"
import { useUIStore } from "@/stores/ui-store"
import { cn } from "@/lib/utils"
import { TooltipProvider } from "@/components/ui/tooltip"

export function AppLayout() {
  const isAuthenticated = useIsAuthenticated()
  const collapsed = useUIStore((s) => s.sidebarCollapsed)
  const mobileNavOpen = useUIStore((s) => s.mobileNavOpen)
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden bg-muted/30">
        <aside
          className={cn(
            "hidden h-full shrink-0 lg:block",
            collapsed ? "lg:w-16" : "lg:w-64"
          )}
        >
          <Sidebar />
        </aside>

        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/60" onClick={() => setMobileNavOpen(false)} />
            <aside className="absolute inset-y-0 left-0 z-10">
              <Sidebar mobile />
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="scrollbar-thin flex-1 overflow-y-auto p-4 md:p-6">
            <div key={location.pathname} className="animate-fade-in mx-auto w-full max-w-[1400px]">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}
