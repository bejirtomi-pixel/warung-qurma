import { useMemo, useState } from "react"
import { ArrowUpFromLine, Plus } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { StockFormDialog } from "@/components/stock/stock-form-dialog"
import { useAuthStore } from "@/stores/auth-store"
import { useMutations, useMovements } from "@/hooks/use-data"
import { formatDateTime } from "@/lib/utils"
import type { StockMovement } from "@/types"

export default function StockOutPage() {
  const { data: movements, isLoading } = useMovements()
  const mutations = useMutations()
  const user = useAuthStore((s) => s.user)
  const [open, setOpen] = useState(false)

  const data = useMemo(
    () => (movements ?? []).filter((m) => m.type === "OUT" || m.type === "RETURN_OUT"),
    [movements]
  )

  const columns: ColumnDef<StockMovement>[] = [
    {
      accessorKey: "productName",
      header: "Barang",
      cell: ({ row }) => <span className="font-medium">{row.original.productName ?? "-"}</span>,
    },
    {
      accessorKey: "warehouseName",
      header: "Gudang",
      cell: ({ row }) => row.original.warehouseName ?? "-",
    },
    {
      accessorKey: "quantity",
      header: "Jumlah",
      cell: ({ row }) => (
        <Badge variant="destructive">
          <ArrowUpFromLine className="mr-1 h-3 w-3" /> -{row.original.quantity}
        </Badge>
      ),
    },
    {
      accessorKey: "beforeQty",
      header: "Stok Sebelum",
      cell: ({ row }) => row.original.beforeQty,
    },
    {
      accessorKey: "afterQty",
      header: "Stok Sesudah",
      cell: ({ row }) => row.original.afterQty,
    },
    {
      accessorKey: "note",
      header: "Catatan",
      cell: ({ row }) => row.original.note ?? "-",
    },
    {
      accessorKey: "createdAt",
      header: "Waktu",
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Stok Keluar"
        description="Riwayat pengurangan stok barang"
        breadcrumbs={[{ label: "Stok" }, { label: "Stok Keluar" }]}
      >
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Tambah Stok Keluar
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={data} loading={isLoading} searchKey="productName" searchPlaceholder="Cari barang..." />

      <StockFormDialog
        open={open}
        onOpenChange={setOpen}
        type="out"
        onSubmit={async (values) => {
          await mutations.stockOutMutation.mutateAsync({ ...values, userId: user?.id })
        }}
      />
    </div>
  )
}
