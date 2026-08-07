import { useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import { Download, PackagePlus, Pencil, Trash2 } from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ProductFormDialog, type ProductFormValues } from "@/components/products/product-form-dialog"
import { useCategories, useMutations, useProducts, useSuppliers, useUnits } from "@/hooks/use-data"
import { formatCurrency, exportToCSV } from "@/lib/utils"
import type { ProductWithDetails } from "@/services/master"

export default function ProductsPage() {
  const { data: products, isLoading } = useProducts()
  const { data: categories } = useCategories()
  const { data: units } = useUnits()
  const { data: suppliers } = useSuppliers()
  const mutations = useMutations()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<ProductWithDetails | null>(null)
  const [deleting, setDeleting] = useState<ProductWithDetails | null>(null)

  async function handleSubmit(values: ProductFormValues, initialStock?: number) {
    try {
      if (editing) {
        const { initialStock: _init, ...rest } = values
        void _init
        await mutations.updateProduct.mutateAsync({ id: editing.id, input: rest })
        toast.success("Barang berhasil diperbarui")
      } else {
        const { initialStock: _init, ...rest } = values
        void _init
        await mutations.createProduct.mutateAsync({ input: rest, initialStock })
        toast.success("Barang berhasil ditambahkan")
      }
      setDialogOpen(false)
      setEditing(null)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan barang")
    }
  }

  async function handleDelete() {
    if (!deleting) return
    await mutations.deleteProduct.mutateAsync(deleting.id)
    toast.success("Barang dihapus")
    setDeleting(null)
  }

  function handleExport() {
    if (!products) return
    exportToCSV(
      "data-barang.csv",
      ["Nama", "Barcode", "SKU", "Kategori", "Satuan", "Harga Modal", "Harga Jual", "Stok", "Min Stok", "Status"],
      products.map((p) => [
        p.name,
        p.barcode ?? "",
        p.sku ?? "",
        p.categoryName ?? "",
        p.unitName ?? "",
        p.costPrice,
        p.sellPrice,
        p.stock,
        p.minStock,
        p.status,
      ])
    )
    toast.success("Data diekspor ke CSV")
  }

  const columns: ColumnDef<ProductWithDetails>[] = [
    {
      accessorKey: "name",
      header: "Barang",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 font-bold text-primary">
            {row.original.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {row.original.barcode ?? row.original.sku ?? "-"}
            </p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "categoryName",
      header: "Kategori",
      cell: ({ row }) => row.original.categoryName ?? "-",
    },
    {
      accessorKey: "unitName",
      header: "Satuan",
      cell: ({ row }) => row.original.unitName ?? "-",
    },
    {
      accessorKey: "costPrice",
      header: "Harga Modal",
      cell: ({ row }) => formatCurrency(row.original.costPrice),
    },
    {
      accessorKey: "sellPrice",
      header: "Harga Jual",
      cell: ({ row }) => formatCurrency(row.original.sellPrice),
    },
    {
      accessorKey: "stock",
      header: "Stok",
      cell: ({ row }) => (
        <Badge variant={row.original.stock <= 0 ? "destructive" : row.original.stock <= row.original.minStock ? "warning" : "success"}>
          {row.original.stock}
        </Badge>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.status === "active" ? "success" : "secondary"}>
          {row.original.status === "active" ? "Aktif" : "Nonaktif"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="iconSm" onClick={() => { setEditing(row.original); setDialogOpen(true) }}>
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
        title="Data Barang"
        description={`${products?.length ?? 0} barang terdaftar di katalog`}
        breadcrumbs={[{ label: "Master Data" }, { label: "Data Barang" }]}
      >
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4" /> Export
        </Button>
        <Button onClick={() => { setEditing(null); setDialogOpen(true) }}>
          <PackagePlus className="h-4 w-4" /> Tambah Barang
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={products ?? []}
        loading={isLoading}
        searchKey="name"
        searchPlaceholder="Cari nama, barcode, atau SKU..."
        emptyMessage="Belum ada barang. Klik Tambah Barang untuk mulai."
      />

      <ProductFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        initialValues={editing}
        isEdit={!!editing}
        loading={mutations.createProduct.isPending || mutations.updateProduct.isPending}
        categories={categories ?? []}
        units={units ?? []}
        suppliers={suppliers ?? []}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={handleDelete}
        title="Hapus Barang"
        description={`Yakin ingin menghapus "${deleting?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus"
      />
    </div>
  )
}
