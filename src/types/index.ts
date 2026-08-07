export type RoleName = "SUPER_ADMIN" | "ADMIN" | "KASIR" | "OWNER"

export interface Role {
  id: string
  name: string
  displayName: string
  description: string
  isSystem?: boolean
  permissions: string[]
}

export interface User {
  id: string
  name: string
  email: string
  password: string
  phone?: string
  avatar?: string
  roleId: string
  status: "active" | "inactive"
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: string
  name: string
  productCount?: number
  createdAt: string
}

export interface Unit {
  id: string
  name: string
  createdAt: string
}

export interface Supplier {
  id: string
  name: string
  phone?: string
  email?: string
  address?: string
  createdAt: string
}

export interface Customer {
  id: string
  name: string
  phone?: string
  email?: string
  address?: string
  createdAt: string
}

export interface Warehouse {
  id: string
  name: string
  code?: string
  location?: string
  createdAt: string
}

export interface Product {
  id: string
  name: string
  barcode?: string
  sku?: string
  categoryId?: string
  unitId?: string
  supplierId?: string
  costPrice: number
  sellPrice: number
  photo?: string
  minStock: number
  status: "active" | "inactive"
  stock?: number
  createdAt: string
}

export interface Stock {
  productId: string
  warehouseId: string
  quantity: number
}

export type MovementType =
  | "IN"
  | "OUT"
  | "MUTATION_IN"
  | "MUTATION_OUT"
  | "ADJUSTMENT"
  | "OPNAME"
  | "RETURN_IN"
  | "RETURN_OUT"

export interface StockMovement {
  id: string
  productId: string
  warehouseId: string
  warehouseName?: string
  productName?: string
  type: MovementType
  reference?: string
  quantity: number
  beforeQty: number
  afterQty: number
  note?: string
  userId?: string
  userName?: string
  createdAt: string
}

export interface CartItem {
  id: string
  productId: string
  name: string
  barcode?: string
  sku?: string
  price: number
  cost: number
  quantity: number
  discount: number
  stock: number
}

export interface SalePayment {
  method: "cash" | "transfer" | "qris" | "ewallet" | "split"
  amount: number
  reference?: string
}

export interface Sale {
  id: string
  code: string
  customerId?: string
  cashierId?: string
  customerName?: string
  cashierName?: string
  date: string
  status: "hold" | "completed" | "void" | "refunded"
  subtotal: number
  discount: number
  tax: number
  total: number
  note?: string
  items: SaleItem[]
  payments: SalePayment[]
}

export interface SaleItem {
  id: string
  saleId: string
  productId: string
  productName?: string
  quantity: number
  price: number
  cost: number
  discount: number
  total: number
}

export interface Purchase {
  id: string
  code: string
  supplierId?: string
  supplierName?: string
  date: string
  status: "ordered" | "received" | "cancelled"
  subtotal: number
  discount: number
  tax: number
  total: number
  paymentType: string
  note?: string
  userId?: string
  items: PurchaseItem[]
}

export interface PurchaseItem {
  id: string
  purchaseId: string
  productId: string
  productName?: string
  quantity: number
  cost: number
  discount: number
  total: number
}

export interface ReturnPurchase {
  id: string
  code: string
  purchaseId?: string
  supplierId?: string
  supplierName?: string
  date: string
  total: number
  reason?: string
  items: ReturnItem[]
}

export interface ReturnSale {
  id: string
  code: string
  saleId?: string
  customerId?: string
  customerName?: string
  date: string
  total: number
  reason?: string
  items: ReturnItem[]
}

export interface ReturnItem {
  id: string
  productId: string
  productName?: string
  quantity: number
  price: number
  total: number
  reason?: string
}

export interface Expense {
  id: string
  name: string
  amount: number
  category: string
  date: string
  note?: string
  userId?: string
  createdAt: string
}

export interface StockOpname {
  id: string
  name: string
  warehouseId: string
  status: "draft" | "in_progress" | "done"
  note?: string
  userId?: string
  items: StockOpnameItem[]
  createdAt: string
}

export interface StockOpnameItem {
  productId: string
  productName?: string
  systemQty: number
  actualQty: number
  diffQty: number
}

export interface HoldTransaction {
  id: string
  code: string
  cart: CartItem[]
  total: number
  discount: number
  taxPercent: number
  customerId?: string
  note?: string
  userId?: string
  createdAt: string
}

export interface StoreSetting {
  storeName: string
  storeAddress?: string
  storePhone?: string
  storeEmail?: string
  storeLogo?: string
  taxPercent: number
  currency: string
  invoicePrefix: string
  receiptFooter?: string
}

export interface PaymentMethod {
  id: string
  name: string
  type: "cash" | "transfer" | "qris" | "ewallet"
  enabled: boolean
  label?: string
}

export interface AuditLog {
  id: string
  userId: string
  userName?: string
  action: string
  module: string
  detail?: string
  createdAt: string
}
