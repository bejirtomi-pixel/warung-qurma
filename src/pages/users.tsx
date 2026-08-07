import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { Pencil, Plus, Trash2, UserRound, Users as UsersIcon } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useMutations, useRoles, useUsers } from "@/hooks/use-data"
import { useAuthStore } from "@/stores/auth-store"
import { formatDate, initials } from "@/lib/utils"
import type { User } from "@/types"

interface FormState {
  name: string
  email: string
  password: string
  phone: string
  roleId: string
}

const EMPTY: FormState = { name: "", email: "", password: "", phone: "", roleId: "" }

export default function UsersPage() {
  const { data: users, isLoading } = useUsers()
  const { data: roles } = useRoles()
  const mutations = useMutations()
  const currentUser = useAuthStore((s) => s.user)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [deleting, setDeleting] = useState<User | null>(null)
  const [resetting, setResetting] = useState<User | null>(null)
  const [newPassword, setNewPassword] = useState("")

  function openAdd() {
    setEditing(null)
    setForm({ ...EMPTY, roleId: roles?.[0]?.id ?? "" })
    setOpen(true)
  }

  function openEdit(user: User) {
    setEditing(user)
    setForm({ name: user.name, email: user.email, password: "", phone: user.phone ?? "", roleId: user.roleId })
    setOpen(true)
  }

  async function handleSubmit() {
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Nama dan email wajib diisi")
      return
    }
    if (!editing && form.password.length < 6) {
      toast.error("Password minimal 6 karakter")
      return
    }
    try {
      if (editing) {
        const patch: Partial<User> = { name: form.name, email: form.email, phone: form.phone || undefined, roleId: form.roleId }
        if (form.password) patch.password = form.password
        await mutations.updateUser.mutateAsync({ id: editing.id, data: patch })
        toast.success("User diperbarui")
      } else {
        await mutations.createUser.mutateAsync(form)
        toast.success("User ditambahkan")
      }
      setOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    if (deleting.id === currentUser?.id) {
      toast.error("Tidak dapat menghapus akun yang sedang digunakan")
      setDeleting(null)
      return
    }
    await mutations.deleteUser.mutateAsync(deleting.id)
    toast.success("User dihapus")
    setDeleting(null)
  }

  async function toggleStatus(user: User) {
    if (user.id === currentUser?.id) {
      toast.error("Tidak dapat menonaktifkan akun sendiri")
      return
    }
    await mutations.updateUser.mutateAsync({ id: user.id, data: { status: user.status === "active" ? "inactive" : "active" } })
    toast.success(user.status === "active" ? "User dinonaktifkan" : "User diaktifkan")
  }

  async function handleResetPassword() {
    if (!resetting) return
    if (newPassword.length < 6) {
      toast.error("Password minimal 6 karakter")
      return
    }
    await mutations.updateUser.mutateAsync({ id: resetting.id, data: { password: newPassword } })
    toast.success("Password direset")
    setResetting(null)
    setNewPassword("")
  }

  const columns: ColumnDef<User & { roleName?: string }>[] = [
    {
      accessorKey: "name",
      header: "Nama",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            {row.original.avatar ? <img src={row.original.avatar} alt="" className="h-full w-full rounded-full object-cover" /> : <span className="text-xs font-semibold">{initials(row.original.name)}</span>}
          </div>
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.email}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "roleName",
      header: "Role",
      cell: ({ row }) => <Badge variant="secondary">{row.original.roleName ?? "-"}</Badge>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Switch checked={row.original.status === "active"} onCheckedChange={() => toggleStatus(row.original)} disabled={row.original.id === currentUser?.id} />
          <span className="text-sm">{row.original.status === "active" ? "Aktif" : "Nonaktif"}</span>
        </div>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Dibuat",
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="iconSm" onClick={() => { setResetting(row.original); setNewPassword("") }}>
            <UserRound className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="iconSm" onClick={() => openEdit(row.original)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="iconSm" onClick={() => setDeleting(row.original)} disabled={row.original.id === currentUser?.id}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="User"
        description="Kelola akun pengguna sistem"
        breadcrumbs={[{ label: "Pengaturan" }, { label: "User" }]}
      >
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> Tambah User
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={users ?? []} loading={isLoading} searchKey="name" searchPlaceholder="Cari user..." />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UsersIcon className="h-5 w-5 text-primary" /> {editing ? "Edit User" : "Tambah User"}
            </DialogTitle>
            <DialogDescription>Data akun pengguna</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="u-name">Nama Lengkap *</Label>
              <Input id="u-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama pengguna" autoFocus />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="u-email">Email *</Label>
              <Input id="u-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@toko.com" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="u-password">{editing ? "Password Baru (kosongkan jika tidak diganti)" : "Password *"}</Label>
              <Input id="u-password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Minimal 6 karakter" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Role / Hak Akses</Label>
              <Select value={form.roleId} onValueChange={(v) => setForm({ ...form, roleId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(roles ?? []).map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.displayName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
            <Button onClick={handleSubmit}>{editing ? "Simpan" : "Tambah"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!resetting} onOpenChange={(open) => !open && setResetting(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>Set password baru untuk {resetting?.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rp-password">Password Baru *</Label>
            <Input id="rp-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimal 6 karakter" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetting(null)}>Batal</Button>
            <Button onClick={handleResetPassword}>Simpan Password</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus User"
        description={`Yakin ingin menghapus user "${deleting?.name}"?`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
