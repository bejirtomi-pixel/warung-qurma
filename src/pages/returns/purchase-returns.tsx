import { useState } from "react"
import { toast } from "sonner"
import { Plus, Truck } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { Button } from "@/components/ui/button"
import { ReturnFormDialog } from "@/components/returns/return-form-dialog"
import { useMutations, useProducts, useReturnPurchases, useSuppliers } from "@/hooks/use-data"
import { formatCurrency, formatDateTime, uid } from "@/lib/utils"
import type { ReturnPurchase } from "@/types"

export default function PurchaseReturnsPage() {
  const { data: returns, isLoading } = useReturnPurchases()
  const { data: products } = useProducts()
  const { data: suppliers } = useSuppliers()
  const mutations = useMutations()
  const [open, setOpen] = useState(false)

  const options = (suppliers ?? []).map((s) => ({ id: s.id, name: s.name, code: s.id }))

  const columns: ColumnDef<ReturnPurchase>[] = [
    {
      accessorKey: "code",
      header: "No. Retur",
      cell: ({ row }) => (
        <div>
          <p className="font-mono text-sm font-medium">{row.original.code}</p>
          <p className="text-xs text-muted-foreground">{formatDateTime(row.original.date)}</p>
        </div>
      ),
    },
    {
      accessorKey: "supplierName",
      header: "Supplier",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-muted-foreground" /> {row.original.supplierName ?? "-"}
        </div>
      ),
    },
    {
      accessorKey: "total",
      header: "Total Retur",
      cell: ({ row }) => <span className="font-semibold text-destructive">-{formatCurrency(row.original.total)}</span>,
    },
    {
      accessorKey: "reason",
      header: "Alasan",
      cell: ({ row }) => row.original.reason ?? "-",
    },
    {
      accessorKey: "items",
      header: "Jumlah Barang",
      cell: ({ row }) => row.original.items.reduce((sum, i) => sum + i.quantity, 0),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Retur Pembelian"
        description="Barang yang dikembalikan ke supplier"
        breadcrumbs={[{ label: "Transaksi" }, { label: "Retur Pembelian" }]}
      >
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Tambah Retur
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={returns ?? []} loading={isLoading} searchKey="code" searchPlaceholder="Cari no. retur..." />

      <ReturnFormDialog
        open={open}
        onOpenChange={setOpen}
        type="purchase"
        products={products ?? []}
        options={options}
        onSubmit={async ({ partyId, items, reason }) => {
          await mutations.createReturnPurchase.mutateAsync({
            supplierId: partyId,
            items: items.map((i) => ({
              id: uid(),
              productId: i.productId,
              quantity: i.quantity,
              price: i.price,
              total: i.price * i.quantity,
              reason: i.reason,
            })),
            reason,
          })
          toast.success("Retur pembelian berhasil")
        }}
      />
    </div>
  )
}
