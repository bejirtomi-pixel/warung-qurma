import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { Boxes, Pencil, Plus, Trash2 } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useMutations, useUnits } from "@/hooks/use-data"
import type { Unit } from "@/types"

export default function UnitsPage() {
  const { data: units, isLoading } = useUnits()
  const mutations = useMutations()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Unit | null>(null)
  const [name, setName] = useState("")
  const [deleting, setDeleting] = useState<Unit | null>(null)

  function openAdd() {
    setEditing(null)
    setName("")
    setOpen(true)
  }

  function openEdit(unit: Unit) {
    setEditing(unit)
    setName(unit.name)
    setOpen(true)
  }

  async function handleSubmit() {
    if (!name.trim()) {
      toast.error("Nama satuan wajib diisi")
      return
    }
    try {
      if (editing) {
        await mutations.updateUnit.mutateAsync({ id: editing.id, name: name.trim() })
        toast.success("Satuan diperbarui")
      } else {
        await mutations.createUnit.mutateAsync(name.trim())
        toast.success("Satuan ditambahkan")
      }
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    await mutations.deleteUnit.mutateAsync(deleting.id)
    toast.success("Satuan dihapus")
    setDeleting(null)
  }

  const columns: ColumnDef<Unit>[] = [
    {
      accessorKey: "name",
      header: "Nama Satuan",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Boxes className="h-4 w-4" />
          </div>
          <span className="font-medium">{row.original.name}</span>
        </div>
      ),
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
        title="Satuan Barang"
        description="Satuan yang digunakan untuk menghitung stok barang"
        breadcrumbs={[{ label: "Master Data" }, { label: "Satuan Barang" }]}
      >
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Tambah Satuan
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={units ?? []} loading={isLoading} searchKey="name" searchPlaceholder="Cari satuan..." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Satuan" : "Tambah Satuan"}</DialogTitle>
            <DialogDescription>Satuan contoh: Pcs, Dus, Kg, Liter</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="unit-name">Nama Satuan</Label>
            <Input id="unit-name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSubmit()} autoFocus />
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
        title="Hapus Satuan"
        description={`Yakin ingin menghapus satuan "${deleting?.name}"?`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
