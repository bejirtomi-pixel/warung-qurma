import { useState } from "react"
import { toast } from "sonner"
import { Boxes, Download, Printer } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCategories, useStockReport } from "@/hooks/use-data"
import { exportToCSV, formatCurrency } from "@/lib/utils"
import { printHTML } from "@/lib/print"
import type { StockReportRow } from "@/services/reports"

const STATUS_META: Record<StockReportRow["status"], { label: string; variant: "success" | "warning" | "destructive" }> = {
  ok: { label: "Aman", variant: "success" },
  low: { label: "Menipis", variant: "warning" },
  out: { label: "Habis", variant: "destructive" },
}

export default function StockReportPage() {
  const { data: categories } = useCategories()
  const [categoryId, setCategoryId] = useState("")
  const { data: rows, isLoading } = useStockReport(categoryId || undefined)

  const totals = (rows ?? []).reduce(
    (acc, r) => ({ value: acc.value + r.stockValue, items: acc.items + r.stock, low: acc.low + (r.status === "low" ? 1 : 0), out: acc.out + (r.status === "out" ? 1 : 0) }),
    { value: 0, items: 0, low: 0, out: 0 }
  )

  function handleExport() {
    exportToCSV(
      `laporan-stok-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Nama", "Barcode", "Kategori", "Satuan", "Stok", "Min. Stok", "Harga Modal", "Harga Jual", "Nilai Stok", "Status"],
      (rows ?? []).map((r) => [r.name, r.barcode ?? "", r.categoryName ?? "", r.unitName ?? "", r.stock, r.minStock, r.costPrice, r.sellPrice, r.stockValue, STATUS_META[r.status].label])
    )
    toast.success("Laporan diekspor")
  }

  function handlePrint() {
    const body = (rows ?? [])
      .map(
        (r) => `<tr><td>${r.name}</td><td>${r.categoryName ?? "-"}</td><td class="num">${r.stock}</td><td class="num">${formatCurrency(r.costPrice)}</td><td class="num">${formatCurrency(r.sellPrice)}</td><td class="num">${formatCurrency(r.stockValue)}</td><td>${STATUS_META[r.status].label}</td></tr>`
      )
      .join("")
    printHTML(
      `Laporan Stok<br/><small>${new Date().toLocaleDateString("id-ID")}</small>`,
      `<table><thead><tr><th>Nama</th><th>Kategori</th><th>Stok</th><th>Harga Modal</th><th>Harga Jual</th><th>Nilai Stok</th><th>Status</th></tr></thead><tbody>${body}</tbody></table>`
    )
  }

  const columns: ColumnDef<StockReportRow>[] = [
    {
      accessorKey: "name",
      header: "Barang",
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="font-mono text-xs text-muted-foreground">{row.original.barcode ?? "-"}</p>
        </div>
      ),
    },
    {
      accessorKey: "categoryName",
      header: "Kategori",
      cell: ({ row }) => row.original.categoryName ?? "-",
    },
    {
      accessorKey: "unitName",
      header: "Satuan",
      cell: ({ row }) => row.original.unitName ?? "-",
    },
    {
      accessorKey: "stock",
      header: "Stok",
      cell: ({ row }) => (
        <span className={`font-semibold ${row.original.status === "out" ? "text-destructive" : row.original.status === "low" ? "text-warning" : ""}`}>
          {row.original.stock}
        </span>
      ),
    },
    {
      accessorKey: "minStock",
      header: "Min.",
      cell: ({ row }) => row.original.minStock,
    },
    {
      accessorKey: "costPrice",
      header: "Harga Modal",
      cell: ({ row }) => formatCurrency(row.original.costPrice),
    },
    {
      accessorKey: "sellPrice",
      header: "Harga Jual",
      cell: ({ row }) => formatCurrency(row.original.sellPrice),
    },
    {
      accessorKey: "stockValue",
      header: "Nilai Stok",
      cell: ({ row }) => <span className="font-medium">{formatCurrency(row.original.stockValue)}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <Badge variant={STATUS_META[row.original.status].variant}>{STATUS_META[row.original.status].label}</Badge>,
    },
  ]

  return (
    <div>
      <PageHeader title="Laporan Stok" description="Nilai dan status stok barang saat ini" breadcrumbs={[{ label: "Laporan" }, { label: "Stok" }]} />

      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
        <div className="space-y-1.5">
          <span className="text-xs text-muted-foreground">Kategori</span>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="h-9 w-44">
              <SelectValue placeholder="Semua kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua</SelectItem>
              {(categories ?? []).map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="mr-1 h-4 w-4" /> Print
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-1 h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Jenis Barang" value={String(rows?.length ?? 0)} icon={Boxes} />
        <StatCard title="Total Stok" value={String(totals.items)} icon={Boxes} />
        <StatCard title="Nilai Stok" value={formatCurrency(totals.value)} icon={Boxes} />
        <StatCard title="Perlu Restok" value={String(totals.low + totals.out)} icon={Boxes} iconClassName="bg-warning/10 text-warning" />
      </div>

      <DataTable columns={columns} data={rows ?? []} loading={isLoading} searchKey="name" searchPlaceholder="Cari barang..." />
    </div>
  )
}
