import { useState } from "react"
import { toast } from "sonner"
import { HandCoins, Pencil, Plus, Trash2 } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { EXPENSE_CATEGORIES } from "@/lib/constants"
import { useAuthStore } from "@/stores/auth-store"
import { useExpenses, useMutations } from "@/hooks/use-data"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import type { Expense } from "@/types"

interface FormState {
  name: string
  amount: number
  category: string
  note: string
}

const EMPTY: FormState = { name: "", amount: 0, category: EXPENSE_CATEGORIES[0], note: "" }

export default function ExpensesPage() {
  const { data: expenses, isLoading } = useExpenses()
  const mutations = useMutations()
  const user = useAuthStore((s) => s.user)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Expense | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [deleting, setDeleting] = useState<Expense | null>(null)

  function openAdd() {
    setEditing(null)
    setForm(EMPTY)
    setOpen(true)
  }

  function openEdit(expense: Expense) {
    setEditing(expense)
    setForm({ name: expense.name, amount: expense.amount, category: expense.category, note: expense.note ?? "" })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.name.trim() || form.amount <= 0) {
      toast.error("Nama dan jumlah pengeluaran wajib diisi")
      return
    }
    try {
      if (editing) {
        await mutations.updateExpense.mutateAsync({ id: editing.id, data: form })
        toast.success("Pengeluaran diperbarui")
      } else {
        await mutations.createExpense.mutateAsync({ ...form, date: new Date().toISOString(), userId: user?.id })
        toast.success("Pengeluaran dicatat")
      }
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    await mutations.deleteExpense.mutateAsync(deleting.id)
    toast.success("Pengeluaran dihapus")
    setDeleting(null)
  }

  const total = (expenses ?? []).reduce((sum, e) => sum + e.amount, 0)

  const columns: ColumnDef<Expense>[] = [
    {
      accessorKey: "name",
      header: "Pengeluaran",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <HandCoins className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{formatDateTime(row.original.date)}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: "Kategori",
      cell: ({ row }) => <Badge variant="secondary">{row.original.category}</Badge>,
    },
    {
      accessorKey: "amount",
      header: "Jumlah",
      cell: ({ row }) => <span className="font-semibold text-destructive">{formatCurrency(row.original.amount)}</span>,
    },
    {
      accessorKey: "note",
      header: "Catatan",
      cell: ({ row }) => row.original.note ?? "-",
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
        title="Pengeluaran"
        description={`Total pengeluaran tercatat: ${formatCurrency(total)}`}
        breadcrumbs={[{ label: "Transaksi" }, { label: "Pengeluaran" }]}
      >
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Catat Pengeluaran
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={expenses ?? []} loading={isLoading} searchKey="name" searchPlaceholder="Cari pengeluaran..." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Pengeluaran" : "Catat Pengeluaran"}</DialogTitle>
            <DialogDescription>Biaya operasional dan pengeluaran lainnya</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="exp-name">Nama Pengeluaran *</Label>
              <Input id="exp-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Contoh: Listrik bulan ini" autoFocus />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="exp-amount">Jumlah (Rp) *</Label>
                <Input id="exp-amount" type="number" min={0} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="exp-note">Catatan</Label>
              <Input id="exp-note" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit}>{editing ? "Simpan" : "Catat"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus Pengeluaran"
        description={`Yakin ingin menghapus pengeluaran "${deleting?.name}"?`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
