import { readTable } from "@/lib/db"
import { endOfDay, startOfDay } from "@/lib/utils"
import type { Product } from "@/types"
import { getProducts } from "./master"
import { getExpenses, getPurchases, getReturnPurchases, getReturnSales, getSales } from "./transactions"

export interface DashboardStats {
  todaySales: number
  todaySalesCount: number
  todayPurchases: number
  monthRevenue: number
  monthRevenuePrev: number
  monthProfit: number
  totalProducts: number
  totalTransactions: number
  lowStockCount: number
  todayTrend: number
  monthTrend: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const sales = await getSales()
  const purchases = await getPurchases()
  const expenses = await getExpenses()
  const products = await getProducts()
  const now = new Date()

  const todayStart = startOfDay(now).getTime()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime()

  const todaySales = sales
    .filter((s) => s.status === "completed" && new Date(s.date).getTime() >= todayStart)
    .reduce((sum, s) => sum + s.total, 0)
  const todaySalesCount = sales.filter(
    (s) => s.status === "completed" && new Date(s.date).getTime() >= todayStart
  ).length

  const todayPurchases = purchases
    .filter((p) => new Date(p.date).getTime() >= todayStart)
    .reduce((sum, p) => sum + p.total, 0)

  const monthRevenue = sales
    .filter((s) => s.status === "completed" && new Date(s.date).getTime() >= monthStart)
    .reduce((sum, s) => sum + s.total, 0)
  const monthRevenuePrev = sales
    .filter(
      (s) =>
        s.status === "completed" &&
        new Date(s.date).getTime() >= prevMonthStart &&
        new Date(s.date).getTime() < monthStart
    )
    .reduce((sum, s) => sum + s.total, 0)

  const monthSales = sales
    .filter((s) => s.status === "completed" && new Date(s.date).getTime() >= monthStart)
  const monthCost = monthSales.reduce(
    (sum, s) => sum + s.items.reduce((si, i) => si + i.cost * i.quantity, 0),
    0
  )
  const monthExpense = expenses
    .filter((e) => new Date(e.date).getTime() >= monthStart)
    .reduce((sum, e) => sum + e.amount, 0)
  const monthProfit = monthRevenue - monthCost - monthExpense

  // yesterday sales for trend
  const yesterdayStart = startOfDay(addDaysLocal(now, -1)).getTime()
  const yesterdaySales = sales
    .filter(
      (s) =>
        s.status === "completed" &&
        new Date(s.date).getTime() >= yesterdayStart &&
        new Date(s.date).getTime() < todayStart
    )
    .reduce((sum, s) => sum + s.total, 0)

  const todayTrend = yesterdaySales > 0 ? Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 100) : todaySales > 0 ? 100 : 0
  const monthTrend = monthRevenuePrev > 0 ? Math.round(((monthRevenue - monthRevenuePrev) / monthRevenuePrev) * 100) : monthRevenue > 0 ? 100 : 0

  return {
    todaySales,
    todaySalesCount,
    todayPurchases,
    monthRevenue,
    monthRevenuePrev,
    monthProfit,
    totalProducts: products.length,
    totalTransactions: sales.length,
    lowStockCount: products.filter((p) => p.stock <= p.minStock).length,
    todayTrend,
    monthTrend,
  }
}

function addDaysLocal(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

export interface SalesTrendPoint {
  date: string
  label: string
  sales: number
  purchases: number
}

export async function getSalesTrend(days = 14): Promise<SalesTrendPoint[]> {
  const sales = await getSales()
  const purchases = await getPurchases()
  const points: SalesTrendPoint[] = []
  const now = new Date()

  for (let i = days - 1; i >= 0; i--) {
    const day = addDaysLocal(now, -i)
    const start = startOfDay(day).getTime()
    const end = endOfDay(day).getTime()
    const salesTotal = sales
      .filter((s) => s.status === "completed" && new Date(s.date).getTime() >= start && new Date(s.date).getTime() <= end)
      .reduce((sum, s) => sum + s.total, 0)
    const purchasesTotal = purchases
      .filter((p) => new Date(p.date).getTime() >= start && new Date(p.date).getTime() <= end)
      .reduce((sum, p) => sum + p.total, 0)
    points.push({
      date: day.toISOString(),
      label: new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short" }).format(day),
      sales: salesTotal,
      purchases: purchasesTotal,
    })
  }
  return points
}

export interface TopProduct {
  id: string
  name: string
  quantity: number
  revenue: number
}

export async function getTopProducts(limit = 5): Promise<TopProduct[]> {
  const sales = await getSales()
  const products = readTable<Product>("products")
  const map = new Map<string, TopProduct>()
  sales
    .filter((s) => s.status === "completed")
    .forEach((s) =>
      s.items.forEach((i) => {
        const current = map.get(i.productId) ?? { id: i.productId, name: products.find((p) => p.id === i.productId)?.name ?? "Produk", quantity: 0, revenue: 0 }
        current.quantity += i.quantity
        current.revenue += i.total
        map.set(i.productId, current)
      })
    )
  return Array.from(map.values()).sort((a, b) => b.quantity - a.quantity).slice(0, limit)
}

export interface RecentTransaction {
  id: string
  code: string
  type: "sale" | "purchase"
  total: number
  date: string
  customerName?: string
  supplierName?: string
  cashierName?: string
}

export async function getRecentTransactions(limit = 8): Promise<RecentTransaction[]> {
  const sales = await getSales()
  const purchases = await getPurchases()
  const recent: RecentTransaction[] = [
    ...sales.map((s) => ({
      id: s.id,
      code: s.code,
      type: "sale" as const,
      total: s.total,
      date: s.date,
      customerName: s.customerName,
      cashierName: s.cashierName,
    })),
    ...purchases.map((p) => ({
      id: p.id,
      code: p.code,
      type: "purchase" as const,
      total: p.total,
      date: p.date,
      supplierName: p.supplierName,
    })),
  ]
  return recent.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, limit)
}

export interface LowStockItem {
  id: string
  name: string
  stock: number
  minStock: number
  unitName?: string
}

export async function getLowStockItems(): Promise<LowStockItem[]> {
  const products = await getProducts()
  return products
    .filter((p) => p.stock <= p.minStock)
    .map((p) => ({ id: p.id, name: p.name, stock: p.stock, minStock: p.minStock, unitName: p.unitName }))
    .sort((a, b) => a.stock - b.stock)
}

// ---------- REPORTS ----------

export interface DateRange {
  from: Date
  to: Date
}

export interface ReportFilter {
  range: DateRange
  cashierId?: string
  supplierId?: string
  customerId?: string
  productId?: string
  categoryId?: string
}

function inRange(date: string, range: DateRange): boolean {
  const t = new Date(date).getTime()
  return t >= startOfDay(range.from).getTime() && t <= endOfDay(range.to).getTime()
}

export interface SaleReportRow {
  code: string
  date: string
  cashierName?: string
  customerName?: string
  items: number
  subtotal: number
  discount: number
  tax: number
  total: number
}

export async function getSalesReport(filter: ReportFilter): Promise<SaleReportRow[]> {
  const sales = await getSales()
  return sales
    .filter((s) => {
      if (s.status !== "completed") return false
      if (!inRange(s.date, filter.range)) return false
      if (filter.cashierId && s.cashierId !== filter.cashierId) return false
      if (filter.customerId && s.customerId !== filter.customerId) return false
      if (filter.productId && !s.items.some((i) => i.productId === filter.productId)) return false
      if (filter.categoryId) {
        const products = readTable<Product>("products")
        if (!s.items.some((i) => products.find((p) => p.id === i.productId)?.categoryId === filter.categoryId)) return false
      }
      return true
    })
    .map((s) => ({
      code: s.code,
      date: s.date,
      cashierName: s.cashierName,
      customerName: s.customerName,
      items: s.items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: s.subtotal,
      discount: s.discount,
      tax: s.tax,
      total: s.total,
    }))
}

export interface PurchaseReportRow {
  code: string
  date: string
  supplierName?: string
  items: number
  subtotal: number
  discount: number
  tax: number
  total: number
}

export async function getPurchaseReport(filter: ReportFilter): Promise<PurchaseReportRow[]> {
  const purchases = await getPurchases()
  return purchases
    .filter((p) => {
      if (p.status === "cancelled") return false
      if (!inRange(p.date, filter.range)) return false
      if (filter.supplierId && p.supplierId !== filter.supplierId) return false
      if (filter.productId && !p.items.some((i) => i.productId === filter.productId)) return false
      if (filter.categoryId) {
        const products = readTable<Product>("products")
        if (!p.items.some((i) => products.find((pr) => pr.id === i.productId)?.categoryId === filter.categoryId)) return false
      }
      return true
    })
    .map((p) => ({
      code: p.code,
      date: p.date,
      supplierName: p.supplierName,
      items: p.items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: p.subtotal,
      discount: p.discount,
      tax: p.tax,
      total: p.total,
    }))
}

export interface ProfitLossRow {
  revenue: number
  costOfGoods: number
  grossProfit: number
  expenses: number
  netProfit: number
  returns: number
}

export async function getProfitLoss(filter: ReportFilter): Promise<ProfitLossRow> {
  const sales = await getSales()
  const expenses = await getExpenses()
  const returns = await getReturnSales()
  const returnPurchases = await getReturnPurchases()

  const salesInRange = sales.filter((s) => s.status === "completed" && inRange(s.date, filter.range))
  const revenue = salesInRange.reduce((sum, s) => sum + s.total, 0)
  const costOfGoods = salesInRange.reduce(
    (sum, s) => sum + s.items.reduce((si, i) => si + i.cost * i.quantity, 0),
    0
  )
  const expenseTotal = expenses.filter((e) => inRange(e.date, filter.range)).reduce((sum, e) => sum + e.amount, 0)
  const returnSalesTotal = returns.filter((r) => inRange(r.date, filter.range)).reduce((sum, r) => sum + r.total, 0)
  const returnPurchaseTotal = returnPurchases
    .filter((r) => inRange(r.date, filter.range))
    .reduce((sum, r) => sum + r.total, 0)

  const grossProfit = revenue - costOfGoods - returnSalesTotal
  return {
    revenue,
    costOfGoods,
    grossProfit,
    expenses: expenseTotal,
    netProfit: grossProfit - expenseTotal,
    returns: returnSalesTotal + returnPurchaseTotal,
  }
}

export interface StockReportRow {
  id: string
  name: string
  barcode?: string
  categoryName?: string
  unitName?: string
  stock: number
  minStock: number
  costPrice: number
  sellPrice: number
  stockValue: number
  status: "ok" | "low" | "out"
}

export async function getStockReport(filter?: { categoryId?: string }): Promise<StockReportRow[]> {
  const products = await getProducts()
  return products
    .filter((p) => (filter?.categoryId ? p.categoryId === filter.categoryId : true))
    .map((p): StockReportRow => ({
      id: p.id,
      name: p.name,
      barcode: p.barcode,
      categoryName: p.categoryName,
      unitName: p.unitName,
      stock: p.stock,
      minStock: p.minStock,
      costPrice: p.costPrice,
      sellPrice: p.sellPrice,
      stockValue: p.stockValue,
      status: p.stock <= 0 ? "out" : p.stock <= p.minStock ? "low" : "ok",
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getMonthlyRevenue(months = 6): Promise<{ label: string; sales: number; purchases: number; profit: number }[]> {
  const sales = await getSales()
  const purchases = await getPurchases()
  const expenses = await getExpenses()
  const result: { label: string; sales: number; purchases: number; profit: number }[] = []
  const now = new Date()

  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59)
    const startT = start.getTime()
    const endT = end.getTime()
    const salesTotal = sales
      .filter((s) => s.status === "completed" && new Date(s.date).getTime() >= startT && new Date(s.date).getTime() <= endT)
      .reduce((sum, s) => sum + s.total, 0)
    const purchasesTotal = purchases
      .filter((p) => new Date(p.date).getTime() >= startT && new Date(p.date).getTime() <= endT)
      .reduce((sum, p) => sum + p.total, 0)
    const expenseTotal = expenses
      .filter((e) => new Date(e.date).getTime() >= startT && new Date(e.date).getTime() <= endT)
      .reduce((sum, e) => sum + e.amount, 0)
    result.push({
      label: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(start),
      sales: salesTotal,
      purchases: purchasesTotal,
      profit: salesTotal - purchasesTotal - expenseTotal,
    })
  }
  return result
}
