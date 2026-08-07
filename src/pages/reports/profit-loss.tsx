import { useMemo, useState } from "react"
import { toast } from "sonner"
import { TrendingDown, TrendingUp, Wallet, Scale } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/shared/stat-card"
import { ReportToolbar } from "@/components/reports/report-toolbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useProfitLoss } from "@/hooks/use-data"
import { exportToCSV, formatCurrency, todayISO } from "@/lib/utils"
import { printHTML } from "@/lib/print"

function startOfMonthISO() {
  const d = new Date()
  d.setDate(1)
  return d.toISOString().slice(0, 10)
}

export default function ProfitLossPage() {
  const [from, setFrom] = useState(startOfMonthISO())
  const [to, setTo] = useState(todayISO())

  const range = useMemo(() => ({ from: new Date(from), to: new Date(to) }), [from, to])
  const { data, isLoading } = useProfitLoss({ range })

  const rows = [
    { label: "Pendapatan Penjualan", value: data?.revenue ?? 0 },
    { label: "Harga Pokok Penjualan (HPP)", value: -(data?.costOfGoods ?? 0), muted: true },
    { label: "Retur Penjualan", value: -(data?.returns ?? 0), muted: true },
    { label: "Laba Kotor", value: data?.grossProfit ?? 0, bold: true },
    { label: "Beban / Pengeluaran", value: -(data?.expenses ?? 0), muted: true },
    { label: "Laba Bersih", value: data?.netProfit ?? 0, bold: true, highlight: true },
  ]

  function handleExport() {
    if (!data) return
    exportToCSV(
      `laporan-labarugi-${from}-sampai-${to}.csv`,
      ["Komponen", "Jumlah"],
      [
        ["Pendapatan Penjualan", data.revenue],
        ["HPP", data.costOfGoods],
        ["Laba Kotor", data.grossProfit],
        ["Beban / Pengeluaran", data.expenses],
        ["Retur", data.returns],
        ["Laba Bersih", data.netProfit],
      ]
    )
    toast.success("Laporan diekspor")
  }

  function handlePrint() {
    if (!data) return
    printHTML(
      `Laporan Laba Rugi<br/><small>${from} s/d ${to}</small>`,
      `<table>
        <tbody>
          <tr><td>Pendapatan Penjualan</td><td class="num">${formatCurrency(data.revenue)}</td></tr>
          <tr><td>HPP</td><td class="num">(${formatCurrency(data.costOfGoods)})</td></tr>
          <tr><td>Laba Kotor</td><td class="num">${formatCurrency(data.grossProfit)}</td></tr>
          <tr><td>Beban / Pengeluaran</td><td class="num">(${formatCurrency(data.expenses)})</td></tr>
          <tr><td>Retur</td><td class="num">(${formatCurrency(data.returns)})</td></tr>
          <tr><td><b>Laba Bersih</b></td><td class="num"><b>${formatCurrency(data.netProfit)}</b></td></tr>
        </tbody>
      </table>`
    )
  }

  return (
    <div>
      <PageHeader title="Laporan Laba Rugi" description="Perhitungan pendapatan, HPP, dan laba bersih" breadcrumbs={[{ label: "Laporan" }, { label: "Laba Rugi" }]} />

      <ReportToolbar from={from} to={to} onFromChange={setFrom} onToChange={setTo} onExport={handleExport} onPrint={handlePrint} />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Pendapatan" value={formatCurrency(data?.revenue ?? 0)} icon={TrendingUp} />
        <StatCard title="HPP" value={formatCurrency(data?.costOfGoods ?? 0)} icon={Scale} />
        <StatCard title="Beban" value={formatCurrency(data?.expenses ?? 0)} icon={TrendingDown} />
        <StatCard title="Laba Bersih" value={formatCurrency(data?.netProfit ?? 0)} icon={Wallet} iconClassName={data && data.netProfit < 0 ? "bg-destructive/10 text-destructive" : undefined} />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Rincian {from} s/d {to}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Memuat...</div>
          ) : (
            <div className="max-w-xl">
              {rows.map((r) => (
                <div
                  key={r.label}
                  className={`flex items-center justify-between border-b py-3 text-sm last:border-0 ${
                    r.highlight ? "rounded-lg border-0 bg-primary/5 px-3" : r.bold ? "font-semibold" : r.muted ? "text-muted-foreground" : ""
                  }`}
                >
                  <span>{r.label}</span>
                  <span className={r.value < 0 ? "text-destructive" : "font-medium"}>
                    {r.value < 0 ? `(${formatCurrency(Math.abs(r.value))})` : formatCurrency(r.value)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
