import { useMemo, useRef, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import {
  Archive,
  Banknote,
  Bike,
  Minus,
  PackageSearch,
  Pause,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { Skeleton } from "@/components/ui/skeleton"
import { PaymentDialog } from "@/components/pos/payment-dialog"
import { ReceiptModal } from "@/components/pos/receipt-modal"
import { useCartStore, useCartTotals } from "@/stores/cart-store"
import { useAuthStore, usePermission } from "@/stores/auth-store"
import { useCustomers, useHolds, useMutations, useProducts } from "@/hooks/use-data"
import { formatCurrency } from "@/lib/utils"
import { cn } from "@/lib/utils"
import type { HoldTransaction, Sale, SalePayment } from "@/types"
import type { ProductWithDetails } from "@/services/master"

const CATEGORY_ALL = "all"

export default function POSPage() {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get("q") ?? "")
  const [category, setCategory] = useState(CATEGORY_ALL)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [holdOpen, setHoldOpen] = useState(false)
  const [lastSale, setLastSale] = useState<Sale | null>(null)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [lastPayments, setLastPayments] = useState<SalePayment[]>([])
  const [lastCustomerName, setLastCustomerName] = useState<string | undefined>()
  const barcodeRef = useRef<HTMLInputElement>(null)

  const { data: products, isLoading } = useProducts()
  const { data: customers } = useCustomers()
  const { data: holds } = useHolds()
  const mutations = useMutations()
  const user = useAuthStore((s) => s.user)
  const { has } = usePermission()

  const cart = useCartStore()
  const totals = useCartTotals()

  const categories = useMemo(() => {
    const map = new Map<string, string>()
    products?.forEach((p) => p.categoryName && map.set(p.categoryId ?? "", p.categoryName))
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [products])

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()
    return (products ?? []).filter((p) => {
      if (p.status !== "active") return false
      if (category !== CATEGORY_ALL && p.categoryId !== category) return false
      if (!term) return true
      return (
        p.name.toLowerCase().includes(term) ||
        p.barcode?.toLowerCase().includes(term) ||
        p.sku?.toLowerCase().includes(term)
      )
    })
  }, [products, search, category])

  function toCartItem(product: ProductWithDetails) {
    return {
      id: product.id,
      name: product.name,
      barcode: product.barcode,
      sku: product.sku,
      price: product.sellPrice,
      cost: product.costPrice,
      stock: product.stock,
    }
  }

  function handleBarcode(value: string) {
    const term = value.trim()
    if (!term) return
    const product = products?.find((p) => p.barcode === term || p.sku === term || p.name.toLowerCase() === term.toLowerCase())
    if (product) {
      cart.addItem(toCartItem(product))
      toast.success(`${product.name} ditambahkan`, { position: "top-center", duration: 1500 })
    } else {
      toast.error("Barang tidak ditemukan")
    }
    if (barcodeRef.current) barcodeRef.current.value = ""
  }

  function handleAdd(product: ProductWithDetails) {
    if (product.stock <= 0) {
      toast.error("Stok habis")
      return
    }
    cart.addItem(toCartItem(product))
  }

  async function handlePayment(payments: SalePayment[]) {
    setPaymentLoading(true)
    try {
      const customerName = customers?.find((c) => c.id === cart.customerId)?.name
      const sale = await mutations.createSale.mutateAsync({
        items: cart.items,
        customerId: cart.customerId,
        cashierId: user?.id,
        discount: cart.discount,
        taxPercent: cart.taxPercent,
        note: cart.note,
        payments,
      })
      setLastSale(sale)
      setLastPayments(payments)
      setLastCustomerName(customerName)
      setPaymentOpen(false)
      setReceiptOpen(true)
      cart.clear()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memproses pembayaran")
    } finally {
      setPaymentLoading(false)
    }
  }

  async function handleHold() {
    if (cart.items.length === 0) return
    try {
      await mutations.saveHold.mutateAsync({
        cart: cart.items,
        customerId: cart.customerId,
        discount: cart.discount,
        taxPercent: cart.taxPercent,
        note: cart.note,
        total: totals.total,
        userId: user?.id,
      })
      toast.success("Transaksi di-hold")
      cart.clear()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan hold")
    }
  }

  function handleRecall(hold: HoldTransaction) {
    cart.loadHold(hold.cart, hold.customerId, hold.discount, hold.taxPercent, hold.note)
    setHoldOpen(false)
    toast.success(`Transaksi ${hold.code} dimuat kembali`)
  }

  async function handleDeleteHold(hold: HoldTransaction) {
    await mutations.deleteHold.mutateAsync(hold.id)
    toast.success("Hold dihapus")
  }

  const canEditPrice = has("pos.edit_price")
  const canDiscount = has("pos.discount")

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[600px] flex-col gap-4 xl:h-[calc(100vh-7rem)] xl:flex-row">
      {/* Product area */}
      <div className="flex min-w-0 flex-1 flex-col rounded-lg border bg-background">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari nama, barcode, atau SKU..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setParams((prev) => {
                  const next = new URLSearchParams(prev)
                  if (e.target.value) next.set("q", e.target.value)
                  else next.delete("q")
                  return next
                })
              }}
              className="pl-8"
              autoFocus
            />
          </div>
          <div className="relative">
            <Input
              ref={barcodeRef}
              placeholder="Scan barcode..."
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleBarcode((e.target as HTMLInputElement).value)
                }
              }}
              className="w-full sm:w-48 font-mono"
            />
          </div>
        </div>

        <div className="scrollbar-thin flex gap-2 overflow-x-auto border-b px-4 py-2.5">
          <Button
            variant={category === CATEGORY_ALL ? "default" : "outline"}
            size="sm"
            onClick={() => setCategory(CATEGORY_ALL)}
            className="shrink-0"
          >
            Semua
          </Button>
          {categories.map((c) => (
            <Button
              key={c.id}
              variant={category === c.id ? "default" : "outline"}
              size="sm"
              onClick={() => setCategory(c.id)}
              className="shrink-0"
            >
              {c.name}
            </Button>
          ))}
        </div>

        <ScrollArea className="flex-1">
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
            {isLoading
              ? Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-36 w-full" />)
              : filteredProducts.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => handleAdd(product)}
                    disabled={product.stock <= 0}
                    className={cn(
                      "group flex flex-col rounded-lg border p-3 text-left transition-all hover:border-primary hover:shadow-md",
                      product.stock <= 0 && "cursor-not-allowed opacity-40"
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 font-bold text-primary">
                        {product.name.slice(0, 1).toUpperCase()}
                      </div>
                      <Badge
                        variant={product.stock <= 0 ? "destructive" : product.stock <= product.minStock ? "warning" : "success"}
                      >
                        {product.stock} stok
                      </Badge>
                    </div>
                    <p className="line-clamp-2 text-sm font-medium leading-snug">{product.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{product.unitName ?? "-"}</p>
                    <div className="mt-auto pt-2">
                      <p className="text-sm font-bold text-primary">{formatCurrency(product.sellPrice)}</p>
                      {product.barcode && <p className="truncate font-mono text-[10px] text-muted-foreground">{product.barcode}</p>}
                    </div>
                  </button>
                ))}
            {!isLoading && filteredProducts.length === 0 && (
              <div className="col-span-full">
                <EmptyState
                  icon={PackageSearch}
                  title="Barang tidak ditemukan"
                  description="Coba kata kunci lain atau tambahkan barang baru"
                  action={
                    <Button asChild variant="outline" size="sm">
                      <Link to="/products">Kelola Barang</Link>
                    </Button>
                  }
                />
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Cart area */}
      <div className="flex w-full shrink-0 flex-col rounded-lg border bg-background xl:w-96">
        <div className="border-b p-3">
          <Select value={cart.customerId ?? "customer-umum"} onValueChange={(v) => cart.setCustomer(v === "customer-umum" ? undefined : v)}>
            <SelectTrigger>
              <SelectValue placeholder="Pilih pelanggan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="customer-umum">Pelanggan Umum</SelectItem>
              {customers?.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <ScrollArea className="flex-1">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <ShoppingCart className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium">Keranjang kosong</p>
              <p className="text-xs text-muted-foreground">Pilih barang di katalog atau scan barcode</p>
            </div>
          ) : (
            <div className="space-y-2 p-3">
              {cart.items.map((item) => (
                <div key={item.productId} className="rounded-lg border p-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">{item.barcode ?? item.sku}</p>
                    </div>
                    <button
                      onClick={() => cart.removeItem(item.productId)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex items-center rounded-md border">
                      <button className="px-1.5 py-1 hover:bg-accent" onClick={() => cart.setQuantity(item.productId, item.quantity - 1)}>
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        value={item.quantity}
                        onChange={(e) => cart.setQuantity(item.productId, Number(e.target.value) || 1)}
                        className="w-9 border-x bg-transparent py-1 text-center text-sm"
                      />
                      <button className="px-1.5 py-1 hover:bg-accent" onClick={() => cart.setQuantity(item.productId, item.quantity + 1)}>
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="ml-auto text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {formatCurrency(item.price * item.quantity - item.discount)}
                      </p>
                      {item.discount > 0 && (
                        <p className="text-[10px] text-muted-foreground">Diskon {formatCurrency(item.discount)}</p>
                      )}
                    </div>
                  </div>
                  {canEditPrice && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <Input
                        type="number"
                        value={item.price}
                        onChange={(e) => cart.setPrice(item.productId, Number(e.target.value))}
                        className="h-7 w-28 text-xs"
                      />
                      {canDiscount && (
                        <Input
                          type="number"
                          placeholder="Diskon item"
                          value={item.discount || ""}
                          onChange={(e) => cart.setItemDiscount(item.productId, Number(e.target.value))}
                          className="h-7 w-24 text-xs"
                        />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="space-y-2 border-t p-3">
          {canDiscount && cart.items.length > 0 && (
            <div className="flex items-center gap-2">
              <Label className="w-20 text-xs text-muted-foreground">Diskon Total</Label>
              <Input
                type="number"
                min={0}
                value={cart.discount || ""}
                onChange={(e) => cart.setDiscount(Number(e.target.value))}
                className="h-8"
              />
            </div>
          )}
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(totals.subtotal)}</span>
            </div>
            {totals.totalDiscount > 0 && (
              <div className="flex justify-between text-success">
                <span>Diskon</span>
                <span className="tabular-nums">-{formatCurrency(totals.totalDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground">
              <span>Pajak ({totals.taxPercent}%)</span>
              <span className="tabular-nums">{formatCurrency(totals.tax)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-primary/5 px-3 py-2">
            <span className="text-sm text-muted-foreground">Total ({totals.itemCount} item)</span>
            <span className="text-xl font-bold">{formatCurrency(totals.total)}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={() => setHoldOpen(true)}>
              <Archive className="h-4 w-4" /> Recall
            </Button>
            <Button variant="outline" onClick={handleHold} disabled={cart.items.length === 0}>
              <Pause className="h-4 w-4" /> Hold
            </Button>
          </div>
          <Button
            size="lg"
            className="w-full gap-2"
            disabled={cart.items.length === 0 || !has("pos.sell")}
            onClick={() => setPaymentOpen(true)}
          >
            <Banknote className="h-5 w-5" /> Bayar
          </Button>
        </div>
      </div>

      {/* Hold / Recall dialog */}
      <Dialog open={holdOpen} onOpenChange={setHoldOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transaksi Hold</DialogTitle>
            <DialogDescription>Pilih transaksi yang ingin dimuat kembali</DialogDescription>
          </DialogHeader>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {holds && holds.length > 0 ? (
              holds.map((hold) => (
                <div key={hold.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      <Bike className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{hold.code}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(hold.createdAt).toLocaleString("id-ID")} • {hold.cart.length} item
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{formatCurrency(hold.total)}</p>
                  <Button size="iconSm" variant="ghost" onClick={() => handleRecall(hold)}>
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                  <Button size="iconSm" variant="ghost" onClick={() => handleDeleteHold(hold)}>
                    <X className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))
            ) : (
              <EmptyState icon={Archive} title="Tidak ada transaksi hold" description="Transaksi yang di-hold akan muncul di sini" />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <PaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        total={totals.total}
        onConfirm={handlePayment}
        loading={paymentLoading}
        canDiscount={canDiscount}
        totalDiscount={cart.discount}
        onSetDiscount={cart.setDiscount}
      />

      <ReceiptModal
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        sale={lastSale}
        payments={lastPayments}
        customerName={lastCustomerName}
      />
    </div>
  )
}
