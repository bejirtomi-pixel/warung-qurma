import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { Mail, MapPin, Pencil, Phone, Plus, Trash2, Truck } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useMutations, useSuppliers } from "@/hooks/use-data"
import type { Supplier } from "@/types"

interface FormState {
  name: string
  phone: string
  email: string
  address: string
}

const EMPTY: FormState = { name: "", phone: "", email: "", address: "" }

export default function SuppliersPage() {
  const { data: suppliers, isLoading } = useSuppliers()
  const mutations = useMutations()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [deleting, setDeleting] = useState<Supplier | null>(null)

  function openAdd() {
    setEditing(null)
    setForm(EMPTY)
    setOpen(true)
  }

  function openEdit(supplier: Supplier) {
    setEditing(supplier)
    setForm({ name: supplier.name, phone: supplier.phone ?? "", email: supplier.email ?? "", address: supplier.address ?? "" })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.name.trim()) {
      toast.error("Nama supplier wajib diisi")
      return
    }
    try {
      if (editing) {
        await mutations.updateSupplier.mutateAsync({ id: editing.id, data: form })
        toast.success("Supplier diperbarui")
      } else {
        await mutations.createSupplier.mutateAsync(form)
        toast.success("Supplier ditambahkan")
      }
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    await mutations.deleteSupplier.mutateAsync(deleting.id)
    toast.success("Supplier dihapus")
    setDeleting(null)
  }

  const columns: ColumnDef<Supplier>[] = [
    {
      accessorKey: "name",
      header: "Nama Supplier",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.email ?? "-"}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Telepon",
      cell: ({ row }) => (
        <span className="inline-flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 text-muted-foreground" /> {row.original.phone ?? "-"}
        </span>
      ),
    },
    {
      accessorKey: "address",
      header: "Alamat",
      cell: ({ row }) => (
        <span className="inline-flex max-w-[280px] items-start gap-1.5">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{row.original.address ?? "-"}</span>
        </span>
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
        title="Supplier"
        description="Daftar pemasok barang toko Anda"
        breadcrumbs={[{ label: "Master Data" }, { label: "Supplier" }]}
      >
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Tambah Supplier
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={suppliers ?? []} loading={isLoading} searchKey="name" searchPlaceholder="Cari supplier..." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Supplier" : "Tambah Supplier"}</DialogTitle>
            <DialogDescription>Informasi pemasok barang</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="sup-name">Nama Supplier *</Label>
              <Input id="sup-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama perusahaan/perorangan" autoFocus />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sup-phone">Telepon</Label>
              <Input id="sup-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sup-email">
                <Mail className="mr-1 inline h-3.5 w-3.5" /> Email
              </Label>
              <Input id="sup-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@perusahaan.com" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="sup-address">Alamat</Label>
              <Textarea id="sup-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Alamat lengkap" />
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
        title="Hapus Supplier"
        description={`Yakin ingin menghapus supplier "${deleting?.name}"?`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
