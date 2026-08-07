import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { ArrowLeftRight, Loader2, Plus, Truck } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useAuthStore } from "@/stores/auth-store"
import { useMutations, useMovements, useProducts, useWarehouses } from "@/hooks/use-data"
import { formatDateTime } from "@/lib/utils"
import type { StockMovement } from "@/types"

export default function MutationsPage() {
  const { data: movements, isLoading } = useMovements()
  const { data: products } = useProducts()
  const { data: warehouses } = useWarehouses()
  const mutations = useMutations()
  const user = useAuthStore((s) => s.user)
  const [open, setOpen] = useState(false)

  const [productId, setProductId] = useState("")
  const [fromWarehouseId, setFromWarehouseId] = useState("")
  const [toWarehouseId, setToWarehouseId] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setProductId("")
      setFromWarehouseId(warehouses?.[0]?.id ?? "")
      setToWarehouseId(warehouses?.[1]?.id ?? "")
      setQuantity(1)
      setNote("")
    }
  }, [open, warehouses])

  const product = useMemo(() => products?.find((p) => p.id === productId), [products, productId])
  const fromStock = warehouses?.find((w) => w.id === fromWarehouseId)

  const data = useMemo(
    () => (movements ?? []).filter((m) => m.type === "MUTATION_IN" || m.type === "MUTATION_OUT"),
    [movements]
  )

  async function handleSubmit() {
    if (!productId || !fromWarehouseId || !toWarehouseId || quantity <= 0) {
      toast.error("Lengkapi semua data")
      return
    }
    if (fromWarehouseId === toWarehouseId) {
      toast.error("Gudang asal dan tujuan harus berbeda")
      return
    }
    if (product && quantity > product.stock) {
      toast.error(`Stok ${product.name} hanya tersisa ${product.stock}`)
      return
    }
    setLoading(true)
    try {
      await mutations.mutateStockMutation.mutateAsync({
        productId,
        fromWarehouseId,
        toWarehouseId,
        quantity,
        note: note || undefined,
        userId: user?.id,
      })
      toast.success("Mutasi stok berhasil")
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mutasi stok")
    } finally {
      setLoading(false)
    }
  }

  const columns: ColumnDef<StockMovement>[] = [
    {
      accessorKey: "productName",
      header: "Barang",
      cell: ({ row }) => <span className="font-medium">{row.original.productName ?? "-"}</span>,
    },
    {
      accessorKey: "type",
      header: "Arah",
      cell: ({ row }) => (
        <Badge variant={row.original.type === "MUTATION_IN" ? "success" : "warning"}>
          {row.original.type === "MUTATION_IN" ? "Masuk" : "Keluar"}
        </Badge>
      ),
    },
    {
      accessorKey: "warehouseName",
      header: "Gudang",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1.5">
          <Truck className="h-3.5 w-3.5 text-muted-foreground" /> {row.original.warehouseName ?? "-"}
        </span>
      ),
    },
    {
      accessorKey: "quantity",
      header: "Jumlah",
      cell: ({ row }) => row.original.quantity,
    },
    {
      accessorKey: "note",
      header: "Catatan",
      cell: ({ row }) => row.original.note ?? "-",
    },
    {
      accessorKey: "createdAt",
      header: "Waktu",
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Mutasi Stok"
        description="Pindahkan stok antar gudang"
        breadcrumbs={[{ label: "Stok" }, { label: "Mutasi Stok" }]}
      >
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Tambah Mutasi
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={data} loading={isLoading} searchKey="productName" searchPlaceholder="Cari barang..." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowLeftRight className="h-5 w-5 text-primary" /> Mutasi Antar Gudang
            </DialogTitle>
            <DialogDescription>Pindahkan stok dari satu gudang ke gudang lain</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Barang</Label>
              <Select value={productId} onValueChange={setProductId}>
                <SelectTrigger><SelectValue placeholder="Pilih barang" /></SelectTrigger>
                <SelectContent>
                  {products?.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.name} ({p.stock} stok)</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Dari Gudang</Label>
                <Select value={fromWarehouseId} onValueChange={setFromWarehouseId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {warehouses?.map((w) => (
                      <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Ke Gudang</Label>
                <Select value={toWarehouseId} onValueChange={setToWarehouseId}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {warehouses?.map((w) => (
                      <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Jumlah</Label>
              <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
              <p className="text-xs text-muted-foreground">Stok saat ini di {fromStock?.name}: {product?.stock ?? 0}</p>
            </div>
            <div className="space-y-2">
              <Label>Catatan</Label>
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Contoh: pindah ke etalase" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Simpan Mutasi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
