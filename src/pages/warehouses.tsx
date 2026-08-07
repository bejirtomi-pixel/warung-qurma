import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { Building2, MapPin, Pencil, Plus, Trash2, Warehouse as WarehouseIcon } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useMutations, useWarehouses } from "@/hooks/use-data"
import type { Warehouse } from "@/types"

interface FormState {
  name: string
  location: string
}

const EMPTY: FormState = { name: "", location: "" }

export default function WarehousesPage() {
  const { data: warehouses, isLoading } = useWarehouses()
  const mutations = useMutations()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Warehouse | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [deleting, setDeleting] = useState<Warehouse | null>(null)

  function openAdd() {
    setEditing(null)
    setForm(EMPTY)
    setOpen(true)
  }

  function openEdit(warehouse: Warehouse) {
    setEditing(warehouse)
    setForm({ name: warehouse.name, location: warehouse.location ?? "" })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.name.trim()) {
      toast.error("Nama gudang wajib diisi")
      return
    }
    try {
      if (editing) {
        await mutations.updateWarehouse.mutateAsync({ id: editing.id, data: form })
        toast.success("Gudang diperbarui")
      } else {
        await mutations.createWarehouse.mutateAsync(form)
        toast.success("Gudang ditambahkan")
      }
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    await mutations.deleteWarehouse.mutateAsync(deleting.id)
    toast.success("Gudang dihapus")
    setDeleting(null)
  }

  const columns: ColumnDef<Warehouse & { itemCount?: number }>[] = [
    {
      accessorKey: "name",
      header: "Gudang",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.id}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "location",
      header: "Lokasi",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-muted-foreground" /> {row.original.location ?? "-"}
        </span>
      ),
    },
    {
      accessorKey: "itemCount",
      header: "Jumlah Item",
      cell: ({ row }) => <Badge variant="secondary">{row.original.itemCount ?? 0} item</Badge>,
    },
    {
      accessorKey: "createdAt",
      header: "Dibuat",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString("id-ID"),
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="iconSm" onClick={() => openEdit(row.original)}>
            <Pencil className="h-4 w-4" />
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
        title="Gudang"
        description="Kelola gudang penyimpanan barang"
        breadcrumbs={[{ label: "Stok" }, { label: "Gudang" }]}
      >
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Tambah Gudang
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={warehouses ?? []} loading={isLoading} searchKey="name" searchPlaceholder="Cari gudang..." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <WarehouseIcon className="h-5 w-5 text-primary" />
              {editing ? "Edit Gudang" : "Tambah Gudang"}
            </DialogTitle>
            <DialogDescription>Informasi gudang penyimpanan barang</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="wh-name">Nama Gudang *</Label>
              <Input id="wh-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Gudang Utama" autoFocus />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wh-location">Lokasi</Label>
              <Textarea id="wh-location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Contoh: Jl. Raya No. 1, Jakarta" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit}>{editing ? "Simpan" : "Tambah"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus Gudang"
        description={`Yakin ingin menghapus gudang "${deleting?.name}"? Semua stok di gudang ini akan dihapus.`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
