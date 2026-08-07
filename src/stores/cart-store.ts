import { create } from "zustand"

import type { CartItem, SalePayment } from "@/types"
import { uid } from "@/lib/utils"

interface CartState {
  items: CartItem[]
  customerId?: string
  discount: number
  taxPercent: number
  note?: string
  payments: SalePayment[]
  addItem: (product: {
    id: string
    name: string
    barcode?: string
    sku?: string
    price: number
    cost: number
    stock: number
  }) => void
  removeItem: (productId: string) => void
  setQuantity: (productId: string, quantity: number) => void
  setPrice: (productId: string, price: number) => void
  setItemDiscount: (productId: string, discount: number) => void
  setCustomer: (customerId?: string) => void
  setDiscount: (discount: number) => void
  setTaxPercent: (percent: number) => void
  setNote: (note?: string) => void
  setPayments: (payments: SalePayment[]) => void
  loadHold: (items: CartItem[], customerId?: string, discount?: number, taxPercent?: number, note?: string) => void
  clear: () => void
}

export const useCartStore = create<CartState>()((set, get) => ({
  items: [],
  customerId: undefined,
  discount: 0,
  taxPercent: 0,
  note: undefined,
  payments: [],

  addItem: (product) => {
    const { items } = get()
    const existing = items.find((i) => i.productId === product.id)
    if (existing) {
      set({
        items: items.map((i) =>
          i.productId === product.id ? { ...i, quantity: Math.min(i.stock, i.quantity + 1) } : i
        ),
      })
    } else {
      set({
        items: [
          ...items,
          {
            id: uid(),
            productId: product.id,
            name: product.name,
            barcode: product.barcode,
            sku: product.sku,
            price: product.price,
            cost: product.cost,
            quantity: 1,
            discount: 0,
            stock: product.stock,
          },
        ],
      })
    }
  },

  removeItem: (productId) =>
    set({ items: get().items.filter((i) => i.productId !== productId) }),

  setQuantity: (productId, quantity) =>
    set({
      items: get().items.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.max(1, Math.min(i.stock || 999, quantity)) } : i
      ),
    }),

  setPrice: (productId, price) =>
    set({
      items: get().items.map((i) => (i.productId === productId ? { ...i, price: Math.max(0, price) } : i)),
    }),

  setItemDiscount: (productId, discount) =>
    set({
      items: get().items.map((i) =>
        i.productId === productId ? { ...i, discount: Math.max(0, discount) } : i
      ),
    }),

  setCustomer: (customerId) => set({ customerId }),
  setDiscount: (discount) => set({ discount: Math.max(0, discount) }),
  setTaxPercent: (taxPercent) => set({ taxPercent: Math.max(0, taxPercent) }),
  setNote: (note) => set({ note }),
  setPayments: (payments) => set({ payments }),

  loadHold: (items, customerId, discount = 0, taxPercent = 0, note) =>
    set({ items, customerId, discount, taxPercent, note, payments: [] }),

  clear: () => set({ items: [], customerId: undefined, discount: 0, taxPercent: 0, note: undefined, payments: [] }),
}))

export function useCartTotals() {
  const items = useCartStore((s) => s.items)
  const discount = useCartStore((s) => s.discount)
  const taxPercent = useCartStore((s) => s.taxPercent)

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity - i.discount, 0)
  const totalDiscount = discount + items.reduce((sum, i) => sum + i.discount, 0)
  const taxable = Math.max(0, subtotal - discount)
  const tax = Math.round((taxable * taxPercent) / 100)
  const total = taxable + tax
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0)

  return { subtotal, totalDiscount, tax, taxPercent, total, itemCount, discount }
}
