import { insertRow, readDoc, readTable, removeRow, updateRow, writeDoc, writeTable } from "@/lib/db"
import { uid } from "@/lib/utils"
import type { PaymentMethod, Role, StoreSetting, User } from "@/types"

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

const DEFAULT_SETTING: StoreSetting = {
  storeName: "Toko Saya",
  storeAddress: "",
  storePhone: "",
  storeEmail: "",
  storeLogo: "",
  taxPercent: 0,
  currency: "IDR",
  invoicePrefix: "INV",
  receiptFooter: "Terima kasih sudah berbelanja",
}

export async function getSetting(): Promise<StoreSetting> {
  await delay(100)
  return readDoc<StoreSetting>("settings") ?? DEFAULT_SETTING
}

export async function updateSetting(data: Partial<StoreSetting>): Promise<StoreSetting> {
  await delay(250)
  const current = readDoc<StoreSetting>("settings") ?? DEFAULT_SETTING
  const updated = { ...current, ...data }
  writeDoc("settings", updated)
  return updated
}

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  await delay(100)
  return readTable<PaymentMethod>("paymentMethods")
}

export async function updatePaymentMethods(methods: PaymentMethod[]): Promise<void> {
  await delay(200)
  writeTable("paymentMethods", methods)
}

export async function getUsers(): Promise<(User & { roleName?: string })[]> {
  await delay(150)
  const users = readTable<User>("users")
  const roles = readTable<Role>("roles")
  const roleMap = new Map(roles.map((r) => [r.id, r]))
  return users.map((u) => ({ ...u, roleName: roleMap.get(u.roleId)?.displayName ?? u.roleId }))
}

export async function createUser(data: {
  name: string
  email: string
  password: string
  phone?: string
  roleId: string
}): Promise<User> {
  await delay(250)
  const users = readTable<User>("users")
  if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
    throw new Error("Email sudah terdaftar")
  }
  const user: User = {
    id: uid(),
    name: data.name,
    email: data.email,
    password: data.password,
    phone: data.phone,
    roleId: data.roleId,
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  insertRow("users", user)
  return user
}

export async function updateUser(id: string, data: Partial<User>): Promise<void> {
  await delay(250)
  const users = readTable<User>("users")
  const exists = users.find((u) => u.id === id)
  if (!exists) throw new Error("User tidak ditemukan")
  if (data.email && users.some((u) => u.id !== id && u.email.toLowerCase() === data.email!.toLowerCase())) {
    throw new Error("Email sudah terdaftar")
  }
  updateRow<User>("users", id, { ...data, updatedAt: new Date().toISOString() })
}

export async function deleteUser(id: string): Promise<void> {
  await delay(200)
  removeRow("users", id)
}

export async function getRoles(): Promise<Role[]> {
  await delay(100)
  return readTable<Role>("roles")
}

export async function createRole(data: Omit<Role, "id">): Promise<Role> {
  await delay(250)
  const roles = readTable<Role>("roles")
  if (roles.some((r) => r.name.toLowerCase() === data.name.toLowerCase())) {
    throw new Error("Nama role sudah ada")
  }
  const role: Role = { ...data, id: uid(), isSystem: false }
  insertRow("roles", role)
  return role
}

export async function updateRole(id: string, data: Partial<Role>): Promise<void> {
  await delay(250)
  updateRow<Role>("roles", id, data)
}

export async function deleteRole(id: string): Promise<void> {
  await delay(200)
  removeRow("roles", id)
}

export async function getAuditLogs(): Promise<Record<string, any>[]> {
  await delay(100)
  return readTable<Record<string, any>>("auditLogs").sort(
    (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export function logAudit(action: string, module: string, detail?: string): void {
  const logs = readTable<Record<string, any>>("auditLogs")
  logs.unshift({
    id: crypto.randomUUID?.() ?? `log-${Date.now()}`,
    action,
    module,
    detail,
    createdAt: new Date().toISOString(),
  })
  writeTable("auditLogs", logs.slice(0, 500))
}
