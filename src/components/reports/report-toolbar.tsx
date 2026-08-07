import { Download, Printer } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { todayISO } from "@/lib/utils"

interface ReportToolbarProps {
  from: string
  to: string
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
  onExport: () => void
  onPrint?: () => void
  children?: React.ReactNode
}

export function ReportToolbar({ from, to, onFromChange, onToChange, onExport, onPrint, children }: ReportToolbarProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">Dari Tanggal</Label>
        <Input type="date" className="h-9 w-40" value={from} max={to || undefined} onChange={(e) => onFromChange(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">Sampai Tanggal</Label>
        <Input type="date" className="h-9 w-40" value={to} min={from || undefined} max={todayISO()} onChange={(e) => onToChange(e.target.value)} />
      </div>
      {children}
      <div className="ml-auto flex items-center gap-2">
        {onPrint && (
          <Button variant="outline" size="sm" onClick={onPrint}>
            <Printer className="mr-1 h-4 w-4" /> Print
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={onExport}>
          <Download className="mr-1 h-4 w-4" /> Export CSV
        </Button>
      </div>
    </div>
  )
}

export function FilterSelect<T extends string>({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string
  onChange: (v: T) => void
  placeholder: string
  options: { value: T; label: string }[]
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{placeholder}</Label>
      <Select value={value || "all"} onValueChange={(v) => onChange(v === "all" ? ("" as T) : (v as T))}>
        <SelectTrigger className="h-9 w-44">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
