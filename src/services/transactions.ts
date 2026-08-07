import { getById, insertRow, readDoc, readTable, removeRow, updateRow, writeTable } from "@/lib/db"
import { generateCode, uid } from "@/lib/utils"
import type {
  CartItem,
  Customer,
  Expense,
  HoldTransaction,
  Product,
  Purchase,
  PurchaseItem,
  ReturnItem,
  ReturnPurchase,
  ReturnSale,
  Sale,
  SaleItem,
  SalePayment,
  Supplier,
} from "@/types"
import { addMovement, getStockRows } from "./stock"

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

function nextSequence(prefix: string): number {
  const key = `kasir_seq_${prefix}`
  const current = Number(localStorage.getItem(key) ?? "0") + 1
  localStorage.setItem(key, String(current))
  return current
}

// ---------- SALES ----------

export interface CreateSaleInput {
  items: CartItem[]
  customerId?: string
  cashierId?: string
  discount: number
  taxPercent: number
  note?: string
  payments: SalePayment[]
  date?: Date
}

export async function createSale(input: CreateSaleInput): Promise<Sale> {
  await delay(400)
  const products = readTable<Product>("products")
  const stocks = getStockRows()
  const prefix = readDoc<any>("settings")?.invoicePrefix ?? "INV"

  const saleItems: SaleItem[] = input.items.map((item) => {
    const product = products.find((p) => p.id === item.productId)
    const totalStock = stocks
      .filter((s) => s.productId === item.productId)
      .reduce((sum, s) => sum + s.quantity, 0)
    if (!product) throw new Error(`Barang tidak ditemukan: ${item.name}`)
    if (totalStock < item.quantity) {
      throw new Error(`Stok ${item.name} tidak mencukupi (tersisa ${totalStock})`)
    }
    return {
      id: uid(),
      saleId: "",
      productId: item.productId,
      quantity: item.quantity,
      price: item.price,
      cost: product.costPrice,
      discount: item.discount,
      total: item.price * item.quantity - item.discount,
    }
  })

  const subtotal = saleItems.reduce((sum, i) => sum + i.total, 0)
  const taxable = Math.max(0, subtotal - input.discount)
  const tax = Math.round((taxable * input.taxPercent) / 100)
  const total = taxable + tax

  const sale: Sale = {
    id: uid(),
    code: generateCode(prefix, nextSequence(prefix)),
    customerId: input.customerId,
    cashierId: input.cashierId,
    date: (input.date ?? new Date()).toISOString(),
    status: "completed",
    subtotal,
    discount: input.discount,
    tax,
    total,
    note: input.note,
    items: saleItems.map((i) => ({ ...i, saleId: "" })),
    payments: input.payments,
  }
  sale.items.forEach((i) => (i.saleId = sale.id))

  insertRow("sales", sale)

  // Deduct stock FIFO across warehouses
  const movementTarget = stocks.filter((s) => s.quantity > 0)
  input.items.forEach((item) => {
    let remaining = item.quantity
    const warehousesForProduct = movementTarget
      .filter((s) => s.productId === item.productId && s.quantity > 0)
      .sort((a, b) => a.quantity - b.quantity)
    for (const wh of warehousesForProduct) {
      if (remaining <= 0) break
      const take = Math.min(wh.quantity, remaining)
      const updated = { ...wh, quantity: wh.quantity - take }
      const allStocks = getStockRows()
      const idx = allStocks.findIndex(
        (s) => s.productId === wh.productId && s.warehouseId === wh.warehouseId
      )
      allStocks[idx] = updated
      writeTable("stocks", allStocks)
      addMovement({
        productId: wh.productId,
        warehouseId: wh.warehouseId,
        type: "OUT",
        reference: sale.code,
        quantity: take,
        beforeQty: wh.quantity,
        afterQty: wh.quantity - take,
        note: `Penjualan ${sale.code}`,
        userId: input.cashierId,
      })
      remaining -= take
    }
  })

  return sale
}

export async function getSales(): Promise<Sale[]> {
  await delay(150)
  const sales = readTable<Sale>("sales")
  const products = readTable<Product>("products")
  const customers = readTable<Customer>("customers")
  const users = readTable<any>("users")
  const productMap = new Map(products.map((p) => [p.id, p]))
  const customerMap = new Map(customers.map((c) => [c.id, c]))
  const userMap = new Map(users.map((u: any) => [u.id, u]))
  return sales
    .map((s) => ({
      ...s,
      customerName: s.customerId ? customerMap.get(s.customerId)?.name : undefined,
      cashierName: s.cashierId ? userMap.get(s.cashierId)?.name : undefined,
      items: s.items.map((i) => ({
        ...i,
        productName: productMap.get(i.productId)?.name ?? i.productId,
      })),
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export async function getSale(id: string): Promise<Sale | undefined> {
  await delay(100)
  const sales = await getSales()
  return sales.find((s) => s.id === id)
}

export async function voidSale(id: string, reason?: string): Promise<void> {
  await delay(300)
  const sales = readTable<Sale>("sales")
  const sale = sales.find((s) => s.id === id)
  if (!sale) throw new Error("Transaksi tidak ditemukan")
  if (sale.status === "void") return

  sales[sales.findIndex((s) => s.id === id)] = { ...sale, status: "void", note: reason ?? sale.note }
  writeTable("sales", sales)

  // Return stock
  sale.items.forEach((item) => {
    const stocks = getStockRows()
    const idx = stocks.findIndex((s) => s.productId === item.productId)
    const beforeQty = idx >= 0 ? stocks[idx].quantity : 0
    if (idx >= 0) stocks[idx] = { ...stocks[idx], quantity: beforeQty + item.quantity }
    else stocks.push({ productId: item.productId, warehouseId: "wh-gudang-toko", quantity: item.quantity })
    writeTable("stocks", stocks)
    addMovement({
      productId: item.productId,
      warehouseId: idx >= 0 ? stocks[idx].warehouseId : "wh-gudang-toko",
      type: "RETURN_IN",
      reference: sale.code,
      quantity: item.quantity,
      beforeQty,
      afterQty: beforeQty + item.quantity,
      note: `Void ${sale.code}${reason ? ` - ${reason}` : ""}`,
    })
  })
}

export async function getSaleSequence(prefix: string): Promise<number> {
  return nextSequence(prefix)
}

// ---------- HOLDS ----------

export async function saveHold(params: {
  cart: CartItem[]
  customerId?: string
  discount: number
  taxPercent: number
  note?: string
  total: number
  userId?: string
}): Promise<HoldTransaction> {
  await delay(200)
  const hold: HoldTransaction = {
    id: uid(),
    code: generateCode("HOLD", nextSequence("HOLD")),
    cart: params.cart,
    customerId: params.customerId,
    note: params.note,
    total: params.total,
    discount: params.discount,
    taxPercent: params.taxPercent,
    userId: params.userId,
    createdAt: new Date().toISOString(),
  }
  return insertRow("holds", hold)
}

export async function getHolds(): Promise<HoldTransaction[]> {
  await delay(150)
  return readTable<HoldTransaction>("holds").sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export async function deleteHold(id: string): Promise<void> {
  await delay(150)
  removeRow("holds", id)
}

// ---------- PURCHASES ----------

export interface CreatePurchaseInput {
  supplierId?: string
  items: { productId: string; quantity: number; cost: number; discount: number }[]
  discount: number
  taxPercent: number
  paymentType: string
  note?: string
  userId?: string
  date?: Date
}

export async function createPurchase(input: CreatePurchaseInput): Promise<Purchase> {
  await delay(400)
  const prefix = readDoc<any>("settings")?.invoicePrefix ?? "INV"
  const purchaseItems: PurchaseItem[] = input.items.map((item) => {
    const total = item.cost * item.quantity - item.discount
    return { id: uid(), purchaseId: "", ...item, total }
  })
  const subtotal = purchaseItems.reduce((sum, i) => sum + i.total, 0)
  const tax = Math.round((Math.max(0, subtotal - input.discount) * input.taxPercent) / 100)
  const total = Math.max(0, subtotal - input.discount) + tax

  const purchase: Purchase = {
    id: uid(),
    code: generateCode(`PO-${prefix}`, nextSequence("PO")),
    supplierId: input.supplierId,
    date: (input.date ?? new Date()).toISOString(),
    status: "received",
    subtotal,
    discount: input.discount,
    tax,
    total,
    paymentType: input.paymentType,
    note: input.note,
    userId: input.userId,
    items: purchaseItems.map((i) => ({ ...i, purchaseId: "" })),
  }
  purchase.items.forEach((i) => (i.purchaseId = purchase.id))
  insertRow("purchases", purchase)

  // Add stock
  const stocks = getStockRows()
  input.items.forEach((item) => {
    const warehouseId = stocks[0]?.warehouseId ?? "wh-gudang-utama"
    const idx = stocks.findIndex((s) => s.productId === item.productId && s.warehouseId === warehouseId)
    const beforeQty = idx >= 0 ? stocks[idx].quantity : 0
    const updated = { productId: item.productId, warehouseId, quantity: beforeQty + item.quantity }
    if (idx >= 0) stocks[idx] = updated
    else stocks.push(updated)
    writeTable("stocks", stocks)
    addMovement({
      productId: item.productId,
      warehouseId,
      type: "IN",
      reference: purchase.code,
      quantity: item.quantity,
      beforeQty,
      afterQty: beforeQty + item.quantity,
      note: `Pembelian ${purchase.code}`,
      userId: input.userId,
    })
  })

  return purchase
}

export async function getPurchases(): Promise<Purchase[]> {
  await delay(150)
  const purchases = readTable<Purchase>("purchases")
  const suppliers = readTable<Supplier>("suppliers")
  const products = readTable<Product>("products")
  const supplierMap = new Map(suppliers.map((s) => [s.id, s]))
  const productMap = new Map(products.map((p) => [p.id, p]))
  return purchases
    .map((p) => ({
      ...p,
      supplierName: p.supplierId ? supplierMap.get(p.supplierId)?.name : undefined,
      items: p.items.map((i) => ({ ...i, productName: productMap.get(i.productId)?.name ?? i.productId })),
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export async function getPurchase(id: string): Promise<Purchase | undefined> {
  await delay(100)
  const purchases = await getPurchases()
  return purchases.find((p) => p.id === id)
}

export async function deletePurchase(id: string): Promise<void> {
  await delay(200)
  removeRow("purchases", id)
}

// ---------- RETURNS ----------

export async function createReturnPurchase(params: {
  purchaseId?: string
  supplierId?: string
  items: ReturnItem[]
  reason?: string
  date?: Date
}): Promise<ReturnPurchase> {
  await delay(350)
  const total = params.items.reduce((sum, i) => sum + i.total, 0)
  const retur: ReturnPurchase = {
    id: uid(),
    code: generateCode("RB", nextSequence("RB")),
    purchaseId: params.purchaseId,
    supplierId: params.supplierId,
    date: (params.date ?? new Date()).toISOString(),
    total,
    reason: params.reason,
    items: params.items,
  }
  insertRow("returnPurchases", retur)
  // return goods to supplier => remove stock
  const stocks = getStockRows()
  params.items.forEach((item) => {
    const idx = stocks.findIndex((s) => s.productId === item.productId)
    const beforeQty = idx >= 0 ? stocks[idx].quantity : 0
    if (idx >= 0) stocks[idx] = { ...stocks[idx], quantity: Math.max(0, beforeQty - item.quantity) }
    writeTable("stocks", stocks)
    addMovement({
      productId: item.productId,
      warehouseId: idx >= 0 ? stocks[idx].warehouseId : "wh-gudang-utama",
      type: "RETURN_OUT",
      reference: retur.code,
      quantity: item.quantity,
      beforeQty,
      afterQty: Math.max(0, beforeQty - item.quantity),
      note: `Retur pembelian ${retur.code}`,
    })
  })
  return retur
}

export async function createReturnSale(params: {
  saleId?: string
  customerId?: string
  items: ReturnItem[]
  reason?: string
  date?: Date
}): Promise<ReturnSale> {
  await delay(350)
  const total = params.items.reduce((sum, i) => sum + i.total, 0)
  const retur: ReturnSale = {
    id: uid(),
    code: generateCode("RJ", nextSequence("RJ")),
    saleId: params.saleId,
    customerId: params.customerId,
    date: (params.date ?? new Date()).toISOString(),
    total,
    reason: params.reason,
    items: params.items,
  }
  insertRow("returnSales", retur)
  // returned goods back to stock
  const stocks = getStockRows()
  params.items.forEach((item) => {
    const idx = stocks.findIndex((s) => s.productId === item.productId)
    const beforeQty = idx >= 0 ? stocks[idx].quantity : 0
    if (idx >= 0) stocks[idx] = { ...stocks[idx], quantity: beforeQty + item.quantity }
    else stocks.push({ productId: item.productId, warehouseId: "wh-gudang-toko", quantity: item.quantity })
    writeTable("stocks", stocks)
    addMovement({
      productId: item.productId,
      warehouseId: idx >= 0 ? stocks[idx].warehouseId : "wh-gudang-toko",
      type: "RETURN_IN",
      reference: retur.code,
      quantity: item.quantity,
      beforeQty,
      afterQty: beforeQty + item.quantity,
      note: `Retur penjualan ${retur.code}`,
    })
  })
  return retur
}

export async function getReturnPurchases(): Promise<ReturnPurchase[]> {
  await delay(150)
  const returns = readTable<ReturnPurchase>("returnPurchases")
  const suppliers = readTable<Supplier>("suppliers")
  const products = readTable<Product>("products")
  const supplierMap = new Map(suppliers.map((s) => [s.id, s]))
  const productMap = new Map(products.map((p) => [p.id, p]))
  return returns
    .map((r) => ({
      ...r,
      supplierName: r.supplierId ? supplierMap.get(r.supplierId)?.name : undefined,
      items: r.items.map((i) => ({ ...i, productName: productMap.get(i.productId)?.name ?? i.productId })),
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export async function getReturnSales(): Promise<ReturnSale[]> {
  await delay(150)
  const returns = readTable<ReturnSale>("returnSales")
  const customers = readTable<Customer>("customers")
  const products = readTable<Product>("products")
  const customerMap = new Map(customers.map((c) => [c.id, c]))
  const productMap = new Map(products.map((p) => [p.id, p]))
  return returns
    .map((r) => ({
      ...r,
      customerName: r.customerId ? customerMap.get(r.customerId)?.name : undefined,
      items: r.items.map((i) => ({ ...i, productName: productMap.get(i.productId)?.name ?? i.productId })),
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

// ---------- EXPENSES ----------

export async function getExpenses(): Promise<Expense[]> {
  await delay(150)
  return readTable<Expense>("expenses").sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
}

export async function createExpense(data: Omit<Expense, "id" | "createdAt">): Promise<Expense> {
  await delay(250)
  const expense: Expense = { id: uid(), ...data, createdAt: new Date().toISOString() }
  return insertRow("expenses", expense)
}

export async function updateExpense(id: string, data: Partial<Expense>): Promise<void> {
  await delay(200)
  updateRow<Expense>("expenses", id, data)
}

export async function deleteExpense(id: string): Promise<void> {
  await delay(150)
  removeRow("expenses", id)
}

export async function getPurchaseSupplier(id: string): Promise<Supplier | undefined> {
  return getById<Supplier>("suppliers", id)
}
