import { readTable } from "@/lib/db"
import type { Role, User } from "@/types"

const SESSION_KEY = "kasir_session_reset"

export async function login(email: string, password: string): Promise<{ user: User; roles: Role[] }> {
  await delay(400)
  const users = readTable<User>("users")
  const roles = readTable<Role>("roles")
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  )
  if (!user) {
    throw new Error("Email atau password salah")
  }
  if (user.status !== "active") {
    throw new Error("Akun Anda dinonaktifkan, hubungi administrator")
  }
  return { user, roles }
}

export async function requestPasswordReset(email: string): Promise<void> {
  await delay(600)
  const users = readTable<User>("users")
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
  if (!user) {
    throw new Error("Email tidak terdaftar")
  }
  localStorage.setItem(SESSION_KEY, user.id)
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  await delay(600)
  const userId = localStorage.getItem(SESSION_KEY)
  if (!userId || userId !== token) {
    throw new Error("Token reset tidak valid atau sudah kedaluwarsa")
  }
  const users = readTable<User>("users")
  const user = users.find((u) => u.id === userId)
  if (!user) throw new Error("User tidak ditemukan")
  user.password = newPassword
  const idx = users.findIndex((u) => u.id === userId)
  users[idx] = user
  localStorage.setItem("kasir_db_v1_users", JSON.stringify(users))
  localStorage.removeItem(SESSION_KEY)
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
  await delay(400)
  const users = readTable<User>("users")
  const user = users.find((u) => u.id === userId)
  if (!user) throw new Error("User tidak ditemukan")
  if (user.password !== currentPassword) throw new Error("Password lama salah")
  user.password = newPassword
  const idx = users.findIndex((u) => u.id === userId)
  users[idx] = user
  localStorage.setItem("kasir_db_v1_users", JSON.stringify(users))
}

export function getResetToken(): string | null {
  return localStorage.getItem(SESSION_KEY)
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
