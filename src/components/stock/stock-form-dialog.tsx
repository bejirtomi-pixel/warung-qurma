import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { ArrowDownToLine, ArrowUpFromLine, Loader2, PackageSearch } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useProducts, useWarehouses } from "@/hooks/use-data"

interface StockFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: "in" | "out"
  onSubmit: (data: { productId: string; warehouseId: string; quantity: number; note?: string }) => Promise<void>
}

export function StockFormDialog({ open, onOpenChange, type, onSubmit }: StockFormDialogProps) {
  const { data: products } = useProducts()
  const { data: warehouses } = useWarehouses()
  const [productId, setProductId] = useState("")
  const [warehouseId, setWarehouseId] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setProductId("")
      setWarehouseId(warehouses?.[0]?.id ?? "")
      setQuantity(1)
      setNote("")
    }
  }, [open, warehouses])

  const product = useMemo(() => products?.find((p) => p.id === productId), [products, productId])

  async function handleSubmit() {
    if (!productId || !warehouseId || quantity <= 0) {
      toast.error("Lengkapi semua data")
      return
    }
    if (type === "out" && product && quantity > product.stock) {
      toast.error(`Stok ${product.name} hanya tersisa ${product.stock}`)
      return
    }
    setLoading(true)
    try {
      await onSubmit({ productId, warehouseId, quantity, note: note || undefined })
      toast.success(type === "in" ? "Stok masuk berhasil" : "Stok keluar berhasil")
      onOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {type === "in" ? (
              <ArrowDownToLine className="h-5 w-5 text-success" />
            ) : (
              <ArrowUpFromLine className="h-5 w-5 text-destructive" />
            )}
            {type === "in" ? "Stok Masuk" : "Stok Keluar"}
          </DialogTitle>
          <DialogDescription>
            {type === "in" ? "Tambah stok barang ke gudang" : "Kurangi stok barang dari gudang"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Barang</Label>
            <Select value={productId} onValueChange={setProductId}>
              <SelectTrigger><SelectValue placeholder="Pilih barang" /></SelectTrigger>
              <SelectContent>
                {products?.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.stock} stok)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Gudang</Label>
            <Select value={warehouseId} onValueChange={setWarehouseId}>
              <SelectTrigger><SelectValue placeholder="Pilih gudang" /></SelectTrigger>
              <SelectContent>
                {warehouses?.map((w) => (
                  <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Jumlah</Label>
            <div className="relative">
              <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
              <span className="absolute right-3 top-2.5 text-sm text-muted-foreground">
                {product?.unitName ?? "unit"}
              </span>
            </div>
            {type === "out" && product && (
              <p className="text-xs text-muted-foreground">Stok saat ini: {product.stock}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Catatan</Label>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={type === "in" ? "Contoh: barang masuk dari supplier" : "Contoh: barang rusak / hilang"} />
          </div>

          {type === "out" && (
            <div className="rounded-lg bg-warning/10 p-3 text-xs text-warning">
              <PackageSearch className="mb-1 h-4 w-4" />
              Stok keluar digunakan untuk barang rusak, hilang, atau keluar tanpa transaksi penjualan.
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={handleSubmit} disabled={loading} variant={type === "out" ? "destructive" : "default"}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {type === "in" ? "Simpan Stok Masuk" : "Simpan Stok Keluar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
