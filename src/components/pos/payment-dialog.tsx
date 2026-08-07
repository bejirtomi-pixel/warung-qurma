import { useEffect, useMemo, useState } from "react"
import { Banknote, CreditCard, Landmark, Plus, QrCode, Trash2, Wallet } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatCurrency } from "@/lib/utils"
import type { SalePayment } from "@/types"
import { cn } from "@/lib/utils"

interface PaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  total: number
  onConfirm: (payments: SalePayment[]) => void
  loading?: boolean
  canDiscount: boolean
  totalDiscount: number
  onSetDiscount: (value: number) => void
}

type MethodType = SalePayment["method"]

const METHOD_ICONS: Record<MethodType, typeof Banknote> = {
  cash: Banknote,
  transfer: Landmark,
  qris: QrCode,
  ewallet: Wallet,
  split: CreditCard,
}

const METHOD_LABELS: Record<MethodType, string> = {
  cash: "Tunai",
  transfer: "Transfer",
  qris: "QRIS",
  ewallet: "E-Wallet",
  split: "Split",
}

export function PaymentDialog({
  open,
  onOpenChange,
  total,
  onConfirm,
  loading,
  canDiscount,
  totalDiscount,
  onSetDiscount,
}: PaymentDialogProps) {
  const [tab, setTab] = useState<MethodType>("cash")
  const [cashReceived, setCashReceived] = useState("")
  const [reference, setReference] = useState("")
  const [splitPayments, setSplitPayments] = useState<SalePayment[]>([])
  const storeName = useStoreName()

  useEffect(() => {
    if (open) {
      setCashReceived(String(total))
      setReference("")
      setSplitPayments([])
      setTab("cash")
    }
  }, [open, total])

  const cashAmount = Number(cashReceived) || 0
  const change = cashAmount - total
  const splitTotal = splitPayments.reduce((sum, p) => sum + p.amount, 0)
  const splitRemaining = Math.max(0, total - splitTotal)
  const currentTabPaid = tab === "cash" ? cashAmount : tab === "split" ? splitTotal : total

  const canConfirm = useMemo(() => {
    if (tab === "split") return splitTotal >= total
    return currentTabPaid >= total
  }, [tab, splitTotal, total, currentTabPaid])

  function handleQuickAmount(amount: number) {
    setCashReceived(String(amount))
  }

  function addSplitPayment() {
    const amount = splitRemaining > 0 ? splitRemaining : 0
    setSplitPayments((prev) => [...prev, { method: "split", amount }])
  }

  function updateSplitAmount(idx: number, amount: number) {
    setSplitPayments((prev) => prev.map((p, i) => (i === idx ? { ...p, amount } : p)))
  }

  function removeSplit(idx: number) {
    setSplitPayments((prev) => prev.filter((_, i) => i !== idx))
  }

  function handleConfirm() {
    if (tab === "split") {
      if (splitTotal < total) {
        toast.error(`Total pembayaran kurang ${formatCurrency(total - splitTotal)}`)
        return
      }
      onConfirm(splitPayments.filter((p) => p.amount > 0))
      return
    }
    if (currentTabPaid < total) {
      toast.error("Uang yang dibayarkan kurang")
      return
    }
    onConfirm([{ method: tab, amount: total, reference: reference || undefined }])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Pembayaran</DialogTitle>
          <DialogDescription>Total tagihan {formatCurrency(total)}</DialogDescription>
        </DialogHeader>

        <div className="flex items-end justify-between rounded-lg bg-primary/5 p-4">
          <div>
            <p className="text-xs text-muted-foreground">Total Bayar</p>
            <p className="text-2xl font-bold">{formatCurrency(total)}</p>
          </div>
          {canDiscount && (
            <div className="flex items-center gap-2">
              <Label htmlFor="pos-total-discount" className="text-xs">Diskon Total</Label>
              <Input
                id="pos-total-discount"
                type="number"
                min={0}
                value={totalDiscount}
                onChange={(e) => onSetDiscount(Number(e.target.value))}
                className="h-8 w-28"
              />
            </div>
          )}
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as MethodType)}>
          <TabsList className="grid w-full grid-cols-4">
            {(Object.keys(METHOD_LABELS) as MethodType[])
              .filter((m) => m !== "split")
              .map((m) => {
                const Icon = METHOD_ICONS[m]
                return (
                  <TabsTrigger key={m} value={m} className="flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5" /> {METHOD_LABELS[m]}
                  </TabsTrigger>
                )
              })}
          </TabsList>
        </Tabs>

        <div className="space-y-4">
          {tab === "cash" && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Uang Diterima</Label>
                <Input
                  type="number"
                  min={0}
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[50000, 100000, 150000, 200000].map((amount) => (
                  <Button key={amount} type="button" variant="outline" size="sm" onClick={() => handleQuickAmount(amount)}>
                    {formatCurrency(amount)}
                  </Button>
                ))}
              </div>
              <div
                className={cn(
                  "flex items-center justify-between rounded-lg border p-3",
                  cashAmount >= total ? "border-success/30 bg-success/5" : "border-border"
                )}
              >
                <span className="text-sm text-muted-foreground">Kembalian</span>
                <span className={cn("text-lg font-bold tabular-nums", cashAmount >= total ? "text-success" : "text-foreground")}>
                  {formatCurrency(Math.max(0, change))}
                </span>
              </div>
            </div>
          )}

          {tab === "transfer" && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Nomor Referensi</Label>
                <Input placeholder="Nomor transaksi transfer..." value={reference} onChange={(e) => setReference(e.target.value)} />
              </div>
              <div className="rounded-lg bg-muted/50 p-3 text-sm">
                <p className="font-medium">Rekening Toko</p>
                <p className="text-muted-foreground">Bank BCA 1234567890 a.n. {storeName}</p>
              </div>
            </div>
          )}

          {tab === "qris" && (
            <div className="space-y-3">
              <div className="flex flex-col items-center gap-2 rounded-lg border p-6">
                <div className="h-36 w-36 rounded-lg border-2 border-primary/20 bg-muted p-2">
                  <svg viewBox="0 0 100 100" className="h-full w-full">
                    {Array.from({ length: 20 }).map((_, i) =>
                      Array.from({ length: 20 }).map((_, j) => {
                        const inFinder = (i < 7 && j < 7) || (i < 7 && j > 12) || (i > 12 && j < 7)
                        if (inFinder) return null
                        if ((i * 31 + j * 17) % 5 < 2) {
                          return <rect key={`${i}-${j}`} x={j * 5} y={i * 5} width="5" height="5" className="fill-foreground" />
                        }
                        return null
                      })
                    )}
                    <rect x="0" y="0" width="35" height="35" className="fill-foreground" />
                    <rect x="5" y="5" width="25" height="25" className="fill-background" />
                    <rect x="10" y="10" width="15" height="15" className="fill-foreground" />
                    <rect x="65" y="0" width="35" height="35" className="fill-foreground" />
                    <rect x="70" y="5" width="25" height="25" className="fill-background" />
                    <rect x="75" y="10" width="15" height="15" className="fill-foreground" />
                    <rect x="0" y="65" width="35" height="35" className="fill-foreground" />
                    <rect x="5" y="70" width="25" height="25" className="fill-background" />
                    <rect x="10" y="75" width="15" height="15" className="fill-foreground" />
                  </svg>
                </div>
                <p className="text-sm text-muted-foreground">Scan untuk membayar {formatCurrency(total)}</p>
                <Input placeholder="No. referensi (opsional)" value={reference} onChange={(e) => setReference(e.target.value)} className="h-8 max-w-[200px]" />
              </div>
            </div>
          )}

          {tab === "ewallet" && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Metode E-Wallet</Label>
                <div className="grid grid-cols-3 gap-2">
                  {["GoPay", "OVO", "DANA"].map((wallet) => (
                    <Button
                      key={wallet}
                      type="button"
                      variant={reference.startsWith(wallet) ? "default" : "outline"}
                      onClick={() => setReference(wallet)}
                    >
                      <Wallet className="h-4 w-4" /> {wallet}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Nomor HP / Referensi</Label>
                <Input placeholder="Nomor HP atau referensi..." value={reference} onChange={(e) => setReference(e.target.value)} />
              </div>
            </div>
          )}

          {tab === "split" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3 text-sm">
                <span className="text-muted-foreground">Sisa yang harus dibayar</span>
                <span className="font-bold">{formatCurrency(splitRemaining)}</span>
              </div>
              {splitPayments.map((p, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    value={p.amount}
                    onChange={(e) => updateSplitAmount(idx, Number(e.target.value))}
                    className="flex-1"
                  />
                  <Button variant="outline" size="iconSm" onClick={() => removeSplit(idx)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" className="w-full" onClick={addSplitPayment} disabled={splitRemaining <= 0}>
                <Plus className="h-4 w-4" /> Tambah Pembayaran
              </Button>
              <div className="flex items-center justify-between rounded-lg border p-3 text-sm">
                <span className="text-muted-foreground">Total terbayar</span>
                <span className={cn("font-bold", splitTotal >= total ? "text-success" : "")}>{formatCurrency(splitTotal)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={handleConfirm} disabled={!canConfirm || loading} className="gap-2">
            <Banknote className="h-4 w-4" /> {loading ? "Memproses..." : `Bayar ${formatCurrency(total)}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function useStoreName(): string {
  const [name, setName] = useState("Toko")
  useEffect(() => {
    try {
      const raw = localStorage.getItem("kasir_db_v1_settings")
      if (raw) {
        const parsed = JSON.parse(raw)
        setName(parsed?.storeName ?? "Toko")
      }
    } catch {
      /* ignore */
    }
  }, [])
  return name
}
