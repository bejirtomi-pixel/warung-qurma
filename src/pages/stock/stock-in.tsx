import { useMemo, useState } from "react"
import { ArrowDownToLine, Plus } from "lucide-react"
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

export default function StockInPage() {
  const { data: movements, isLoading } = useMovements()
  const mutations = useMutations()
  const user = useAuthStore((s) => s.user)
  const [open, setOpen] = useState(false)

  const data = useMemo(() => (movements ?? []).filter((m) => m.type === "IN"), [movements])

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
        <Badge variant="success">
          <ArrowDownToLine className="mr-1 h-3 w-3" /> +{row.original.quantity}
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
      accessorKey: "reference",
      header: "Referensi",
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.reference ?? "-"}</span>,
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
        title="Stok Masuk"
        description="Riwayat penambahan stok barang"
        breadcrumbs={[{ label: "Stok" }, { label: "Stok Masuk" }]}
      >
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Tambah Stok Masuk
        </Button>
      </PageHeader>

      <DataTable columns={columns} data={data} loading={isLoading} searchKey="productName" searchPlaceholder="Cari barang..." />

      <StockFormDialog
        open={open}
        onOpenChange={setOpen}
        type="in"
        onSubmit={async (values) => {
          await mutations.stockInMutation.mutateAsync({ ...values, userId: user?.id })
        }}
      />
    </div>
  )
}
