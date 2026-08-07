import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { Pencil, Plus, Tags, Trash2 } from "lucide-react"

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
import { useCategories, useMutations } from "@/hooks/use-data"
import type { Category } from "@/types"

export default function CategoriesPage() {
  const { data: categories, isLoading } = useCategories()
  const mutations = useMutations()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [name, setName] = useState("")
  const [deleting, setDeleting] = useState<Category | null>(null)

  function openAdd() {
    setEditing(null)
    setName("")
    setOpen(true)
  }

  function openEdit(category: Category) {
    setEditing(category)
    setName(category.name)
    setOpen(true)
  }

  async function handleSubmit() {
    if (!name.trim()) {
      toast.error("Nama kategori wajib diisi")
      return
    }
    try {
      if (editing) {
        await mutations.updateCategory.mutateAsync({ id: editing.id, name: name.trim() })
        toast.success("Kategori diperbarui")
      } else {
        await mutations.createCategory.mutateAsync(name.trim())
        toast.success("Kategori ditambahkan")
      }
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    await mutations.deleteCategory.mutateAsync(deleting.id)
    toast.success("Kategori dihapus")
    setDeleting(null)
  }

  const columns: ColumnDef<Category>[] = [
    {
      accessorKey: "name",
      header: "Nama Kategori",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Tags className="h-4 w-4" />
          </div>
          <span className="font-medium">{row.original.name}</span>
        </div>
      ),
    },
    {
      accessorKey: "productCount",
      header: "Jumlah Barang",
      cell: ({ row }) => row.original.productCount ?? 0,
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
        title="Kategori Barang"
        description="Kelompokkan barang untuk memudahkan pencarian dan laporan"
        breadcrumbs={[{ label: "Master Data" }, { label: "Kategori Barang" }]}
      >
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Tambah Kategori
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={categories ?? []}
        loading={isLoading}
        searchKey="name"
        searchPlaceholder="Cari kategori..."
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Kategori" : "Tambah Kategori"}</DialogTitle>
            <DialogDescription>
              {editing ? "Perbarui nama kategori" : "Buat kategori barang baru"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="cat-name">Nama Kategori</Label>
            <Input
              id="cat-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Minuman"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              autoFocus
            />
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
        title="Hapus Kategori"
        description={`Yakin ingin menghapus kategori "${deleting?.name}"?`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
