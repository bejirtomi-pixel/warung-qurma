import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { CheckCircle2, Clock3, Eye, Plus, ShoppingCart, Trash2, XCircle } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useMutations, useProducts, usePurchases, useSuppliers } from "@/hooks/use-data"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import { useAuthStore } from "@/stores/auth-store"
import type { Purchase, PurchaseItem } from "@/types"

const EMPTY_ROW = { productId: "", quantity: 1, cost: 0, discount: 0 }

export default function PurchasesPage() {
  const { data: purchases, isLoading } = usePurchases()
  const { data: products } = useProducts()
  const { data: suppliers } = useSuppliers()
  const mutations = useMutations()
  const user = useAuthStore((s) => s.user)

  const [open, setOpen] = useState(false)
  const [viewing, setViewing] = useState<Purchase | null>(null)
  const [deleting, setDeleting] = useState<Purchase | null>(null)
  const [supplierId, setSupplierId] = useState("")
  const [paymentType, setPaymentType] = useState("cash")
  const [totalDiscount, setTotalDiscount] = useState(0)
  const [taxPercent, setTaxPercent] = useState(0)
  const [note, setNote] = useState("")
  const [rows, setRows] = useState<typeof EMPTY_ROW[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setSupplierId("")
      setPaymentType("cash")
      setTotalDiscount(0)
      setTaxPercent(0)
      setNote("")
      setRows([{ ...EMPTY_ROW }])
    }
  }, [open])

  const productOptions = useMemo(
    () => (products ?? []).filter((p) => p.status === "active"),
    [products]
  )

  function rowProduct(id: string) {
    return productOptions.find((p) => p.id === id)
  }

  function addRow() {
    setRows((prev) => [...prev, { ...EMPTY_ROW }])
  }

  function updateRow(idx: number, patch: Partial<typeof EMPTY_ROW>) {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)))
  }

  function removeRow(idx: number) {
    setRows((prev) => prev.filter((_, i) => i !== idx))
  }

  const totals = useMemo(() => {
    const valid = rows.filter((r) => r.productId && r.quantity > 0)
    const subtotal = valid.reduce((sum, r) => sum + r.cost * r.quantity - r.discount, 0)
    const taxable = Math.max(0, subtotal - totalDiscount)
    const tax = Math.round((taxable * taxPercent) / 100)
    return { subtotal, tax, total: taxable + tax, count: valid.length }
  }, [rows, totalDiscount, taxPercent])

  async function handleSubmit() {
    const valid = rows.filter((r) => r.productId && r.quantity > 0)
    if (valid.length === 0) {
      toast.error("Tambahkan minimal satu barang")
      return
    }
    setLoading(true)
    try {
      await mutations.createPurchase.mutateAsync({
        supplierId: supplierId || undefined,
        items: valid.map((r) => ({ productId: r.productId, quantity: r.quantity, cost: r.cost, discount: r.discount })),
        discount: totalDiscount,
        taxPercent,
        paymentType,
        note: note || undefined,
        userId: user?.id,
      })
      toast.success("Pembelian berhasil dicatat")
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan pembelian")
    } finally {
      setLoading(false)
    }
  }

  const columns: ColumnDef<Purchase>[] = [
    {
      accessorKey: "code",
      header: "No. Pembelian",
      cell: ({ row }) => (
        <div>
          <p className="font-mono text-sm font-medium">{row.original.code}</p>
          <p className="text-xs text-muted-foreground">{formatDateTime(row.original.date)}</p>
        </div>
      ),
    },
    {
      accessorKey: "supplierName",
      header: "Supplier",
      cell: ({ row }) => row.original.supplierName ?? "-",
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: ({ row }) => <span className="font-semibold">{formatCurrency(row.original.total)}</span>,
    },
    {
      accessorKey: "paymentType",
      header: "Pembayaran",
      cell: ({ row }) => <Badge variant="secondary">{row.original.paymentType}</Badge>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const map = {
          ordered: { label: "Dipesan", icon: Clock3, variant: "warning" as const },
          received: { label: "Diterima", icon: CheckCircle2, variant: "success" as const },
          cancelled: { label: "Dibatalkan", icon: XCircle, variant: "destructive" as const },
        }[row.original.status]
        if (!map) return null
        return (
          <Badge variant={map.variant}>
            <map.icon className="mr-1 h-3 w-3" /> {map.label}
          </Badge>
        )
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
          <Button variant="ghost" size="iconSm" onClick={() => setDeleting(row.original)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Pembelian"
        description="Catat semua pembelian barang dari supplier"
        breadcrumbs={[{ label: "Transaksi" }, { label: "Pembelian" }]}
      >
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Tambah Pembelian
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={purchases ?? []}
        loading={isLoading}
        searchKey="code"
        searchPlaceholder="Cari no. pembelian..."
      />

      {/* Create purchase dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Tambah Pembelian</DialogTitle>
            <DialogDescription>Catat barang yang dibeli dari supplier</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2 sm:col-span-2">
              <Label>Supplier</Label>
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger><SelectValue placeholder="Pilih supplier" /></SelectTrigger>
                <SelectContent>
                  {suppliers?.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pembayaran</Label>
              <Select value={paymentType} onValueChange={setPaymentType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Tunai</SelectItem>
                  <SelectItem value="transfer">Transfer</SelectItem>
                  <SelectItem value="qris">QRIS</SelectItem>
                  <SelectItem value="ewallet">E-Wallet</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Daftar Barang</Label>
              <Button type="button" variant="outline" size="sm" onClick={addRow}>
                <Plus className="h-4 w-4" /> Tambah Baris
              </Button>
            </div>
            <ScrollArea className="max-h-64 rounded-lg border">
              <div className="min-w-[560px] space-y-2 p-3">
                {rows.map((row, idx) => {
                  return (
                    <div key={idx} className="grid grid-cols-12 items-center gap-2">
                      <div className="col-span-5">
                        <Select value={row.productId} onValueChange={(v) => {
                          const p = rowProduct(v)
                          updateRow(idx, { productId: v, cost: p?.costPrice ?? 0 })
                        }}>
                          <SelectTrigger className="h-8"><SelectValue placeholder="Pilih barang" /></SelectTrigger>
                          <SelectContent>
                            {productOptions.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.name} ({p.stock} stok)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2">
                        <Input type="number" min={1} value={row.quantity} onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) })} className="h-8" />
                      </div>
                      <div className="col-span-2">
                        <Input type="number" min={0} value={row.cost} onChange={(e) => updateRow(idx, { cost: Number(e.target.value) })} className="h-8" />
                      </div>
                      <div className="col-span-2">
                        <Input type="number" min={0} value={row.discount} onChange={(e) => updateRow(idx, { discount: Number(e.target.value) })} className="h-8" />
                      </div>
                      <div className="col-span-1 flex justify-end">
                        <Button type="button" variant="ghost" size="iconSm" onClick={() => removeRow(idx)} disabled={rows.length === 1}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
                {rows.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Belum ada barang</p>}
              </div>
            </ScrollArea>
            <div className="grid grid-cols-4 gap-2 px-1 text-xs text-muted-foreground">
              <span>Barang</span>
              <span>Qty</span>
              <span>Harga (Rp)</span>
              <span>Diskon</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="purchase-discount">Diskon Total (Rp)</Label>
              <Input id="purchase-discount" type="number" min={0} value={totalDiscount} onChange={(e) => setTotalDiscount(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="purchase-tax">Pajak (%)</Label>
              <Input id="purchase-tax" type="number" min={0} value={taxPercent} onChange={(e) => setTaxPercent(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="purchase-note">Catatan</Label>
              <Input id="purchase-note" value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
          </div>

          <div className="rounded-lg bg-muted/50 p-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Diskon</span>
                <span className="text-success">-{formatCurrency(totalDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Pajak</span>
              <span>{formatCurrency(totals.tax)}</span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{formatCurrency(totals.total)}</span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit} disabled={loading} className="gap-2">
              <ShoppingCart className="h-4 w-4" /> {loading ? "Menyimpan..." : "Simpan Pembelian"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail dialog */}
      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Detail Pembelian</DialogTitle>
            <DialogDescription>{viewing?.code} • {viewing ? formatDateTime(viewing.date) : ""}</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Supplier</p>
                  <p className="font-medium">{viewing.supplierName ?? "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pembayaran</p>
                  <p className="font-medium">{viewing.paymentType}</p>
                </div>
              </div>
              <div className="rounded-lg border">
                {(viewing.items as PurchaseItem[]).map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b px-3 py-2 text-sm last:border-0">
                    <span>{item.productName ?? "Produk"} <span className="text-muted-foreground">x{item.quantity}</span></span>
                    <span className="font-medium">{formatCurrency(item.total)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1 rounded-lg bg-muted/50 p-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(viewing.subtotal)}</span></div>
                {viewing.discount > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Diskon</span><span>-{formatCurrency(viewing.discount)}</span></div>}
                <div className="flex justify-between"><span className="text-muted-foreground">Pajak</span><span>{formatCurrency(viewing.tax)}</span></div>
                <div className="flex justify-between font-bold"><span>Total</span><span>{formatCurrency(viewing.total)}</span></div>
              </div>
              {viewing.note && <p className="text-sm text-muted-foreground">Catatan: {viewing.note}</p>}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          await mutations.deletePurchase.mutateAsync(deleting.id)
          toast.success("Pembelian dihapus")
          setDeleting(null)
        }}
        title="Hapus Pembelian"
        description={`Yakin ingin menghapus pembelian "${deleting?.code}"?`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
