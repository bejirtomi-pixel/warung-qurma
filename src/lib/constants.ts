import type { PaymentMethod, Role } from "@/types"

export const PERMISSION_MODULES = [
  "dashboard",
  "pos",
  "product",
  "category",
  "unit",
  "supplier",
  "customer",
  "purchase",
  "sale",
  "return",
  "stock",
  "warehouse",
  "expense",
  "report",
  "user",
  "role",
  "setting",
] as const

export const PERMISSION_ACTIONS = ["view", "create", "edit", "delete", "export"] as const

export type PermissionKey =
  | "dashboard.view"
  | "pos.view"
  | "pos.sell"
  | "pos.edit_price"
  | "pos.discount"
  | "pos.void"
  | "product.view"
  | "product.create"
  | "product.edit"
  | "product.delete"
  | "category.view"
  | "category.create"
  | "category.edit"
  | "category.delete"
  | "unit.view"
  | "unit.create"
  | "unit.edit"
  | "unit.delete"
  | "supplier.view"
  | "supplier.create"
  | "supplier.edit"
  | "supplier.delete"
  | "customer.view"
  | "customer.create"
  | "customer.edit"
  | "customer.delete"
  | "purchase.view"
  | "purchase.create"
  | "purchase.edit"
  | "purchase.delete"
  | "sale.view"
  | "sale.create"
  | "sale.edit"
  | "sale.delete"
  | "return.view"
  | "return.create"
  | "return.edit"
  | "return.delete"
  | "stock.view"
  | "stock.in"
  | "stock.out"
  | "stock.adjust"
  | "stock.opname"
  | "stock.mutate"
  | "warehouse.view"
  | "warehouse.create"
  | "warehouse.edit"
  | "warehouse.delete"
  | "expense.view"
  | "expense.create"
  | "expense.edit"
  | "expense.delete"
  | "report.view"
  | "report.export"
  | "user.view"
  | "user.create"
  | "user.edit"
  | "user.delete"
  | "role.view"
  | "role.edit"
  | "setting.view"
  | "setting.edit"

export const ALL_PERMISSIONS: { key: PermissionKey; name: string; module: string }[] = [
  { key: "dashboard.view", name: "Lihat Dashboard", module: "Dashboard" },
  { key: "pos.view", name: "Lihat POS", module: "Kasir" },
  { key: "pos.sell", name: "Proses Penjualan", module: "Kasir" },
  { key: "pos.edit_price", name: "Edit Harga Jual", module: "Kasir" },
  { key: "pos.discount", name: "Berikan Diskon", module: "Kasir" },
  { key: "pos.void", name: "Void Transaksi", module: "Kasir" },
  { key: "product.view", name: "Lihat Barang", module: "Barang" },
  { key: "product.create", name: "Tambah Barang", module: "Barang" },
  { key: "product.edit", name: "Edit Barang", module: "Barang" },
  { key: "product.delete", name: "Hapus Barang", module: "Barang" },
  { key: "category.view", name: "Lihat Kategori", module: "Kategori" },
  { key: "category.create", name: "Tambah Kategori", module: "Kategori" },
  { key: "category.edit", name: "Edit Kategori", module: "Kategori" },
  { key: "category.delete", name: "Hapus Kategori", module: "Kategori" },
  { key: "unit.view", name: "Lihat Satuan", module: "Satuan" },
  { key: "unit.create", name: "Tambah Satuan", module: "Satuan" },
  { key: "unit.edit", name: "Edit Satuan", module: "Satuan" },
  { key: "unit.delete", name: "Hapus Satuan", module: "Satuan" },
  { key: "supplier.view", name: "Lihat Supplier", module: "Supplier" },
  { key: "supplier.create", name: "Tambah Supplier", module: "Supplier" },
  { key: "supplier.edit", name: "Edit Supplier", module: "Supplier" },
  { key: "supplier.delete", name: "Hapus Supplier", module: "Supplier" },
  { key: "customer.view", name: "Lihat Pelanggan", module: "Pelanggan" },
  { key: "customer.create", name: "Tambah Pelanggan", module: "Pelanggan" },
  { key: "customer.edit", name: "Edit Pelanggan", module: "Pelanggan" },
  { key: "customer.delete", name: "Hapus Pelanggan", module: "Pelanggan" },
  { key: "purchase.view", name: "Lihat Pembelian", module: "Pembelian" },
  { key: "purchase.create", name: "Tambah Pembelian", module: "Pembelian" },
  { key: "purchase.edit", name: "Edit Pembelian", module: "Pembelian" },
  { key: "purchase.delete", name: "Hapus Pembelian", module: "Pembelian" },
  { key: "sale.view", name: "Lihat Penjualan", module: "Penjualan" },
  { key: "sale.create", name: "Tambah Penjualan", module: "Penjualan" },
  { key: "sale.edit", name: "Edit Penjualan", module: "Penjualan" },
  { key: "sale.delete", name: "Hapus Penjualan", module: "Penjualan" },
  { key: "return.view", name: "Lihat Retur", module: "Retur" },
  { key: "return.create", name: "Tambah Retur", module: "Retur" },
  { key: "return.edit", name: "Edit Retur", module: "Retur" },
  { key: "return.delete", name: "Hapus Retur", module: "Retur" },
  { key: "stock.view", name: "Lihat Stok", module: "Stok" },
  { key: "stock.in", name: "Stok Masuk", module: "Stok" },
  { key: "stock.out", name: "Stok Keluar", module: "Stok" },
  { key: "stock.adjust", name: "Penyesuaian Stok", module: "Stok" },
  { key: "stock.opname", name: "Opname Stok", module: "Stok" },
  { key: "stock.mutate", name: "Mutasi Stok", module: "Stok" },
  { key: "warehouse.view", name: "Lihat Gudang", module: "Gudang" },
  { key: "warehouse.create", name: "Tambah Gudang", module: "Gudang" },
  { key: "warehouse.edit", name: "Edit Gudang", module: "Gudang" },
  { key: "warehouse.delete", name: "Hapus Gudang", module: "Gudang" },
  { key: "expense.view", name: "Lihat Pengeluaran", module: "Pengeluaran" },
  { key: "expense.create", name: "Tambah Pengeluaran", module: "Pengeluaran" },
  { key: "expense.edit", name: "Edit Pengeluaran", module: "Pengeluaran" },
  { key: "expense.delete", name: "Hapus Pengeluaran", module: "Pengeluaran" },
  { key: "report.view", name: "Lihat Laporan", module: "Laporan" },
  { key: "report.export", name: "Export Laporan", module: "Laporan" },
  { key: "user.view", name: "Lihat User", module: "User" },
  { key: "user.create", name: "Tambah User", module: "User" },
  { key: "user.edit", name: "Edit User", module: "User" },
  { key: "user.delete", name: "Hapus User", module: "User" },
  { key: "role.view", name: "Lihat Hak Akses", module: "Hak Akses" },
  { key: "role.edit", name: "Edit Hak Akses", module: "Hak Akses" },
  { key: "setting.view", name: "Lihat Pengaturan", module: "Pengaturan" },
  { key: "setting.edit", name: "Edit Pengaturan", module: "Pengaturan" },
]

export const DEFAULT_ROLES: Role[] = [
  {
    id: "role-superadmin",
    name: "SUPER_ADMIN",
    displayName: "Super Admin",
    description: "Akses penuh ke seluruh sistem",
    isSystem: true,
    permissions: ALL_PERMISSIONS.map((p) => p.key),
  },
  {
    id: "role-admin",
    name: "ADMIN",
    displayName: "Admin",
    description: "Mengelola data dan laporan",
    isSystem: true,
    permissions: ALL_PERMISSIONS.map((p) => p.key).filter((k) => !k.startsWith("role") && !k.startsWith("user")),
  },
  {
    id: "role-kasir",
    name: "KASIR",
    displayName: "Kasir",
    description: "Melakukan transaksi penjualan di POS",
    isSystem: true,
    permissions: [
      "dashboard.view",
      "pos.view",
      "pos.sell",
      "pos.discount",
      "product.view",
      "customer.view",
      "customer.create",
      "sale.view",
      "sale.create",
      "report.view",
    ],
  },
  {
    id: "role-owner",
    name: "OWNER",
    displayName: "Owner",
    description: "Akses penuh termasuk laporan keuangan",
    isSystem: true,
    permissions: ALL_PERMISSIONS.map((p) => p.key),
  },
]

export const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  { id: "cash", name: "Tunai", type: "cash", enabled: true, label: "Cash" },
  { id: "transfer", name: "Transfer Bank", type: "transfer", enabled: true, label: "Transfer" },
  { id: "qris", name: "QRIS", type: "qris", enabled: true, label: "QRIS" },
  { id: "ewallet", name: "E-Wallet", type: "ewallet", enabled: true, label: "E-Wallet" },
]

export const EXPENSE_CATEGORIES = [
  "Operasional",
  "Gaji Karyawan",
  "Listrik & Air",
  "Sewa Tempat",
  "Transportasi",
  "Marketing",
  "Perbaikan",
  "Lainnya",
]

export const REPORT_RANGES = [
  { label: "Hari Ini", value: "today" },
  { label: "7 Hari Terakhir", value: "7d" },
  { label: "30 Hari Terakhir", value: "30d" },
  { label: "Bulan Ini", value: "this_month" },
  { label: "Bulan Lalu", value: "last_month" },
  { label: "Tahun Ini", value: "this_year" },
  { label: "Custom", value: "custom" },
] as const

export type ReportRange = (typeof REPORT_RANGES)[number]["value"]

export const EXPORT_FORMATS = [
  { label: "Excel (CSV)", value: "csv" },
  { label: "PDF (Print)", value: "print" },
] as const
