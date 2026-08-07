import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Banknote, Building2, CreditCard, Loader2, QrCode, Store, Wallet } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useMutations, usePaymentMethods, useSetting } from "@/hooks/use-data"
import type { PaymentMethod } from "@/types"

const METHOD_ICONS: Record<PaymentMethod["type"], typeof Store> = {
  cash: Banknote,
  transfer: CreditCard,
  qris: QrCode,
  ewallet: Wallet,
}

export default function SettingsPage() {
  const { data: setting, isLoading } = useSetting()
  const { data: paymentMethods } = usePaymentMethods()
  const mutations = useMutations()

  const [form, setForm] = useState({
    storeName: "",
    storeAddress: "",
    storePhone: "",
    storeEmail: "",
    taxPercent: 0,
    currency: "IDR",
    invoicePrefix: "INV",
    receiptFooter: "",
  })
  const [saving, setSaving] = useState(false)
  const [methods, setMethods] = useState<PaymentMethod[]>([])

  useEffect(() => {
    if (setting) setForm((prev) => ({ ...prev, ...setting }))
  }, [setting])

  useEffect(() => {
    if (paymentMethods) setMethods(paymentMethods)
  }, [paymentMethods])

  async function handleSave() {
    if (!form.storeName.trim()) {
      toast.error("Nama toko wajib diisi")
      return
    }
    setSaving(true)
    try {
      await mutations.saveSetting.mutateAsync(form)
      toast.success("Pengaturan disimpan")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan")
    } finally {
      setSaving(false)
    }
  }

  function toggleMethod(id: string, enabled: boolean) {
    const next = methods.map((m) => (m.id === id ? { ...m, enabled } : m))
    setMethods(next)
    mutations.savePaymentMethods.mutate(next, {
      onSuccess: () => toast.success("Metode pembayaran diperbarui"),
      onError: () => toast.error("Gagal menyimpan"),
    })
  }

  if (isLoading) {
    return <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Memuat...</div>
  }

  return (
    <div>
      <PageHeader title="Pengaturan" description="Konfigurasi toko dan sistem" breadcrumbs={[{ label: "Pengaturan" }, { label: "Pengaturan" }]} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4 text-primary" /> Informasi Toko
            </CardTitle>
            <CardDescription>Identitas yang tampil di struk dan laporan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="s-name">Nama Toko *</Label>
              <Input id="s-name" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-address">Alamat</Label>
              <Textarea id="s-address" value={form.storeAddress} onChange={(e) => setForm({ ...form, storeAddress: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="s-phone">Telepon</Label>
                <Input id="s-phone" value={form.storePhone} onChange={(e) => setForm({ ...form, storePhone: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-email">Email</Label>
                <Input id="s-email" type="email" value={form.storeEmail} onChange={(e) => setForm({ ...form, storeEmail: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="s-tax">Pajak (%)</Label>
                <Input id="s-tax" type="number" min={0} max={100} value={form.taxPercent} onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-currency">Mata Uang</Label>
                <Input id="s-currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="s-prefix">Prefix Invoice</Label>
                <Input id="s-prefix" value={form.invoicePrefix} onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="s-footer">Footer Struk</Label>
              <Textarea id="s-footer" value={form.receiptFooter} onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })} />
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <Store className="mr-1 h-4 w-4" /> Simpan Pengaturan
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCard className="h-4 w-4 text-primary" /> Metode Pembayaran
            </CardTitle>
            <CardDescription>Aktifkan metode yang tersedia saat pembayaran di POS</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {methods.map((m) => {
              const Icon = METHOD_ICONS[m.type]
              return (
                <div key={m.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{m.label ?? m.name}</p>
                      <p className="text-xs capitalize text-muted-foreground">{m.type}</p>
                    </div>
                  </div>
                  <Switch checked={m.enabled} onCheckedChange={(checked) => toggleMethod(m.id, checked)} />
                </div>
              )
            })}
            <p className="pt-2 text-xs text-muted-foreground">
              Metode pembayaran memengaruhi tampilan dialog pembayaran di halaman POS.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
