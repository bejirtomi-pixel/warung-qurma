import { insertRow, readTable, writeTable } from "@/lib/db"
import { uid } from "@/lib/utils"
import type { Stock, StockMovement, StockOpname, Warehouse } from "@/types"

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function getStockRows(): Stock[] {
  return readTable<Stock>("stocks")
}

export function addMovement(data: Omit<StockMovement, "id" | "createdAt">): StockMovement {
  const movement: StockMovement = {
    ...data,
    id: uid(),
    createdAt: new Date().toISOString(),
  }
  insertRow("movements", movement)
  return movement
}

async function applyStockChange(
  productId: string,
  warehouseId: string,
  delta: number,
  type: StockMovement["type"],
  reference: string | undefined,
  note: string | undefined,
  userId: string | undefined
): Promise<void> {
  const stocks = getStockRows()
  const idx = stocks.findIndex((s) => s.productId === productId && s.warehouseId === warehouseId)
  const beforeQty = idx >= 0 ? stocks[idx].quantity : 0
  const afterQty = Math.max(0, beforeQty + delta)
  if (idx >= 0) {
    stocks[idx] = { ...stocks[idx], quantity: afterQty }
  } else {
    stocks.push({ productId, warehouseId, quantity: afterQty })
  }
  writeTable("stocks", stocks)
  addMovement({
    productId,
    warehouseId,
    type,
    reference,
    quantity: Math.abs(delta),
    beforeQty,
    afterQty,
    note,
    userId,
  })
}

export async function stockIn(params: {
  productId: string
  warehouseId: string
  quantity: number
  note?: string
  userId?: string
}): Promise<void> {
  await delay(250)
  await applyStockChange(
    params.productId,
    params.warehouseId,
    params.quantity,
    "IN",
    "STOCK-IN",
    params.note ?? "Stok masuk",
    params.userId
  )
}

export async function stockOut(params: {
  productId: string
  warehouseId: string
  quantity: number
  note?: string
  userId?: string
}): Promise<void> {
  await delay(250)
  const stocks = getStockRows()
  const current = stocks.find((s) => s.productId === params.productId && s.warehouseId === params.warehouseId)
  if (!current || current.quantity < params.quantity) {
    throw new Error("Stok tidak mencukupi")
  }
  await applyStockChange(
    params.productId,
    params.warehouseId,
    -params.quantity,
    "OUT",
    "STOCK-OUT",
    params.note ?? "Stok keluar",
    params.userId
  )
}

export async function adjustStock(params: {
  productId: string
  warehouseId: string
  quantity: number
  reason?: string
  userId?: string
}): Promise<void> {
  await delay(250)
  const stocks = getStockRows()
  const current = stocks.find((s) => s.productId === params.productId && s.warehouseId === params.warehouseId)
  const beforeQty = current?.quantity ?? 0
  const delta = params.quantity - beforeQty
  await applyStockChange(
    params.productId,
    params.warehouseId,
    delta,
    "ADJUSTMENT",
    "ADJUST",
    params.reason ?? `Penyesuaian stok: ${beforeQty} → ${params.quantity}`,
    params.userId
  )
}

export async function mutateStock(params: {
  productId: string
  fromWarehouseId: string
  toWarehouseId: string
  quantity: number
  note?: string
  userId?: string
}): Promise<void> {
  await delay(300)
  const stocks = getStockRows()
  const from = stocks.find(
    (s) => s.productId === params.productId && s.warehouseId === params.fromWarehouseId
  )
  if (!from || from.quantity < params.quantity) {
    throw new Error("Stok asal tidak mencukupi")
  }
  const toIdx = stocks.findIndex(
    (s) => s.productId === params.productId && s.warehouseId === params.toWarehouseId
  )
  const toBefore = toIdx >= 0 ? stocks[toIdx].quantity : 0
  const next = [...stocks]
  if (toIdx >= 0) {
    next[toIdx] = { ...next[toIdx], quantity: toBefore + params.quantity }
  } else {
    next.push({ productId: params.productId, warehouseId: params.toWarehouseId, quantity: params.quantity })
  }
  const fromIdx = next.findIndex(
    (s) => s.productId === params.productId && s.warehouseId === params.fromWarehouseId
  )
  if (fromIdx >= 0) next[fromIdx] = { ...next[fromIdx], quantity: from.quantity - params.quantity }
  writeTable("stocks", next)

  addMovement({
    productId: params.productId,
    warehouseId: params.fromWarehouseId,
    type: "MUTATION_OUT",
    reference: "MUTATE",
    quantity: params.quantity,
    beforeQty: from.quantity,
    afterQty: from.quantity - params.quantity,
    note: `Mutasi ke ${params.note ?? "gudang lain"}`,
    userId: params.userId,
  })
  addMovement({
    productId: params.productId,
    warehouseId: params.toWarehouseId,
    type: "MUTATION_IN",
    reference: "MUTATE",
    quantity: params.quantity,
    beforeQty: toBefore,
    afterQty: toBefore + params.quantity,
    note: `Mutasi masuk ${params.note ?? ""}`,
    userId: params.userId,
  })
}

export async function getMovements(): Promise<StockMovement[]> {
  await delay(150)
  const movements = readTable<StockMovement>("movements")
  const products = readTable<any>("products")
  const warehouses = readTable<Warehouse>("warehouses")
  const users = readTable<any>("users")
  const productMap = new Map(products.map((p: any) => [p.id, p]))
  const warehouseMap = new Map(warehouses.map((w) => [w.id, w]))
  const userMap = new Map(users.map((u: any) => [u.id, u]))
  return movements
    .map((m) => ({
      ...m,
      productName: productMap.get(m.productId)?.name,
      warehouseName: warehouseMap.get(m.warehouseId)?.name,
      userName: userMap.get(m.userId ?? "")?.name,
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export async function getOpnames(): Promise<StockOpname[]> {
  await delay(150)
  return readTable<StockOpname>("opnames").sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export async function createOpname(params: {
  name: string
  warehouseId: string
  note?: string
  userId?: string
}): Promise<StockOpname> {
  await delay(250)
  const products = readTable<any>("products")
  const stocks = getStockRows()
  const items = products
    .map((p: any) => {
      const systemQty =
        stocks.find((s) => s.productId === p.id && s.warehouseId === params.warehouseId)?.quantity ?? 0
      return {
        productId: p.id,
        productName: p.name,
        systemQty,
        actualQty: systemQty,
        diffQty: 0,
      }
    })
    .filter((i) => i.systemQty > 0)

  const opname: StockOpname = {
    id: uid(),
    name: params.name,
    warehouseId: params.warehouseId,
    status: "in_progress",
    note: params.note,
    userId: params.userId,
    items,
    createdAt: new Date().toISOString(),
  }
  return insertRow("opnames", opname)
}

export async function completeOpname(id: string, items: StockOpname["items"], userId?: string): Promise<void> {
  await delay(300)
  const opnames = readTable<StockOpname>("opnames")
  const opname = opnames.find((o) => o.id === id)
  if (!opname) throw new Error("Opname tidak ditemukan")
  const stocks = getStockRows()
  const next = [...stocks]
  items.forEach((item) => {
    const idx = next.findIndex(
      (s) => s.productId === item.productId && s.warehouseId === opname.warehouseId
    )
    const beforeQty = idx >= 0 ? next[idx].quantity : 0
    if (beforeQty === item.actualQty) return
    if (idx >= 0) next[idx] = { ...next[idx], quantity: item.actualQty }
    else next.push({ productId: item.productId, warehouseId: opname.warehouseId, quantity: item.actualQty })
    addMovement({
      productId: item.productId,
      warehouseId: opname.warehouseId,
      type: "OPNAME",
      reference: opname.name,
      quantity: Math.abs(beforeQty - item.actualQty),
      beforeQty,
      afterQty: item.actualQty,
      note: `Opname: ${beforeQty} → ${item.actualQty}`,
      userId,
    })
  })
  writeTable("stocks", next)
  const idx = opnames.findIndex((o) => o.id === id)
  opnames[idx] = { ...opname, items, status: "done" }
  writeTable("opnames", opnames)
}

export async function deleteOpname(id: string): Promise<void> {
  await delay(200)
  writeTable("opnames", readTable<StockOpname>("opnames").filter((o) => o.id !== id))
}

export async function getWarehouseStock(warehouseId: string) {
  await delay(100)
  const stocks = getStockRows().filter((s) => s.warehouseId === warehouseId)
  const products = readTable<any>("products")
  const productMap = new Map(products.map((p: any) => [p.id, p]))
  return stocks
    .map((s) => ({
      ...s,
      product: productMap.get(s.productId),
      name: productMap.get(s.productId)?.name,
    }))
    .filter((s) => s.product)
    .sort((a: any, b: any) => String(a.name).localeCompare(String(b.name)))
}
