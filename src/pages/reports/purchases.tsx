import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Package, Receipt, ShieldCheck, ShoppingCart, Truck } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { ReportToolbar, FilterSelect } from "@/components/reports/report-toolbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useProducts, usePurchaseReport, useSuppliers } from "@/hooks/use-data"
import { exportToCSV, formatCurrency, formatDateTime, todayISO } from "@/lib/utils"
import { printHTML } from "@/lib/print"

function startOfMonthISO() {
  const d = new Date()
  d.setDate(1)
  return d.toISOString().slice(0, 10)
}

export default function PurchaseReportPage() {
  const [from, setFrom] = useState(startOfMonthISO())
  const [to, setTo] = useState(todayISO())
  const [supplierId, setSupplierId] = useState("")
  const [productId, setProductId] = useState("")

  const { data: suppliers } = useSuppliers()
  const { data: products } = useProducts()

  const range = useMemo(() => ({ from: new Date(from), to: new Date(to) }), [from, to])
  const { data: rows, isLoading } = usePurchaseReport({ range, supplierId: supplierId || undefined, productId: productId || undefined })

  const totals = useMemo(
    () =>
      (rows ?? []).reduce(
        (acc, r) => ({ subtotal: acc.subtotal + r.subtotal, discount: acc.discount + r.discount, tax: acc.tax + r.tax, total: acc.total + r.total, items: acc.items + r.items }),
        { subtotal: 0, discount: 0, tax: 0, total: 0, items: 0 }
      ),
    [rows]
  )

  function handleExport() {
    exportToCSV(
      `laporan-pembelian-${from}-sampai-${to}.csv`,
      ["Kode", "Tanggal", "Supplier", "Item", "Subtotal", "Diskon", "Pajak", "Total"],
      (rows ?? []).map((r) => [r.code, formatDateTime(r.date), r.supplierName ?? "", r.items, r.subtotal, r.discount, r.tax, r.total])
    )
    toast.success("Laporan diekspor")
  }

  function handlePrint() {
    const body = (rows ?? [])
      .map(
        (r) => `<tr><td>${r.code}</td><td>${formatDateTime(r.date)}</td><td>${r.supplierName ?? "-"}</td><td class="num">${r.items}</td><td class="num">${formatCurrency(r.subtotal)}</td><td class="num">${formatCurrency(r.discount)}</td><td class="num">${formatCurrency(r.tax)}</td><td class="num">${formatCurrency(r.total)}</td></tr>`
      )
      .join("")
    printHTML(
      `Laporan Pembelian<br/><small>${from} s/d ${to}</small>`,
      `<table><thead><tr><th>Kode</th><th>Tanggal</th><th>Supplier</th><th>Item</th><th>Subtotal</th><th>Diskon</th><th>Pajak</th><th>Total</th></tr></thead><tbody>${body}</tbody></table>`
    )
  }

  return (
    <div>
      <PageHeader title="Laporan Pembelian" description="Rekap transaksi pembelian per periode" breadcrumbs={[{ label: "Laporan" }, { label: "Pembelian" }]} />

      <ReportToolbar from={from} to={to} onFromChange={setFrom} onToChange={setTo} onExport={handleExport} onPrint={handlePrint}>
        <FilterSelect value={supplierId} onChange={setSupplierId} placeholder="Supplier" options={(suppliers ?? []).map((s) => ({ value: s.id, label: s.name }))} />
        <FilterSelect value={productId} onChange={setProductId} placeholder="Produk" options={(products ?? []).map((p) => ({ value: p.id, label: p.name }))} />
      </ReportToolbar>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Total Item" value={String(totals.items)} icon={Package} />
        <StatCard title="Subtotal" value={formatCurrency(totals.subtotal)} icon={Receipt} />
        <StatCard title="Diskon" value={formatCurrency(totals.discount)} icon={ShieldCheck} />
        <StatCard title="Total Pembelian" value={formatCurrency(totals.total)} icon={Truck} />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <ShoppingCart className="h-4 w-4" /> Detail Transaksi ({rows?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Memuat...</div>
          ) : rows?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="pb-2 pr-3">Kode</th>
                    <th className="pb-2 pr-3">Tanggal</th>
                    <th className="pb-2 pr-3">Supplier</th>
                    <th className="pb-2 pr-3 text-right">Item</th>
                    <th className="pb-2 pr-3 text-right">Subtotal</th>
                    <th className="pb-2 pr-3 text-right">Diskon</th>
                    <th className="pb-2 pr-3 text-right">Pajak</th>
                    <th className="pb-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-2 pr-3 font-mono text-xs">{r.code}</td>
                      <td className="py-2 pr-3">{formatDateTime(r.date)}</td>
                      <td className="py-2 pr-3">{r.supplierName ?? "-"}</td>
                      <td className="py-2 pr-3 text-right">{r.items}</td>
                      <td className="py-2 pr-3 text-right">{formatCurrency(r.subtotal)}</td>
                      <td className="py-2 pr-3 text-right text-destructive">-{formatCurrency(r.discount)}</td>
                      <td className="py-2 pr-3 text-right">{formatCurrency(r.tax)}</td>
                      <td className="py-2 pr-3 text-right font-semibold">{formatCurrency(r.total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t font-semibold">
                    <td className="py-2 pr-3" colSpan={3}>Total</td>
                    <td className="py-2 pr-3 text-right">{totals.items}</td>
                    <td className="py-2 pr-3 text-right">{formatCurrency(totals.subtotal)}</td>
                    <td className="py-2 pr-3 text-right">{formatCurrency(totals.discount)}</td>
                    <td className="py-2 pr-3 text-right">{formatCurrency(totals.tax)}</td>
                    <td className="py-2 pr-3 text-right">{formatCurrency(totals.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="flex h-40 flex-col items-center justify-center text-sm text-muted-foreground">
              <Badge variant="secondary">Tidak ada data</Badge>
              <span className="mt-2">Ubah rentang tanggal atau filter</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
