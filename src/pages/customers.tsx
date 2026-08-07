import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { Mail, MapPin, Pencil, Phone, Plus, Trash2 } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useCustomers, useMutations } from "@/hooks/use-data"
import { initials } from "@/lib/utils"
import type { Customer } from "@/types"

interface FormState {
  name: string
  phone: string
  email: string
  address: string
}

const EMPTY: FormState = { name: "", phone: "", email: "", address: "" }

export default function CustomersPage() {
  const { data: customers, isLoading } = useCustomers()
  const mutations = useMutations()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Customer | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [deleting, setDeleting] = useState<Customer | null>(null)

  function openAdd() {
    setEditing(null)
    setForm(EMPTY)
    setOpen(true)
  }

  function openEdit(customer: Customer) {
    setEditing(customer)
    setForm({ name: customer.name, phone: customer.phone ?? "", email: customer.email ?? "", address: customer.address ?? "" })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.name.trim()) {
      toast.error("Nama pelanggan wajib diisi")
      return
    }
    try {
      if (editing) {
        await mutations.updateCustomer.mutateAsync({ id: editing.id, data: form })
        toast.success("Pelanggan diperbarui")
      } else {
        await mutations.createCustomer.mutateAsync(form)
        toast.success("Pelanggan ditambahkan")
      }
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    await mutations.deleteCustomer.mutateAsync(deleting.id)
    toast.success("Pelanggan dihapus")
    setDeleting(null)
  }

  const columns: ColumnDef<Customer>[] = [
    {
      accessorKey: "name",
      header: "Nama Pelanggan",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary/10 text-xs text-primary">{initials(row.original.name)}</AvatarFallback>
          </Avatar>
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
        title="Pelanggan"
        description={`${customers?.length ?? 0} pelanggan terdaftar`}
        breadcrumbs={[{ label: "Master Data" }, { label: "Pelanggan" }]}
      >
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Tambah Pelanggan
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={customers ?? []} loading={isLoading} searchKey="name" searchPlaceholder="Cari pelanggan..." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Pelanggan" : "Tambah Pelanggan"}</DialogTitle>
            <DialogDescription>Informasi pelanggan toko</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="cus-name">Nama Pelanggan *</Label>
              <Input id="cus-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama pelanggan" autoFocus />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cus-phone">Telepon</Label>
              <Input id="cus-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cus-email">
                <Mail className="mr-1 inline h-3.5 w-3.5" /> Email
              </Label>
              <Input id="cus-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@contoh.com" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="cus-address">Alamat</Label>
              <Textarea id="cus-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Alamat lengkap" />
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
        title="Hapus Pelanggan"
        description={`Yakin ingin menghapus pelanggan "${deleting?.name}"?`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
