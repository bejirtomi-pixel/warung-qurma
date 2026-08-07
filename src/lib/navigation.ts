import type { LucideIcon } from "lucide-react"
import {
  BarChart3,
  Boxes,
  ClipboardList,
  FileBarChart2,
  FileSpreadsheet,
  HandCoins,
  LayoutDashboard,
  Package,
  PackagePlus,
  PackageSearch,
  Receipt,
  RotateCcw,
  RotateCcwSquare,
  ScanLine,
  Settings,
  ShoppingCart,
  Store,
  Tags,
  Truck,
  Users,
  UserCog,
  Warehouse,
} from "lucide-react"

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
  permission?: string
  badge?: "POS"
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

export const NAVIGATION: NavGroup[] = [
  {
    title: "Menu Utama",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard, permission: "dashboard.view" },
      { title: "Kasir / POS", href: "/pos", icon: ScanLine, permission: "pos.view", badge: "POS" },
    ],
  },
  {
    title: "Master Data",
    items: [
      { title: "Data Barang", href: "/products", icon: Package, permission: "product.view" },
      { title: "Kategori Barang", href: "/categories", icon: Tags, permission: "category.view" },
      { title: "Satuan Barang", href: "/units", icon: Boxes, permission: "unit.view" },
      { title: "Supplier", href: "/suppliers", icon: Truck, permission: "supplier.view" },
      { title: "Pelanggan", href: "/customers", icon: Users, permission: "customer.view" },
    ],
  },
  {
    title: "Transaksi",
    items: [
      { title: "Pembelian", href: "/purchases", icon: ShoppingCart, permission: "purchase.view" },
      { title: "Penjualan", href: "/sales", icon: Receipt, permission: "sale.view" },
      { title: "Retur Pembelian", href: "/returns/purchases", icon: RotateCcw, permission: "return.view" },
      { title: "Retur Penjualan", href: "/returns/sales", icon: RotateCcwSquare, permission: "return.view" },
      { title: "Pengeluaran", href: "/expenses", icon: HandCoins, permission: "expense.view" },
    ],
  },
  {
    title: "Stok",
    items: [
      { title: "Stok Masuk", href: "/stock/in", icon: PackagePlus, permission: "stock.in" },
      { title: "Stok Keluar", href: "/stock/out", icon: PackageSearch, permission: "stock.out" },
      { title: "Mutasi Stok", href: "/stock/mutations", icon: ClipboardList, permission: "stock.mutate" },
      { title: "Riwayat Stok", href: "/stock/movements", icon: FileSpreadsheet, permission: "stock.view" },
      { title: "Opname Stok", href: "/stock/opname", icon: PackageSearch, permission: "stock.opname" },
      { title: "Manajemen Gudang", href: "/warehouses", icon: Warehouse, permission: "warehouse.view" },
    ],
  },
  {
    title: "Laporan",
    items: [
      { title: "Laporan Penjualan", href: "/reports/sales", icon: FileBarChart2, permission: "report.view" },
      { title: "Laporan Pembelian", href: "/reports/purchases", icon: FileBarChart2, permission: "report.view" },
      { title: "Laba Rugi", href: "/reports/profit-loss", icon: BarChart3, permission: "report.view" },
      { title: "Laporan Stok", href: "/reports/stock", icon: FileSpreadsheet, permission: "report.view" },
    ],
  },
  {
    title: "Pengaturan",
    items: [
      { title: "Manajemen User", href: "/users", icon: UserCog, permission: "user.view" },
      { title: "Hak Akses", href: "/roles", icon: Settings, permission: "role.view" },
      { title: "Pengaturan Toko", href: "/settings", icon: Store, permission: "setting.view" },
    ],
  },
]

export const MENU_ORDER = NAVIGATION.map((g) => g.title)

export function getBreadcrumbs(pathname: string): { label: string; href?: string }[] {
  const crumbs: { label: string; href?: string }[] = [{ label: "Dashboard", href: "/" }]

  for (const group of NAVIGATION) {
    for (const item of group.items) {
      if (item.href === pathname) {
        crumbs.push({ label: item.title })
        return crumbs
      }
      if (pathname.startsWith(item.href) && item.href !== "/") {
        crumbs.push({ label: item.title })
        return crumbs
      }
    }
  }

  const known: Record<string, string> = {
    "/profile": "Profil User",
    "/reset-password": "Reset Password",
    "/stock/adjust": "Penyesuaian Stok",
  }
  if (known[pathname]) crumbs.push({ label: known[pathname] })
  return crumbs
}
