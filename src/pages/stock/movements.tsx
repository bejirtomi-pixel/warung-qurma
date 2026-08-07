import { useMemo, useState } from "react"
import { History } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

import { PageHeader } from "@/components/shared/page-header"
import { DataTable } from "@/components/shared/data-table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useMovements } from "@/hooks/use-data"
import { formatDateTime } from "@/lib/utils"
import type { MovementType, StockMovement } from "@/types"

const TYPE_META: Record<MovementType, { label: string; variant: "success" | "destructive" | "warning" | "secondary" | "default" }> = {
  IN: { label: "Masuk", variant: "success" },
  OUT: { label: "Keluar", variant: "destructive" },
  MUTATION_IN: { label: "Mutasi Masuk", variant: "success" },
  MUTATION_OUT: { label: "Mutasi Keluar", variant: "warning" },
  ADJUSTMENT: { label: "Penyesuaian", variant: "secondary" },
  OPNAME: { label: "Opname", variant: "secondary" },
  RETURN_IN: { label: "Retur Masuk", variant: "success" },
  RETURN_OUT: { label: "Retur Keluar", variant: "destructive" },
}

export default function MovementsPage() {
  const { data: movements, isLoading } = useMovements()
  const [type, setType] = useState("all")

  const data = useMemo(() => {
    const list = movements ?? []
    if (type === "all") return list
    return list.filter((m) => m.type === type)
  }, [movements, type])

  const columns: ColumnDef<StockMovement>[] = [
    {
      accessorKey: "createdAt",
      header: "Waktu",
      cell: ({ row }) => (
        <div>
          <p className="text-sm">{formatDateTime(row.original.createdAt)}</p>
          <p className="font-mono text-[10px] text-muted-foreground">{row.original.reference ?? "-"}</p>
        </div>
      ),
    },
    {
      accessorKey: "type",
      header: "Jenis",
      cell: ({ row }) => {
        const meta = TYPE_META[row.original.type]
        return <Badge variant={meta.variant}>{meta.label}</Badge>
      },
    },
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
      cell: ({ row }) => {
        const negative = row.original.type === "OUT" || row.original.type === "MUTATION_OUT" || row.original.type === "RETURN_OUT"
        return <span className={negative ? "font-semibold text-destructive" : "font-semibold text-success"}>
          {negative ? "-" : "+"}{row.original.quantity}
        </span>
      },
    },
    {
      accessorKey: "beforeQty",
      header: "Sebelum",
      cell: ({ row }) => row.original.beforeQty,
    },
    {
      accessorKey: "afterQty",
      header: "Sesudah",
      cell: ({ row }) => row.original.afterQty,
    },
    {
      accessorKey: "userName",
      header: "Oleh",
      cell: ({ row }) => row.original.userName ?? "-",
    },
    {
      accessorKey: "note",
      header: "Catatan",
      cell: ({ row }) => <span className="max-w-[220px] truncate">{row.original.note ?? "-"}</span>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Riwayat Stok"
        description="Seluruh pergerakan stok barang"
        breadcrumbs={[{ label: "Stok" }, { label: "Riwayat Stok" }]}
      >
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-muted-foreground" />
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Jenis</SelectItem>
              {(Object.keys(TYPE_META) as MovementType[]).map((t) => (
                <SelectItem key={t} value={t}>{TYPE_META[t].label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      <DataTable columns={columns} data={data} loading={isLoading} searchKey="productName" searchPlaceholder="Cari barang..." />
    </div>
  )
}
