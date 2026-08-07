import { useMemo, useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { CheckCircle2, ClipboardList, Eye, Loader2, Plus, Trash2 } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAuthStore } from "@/stores/auth-store"
import { useMutations, useOpnames, useWarehouses } from "@/hooks/use-data"
import { formatDateTime } from "@/lib/utils"
import type { StockOpname, StockOpnameItem } from "@/types"

const STATUS_META: Record<StockOpname["status"], { label: string; variant: "secondary" | "warning" | "success" }> = {
  draft: { label: "Draf", variant: "secondary" },
  in_progress: { label: "Berjalan", variant: "warning" },
  done: { label: "Selesai", variant: "success" },
}

export default function OpnamePage() {
  const { data: opnames, isLoading } = useOpnames()
  const { data: warehouses } = useWarehouses()
  const mutations = useMutations()
  const user = useAuthStore((s) => s.user)

  const [openCreate, setOpenCreate] = useState(false)
  const [name, setName] = useState("")
  const [warehouseId, setWarehouseId] = useState("")
  const [note, setNote] = useState("")
  const [creating, setCreating] = useState(false)

  const [view, setView] = useState<StockOpname | null>(null)
  const [items, setItems] = useState<StockOpnameItem[]>([])
  const [completing, setCompleting] = useState(false)
  const [deleting, setDeleting] = useState<StockOpname | null>(null)

  const warehouseName = (id?: string) => warehouses?.find((w) => w.id === id)?.name ?? "-"

  function openCreateDialog() {
    setOpenCreate(true)
    setName("")
    setWarehouseId(warehouses?.[0]?.id ?? "")
    setNote("")
  }

  function openView(opname: StockOpname) {
    setView(opname)
    setItems(opname.items.map((i) => ({ ...i })))
  }

  function updateItem(productId: string, actualQty: number) {
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, actualQty, diffQty: actualQty - i.systemQty } : i))
    )
  }

  async function handleCreate() {
    if (!name.trim()) {
      toast.error("Nama opname wajib diisi")
      return
    }
    if (!warehouseId) {
      toast.error("Pilih gudang")
      return
    }
    setCreating(true)
    try {
      const opname = await mutations.createOpnameMutation.mutateAsync({ name, warehouseId, note: note || undefined, userId: user?.id })
      toast.success("Opname dibuat")
      setOpenCreate(false)
      openView(opname)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal membuat opname")
    } finally {
      setCreating(false)
    }
  }

  async function handleComplete() {
    if (!view) return
    setCompleting(true)
    try {
      await mutations.completeOpnameMutation.mutateAsync({ id: view.id, items, userId: user?.id })
      toast.success("Opname selesai, stok diperbarui")
      setView(null)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyelesaikan opname")
    } finally {
      setCompleting(false)
    }
  }

  async function handleDelete() {
    if (!deleting) return
    await mutations.deleteOpnameMutation.mutateAsync(deleting.id)
    toast.success("Opname dihapus")
    setDeleting(null)
  }

  const columns: ColumnDef<StockOpname>[] = [
    {
      accessorKey: "name",
      header: "Nama Opname",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ClipboardList className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{warehouseName(row.original.warehouseId)}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const meta = STATUS_META[row.original.status]
        return <Badge variant={meta.variant}>{meta.label}</Badge>
      },
    },
    {
      accessorKey: "items",
      header: "Item",
      cell: ({ row }) => row.original.items.length,
    },
    {
      accessorKey: "createdAt",
      header: "Dibuat",
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="iconSm" onClick={() => openView(row.original)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="iconSm" onClick={() => setDeleting(row.original)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  const isDone = view?.status === "done"
  const diffs = useMemo(() => items.filter((i) => i.diffQty !== 0), [items])

  return (
    <div>
      <PageHeader
        title="Stok Opname"
        description="Pencocokan stok sistem dengan stok fisik"
        breadcrumbs={[{ label: "Stok" }, { label: "Stok Opname" }]}
      >
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4" /> Buat Opname
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={opnames ?? []} loading={isLoading} searchKey="name" searchPlaceholder="Cari opname..." />

      {/* Create dialog */}
      <Dialog open={openCreate} onOpenChange={setOpenCreate}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" /> Buat Stok Opname
            </DialogTitle>
            <DialogDescription>Opname akan mencakup semua produk yang memiliki stok di gudang terpilih</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="op-name">Nama Opname *</Label>
              <Input id="op-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Opname Bulan Juli" autoFocus />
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
              <Label htmlFor="op-note">Catatan</Label>
              <Textarea id="op-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan tambahan (opsional)" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenCreate(false)}>Batal</Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              Buat Opname
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail dialog */}
      <Dialog open={!!view} onOpenChange={(open) => !open && setView(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" /> {view?.name}
              {view && <Badge variant={STATUS_META[view.status].variant}>{STATUS_META[view.status].label}</Badge>}
            </DialogTitle>
            <DialogDescription>
              {view && (
                <span>
                  Gudang: <b>{warehouseName(view.warehouseId)}</b> · {formatDateTime(view.createdAt)} ·{" "}
                  {items.length} item
                  {diffs.length > 0 && <span className="text-warning"> · {diffs.length} selisih</span>}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[50vh] overflow-y-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-muted/80 backdrop-blur">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Barang</th>
                  <th className="px-3 py-2 text-right font-medium">Sistem</th>
                  <th className="px-3 py-2 text-right font-medium">Fisik</th>
                  <th className="px-3 py-2 text-right font-medium">Selisih</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.productId} className="border-t">
                    <td className="px-3 py-2">{item.productName ?? "-"}</td>
                    <td className="px-3 py-2 text-right">{item.systemQty}</td>
                    <td className="px-3 py-2 text-right">
                      {isDone ? (
                        item.actualQty
                      ) : (
                        <Input
                          type="number"
                          min={0}
                          className="h-8 w-24 text-right"
                          value={item.actualQty}
                          onChange={(e) => updateItem(item.productId, Number(e.target.value))}
                        />
                      )}
                    </td>
                    <td className={`px-3 py-2 text-right font-semibold ${item.diffQty > 0 ? "text-success" : item.diffQty < 0 ? "text-destructive" : "text-muted-foreground"}`}>
                      {item.diffQty > 0 ? `+${item.diffQty}` : item.diffQty}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!isDone && (
            <div className="rounded-lg bg-warning/10 p-3 text-xs text-warning">
              Isi jumlah stok fisik sesuai kondisi di lapangan, lalu selesaikan opname untuk memperbarui stok sistem.
            </div>
          )}

          <DialogFooter>
            {!isDone ? (
              <>
                <Button variant="outline" onClick={() => setView(null)}>Tutup</Button>
                <Button onClick={handleComplete} disabled={completing}>
                  {completing && <Loader2 className="h-4 w-4 animate-spin" />}
                  <CheckCircle2 className="mr-1 h-4 w-4" />
                  Selesaikan Opname
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => setView(null)}>Tutup</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus Opname"
        description={`Yakin ingin menghapus opname "${deleting?.name}"?`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
