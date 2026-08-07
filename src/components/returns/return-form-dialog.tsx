import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Plus, RotateCcw, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { formatCurrency } from "@/lib/utils"
import type { Product } from "@/types"

interface ReturnRow {
  productId: string
  quantity: number
  price: number
  reason?: string
}

interface ReturnFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: "purchase" | "sale"
  onSubmit: (data: { referenceId?: string; partyId?: string; items: ReturnRow[]; reason?: string }) => Promise<void>
  products: Product[]
  options: { id: string; name: string; code: string }[]
}

export function ReturnFormDialog({ open, onOpenChange, type, onSubmit, products, options }: ReturnFormDialogProps) {
  const [partyId, setPartyId] = useState("")
  const [rows, setRows] = useState<ReturnRow[]>([])
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setPartyId("")
      setReason("")
      setRows([{ productId: "", quantity: 1, price: 0 }])
    }
  }, [open])

  const activeProducts = useMemo(() => products.filter((p) => p.status === "active"), [products])

  function addRow() {
    setRows((prev) => [...prev, { productId: "", quantity: 1, price: 0 }])
  }

  function updateRow(idx: number, patch: Partial<ReturnRow>) {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)))
  }

  function removeRow(idx: number) {
    setRows((prev) => prev.filter((_, i) => i !== idx))
  }

  const total = useMemo(
    () => rows.filter((r) => r.productId).reduce((sum, r) => sum + r.price * r.quantity, 0),
    [rows]
  )

  async function handleSubmit() {
    const valid = rows.filter((r) => r.productId && r.quantity > 0)
    if (valid.length === 0) {
      toast.error("Tambahkan minimal satu barang")
      return
    }
    setLoading(true)
    try {
      await onSubmit({
        referenceId: options[0]?.id,
        partyId: partyId || undefined,
        items: valid,
        reason: reason || undefined,
      })
      toast.success(type === "purchase" ? "Retur pembelian dicatat" : "Retur penjualan dicatat")
      onOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan retur")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{type === "purchase" ? "Tambah Retur Pembelian" : "Tambah Retur Penjualan"}</DialogTitle>
          <DialogDescription>
            {type === "purchase" ? "Barang dikembalikan ke supplier (stok berkurang)" : "Barang dikembalikan dari pelanggan (stok bertambah)"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label>{type === "purchase" ? "Supplier" : "Pelanggan"}</Label>
          <Select value={partyId} onValueChange={setPartyId}>
            <SelectTrigger><SelectValue placeholder={type === "purchase" ? "Pilih supplier" : "Pilih pelanggan"} /></SelectTrigger>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Daftar Barang</Label>
            <Button type="button" variant="outline" size="sm" onClick={addRow}>
              <Plus className="h-4 w-4" /> Tambah Baris
            </Button>
          </div>
          <ScrollArea className="max-h-60 rounded-lg border">
            <div className="space-y-2 p-3">
              {rows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 items-center gap-2">
                  <div className="col-span-5">
                    <Select
                      value={row.productId}
                      onValueChange={(v) => {
                        const p = activeProducts.find((pr) => pr.id === v)
                        updateRow(idx, { productId: v, price: p?.sellPrice ?? p?.costPrice ?? 0 })
                      }}
                    >
                      <SelectTrigger className="h-8"><SelectValue placeholder="Pilih barang" /></SelectTrigger>
                      <SelectContent>
                        {activeProducts.map((p) => (
                          <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2">
                    <Input type="number" min={1} value={row.quantity} onChange={(e) => updateRow(idx, { quantity: Number(e.target.value) })} className="h-8" />
                  </div>
                  <div className="col-span-3">
                    <Input type="number" min={0} value={row.price} onChange={(e) => updateRow(idx, { price: Number(e.target.value) })} className="h-8" />
                  </div>
                  <div className="col-span-2 flex justify-end">
                    <Button type="button" variant="ghost" size="iconSm" onClick={() => removeRow(idx)} disabled={rows.length === 1}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="grid grid-cols-12 gap-2 px-1 text-xs text-muted-foreground">
            <span className="col-span-5">Barang</span>
            <span className="col-span-2">Qty</span>
            <span className="col-span-3">Harga (Rp)</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="return-reason">Alasan Retur</Label>
          <Input id="return-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: barang rusak, expired..." />
        </div>

        <div className="rounded-lg bg-muted/50 p-3">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Total Retur</span>
            <span className="font-bold">{formatCurrency(total)}</span>
          </div>
        </div>
        <Separator />

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={handleSubmit} disabled={loading} className="gap-2">
            <RotateCcw className="h-4 w-4" /> {loading ? "Menyimpan..." : "Simpan Retur"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
