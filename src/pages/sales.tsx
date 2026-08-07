import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Ban, Eye, Printer, Search, XCircle } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { useMutations, useSales } from "@/hooks/use-data"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import type { Sale } from "@/types"

export default function SalesPage() {
  const { data: sales, isLoading } = useSales()
  const mutations = useMutations()
  const [status, setStatus] = useState<string>("all")
  const [viewing, setViewing] = useState<Sale | null>(null)
  const [voiding, setVoiding] = useState<Sale | null>(null)

  const filtered = useMemo(() => {
    const list = sales ?? []
    if (status === "all") return list
    return list.filter((s) => s.status === status)
  }, [sales, status])

  const totalRevenue = useMemo(
    () => filtered.filter((s) => s.status === "completed").reduce((sum, s) => sum + s.total, 0),
    [filtered]
  )

  async function handleVoid() {
    if (!voiding) return
    await mutations.voidSale.mutateAsync({ id: voiding.id, reason: "Dibatalkan dari menu penjualan" })
    toast.success(`Transaksi ${voiding.code} dibatalkan`)
    setVoiding(null)
  }

  function handlePrint(sale: Sale) {
    const win = window.open("", "_blank", "width=400,height=600")
    if (!win) return
    const rows = sale.items
      .map(
        (i) =>
          `<tr><td>${i.quantity} x ${i.productName ?? "Produk"}</td><td style="text-align:right">${formatCurrency(i.total)}</td></tr>`
      )
      .join("")
    win.document.write(`
      <html><head><title>Struk ${sale.code}</title></head>
      <body style="font-family:monospace;font-size:12px;width:280px;margin:0 auto;padding:16px;">
        <div style="text-align:center;margin-bottom:12px;"><h2 style="margin:0">Struk Penjualan</h2></div>
        <hr/>
        <p>No: ${sale.code}</p><p>Tanggal: ${formatDateTime(sale.date)}</p><p>Kasir: ${sale.cashierName ?? "-"}</p>
        <hr/><table style="width:100%">${rows}</table><hr/>
        <table style="width:100%">
          <tr><td>Subtotal</td><td style="text-align:right">${formatCurrency(sale.subtotal)}</td></tr>
          <tr><td>Diskon</td><td style="text-align:right">-${formatCurrency(sale.discount)}</td></tr>
          <tr><td>Pajak</td><td style="text-align:right">${formatCurrency(sale.tax)}</td></tr>
          <tr><td><b>Total</b></td><td style="text-align:right"><b>${formatCurrency(sale.total)}</b></td></tr>
        </table>
      </body></html>
    `)
    win.document.close()
    win.focus()
    setTimeout(() => win.print(), 300)
  }

  const statusBadge: Record<Sale["status"], { label: string; variant: "success" | "secondary" | "destructive" | "warning" }> = {
    completed: { label: "Selesai", variant: "success" },
    hold: { label: "Hold", variant: "warning" },
    void: { label: "Void", variant: "destructive" },
    refunded: { label: "Refund", variant: "destructive" },
  }

  const columns: ColumnDef<Sale>[] = [
    {
      accessorKey: "code",
      header: "No. Transaksi",
      cell: ({ row }) => (
        <div>
          <p className="font-mono text-sm font-medium">{row.original.code}</p>
          <p className="text-xs text-muted-foreground">{formatDateTime(row.original.date)}</p>
        </div>
      ),
    },
    {
      accessorKey: "cashierName",
      header: "Kasir",
      cell: ({ row }) => row.original.cashierName ?? "-",
    },
    {
      accessorKey: "customerName",
      header: "Pelanggan",
      cell: ({ row }) => row.original.customerName ?? "Umum",
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => <span className="font-semibold">{formatCurrency(row.original.total)}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const s = statusBadge[row.original.status]
        return <Badge variant={s.variant}>{s.label}</Badge>
      },
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="iconSm" onClick={() => setViewing(row.original)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="iconSm" onClick={() => handlePrint(row.original)}>
            <Printer className="h-4 w-4" />
          </Button>
          {row.original.status === "completed" && (
            <Button variant="ghost" size="iconSm" onClick={() => setVoiding(row.original)}>
              <Ban className="h-4 w-4 text-destructive" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Penjualan"
        description={`Total penjualan terpilih: ${formatCurrency(totalRevenue)}`}
        breadcrumbs={[{ label: "Transaksi" }, { label: "Penjualan" }]}
      >
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Cari no. transaksi..." className="w-56 pl-8" />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="completed">Selesai</SelectItem>
              <SelectItem value="hold">Hold</SelectItem>
              <SelectItem value="void">Void</SelectItem>
              <SelectItem value="refunded">Refund</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      <DataTable
        columns={columns}
        data={filtered}
        loading={isLoading}
        searchKey="code"
        searchPlaceholder="Cari no. transaksi..."
      />

      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Detail Transaksi</DialogTitle>
            <DialogDescription>{viewing?.code} • {viewing ? formatDateTime(viewing.date) : ""}</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Kasir</p>
                  <p className="font-medium">{viewing.cashierName ?? "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pelanggan</p>
                  <p className="font-medium">{viewing.customerName ?? "Umum"}</p>
                </div>
              </div>
              <div className="rounded-lg border">
                {viewing.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b px-3 py-2 text-sm last:border-0">
                    <span>{item.productName ?? "Produk"} <span className="text-muted-foreground">x{item.quantity}</span></span>
                    <span className="font-medium">{formatCurrency(item.total)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1 rounded-lg bg-muted/50 p-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(viewing.subtotal)}</span></div>
                {viewing.discount > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Diskon</span><span>-{formatCurrency(viewing.discount)}</span></div>}
                {viewing.tax > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Pajak</span><span>{formatCurrency(viewing.tax)}</span></div>}
                <Separator className="my-1" />
                <div className="flex justify-between font-bold"><span>Total</span><span>{formatCurrency(viewing.total)}</span></div>
              </div>
              {viewing.payments.length > 0 && (
                <div className="space-y-1 text-sm">
                  <p className="text-xs font-medium text-muted-foreground">Pembayaran</p>
                  {viewing.payments.map((p, i) => (
                    <div key={i} className="flex justify-between">
                      <span className="text-muted-foreground">{p.method}</span>
                      <span>{formatCurrency(p.amount)}</span>
                    </div>
                  ))}
                </div>
              )}
              {viewing.status === "void" && (
                <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  <XCircle className="h-4 w-4" /> Transaksi ini telah dibatalkan
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!voiding}
        onOpenChange={(open) => !open && setVoiding(null)}
        onConfirm={handleVoid}
        title="Void Transaksi"
        description={`Yakin ingin membatalkan transaksi "${voiding?.code}"? Stok akan dikembalikan ke gudang.`}
        confirmLabel="Void Transaksi"
      />
    </div>
  )
}
