import { ReceiptText } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import type { Sale, SalePayment } from "@/types"
import { useSetting } from "@/hooks/use-data"
import { cn } from "@/lib/utils"

interface ReceiptModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sale: Sale | null
  payments: SalePayment[]
  customerName?: string
}

export function ReceiptModal({ open, onOpenChange, sale, payments, customerName }: ReceiptModalProps) {
  const { data: setting } = useSetting()

  if (!sale) return null

  function handlePrint() {
    if (!sale) return
    const win = window.open("", "_blank", "width=400,height=600")
    if (!win) return
    const rows = sale.items
      .map(
        (i) => `
        <tr>
          <td>${i.quantity} x ${i.productName ?? "Produk"}</td>
          <td style="text-align:right">${formatCurrency(i.price * i.quantity - i.discount)}</td>
        </tr>`
      )
      .join("")
    const paymentRows = payments
      .map(
        (p) => `
        <tr>
          <td>${methodLabel(p.method)}</td>
          <td style="text-align:right">${formatCurrency(p.amount)}</td>
        </tr>`
      )
      .join("")
    win.document.write(`
      <html>
        <head><title>Struk ${sale.code}</title></head>
        <body style="font-family: monospace; font-size: 12px; width: 280px; margin: 0 auto; padding: 16px;">
          <div style="text-align:center; margin-bottom: 12px;">
            <h2 style="margin:0; font-size:16px;">${setting?.storeName ?? "Toko"}</h2>
            <p style="margin:2px 0;">${setting?.storeAddress ?? ""}</p>
            <p style="margin:2px 0;">${setting?.storePhone ?? ""}</p>
          </div>
          <hr/>
          <p>No: ${sale.code}</p>
          <p>Tanggal: ${formatDateTime(sale.date)}</p>
          <p>Kasir: ${sale.cashierName ?? "-"}</p>
          <p>Pelanggan: ${customerName ?? "Umum"}</p>
          <hr/>
          <table style="width:100%">${rows}</table>
          <hr/>
          <table style="width:100%">
            <tr><td>Subtotal</td><td style="text-align:right">${formatCurrency(sale.subtotal)}</td></tr>
            <tr><td>Diskon</td><td style="text-align:right">-${formatCurrency(sale.discount)}</td></tr>
            <tr><td>Pajak</td><td style="text-align:right">${formatCurrency(sale.tax)}</td></tr>
            <tr><td><b>Total</b></td><td style="text-align:right"><b>${formatCurrency(sale.total)}</b></td></tr>
            <tr><td colspan="2" style="height:6px;"></td></tr>
            ${paymentRows}
          </table>
          <hr/>
          <p style="text-align:center; margin-top: 12px;">${setting?.receiptFooter ?? "Terima kasih"}</p>
        </body>
      </html>
    `)
    win.document.close()
    win.focus()
    setTimeout(() => win.print(), 300)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ReceiptText className="h-5 w-5 text-primary" /> Transaksi Berhasil
          </DialogTitle>
        </DialogHeader>
        <div className="rounded-lg border bg-muted/30 p-4 font-mono text-sm">
          <div className="mb-3 text-center">
            <p className="font-bold text-base">{setting?.storeName ?? "Toko"}</p>
            {setting?.storeAddress && <p className="text-xs">{setting.storeAddress}</p>}
          </div>
          <div className="space-y-0.5 text-xs">
            <p className="flex justify-between"><span>No. Struk</span><span>{sale.code}</span></p>
            <p className="flex justify-between"><span>Tanggal</span><span>{formatDateTime(sale.date)}</span></p>
            <p className="flex justify-between"><span>Kasir</span><span>{sale.cashierName ?? "-"}</span></p>
          </div>
          <div className="my-3 border-t border-dashed" />
          <div className="space-y-1.5">
            {sale.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-2 text-xs">
                <span className="truncate">
                  {item.productName ?? "Produk"} <span className="text-muted-foreground">x{item.quantity}</span>
                </span>
                <span className="tabular-nums">{formatCurrency(item.price * item.quantity - item.discount)}</span>
              </div>
            ))}
          </div>
          <div className="my-3 border-t border-dashed" />
          <div className="space-y-1 text-xs">
            <p className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(sale.subtotal)}</span></p>
            {sale.discount > 0 && (
              <p className="flex justify-between"><span>Diskon</span><span>-{formatCurrency(sale.discount)}</span></p>
            )}
            {sale.tax > 0 && (
              <p className="flex justify-between"><span>Pajak</span><span>{formatCurrency(sale.tax)}</span></p>
            )}
            <p className={cn("flex justify-between font-bold", sale.tax > 0 && "text-sm")}>
              <span>TOTAL</span><span>{formatCurrency(sale.total)}</span>
            </p>
            {payments.map((p, i) => (
              <p key={i} className="flex justify-between text-muted-foreground">
                <span>{methodLabel(p.method)}{p.reference ? ` (${p.reference})` : ""}</span>
                <span>{formatCurrency(p.amount)}</span>
              </p>
            ))}
          </div>
          {setting?.receiptFooter && (
            <>
              <div className="my-3 border-t border-dashed" />
              <p className="text-center text-xs">{setting.receiptFooter}</p>
            </>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={handlePrint}>
            Cetak Struk
          </Button>
          <Button className="flex-1" onClick={() => onOpenChange(false)}>
            Selesai
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function methodLabel(method: string): string {
  const map: Record<string, string> = {
    cash: "Tunai",
    transfer: "Transfer",
    qris: "QRIS",
    ewallet: "E-Wallet",
    split: "Split",
  }
  return map[method] ?? method
}
