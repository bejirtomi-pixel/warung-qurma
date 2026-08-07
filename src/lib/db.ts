const PREFIX = "kasir_db_v1_"

export const TABLES = {
  users: "users",
  roles: "roles",
  categories: "categories",
  units: "units",
  suppliers: "suppliers",
  customers: "customers",
  warehouses: "warehouses",
  products: "products",
  stocks: "stocks",
  movements: "movements",
  opnames: "opnames",
  purchases: "purchases",
  sales: "sales",
  returnPurchases: "returnPurchases",
  returnSales: "returnSales",
  expenses: "expenses",
  holds: "holds",
  settings: "settings",
  paymentMethods: "paymentMethods",
  auditLogs: "auditLogs",
} as const

export type TableName = (typeof TABLES)[keyof typeof TABLES]

export function readTable<T>(table: TableName): T[] {
  try {
    const raw = localStorage.getItem(PREFIX + table)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

export function readDoc<T>(table: TableName): T | undefined {
  try {
    const raw = localStorage.getItem(PREFIX + table)
    if (!raw) return undefined
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? undefined : (parsed as T)
  } catch {
    return undefined
  }
}

export function writeDoc<T>(table: TableName, doc: T): void {
  localStorage.setItem(PREFIX + table, JSON.stringify(doc))
}

export function writeTable<T>(table: TableName, rows: T[]): void {
  localStorage.setItem(PREFIX + table, JSON.stringify(rows))
}

export function insertRow<T extends { id: string }>(table: TableName, row: T): T {
  const rows = readTable<T>(table)
  rows.push(row)
  writeTable(table, rows)
  return row
}

export function updateRow<T extends { id: string }>(table: TableName, id: string, patch: Partial<T>): T | undefined {
  const rows = readTable<T>(table)
  const idx = rows.findIndex((r) => r.id === id)
  if (idx === -1) return undefined
  const updated = { ...rows[idx], ...patch, id }
  rows[idx] = updated
  writeTable(table, rows)
  return updated
}

export function removeRow<T extends { id: string }>(table: TableName, id: string): void {
  const rows = readTable<T>(table).filter((r) => r.id !== id)
  writeTable(table, rows)
}

export function getById<T extends { id: string }>(table: TableName, id: string): T | undefined {
  return readTable<T>(table).find((r) => r.id === id)
}

export function resetDB(): void {
  Object.values(TABLES).forEach((table) => localStorage.removeItem(PREFIX + table))
}

export function dbExists(): boolean {
  return localStorage.getItem(PREFIX + TABLES.roles) !== null
}
