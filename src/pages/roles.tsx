import { useMemo, useState } from "react"
import { toast } from "sonner"
import { KeyRound, Pencil, Plus, Shield, Trash2 } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ALL_PERMISSIONS, type PermissionKey } from "@/lib/constants"
import { useMutations, useRoles, useUsers } from "@/hooks/use-data"
import type { Role } from "@/types"

interface FormState {
  name: string
  displayName: string
  description: string
  permissions: PermissionKey[]
}

export default function RolesPage() {
  const { data: roles, isLoading } = useRoles()
  const { data: users } = useUsers()
  const mutations = useMutations()

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Role | null>(null)
  const [form, setForm] = useState<FormState>({ name: "", displayName: "", description: "", permissions: [] })
  const [deleting, setDeleting] = useState<Role | null>(null)

  const userCount = useMemo(() => {
    const counts: Record<string, number> = {}
    ;(users ?? []).forEach((u) => {
      counts[u.roleId] = (counts[u.roleId] ?? 0) + 1
    })
    return counts
  }, [users])

  const modules = useMemo(() => {
    const list: { module: string; permissions: typeof ALL_PERMISSIONS }[] = []
    ALL_PERMISSIONS.forEach((p) => {
      const found = list.find((m) => m.module === p.module)
      if (found) found.permissions.push(p)
      else list.push({ module: p.module, permissions: [p] })
    })
    return list
  }, [])

  function openAdd() {
    setEditing(null)
    setForm({ name: "", displayName: "", description: "", permissions: [] })
    setOpen(true)
  }

  function openEdit(role: Role) {
    setEditing(role)
    setForm({ name: role.name, displayName: role.displayName, description: role.description, permissions: role.permissions as PermissionKey[] })
    setOpen(true)
  }

  function togglePermission(key: PermissionKey) {
    setForm((prev) => {
      const exists = prev.permissions.includes(key)
      return { ...prev, permissions: exists ? prev.permissions.filter((p) => p !== key) : [...prev.permissions, key] }
    })
  }

  function toggleModule(moduleName: string) {
    const keys = modules.find((m) => m.module === moduleName)?.permissions.map((p) => p.key) ?? []
    const allSelected = keys.every((k) => form.permissions.includes(k))
    setForm((prev) => {
      const next = allSelected ? prev.permissions.filter((p) => !keys.includes(p)) : [...new Set([...prev.permissions, ...keys])]
      return { ...prev, permissions: next }
    })
  }

  async function handleSubmit() {
    if (!form.name.trim() || !form.displayName.trim()) {
      toast.error("Nama role wajib diisi")
      return
    }
    try {
      if (editing) {
        await mutations.updateRole.mutateAsync({ id: editing.id, data: form })
        toast.success("Role diperbarui")
      } else {
        await mutations.createRole.mutateAsync(form)
        toast.success("Role ditambahkan")
      }
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    const count = userCount[deleting.id] ?? 0
    if (count > 0) {
      toast.error(`Role masih dipakai oleh ${count} user`)
      setDeleting(null)
      return
    }
    await mutations.deleteRole.mutateAsync(deleting.id)
    toast.success("Role dihapus")
    setDeleting(null)
  }

  const columns: ColumnDef<Role>[] = [
    {
      accessorKey: "displayName",
      header: "Role",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium">{row.original.displayName}</p>
            <p className="font-mono text-xs text-muted-foreground">{row.original.name}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "description",
      header: "Deskripsi",
      cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.original.description || "-"}</span>,
    },
    {
      accessorKey: "permissions",
      header: "Akses",
      cell: ({ row }) => <Badge variant="secondary">{row.original.permissions.length} izin</Badge>,
    },
    {
      accessorKey: "userCount",
      header: "User",
      cell: ({ row }) => userCount[row.original.id] ?? 0,
    },
    {
      accessorKey: "isSystem",
      header: "Tipe",
      cell: ({ row }) =>
        row.original.isSystem ? <Badge>System</Badge> : <Badge variant="outline">Custom</Badge>,
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="iconSm" onClick={() => openEdit(row.original)}>
            <Pencil className="h-4 w-4" />
          </Button>
          {!row.original.isSystem && (
            <Button variant="ghost" size="iconSm" onClick={() => setDeleting(row.original)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Hak Akses"
        description="Kelola role dan izin pengguna"
        breadcrumbs={[{ label: "Pengaturan" }, { label: "Hak Akses" }]}
      >
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Tambah Role
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={roles ?? []} loading={isLoading} searchKey="displayName" searchPlaceholder="Cari role..." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" /> {editing ? `Edit Role: ${editing.displayName}` : "Tambah Role"}
            </DialogTitle>
            <DialogDescription>Atur izin akses setiap modul untuk role ini</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="r-name">Kode Role *</Label>
              <Input id="r-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase().replace(/\s+/g, "_") })} placeholder="Contoh: GUDANG" disabled={!!editing?.isSystem} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="r-display">Nama Tampilan *</Label>
              <Input id="r-display" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} placeholder="Contoh: Manajer Gudang" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="r-desc">Deskripsi</Label>
              <Textarea id="r-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Jelaskan tanggung jawab role" />
            </div>
          </div>

          <div className="max-h-[40vh] space-y-3 overflow-y-auto rounded-lg border p-3">
            {modules.map((m) => {
              const keys = m.permissions.map((p) => p.key)
              const allSelected = keys.every((k) => form.permissions.includes(k))
              const someSelected = keys.some((k) => form.permissions.includes(k))
              return (
                <div key={m.module} className="rounded-md border bg-card">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-medium hover:bg-muted/50"
                    onClick={() => toggleModule(m.module)}
                  >
                    <span className="flex items-center gap-2">
                      <Checkbox checked={allSelected} data-state={someSelected && !allSelected ? "indeterminate" : undefined} onCheckedChange={() => toggleModule(m.module)} onClick={(e) => e.stopPropagation()} />
                      {m.module}
                    </span>
                    <Badge variant={allSelected ? "default" : "secondary"}>{form.permissions.filter((p) => keys.includes(p)).length}/{keys.length}</Badge>
                  </button>
                  <div className="grid grid-cols-2 gap-1 px-3 pb-2 sm:grid-cols-3">
                    {m.permissions.map((p) => (
                      <label key={p.key} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs hover:bg-muted/50">
                        <Checkbox checked={form.permissions.includes(p.key)} onCheckedChange={() => togglePermission(p.key)} />
                        {p.name}
                      </label>
                    ))}
                  </div>
                </div>
              )
            })}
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
        title="Hapus Role"
        description={`Yakin ingin menghapus role "${deleting?.displayName}"?`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
