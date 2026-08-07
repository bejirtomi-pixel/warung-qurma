import { NavLink, useNavigate } from "react-router-dom"
import { ChevronsLeft, ChevronsRight, ScanLine, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { NAVIGATION } from "@/lib/navigation"
import { cn } from "@/lib/utils"
import { usePermission } from "@/stores/auth-store"
import { useUIStore } from "@/stores/ui-store"

interface SidebarProps {
  mobile?: boolean
}

export function Sidebar({ mobile }: SidebarProps) {
  const collapsed = useUIStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen)
  const { has } = usePermission()
  const navigate = useNavigate()

  const visibleGroups = NAVIGATION.map((group) => ({
    ...group,
    items: group.items.filter((item) => (item.permission ? has(item.permission) : true)),
  })).filter((group) => group.items.length > 0)

  return (
    <div
      className={cn(
        "flex h-full flex-col border-r bg-card transition-all duration-300",
        collapsed && !mobile ? "w-16" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-14 items-center border-b px-4",
          collapsed && !mobile ? "justify-center px-0" : "justify-between"
        )}
      >
        {(!collapsed || mobile) && (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ScanLine className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold">Kasir Pro</p>
              <p className="text-[10px] text-muted-foreground">Toko Professional</p>
            </div>
          </div>
        )}
        {mobile ? (
          <Button variant="ghost" size="iconSm" onClick={() => setMobileNavOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="ghost" size="iconSm" onClick={toggleSidebar} className="hidden lg:inline-flex">
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          </Button>
        )}
      </div>

      <nav className="scrollbar-thin flex-1 space-y-5 overflow-y-auto p-3">
        {visibleGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            {(!collapsed || mobile) && (
              <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const link = (
                  <NavLink
                    to={item.href}
                    onClick={() => mobile && setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "group flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-colors",
                        collapsed && !mobile ? "justify-center px-0" : "",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )
                    }
                  >
                    <Icon className={cn("h-4 w-4 shrink-0", collapsed && !mobile && "mx-auto")} />
                    {(!collapsed || mobile) && (
                      <>
                        <span className="flex-1 truncate">{item.title}</span>
                        {item.badge && (
                          <span className="rounded bg-primary px-1.5 py-0.5 text-[9px] font-bold text-primary-foreground">
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                )
                return collapsed && !mobile ? (
                  <TooltipProvider key={item.href}>
                    <Tooltip delayDuration={200}>
                      <TooltipTrigger asChild>{link}</TooltipTrigger>
                      <TooltipContent side="right">{item.title}</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <div key={item.href}>{link}</div>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {(!collapsed || mobile) && (
        <div className="border-t p-3">
          <div className="rounded-lg bg-primary/5 p-3">
            <p className="text-xs font-semibold">Butuh bantuan?</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Hubungi administrator toko untuk bantuan sistem.</p>
            <Button
              variant="link"
              size="sm"
              className="mt-1 h-auto p-0 text-xs"
              onClick={() => navigate("/settings")}
            >
              Buka Pengaturan
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
