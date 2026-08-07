import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { ImagePlus, Loader2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { ProductWithDetails } from "@/services/master"

const schema = z.object({
  name: z.string().min(1, "Nama barang wajib diisi"),
  barcode: z.string().optional(),
  sku: z.string().optional(),
  categoryId: z.string().optional(),
  unitId: z.string().optional(),
  supplierId: z.string().optional(),
  costPrice: z.coerce.number().min(0, "Harga modal tidak boleh negatif"),
  sellPrice: z.coerce.number().min(0, "Harga jual tidak boleh negatif"),
  minStock: z.coerce.number().min(0).default(0),
  initialStock: z.coerce.number().min(0).default(0),
  status: z.enum(["active", "inactive"]).default("active"),
})

export type ProductFormValues = z.infer<typeof schema>

interface ProductFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: ProductFormValues, initialStock?: number) => void
  initialValues?: ProductWithDetails | null
  loading?: boolean
  categories: { id: string; name: string }[]
  units: { id: string; name: string }[]
  suppliers: { id: string; name: string }[]
  isEdit?: boolean
}

export function ProductFormDialog({
  open,
  onOpenChange,
  onSubmit,
  initialValues,
  loading,
  categories,
  units,
  suppliers,
  isEdit,
}: ProductFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      barcode: "",
      sku: "",
      costPrice: 0,
      sellPrice: 0,
      minStock: 0,
      initialStock: 0,
      status: "active",
    },
  })

  useEffect(() => {
    if (open) {
      if (initialValues) {
        reset({
          name: initialValues.name,
          barcode: initialValues.barcode ?? "",
          sku: initialValues.sku ?? "",
          categoryId: initialValues.categoryId ?? "",
          unitId: initialValues.unitId ?? "",
          supplierId: initialValues.supplierId ?? "",
          costPrice: initialValues.costPrice,
          sellPrice: initialValues.sellPrice,
          minStock: initialValues.minStock,
          initialStock: 0,
          status: initialValues.status,
        })
      } else {
        reset({ name: "", barcode: "", sku: "", costPrice: 0, sellPrice: 0, minStock: 0, initialStock: 0, status: "active" })
      }
    }
  }, [open, initialValues, reset])

  const status = watch("status")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Barang" : "Tambah Barang"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Perbarui informasi barang" : "Lengkapi informasi barang baru"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit((values) => onSubmit(values, values.initialStock))} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Barang *</Label>
              <Input id="name" placeholder="Nama barang" {...register("name")} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Foto Barang</Label>
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                  <ImagePlus className="h-5 w-5 text-muted-foreground" />
                </div>
                <Button type="button" variant="outline" size="sm">
                  Unggah Foto
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="barcode">Barcode</Label>
              <Input id="barcode" placeholder="Kode barcode" className="font-mono" {...register("barcode")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input id="sku" placeholder="Kode SKU" className="font-mono" {...register("sku")} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select
                value={watch("categoryId") ?? ""}
                onValueChange={(v) => setValue("categoryId", v || undefined, { shouldDirty: true })}
              >
                <SelectTrigger><SelectValue placeholder="Pilih kategori" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Satuan</Label>
              <Select
                value={watch("unitId") ?? ""}
                onValueChange={(v) => setValue("unitId", v || undefined, { shouldDirty: true })}
              >
                <SelectTrigger><SelectValue placeholder="Pilih satuan" /></SelectTrigger>
                <SelectContent>
                  {units.map((u) => (
                    <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Supplier</Label>
              <Select
                value={watch("supplierId") ?? ""}
                onValueChange={(v) => setValue("supplierId", v || undefined, { shouldDirty: true })}
              >
                <SelectTrigger><SelectValue placeholder="Pilih supplier" /></SelectTrigger>
                <SelectContent>
                  {suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="costPrice">Harga Modal (Rp)</Label>
              <Input id="costPrice" type="number" min={0} {...register("costPrice")} />
              {errors.costPrice && <p className="text-xs text-destructive">{errors.costPrice.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="sellPrice">Harga Jual (Rp)</Label>
              <Input id="sellPrice" type="number" min={0} {...register("sellPrice")} />
              {errors.sellPrice && <p className="text-xs text-destructive">{errors.sellPrice.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="minStock">Min. Stok</Label>
              <Input id="minStock" type="number" min={0} {...register("minStock")} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <Label className="text-sm">Status Barang</Label>
              <p className="text-xs text-muted-foreground">Nonaktifkan untuk menyembunyikan dari POS</p>
            </div>
            <Switch checked={status === "active"} onCheckedChange={(v) => setValue("status", v ? "active" : "inactive")} />
          </div>

          {!isEdit && (
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="initialStock" className="text-sm">Stok Awal</Label>
                <p className="text-xs text-muted-foreground">Jumlah stok saat pertama kali dibuat</p>
              </div>
              <Input id="initialStock" type="number" min={0} className="w-24" {...register("initialStock")} />
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              <X className="h-4 w-4" /> Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "Simpan Perubahan" : "Simpan Barang"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
