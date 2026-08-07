import { useState } from "react"
import { toast } from "sonner"
import { KeyRound, Loader2, Save, UserRound } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAuthStore, usePermission } from "@/stores/auth-store"
import { useMutations, useUsers } from "@/hooks/use-data"
import { changePassword } from "@/services/auth"
import { formatDate, initials } from "@/lib/utils"

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user)
  const updateUser = useAuthStore((s) => s.updateUser)
  const { role } = usePermission()
  const mutations = useMutations()
  const { data: users } = useUsers()

  const [name, setName] = useState(user?.name ?? "")
  const [phone, setPhone] = useState(user?.phone ?? "")
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [savingPassword, setSavingPassword] = useState(false)

  const latest = users?.find((u: any) => u.id === user?.id) ?? user

  async function handleSaveProfile() {
    if (!user) return
    if (!name.trim()) {
      toast.error("Nama wajib diisi")
      return
    }
    setSavingProfile(true)
    try {
      await mutations.updateUser.mutateAsync({ id: user.id, data: { name, phone: phone || undefined } })
      const refreshed = users?.find((u: any) => u.id === user.id)
      updateUser({ ...user, name, phone: phone || undefined })
      if (refreshed) toast.success("Profil diperbarui")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleChangePassword() {
    if (!user) return
    if (newPassword.length < 6) {
      toast.error("Password baru minimal 6 karakter")
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok")
      return
    }
    setSavingPassword(true)
    try {
      await changePassword(user.id, currentPassword, newPassword)
      toast.success("Password berhasil diganti")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengganti password")
    } finally {
      setSavingPassword(false)
    }
  }

  if (!user) return null

  return (
    <div>
      <PageHeader title="Profil Saya" description="Kelola informasi akun dan password" breadcrumbs={[{ label: "Pengaturan" }, { label: "Profil" }]} />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserRound className="h-4 w-4 text-primary" /> Akun
            </CardTitle>
            <CardDescription>Informasi akun yang sedang aktif</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center text-center">
            <Avatar className="h-20 w-20 text-lg">
              {latest?.avatar && <AvatarImage src={latest.avatar} />}
              <AvatarFallback>{initials(user.name)}</AvatarFallback>
            </Avatar>
            <h3 className="mt-3 text-lg font-semibold">{user.name}</h3>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <Badge variant="secondary" className="mt-2">{role?.displayName ?? "-"}</Badge>
            <div className="mt-4 w-full space-y-1 border-t pt-4 text-left text-sm">
              <p className="flex justify-between"><span className="text-muted-foreground">Status</span><span className="font-medium">Aktif</span></p>
              <p className="flex justify-between"><span className="text-muted-foreground">Bergabung</span><span className="font-medium">{formatDate(user.createdAt)}</span></p>
              <p className="flex justify-between"><span className="text-muted-foreground">User ID</span><span className="font-mono text-xs">{user.id}</span></p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informasi Profil</CardTitle>
              <CardDescription>Perbarui data diri Anda</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="p-name">Nama Lengkap *</Label>
                  <Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="p-email">Email</Label>
                  <Input id="p-email" value={user.email} disabled />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-phone">Telepon</Label>
                <Input id="p-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" />
              </div>
              <Button onClick={handleSaveProfile} disabled={savingProfile}>
                {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                Simpan Profil
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <KeyRound className="h-4 w-4 text-primary" /> Ganti Password
              </CardTitle>
              <CardDescription>Pastikan password Anda kuat dan rahasia</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cp-current">Password Saat Ini *</Label>
                <Input id="cp-current" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cp-new">Password Baru *</Label>
                  <Input id="cp-new" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimal 6 karakter" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cp-confirm">Konfirmasi Password Baru *</Label>
                  <Input id="cp-confirm" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                </div>
              </div>
              <Button onClick={handleChangePassword} disabled={savingPassword} variant="outline">
                {savingPassword && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
                Ganti Password
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
