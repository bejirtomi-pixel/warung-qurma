import { useState } from "react"
import { toast } from "sonner"
import { Plus, Users } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { Button } from "@/components/ui/button"
import { ReturnFormDialog } from "@/components/returns/return-form-dialog"
import { useCustomers, useMutations, useProducts, useReturnSales } from "@/hooks/use-data"
import { formatCurrency, formatDateTime, uid } from "@/lib/utils"
import type { ReturnSale } from "@/types"

export default function SaleReturnsPage() {
  const { data: returns, isLoading } = useReturnSales()
  const { data: products } = useProducts()
  const { data: customers } = useCustomers()
  const mutations = useMutations()
  const [open, setOpen] = useState(false)

  const options = (customers ?? []).map((c) => ({ id: c.id, name: c.name, code: c.id }))

  const columns: ColumnDef<ReturnSale>[] = [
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
      accessorKey: "customerName",
      header: "Pelanggan",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" /> {row.original.customerName ?? "Umum"}
        </div>
      ),
    },
    {
      accessorKey: "total",
      header: "Total Retur",
      cell: ({ row }) => <span className="font-semibold text-success">+{formatCurrency(row.original.total)}</span>,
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
        title="Retur Penjualan"
        description="Barang yang dikembalikan oleh pelanggan"
        breadcrumbs={[{ label: "Transaksi" }, { label: "Retur Penjualan" }]}
      >
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Tambah Retur
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={returns ?? []} loading={isLoading} searchKey="code" searchPlaceholder="Cari no. retur..." />

      <ReturnFormDialog
        open={open}
        onOpenChange={setOpen}
        type="sale"
        products={products ?? []}
        options={options}
        onSubmit={async ({ partyId, items, reason }) => {
          await mutations.createReturnSale.mutateAsync({
            customerId: partyId,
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
          toast.success("Retur penjualan berhasil")
        }}
      />
    </div>
  )
}
