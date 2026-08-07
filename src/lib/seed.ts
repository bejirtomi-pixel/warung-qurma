import type {
  Category,
  Customer,
  Expense,
  PaymentMethod,
  Product,
  Purchase,
  PurchaseItem,
  Role,
  Sale,
  SaleItem,
  SalePayment,
  Stock,
  StockMovement,
  Supplier,
  Unit,
  User,
  Warehouse,
} from "@/types"
import { DEFAULT_PAYMENT_METHODS, DEFAULT_ROLES } from "@/lib/constants"
import { uid } from "@/lib/utils"

// Deterministic pseudo-random generator
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(42)
const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)]
const randInt = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min

interface SeedData {
  users: User[]
  roles: Role[]
  categories: Category[]
  units: Unit[]
  suppliers: Supplier[]
  customers: Customer[]
  warehouses: Warehouse[]
  products: Product[]
  stocks: Stock[]
  movements: StockMovement[]
  sales: Sale[]
  purchases: Purchase[]
  expenses: Expense[]
  paymentMethods: PaymentMethod[]
  settings: Record<string, unknown>
}

export function buildSeed(): SeedData {
  const now = new Date()
  const iso = (d: Date) => d.toISOString()

  const users: User[] = [
    {
      id: "user-owner",
      name: "Budi Santoso",
      email: "owner@kasir.app",
      password: "admin123",
      phone: "081234567890",
      roleId: "role-owner",
      status: "active",
      createdAt: iso(now),
      updatedAt: iso(now),
    },
    {
      id: "user-admin",
      name: "Siti Rahayu",
      email: "admin@kasir.app",
      password: "admin123",
      phone: "081298765432",
      roleId: "role-admin",
      status: "active",
      createdAt: iso(now),
      updatedAt: iso(now),
    },
    {
      id: "user-kasir1",
      name: "Andi Wijaya",
      email: "kasir@kasir.app",
      password: "admin123",
      phone: "081211122233",
      roleId: "role-kasir",
      status: "active",
      createdAt: iso(now),
      updatedAt: iso(now),
    },
    {
      id: "user-kasir2",
      name: "Dewi Lestari",
      email: "kasir2@kasir.app",
      password: "admin123",
      phone: "081322233344",
      roleId: "role-kasir",
      status: "active",
      createdAt: iso(now),
      updatedAt: iso(now),
    },
    {
      id: "user-super",
      name: "Rizky Pratama",
      email: "super@kasir.app",
      password: "admin123",
      phone: "081399988877",
      roleId: "role-superadmin",
      status: "active",
      createdAt: iso(now),
      updatedAt: iso(now),
    },
  ]

  const categories: Category[] = [
    { id: "cat-minuman", name: "Minuman", createdAt: iso(now) },
    { id: "cat-makanan", name: "Makanan", createdAt: iso(now) },
    { id: "cat-sembako", name: "Sembako", createdAt: iso(now) },
    { id: "cat-snack", name: "Snack", createdAt: iso(now) },
    { id: "cat-perawatan", name: "Perawatan", createdAt: iso(now) },
    { id: "cat-kebersihan", name: "Kebersihan", createdAt: iso(now) },
    { id: "cat-minuman-segar", name: "Minuman Segar", createdAt: iso(now) },
  ]

  const units: Unit[] = [
    { id: "unit-pcs", name: "Pcs", createdAt: iso(now) },
    { id: "unit-pack", name: "Pack", createdAt: iso(now) },
    { id: "unit-botol", name: "Botol", createdAt: iso(now) },
    { id: "unit-sachet", name: "Sachet", createdAt: iso(now) },
    { id: "unit-kg", name: "Kg", createdAt: iso(now) },
    { id: "unit-box", name: "Box", createdAt: iso(now) },
    { id: "unit-dos", name: "Dos", createdAt: iso(now) },
  ]

  const suppliers: Supplier[] = [
    { id: "sup-cv-maju", name: "CV Maju Jaya", phone: "021-5551234", email: "sales@majujaya.co.id", address: "Jl. Raya Pasar Baru No. 12, Jakarta", createdAt: iso(now) },
    { id: "sup-indomarco", name: "Indomarco Prismatama", phone: "021-5555678", email: "cs@indomarco.id", address: "Kawasan Industri Pulo Gadung, Jakarta Timur", createdAt: iso(now) },
    { id: "sup-sumber-berkah", name: "PT Sumber Berkah", phone: "031-5559012", email: "admin@sumberberkah.co.id", address: "Jl. Wonokromo No. 45, Surabaya", createdAt: iso(now) },
    { id: "sup-ud-barokah", name: "UD Barokah", phone: "022-5553456", email: "udbarokah@gmail.com", address: "Jl. Pasar Induk Caringin No. 3, Bandung", createdAt: iso(now) },
    { id: "sup-pt-aneka", name: "PT Aneka Pangan", phone: "024-5557890", email: "cs@anekapangan.co.id", address: "Jl. Pandanaran No. 78, Semarang", createdAt: iso(now) },
  ]

  const customers: Customer[] = [
    { id: "cus-umum", name: "Pelanggan Umum", phone: "-", createdAt: iso(now) },
    { id: "cus-bu-sari", name: "Bu Sari", phone: "081312345678", address: "Perum Griya Asri Blok C2, Bekasi", createdAt: iso(now) },
    { id: "cus-pak-joko", name: "Pak Joko", phone: "081287654321", address: "Jl. Melati No. 5, Depok", createdAt: iso(now) },
    { id: "cus-warung-teh", name: "Warung Teh Sari", phone: "081211122233", address: "Pasar Kramat Jati, Jakarta Timur", createdAt: iso(now) },
    { id: "cus-mas-rudi", name: "Mas Rudi", phone: "085712345678", address: "Jl. Anggrek No. 8, Tangerang", createdAt: iso(now) },
    { id: "cus-mbak-yuni", name: "Mbak Yuni", phone: "081398765432", address: "Kost Putri Griya Indah, Jakarta", createdAt: iso(now) },
    { id: "cus-toko-berkah", name: "Toko Berkah", phone: "021-5556789", address: "Jl. Raya Bogor Km 30, Depok", createdAt: iso(now) },
  ]

  const warehouses: Warehouse[] = [
    { id: "wh-gudang-utama", name: "Gudang Utama", code: "GD-01", location: "Jl. Raya Baru No. 88", createdAt: iso(now) },
    { id: "wh-gudang-toko", name: "Gudang Toko", code: "GD-02", location: "Area belakang toko", createdAt: iso(now) },
  ]

  const productDefs: {
    name: string
    barcode: string
    sku: string
    categoryId: string
    unitId: string
    supplierId: string
    cost: number
    sell: number
    minStock: number
    stock: number
  }[] = [
    { name: "Aqua Botol 600ml", barcode: "8992766010011", sku: "MN-001", categoryId: "cat-minuman", unitId: "unit-botol", supplierId: "sup-indomarco", cost: 2800, sell: 4000, minStock: 24, stock: 60 },
    { name: "Coca Cola 390ml", barcode: "8992752001113", sku: "MN-002", categoryId: "cat-minuman", unitId: "unit-botol", supplierId: "sup-indomarco", cost: 5200, sell: 6500, minStock: 12, stock: 36 },
    { name: "Teh Botol Sosro 350ml", barcode: "8991002102271", sku: "MN-003", categoryId: "cat-minuman", unitId: "unit-botol", supplierId: "sup-indomarco", cost: 3200, sell: 5000, minStock: 12, stock: 8 },
    { name: "Fanta 390ml", barcode: "8992752001014", sku: "MN-004", categoryId: "cat-minuman", unitId: "unit-botol", supplierId: "sup-sumber-berkah", cost: 5100, sell: 6500, minStock: 12, stock: 24 },
    { name: "Kopi Kapal Api 60gr", barcode: "8991001102111", sku: "MN-005", categoryId: "cat-minuman", unitId: "unit-sachet", supplierId: "sup-ud-barokah", cost: 5800, sell: 7500, minStock: 12, stock: 48 },
    { name: "Indomie Goreng 85gr", barcode: "8991001100002", sku: "MK-001", categoryId: "cat-makanan", unitId: "unit-pack", supplierId: "sup-cv-maju", cost: 2900, sell: 3500, minStock: 24, stock: 120 },
    { name: "Indomie Soto 85gr", barcode: "8991001100095", sku: "MK-002", categoryId: "cat-makanan", unitId: "unit-pack", supplierId: "sup-cv-maju", cost: 2900, sell: 3500, minStock: 24, stock: 96 },
    { name: "Beras Premium 5kg", barcode: "8992760001115", sku: "SB-001", categoryId: "cat-sembako", unitId: "unit-pack", supplierId: "sup-ud-barokah", cost: 68000, sell: 75000, minStock: 5, stock: 18 },
    { name: "Minyak Goreng Bimoli 1L", barcode: "8991002110243", sku: "SB-002", categoryId: "cat-sembako", unitId: "unit-botol", supplierId: "sup-ud-barokah", cost: 18000, sell: 21000, minStock: 10, stock: 25 },
    { name: "Gula Pasir GMP 1kg", barcode: "8991001101122", sku: "SB-003", categoryId: "cat-sembako", unitId: "unit-pack", supplierId: "sup-ud-barokah", cost: 17500, sell: 20000, minStock: 10, stock: 30 },
    { name: "Telur Ayam 1kg", barcode: "8992760001184", sku: "SB-004", categoryId: "cat-sembako", unitId: "unit-kg", supplierId: "sup-sumber-berkah", cost: 24000, sell: 27000, minStock: 5, stock: 12 },
    { name: "Tepung Terigu Segitiga 1kg", barcode: "8991001103348", sku: "SB-005", categoryId: "cat-sembako", unitId: "unit-pack", supplierId: "sup-pt-aneka", cost: 11500, sell: 13500, minStock: 8, stock: 20 },
    { name: "Chitato Sapi Panggang 68gr", barcode: "8992752201415", sku: "SK-001", categoryId: "cat-snack", unitId: "unit-pack", supplierId: "sup-indomarco", cost: 8500, sell: 10500, minStock: 12, stock: 5 },
    { name: "Taro Seaweed 45gr", barcode: "8992752200276", sku: "SK-002", categoryId: "cat-snack", unitId: "unit-pack", supplierId: "sup-indomarco", cost: 6500, sell: 8500, minStock: 12, stock: 32 },
    { name: "Biskuit Roma Kelapa 405gr", barcode: "8991001108890", sku: "SK-003", categoryId: "cat-snack", unitId: "unit-pack", supplierId: "sup-cv-maju", cost: 14000, sell: 17000, minStock: 6, stock: 15 },
    { name: "Wafer Tango 145gr", barcode: "8991002103319", sku: "SK-004", categoryId: "cat-snack", unitId: "unit-pack", supplierId: "sup-cv-maju", cost: 7800, sell: 9500, minStock: 12, stock: 40 },
    { name: "Sabun Lifebuoy 110gr", barcode: "8999999010112", sku: "PR-001", categoryId: "cat-perawatan", unitId: "unit-pcs", supplierId: "sup-pt-aneka", cost: 4800, sell: 6500, minStock: 6, stock: 20 },
    { name: "Shampoo Pantene 170ml", barcode: "8999999010113", sku: "PR-002", categoryId: "cat-perawatan", unitId: "unit-botol", supplierId: "sup-pt-aneka", cost: 18000, sell: 23000, minStock: 4, stock: 9 },
    { name: "Pasta Gigi Pepsodent 120gr", barcode: "8999999010114", sku: "PR-003", categoryId: "cat-perawatan", unitId: "unit-pcs", supplierId: "sup-pt-aneka", cost: 9000, sell: 11500, minStock: 6, stock: 22 },
    { name: "Sabun Cuci Rinso 770gr", barcode: "8999999010115", sku: "KB-001", categoryId: "cat-kebersihan", unitId: "unit-pack", supplierId: "sup-pt-aneka", cost: 12000, sell: 14500, minStock: 6, stock: 16 },
    { name: "Pembersih Lantai So Klin 800ml", barcode: "8999999010116", sku: "KB-002", categoryId: "cat-kebersihan", unitId: "unit-botol", supplierId: "sup-pt-aneka", cost: 9800, sell: 12500, minStock: 6, stock: 18 },
    { name: "Es Teh Manis Jumbo", barcode: "8990000000211", sku: "MS-001", categoryId: "cat-minuman-segar", unitId: "unit-pcs", supplierId: "sup-indomarco", cost: 3000, sell: 5000, minStock: 10, stock: 30 },
    { name: "Es Jeruk Segar", barcode: "8990000000212", sku: "MS-002", categoryId: "cat-minuman-segar", unitId: "unit-pcs", supplierId: "sup-indomarco", cost: 3500, sell: 6000, minStock: 10, stock: 25 },
    { name: "Kopi Susu Gula Aren", barcode: "8990000000213", sku: "MS-003", categoryId: "cat-minuman-segar", unitId: "unit-pcs", supplierId: "sup-indomarco", cost: 7000, sell: 12000, minStock: 8, stock: 20 },
    { name: "Aqua Galon 19L", barcode: "8992766010012", sku: "MN-006", categoryId: "cat-minuman", unitId: "unit-pcs", supplierId: "sup-indomarco", cost: 17000, sell: 22000, minStock: 3, stock: 6 },
  ]

  const products: Product[] = productDefs.map((p) => ({
    id: uid(),
    name: p.name,
    barcode: p.barcode,
    sku: p.sku,
    categoryId: p.categoryId,
    unitId: p.unitId,
    supplierId: p.supplierId,
    costPrice: p.cost,
    sellPrice: p.sell,
    minStock: p.minStock,
    status: "active",
    createdAt: iso(addDays(now, -randInt(120, 200))),
  }))

  const stocks: Stock[] = []
  products.forEach((p, i) => {
    const def = productDefs[i]
    stocks.push({ productId: p.id, warehouseId: "wh-gudang-utama", quantity: Math.max(0, def.stock - randInt(0, 8)) })
    stocks.push({ productId: p.id, warehouseId: "wh-gudang-toko", quantity: Math.max(0, def.stock - randInt(0, 8)) })
  })

  // ---- Generate sales history for the last 60 days ----
  const sales: Sale[] = []
  const movements: StockMovement[] = []
  const purchases: Purchase[] = []
  const expenses: Expense[] = []
  let saleSeq = 1

  const cashiers = ["user-kasir1", "user-kasir2", "user-admin"]
  const methods: ("cash" | "transfer" | "qris" | "ewallet")[] = ["cash", "cash", "cash", "qris", "transfer", "ewallet"]
  const stockByWarehouse = new Map<string, number>()
  stocks.forEach((s) => stockByWarehouse.set(`${s.productId}:${s.warehouseId}`, s.quantity))

  for (let day = 59; day >= 0; day--) {
    const date = addDays(now, -day)
    date.setHours(randInt(8, 20), randInt(0, 59), 0, 0)
    const isWeekend = date.getDay() === 0 || date.getDay() === 6
    const txCount = isWeekend ? randInt(8, 14) : randInt(5, 10)
    const dayTotals: number[] = []

    for (let t = 0; t < txCount; t++) {
      const itemCount = randInt(1, 4)
      const items: SaleItem[] = []
      let subtotal = 0
      const usedProducts = new Set<string>()

      for (let it = 0; it < itemCount; it++) {
        let product = pick(products)
        let attempts = 0
        while (usedProducts.has(product.id) && attempts < 20) {
          product = pick(products)
          attempts++
        }
        usedProducts.add(product.id)
        const qty = randInt(1, 3)
        const discount = rand() < 0.15 ? randInt(0, 500) : 0
        const total = product.sellPrice * qty - discount
        items.push({
          id: uid(),
          saleId: "",
          productId: product.id,
          quantity: qty,
          price: product.sellPrice,
          cost: product.costPrice,
          discount,
          total,
        })
        subtotal += total

        // decrease stock from warehouse toko
        const wh = "wh-gudang-toko"
        const key = `${product.id}:${wh}`
        const cur = stockByWarehouse.get(key) ?? 0
        stockByWarehouse.set(key, Math.max(0, cur - qty))
        movements.push({
          id: uid(),
          productId: product.id,
          warehouseId: wh,
          type: "OUT",
          reference: `INV-${saleSeq}`,
          quantity: qty,
          beforeQty: cur,
          afterQty: Math.max(0, cur - qty),
          userId: pick(cashiers),
          createdAt: date.toISOString(),
        })
      }

      const discount = rand() < 0.2 ? randInt(0, 5000) : 0
      subtotal -= discount
      const tax = 0
      const method = pick(methods)
      const sale: Sale = {
        id: uid(),
        code: `INV-${String(saleSeq).padStart(4, "0")}`,
        customerId: pick(customers).id,
        cashierId: pick(cashiers),
        date: date.toISOString(),
        status: "completed",
        subtotal,
        discount,
        tax,
        total: subtotal + tax,
        items: items.map((i) => ({ ...i, saleId: "" })),
        payments: [{ method, amount: subtotal + tax } as SalePayment],
      }
      items.forEach((i) => (i.saleId = sale.id))
      sale.items.forEach((i) => (i.saleId = sale.id))
      sales.push(sale)
      dayTotals.push(sale.total)
      saleSeq++
    }

    // Expenses: rent fixed on the 1st, utilities occasionally, etc.
    if (day === 59 || rand() < 0.12) {
      const cats = ["Listrik & Air", "Transportasi", "Operasional", "Perbaikan"]
      const cat = pick(cats)
      expenses.push({
        id: uid(),
        name: cat,
        amount: cat === "Listrik & Air" ? randInt(250000, 450000) : cat === "Transportasi" ? randInt(50000, 150000) : randInt(50000, 200000),
        category: cat,
        date: date.toISOString(),
        note: "Pengeluaran operasional",
        userId: "user-admin",
        createdAt: date.toISOString(),
      })
    }

    // A purchase restock roughly every 2 days
    if (day % 2 === 0 && day > 1) {
      const supplier = pick(suppliers)
      const purchaseItems: PurchaseItem[] = []
      let pSubtotal = 0
      const n = randInt(2, 5)
      for (let i = 0; i < n; i++) {
        const product = pick(products)
        const qty = randInt(10, 40)
        const total = product.costPrice * qty
        purchaseItems.push({
          id: uid(),
          purchaseId: "",
          productId: product.id,
          quantity: qty,
          cost: product.costPrice,
          discount: 0,
          total,
        })
        pSubtotal += total
        // add stock back to gudang utama
        const key = `${product.id}:wh-gudang-utama`
        const cur = stockByWarehouse.get(key) ?? 0
        stockByWarehouse.set(key, cur + qty)
      }
      const purchase: Purchase = {
        id: uid(),
        code: `PO-${String(day).padStart(3, "0")}-${randInt(10, 99)}`,
        supplierId: supplier.id,
        date: date.toISOString(),
        status: "received",
        subtotal: pSubtotal,
        discount: 0,
        tax: 0,
        total: pSubtotal,
        paymentType: pick(["cash", "transfer", "transfer", "qris"]),
        note: "Pembelian rutin",
        userId: "user-admin",
        items: purchaseItems.map((i) => ({ ...i, purchaseId: "" })),
      }
      purchaseItems.forEach((i) => (i.purchaseId = purchase.id))
      purchase.items.forEach((i) => (i.purchaseId = purchase.id))
      purchases.push(purchase)
    }
  }

  // fix final stocks based on movements
  const finalStocks = stocks.map((s) => {
    const key = `${s.productId}:${s.warehouseId}`
    return { ...s, quantity: stockByWarehouse.get(key) ?? s.quantity }
  })

  const paymentMethods: PaymentMethod[] = [...DEFAULT_PAYMENT_METHODS]

  return {
    users,
    roles: DEFAULT_ROLES,
    categories,
    units,
    suppliers,
    customers,
    warehouses,
    products,
    stocks: finalStocks,
    movements,
    sales,
    purchases,
    expenses,
    paymentMethods,
    settings: {
      storeName: "Warung Moza",
      storeAddress: "Jl. Raya Kebayoran Lama No. 12, Jakarta Selatan",
      storePhone: "021-12345678",
      storeEmail: "halo@warungmoza.id",
      taxPercent: 0,
      currency: "IDR",
      invoicePrefix: "INV",
      receiptFooter: "Terima kasih sudah berbelanja di Warung Moza",
      storeLogo: "",
    },
  }
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}

export function seedIfEmpty(): void {
  if (localStorage.getItem("kasir_db_v1_seeded")) return
  const data = buildSeed()
  const set = (key: string, value: unknown) => localStorage.setItem(`kasir_db_v1_${key}`, JSON.stringify(value))
  set("users", data.users)
  set("roles", data.roles)
  set("categories", data.categories)
  set("units", data.units)
  set("suppliers", data.suppliers)
  set("customers", data.customers)
  set("warehouses", data.warehouses)
  set("products", data.products)
  set("stocks", data.stocks)
  set("movements", data.movements)
  set("opnames", [])
  set("sales", data.sales)
  set("purchases", data.purchases)
  set("returnPurchases", [])
  set("returnSales", [])
  set("expenses", data.expenses)
  set("holds", [])
  set("settings", data.settings)
  set("paymentMethods", data.paymentMethods)
  set("auditLogs", [])
  set("seeded", true)
}
