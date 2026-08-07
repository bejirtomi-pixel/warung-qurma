import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { Role, User } from "@/types"

interface AuthState {
  user: User | null
  roles: Role[]
  sessionStart: string | null
  login: (user: User, roles: Role[]) => void
  logout: () => void
  updateUser: (user: User) => void
  setRoles: (roles: Role[]) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      roles: [],
      sessionStart: null,
      login: (user, roles) => set({ user, roles, sessionStart: new Date().toISOString() }),
      logout: () => set({ user: null, sessionStart: null }),
      updateUser: (user) => set({ user }),
      setRoles: (roles) => set({ roles }),
    }),
    { name: "kasir_auth" }
  )
)

export function usePermission() {
  const user = useAuthStore((s) => s.user)
  const roles = useAuthStore((s) => s.roles)

  const role = roles.find((r) => r.id === user?.roleId)

  function has(permission: string): boolean {
    if (!user || user.status !== "active") return false
    return role?.permissions.includes(permission) ?? false
  }

  return { has, role }
}

export function useIsAuthenticated(): boolean {
  const user = useAuthStore((s) => s.user)
  return user !== null && user.status === "active"
}
