import { Link } from "react-router-dom"
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  Package,
  PiggyBank,
  Receipt,
  ScanLine,
  ShoppingCart,
  TrendingUp,
} from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import {
  useDashboardStats,
  useLowStockItems,
  useMonthlyRevenue,
  useRecentTransactions,
  useSalesTrend,
  useTopProducts,
} from "@/hooks/use-data"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import { useAuthStore } from "@/stores/auth-store"

const TREND_COLORS = {
  sales: "#059669",
  purchases: "#6366f1",
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-md border bg-background p-3 shadow-md">
      <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.dataKey} className="flex items-center gap-2 text-sm">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color || entry.fill }} />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-semibold">{formatCurrency(entry.value)}</span>
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const { data: stats, isLoading: statsLoading } = useDashboardStats()
  const { data: trend } = useSalesTrend(14)
  const { data: monthly } = useMonthlyRevenue(6)
  const { data: topProducts } = useTopProducts(5)
  const { data: lowStock } = useLowStockItems()
  const { data: recent } = useRecentTransactions(8)

  const name = user?.name?.split(" ")[0] ?? "Admin"
  const hour = new Date().getHours()
  const greeting = hour < 11 ? "Selamat Pagi" : hour < 15 ? "Selamat Siang" : hour < 19 ? "Selamat Sore" : "Selamat Malam"

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting}, ${name}!`}
        description="Ringkasan performa toko Anda hari ini."
      >
        <Button asChild className="gap-2">
          <Link to="/pos">
            <ScanLine className="h-4 w-4" /> Buka Kasir
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Penjualan Hari Ini"
          value={formatCurrency(stats?.todaySales ?? 0)}
          subtitle={`${stats?.todaySalesCount ?? 0} transaksi`}
          icon={Banknote}
          trend={stats?.todayTrend}
          loading={statsLoading}
        />
        <StatCard
          title="Total Pembelian Hari Ini"
          value={formatCurrency(stats?.todayPurchases ?? 0)}
          subtitle="Pembelian hari ini"
          icon={ShoppingCart}
          loading={statsLoading}
        />
        <StatCard
          title="Pendapatan Bulanan"
          value={formatCurrency(stats?.monthRevenue ?? 0)}
          subtitle="Bulan ini"
          icon={TrendingUp}
          trend={stats?.monthTrend}
          loading={statsLoading}
        />
        <StatCard
          title="Laba Bulan Ini"
          value={formatCurrency(stats?.monthProfit ?? 0)}
          subtitle={`${stats?.lowStockCount ?? 0} stok menipis`}
          icon={PiggyBank}
          loading={statsLoading}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Grafik Penjualan & Pembelian</CardTitle>
                <CardDescription>14 hari terakhir</CardDescription>
              </div>
              <Badge variant="secondary">Harian</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend ?? []} margin={{ left: 0, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={TREND_COLORS.sales} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={TREND_COLORS.sales} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="purchasesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={TREND_COLORS.purchases} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={TREND_COLORS.purchases} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} tickMargin={8} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                    width={60}
                    tickFormatter={(v) => (v >= 1000000 ? `${v / 1000000}jt` : v >= 1000 ? `${v / 1000}k` : String(v))}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend />
                  <Area type="monotone" dataKey="sales" name="Penjualan" stroke={TREND_COLORS.sales} fill="url(#salesGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="purchases" name="Pembelian" stroke={TREND_COLORS.purchases} fill="url(#purchasesGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Produk Terlaris</CardTitle>
            <CardDescription>Berdasarkan jumlah terjual</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topProducts ? (
              topProducts.map((p, i) => {
                const maxQty = topProducts[0]?.quantity ?? 1
                return (
                  <div key={p.id} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{formatCurrency(p.revenue)}</p>
                    </div>
                    <div className="h-2 w-16 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${(p.quantity / maxQty) * 100}%` }} />
                    </div>
                    <span className="text-sm font-semibold tabular-nums">{p.quantity}</span>
                  </div>
                )
              })
            ) : (
              <Skeleton className="h-40 w-full" />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Pendapatan Bulanan</CardTitle>
            <CardDescription>6 bulan terakhir</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly ?? []} margin={{ left: 0, right: 8, top: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} tickMargin={8} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    fontSize={11}
                    width={55}
                    tickFormatter={(v) => (v >= 1000000 ? `${v / 1000000}jt` : `${v / 1000}k`)}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="sales" name="Penjualan" radius={[4, 4, 0, 0]}>
                    {(monthly ?? []).map((_, i) => (
                      <Cell key={i} fill={i === (monthly?.length ?? 0) - 1 ? "#059669" : "#6ee7b7"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Stok Menipis</CardTitle>
            <CardDescription>Barang mendekati stok minimum</CardDescription>
          </CardHeader>
          <CardContent>
            {lowStock?.length ? (
              <div className="space-y-3">
                {lowStock.slice(0, 6).map((item) => (
                  <Link key={item.id} to="/stock/movements" className="flex items-center gap-3 rounded-md p-1 hover:bg-accent">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning/10 text-warning">
                      <Package className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Min. {item.minStock} {item.unitName}</p>
                    </div>
                    <Badge variant={item.stock <= 0 ? "destructive" : "warning"}>{item.stock} tersisa</Badge>
                  </Link>
                ))}
                {lowStock.length > 6 && (
                  <Link to="/stock/movements" className="text-sm text-primary hover:underline">
                    Lihat {lowStock.length - 6} lainnya...
                  </Link>
                )}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">Semua stok aman</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Transaksi Terbaru</CardTitle>
            <CardDescription>Penjualan & pembelian terakhir</CardDescription>
          </CardHeader>
          <CardContent>
            {recent?.length ? (
              <div className="space-y-3">
                {recent.slice(0, 6).map((tx) => (
                  <Link key={tx.id} to={tx.type === "sale" ? "/sales" : "/purchases"} className="flex items-center gap-3 rounded-md p-1 hover:bg-accent">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        tx.type === "sale" ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
                      }`}
                    >
                      {tx.type === "sale" ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{tx.code}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {tx.type === "sale" ? tx.customerName ?? "Pelanggan" : tx.supplierName ?? "Supplier"} • {formatDateTime(tx.date)}
                      </p>
                    </div>
                    <span className={`text-sm font-semibold tabular-nums ${tx.type === "sale" ? "text-success" : "text-muted-foreground"}`}>
                      {formatCurrency(tx.total)}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                <Receipt className="mr-2 h-4 w-4" /> Belum ada transaksi
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
