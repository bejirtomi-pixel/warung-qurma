import { getById, insertRow, readTable, removeRow, updateRow, writeTable } from "@/lib/db"
import { uid } from "@/lib/utils"
import type {
  Category,
  Customer,
  Product,
  Stock,
  StockMovement,
  Supplier,
  Unit,
  User,
  Warehouse,
} from "@/types"
import { addMovement } from "./stock"

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

// ---------- Categories ----------
export async function getCategories(): Promise<Category[]> {
  await delay(150)
  const categories = readTable<Category>("categories")
  const products = readTable<Product>("products")
  return categories
    .map((c) => ({ ...c, productCount: products.filter((p) => p.categoryId === c.id).length }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function createCategory(name: string): Promise<Category> {
  await delay(200)
  const category: Category = { id: uid(), name, createdAt: new Date().toISOString() }
  return insertRow("categories", category)
}

export async function updateCategory(id: string, name: string): Promise<void> {
  await delay(200)
  updateRow<Category>("categories", id, { name })
}

export async function deleteCategory(id: string): Promise<void> {
  await delay(200)
  removeRow("categories", id)
}

// ---------- Units ----------
export async function getUnits(): Promise<Unit[]> {
  await delay(150)
  return readTable<Unit>("units").sort((a, b) => a.name.localeCompare(b.name))
}

export async function createUnit(name: string): Promise<Unit> {
  await delay(200)
  const unit: Unit = { id: uid(), name, createdAt: new Date().toISOString() }
  return insertRow("units", unit)
}

export async function updateUnit(id: string, name: string): Promise<void> {
  await delay(200)
  updateRow<Unit>("units", id, { name })
}

export async function deleteUnit(id: string): Promise<void> {
  await delay(200)
  removeRow("units", id)
}

// ---------- Suppliers ----------
export async function getSuppliers(): Promise<Supplier[]> {
  await delay(150)
  return readTable<Supplier>("suppliers").sort((a, b) => a.name.localeCompare(b.name))
}

export async function createSupplier(data: Omit<Supplier, "id" | "createdAt">): Promise<Supplier> {
  await delay(200)
  const supplier: Supplier = { id: uid(), ...data, createdAt: new Date().toISOString() }
  return insertRow("suppliers", supplier)
}

export async function updateSupplier(id: string, data: Partial<Supplier>): Promise<void> {
  await delay(200)
  updateRow("suppliers", id, data)
}

export async function deleteSupplier(id: string): Promise<void> {
  await delay(200)
  removeRow("suppliers", id)
}

// ---------- Customers ----------
export async function getCustomers(): Promise<Customer[]> {
  await delay(150)
  return readTable<Customer>("customers").sort((a, b) => a.name.localeCompare(b.name))
}

export async function createCustomer(data: Omit<Customer, "id" | "createdAt">): Promise<Customer> {
  await delay(200)
  const customer: Customer = { id: uid(), ...data, createdAt: new Date().toISOString() }
  return insertRow("customers", customer)
}

export async function updateCustomer(id: string, data: Partial<Customer>): Promise<void> {
  await delay(200)
  updateRow("customers", id, data)
}

export async function deleteCustomer(id: string): Promise<void> {
  await delay(200)
  removeRow("customers", id)
}

// ---------- Warehouses ----------
export async function getWarehouses(): Promise<Warehouse[]> {
  await delay(150)
  const warehouses = readTable<Warehouse>("warehouses")
  const stocks = readTable<Stock>("stocks")
  return warehouses.map((w) => ({
    ...w,
    itemCount: stocks.filter((s) => s.warehouseId === w.id && s.quantity > 0).length,
  }))
}

export async function createWarehouse(data: Omit<Warehouse, "id" | "createdAt">): Promise<Warehouse> {
  await delay(200)
  const warehouse: Warehouse = { id: uid(), ...data, createdAt: new Date().toISOString() }
  insertRow("warehouses", warehouse)
  // initialize stock rows for all products
  const products = readTable<Product>("products")
  const stocks = readTable<Stock>("stocks")
  const newStocks = [...stocks]
  products.forEach((p) => {
    if (!newStocks.some((s) => s.productId === p.id && s.warehouseId === warehouse.id)) {
      newStocks.push({ productId: p.id, warehouseId: warehouse.id, quantity: 0 })
    }
  })
  writeTable("stocks", newStocks)
  return warehouse
}

export async function updateWarehouse(id: string, data: Partial<Warehouse>): Promise<void> {
  await delay(200)
  updateRow("warehouses", id, data)
}

export async function deleteWarehouse(id: string): Promise<void> {
  await delay(200)
  removeRow("warehouses", id)
  writeTable(
    "stocks",
    readTable<Stock>("stocks").filter((s) => s.warehouseId !== id)
  )
}

// ---------- Products ----------
export interface ProductWithDetails extends Product {
  categoryName?: string
  unitName?: string
  supplierName?: string
  stock: number
  stockValue: number
}

export async function getProducts(): Promise<ProductWithDetails[]> {
  await delay(150)
  const products = readTable<Product>("products")
  const categories = readTable<Category>("categories")
  const units = readTable<Unit>("units")
  const suppliers = readTable<Supplier>("suppliers")
  const stocks = readTable<Stock>("stocks")
  const catMap = new Map(categories.map((c) => [c.id, c.name]))
  const unitMap = new Map(units.map((u) => [u.id, u.name]))
  const supMap = new Map(suppliers.map((s) => [s.id, s.name]))

  return products
    .map((p) => {
      const totalStock = stocks
        .filter((s) => s.productId === p.id)
        .reduce((sum, s) => sum + s.quantity, 0)
      return {
        ...p,
        categoryName: p.categoryId ? catMap.get(p.categoryId) : undefined,
        unitName: p.unitId ? unitMap.get(p.unitId) : undefined,
        supplierName: p.supplierId ? supMap.get(p.supplierId) : undefined,
        stock: totalStock,
        stockValue: totalStock * p.costPrice,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function getProduct(id: string): Promise<ProductWithDetails | undefined> {
  await delay(100)
  const products = await getProducts()
  return products.find((p) => p.id === id)
}

export interface ProductInput {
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
}

export async function createProduct(input: ProductInput, initialStock = 0): Promise<Product> {
  await delay(250)
  const products = readTable<Product>("products")
  if (input.barcode && products.some((p) => p.barcode === input.barcode)) {
    throw new Error("Barcode sudah digunakan")
  }
  if (input.sku && products.some((p) => p.sku === input.sku)) {
    throw new Error("SKU sudah digunakan")
  }
  const product: Product = {
    id: uid(),
    ...input,
    createdAt: new Date().toISOString(),
  }
  insertRow("products", product)
  if (initialStock > 0) {
    const stocks = readTable<Stock>("stocks")
    const target = stocks.find((s) => s.productId === product.id) ?? {
      productId: product.id,
      warehouseId: readTable<Warehouse>("warehouses")[0]?.id ?? "wh-default",
      quantity: 0,
    }
    const beforeQty = target.quantity
    const updated = { ...target, quantity: beforeQty + initialStock }
    const next = stocks.some((s) => s.productId === product.id)
      ? stocks.map((s) => (s.productId === product.id ? updated : s))
      : [...stocks, updated]
    writeTable("stocks", next)
    addMovement({
      productId: product.id,
      warehouseId: updated.warehouseId,
      type: "IN",
      reference: "INIT",
      quantity: initialStock,
      beforeQty,
      afterQty: updated.quantity,
      note: "Stok awal",
    })
  }
  return product
}

export async function updateProduct(id: string, input: Partial<ProductInput>): Promise<void> {
  await delay(250)
  const products = readTable<Product>("products")
  if (input.barcode && products.some((p) => p.barcode === input.barcode && p.id !== id)) {
    throw new Error("Barcode sudah digunakan")
  }
  if (input.sku && products.some((p) => p.sku === input.sku && p.id !== id)) {
    throw new Error("SKU sudah digunakan")
  }
  updateRow<Product>("products", id, { ...input })
}

export async function deleteProduct(id: string): Promise<void> {
  await delay(200)
  removeRow("products", id)
  writeTable(
    "stocks",
    readTable<Stock>("stocks").filter((s) => s.productId !== id)
  )
}

export async function getStocksByWarehouse(warehouseId: string): Promise<Stock[]> {
  await delay(100)
  return readTable<Stock>("stocks").filter((s) => s.warehouseId === warehouseId)
}

export async function getUserById(id: string): Promise<User | undefined> {
  return getById<User>("users", id)
}

export async function getStockMovementById(id: string): Promise<StockMovement | undefined> {
  return getById<StockMovement>("movements", id)
}
