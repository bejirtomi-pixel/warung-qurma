import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import type { Customer, Expense, Supplier, Warehouse } from "@/types"
import * as master from "@/services/master"
import * as reports from "@/services/reports"
import * as settings from "@/services/settings"
import * as stock from "@/services/stock"
import * as transactions from "@/services/transactions"

export const queryKeys = {
  products: ["products"] as const,
  categories: ["categories"] as const,
  units: ["units"] as const,
  suppliers: ["suppliers"] as const,
  customers: ["customers"] as const,
  warehouses: ["warehouses"] as const,
  sales: ["sales"] as const,
  purchases: ["purchases"] as const,
  returnPurchases: ["returnPurchases"] as const,
  returnSales: ["returnSales"] as const,
  expenses: ["expenses"] as const,
  holds: ["holds"] as const,
  movements: ["movements"] as const,
  opnames: ["opnames"] as const,
  users: ["users"] as const,
  roles: ["roles"] as const,
  settings: ["settings"] as const,
  paymentMethods: ["paymentMethods"] as const,
  dashboard: ["dashboard"] as const,
  trend: (days: number) => ["trend", days] as const,
  topProducts: ["topProducts"] as const,
  recentTransactions: ["recentTransactions"] as const,
  lowStock: ["lowStock"] as const,
  monthlyRevenue: ["monthlyRevenue"] as const,
}

export function useInvalidate() {
  const qc = useQueryClient()
  return (...keys: readonly (readonly unknown[])[]) => keys.forEach((k) => qc.invalidateQueries({ queryKey: k }))
}

// ---------- Master data ----------
export function useProducts() {
  return useQuery({ queryKey: queryKeys.products, queryFn: master.getProducts })
}

export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories, queryFn: master.getCategories })
}

export function useUnits() {
  return useQuery({ queryKey: queryKeys.units, queryFn: master.getUnits })
}

export function useSuppliers() {
  return useQuery({ queryKey: queryKeys.suppliers, queryFn: master.getSuppliers })
}

export function useCustomers() {
  return useQuery({ queryKey: queryKeys.customers, queryFn: master.getCustomers })
}

export function useWarehouses() {
  return useQuery({ queryKey: queryKeys.warehouses, queryFn: master.getWarehouses })
}

// ---------- Transactions ----------
export function useSales() {
  return useQuery({ queryKey: queryKeys.sales, queryFn: transactions.getSales })
}

export function usePurchases() {
  return useQuery({ queryKey: queryKeys.purchases, queryFn: transactions.getPurchases })
}

export function useReturnPurchases() {
  return useQuery({ queryKey: queryKeys.returnPurchases, queryFn: transactions.getReturnPurchases })
}

export function useReturnSales() {
  return useQuery({ queryKey: queryKeys.returnSales, queryFn: transactions.getReturnSales })
}

export function useExpenses() {
  return useQuery({ queryKey: queryKeys.expenses, queryFn: transactions.getExpenses })
}

export function useHolds() {
  return useQuery({ queryKey: queryKeys.holds, queryFn: transactions.getHolds })
}

// ---------- Stock ----------
export function useMovements() {
  return useQuery({ queryKey: queryKeys.movements, queryFn: stock.getMovements })
}

export function useOpnames() {
  return useQuery({ queryKey: queryKeys.opnames, queryFn: stock.getOpnames })
}

// ---------- Reports / Dashboard ----------
export function useDashboardStats() {
  return useQuery({ queryKey: queryKeys.dashboard, queryFn: reports.getDashboardStats })
}

export function useSalesTrend(days = 14) {
  return useQuery({ queryKey: queryKeys.trend(days), queryFn: () => reports.getSalesTrend(days) })
}

export function useTopProducts(limit = 5) {
  return useQuery({ queryKey: queryKeys.topProducts, queryFn: () => reports.getTopProducts(limit) })
}

export function useRecentTransactions(limit = 8) {
  return useQuery({
    queryKey: queryKeys.recentTransactions,
    queryFn: () => reports.getRecentTransactions(limit),
  })
}

export function useLowStockItems() {
  return useQuery({ queryKey: queryKeys.lowStock, queryFn: reports.getLowStockItems })
}

export function useMonthlyRevenue(months = 6) {
  return useQuery({ queryKey: queryKeys.monthlyRevenue, queryFn: () => reports.getMonthlyRevenue(months) })
}

export function useSalesReport(filter: reports.ReportFilter) {
  return useQuery({
    queryKey: ["salesReport", filter],
    queryFn: () => reports.getSalesReport(filter),
  })
}

export function usePurchaseReport(filter: reports.ReportFilter) {
  return useQuery({
    queryKey: ["purchaseReport", filter],
    queryFn: () => reports.getPurchaseReport(filter),
  })
}

export function useProfitLoss(filter: reports.ReportFilter) {
  return useQuery({
    queryKey: ["profitLoss", filter],
    queryFn: () => reports.getProfitLoss(filter),
  })
}

export function useStockReport(categoryId?: string) {
  return useQuery({
    queryKey: ["stockReport", categoryId],
    queryFn: () => reports.getStockReport({ categoryId }),
  })
}

// ---------- Settings ----------
export function useSetting() {
  return useQuery({ queryKey: queryKeys.settings, queryFn: settings.getSetting })
}

export function usePaymentMethods() {
  return useQuery({ queryKey: queryKeys.paymentMethods, queryFn: settings.getPaymentMethods })
}

export function useUsers() {
  return useQuery({ queryKey: queryKeys.users, queryFn: settings.getUsers })
}

export function useRoles() {
  return useQuery({ queryKey: queryKeys.roles, queryFn: settings.getRoles })
}

// ---------- Mutations ----------
export function useMutations() {
  const qc = useQueryClient()
  const invalidate = (...keys: readonly (readonly unknown[])[]) => keys.forEach((k) => qc.invalidateQueries({ queryKey: k }))

  const createProduct = useMutation({
    mutationFn: ({ input, initialStock }: { input: master.ProductInput; initialStock?: number }) =>
      master.createProduct(input, initialStock),
    onSuccess: () => invalidate(queryKeys.products, queryKeys.dashboard),
  })

  const updateProduct = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<master.ProductInput> }) =>
      master.updateProduct(id, input),
    onSuccess: () => invalidate(queryKeys.products, queryKeys.dashboard),
  })

  const deleteProduct = useMutation({
    mutationFn: master.deleteProduct,
    onSuccess: () => invalidate(queryKeys.products, queryKeys.dashboard),
  })

  const createCategory = useMutation({
    mutationFn: master.createCategory,
    onSuccess: () => invalidate(queryKeys.categories),
  })

  const updateCategory = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => master.updateCategory(id, name),
    onSuccess: () => invalidate(queryKeys.categories, queryKeys.products),
  })

  const deleteCategory = useMutation({
    mutationFn: master.deleteCategory,
    onSuccess: () => invalidate(queryKeys.categories, queryKeys.products),
  })

  const createUnit = useMutation({
    mutationFn: master.createUnit,
    onSuccess: () => invalidate(queryKeys.units),
  })

  const updateUnit = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => master.updateUnit(id, name),
    onSuccess: () => invalidate(queryKeys.units, queryKeys.products),
  })

  const deleteUnit = useMutation({
    mutationFn: master.deleteUnit,
    onSuccess: () => invalidate(queryKeys.units, queryKeys.products),
  })

  const createSupplier = useMutation({
    mutationFn: master.createSupplier,
    onSuccess: () => invalidate(queryKeys.suppliers),
  })

  const updateSupplier = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Supplier> }) =>
      master.updateSupplier(id, data),
    onSuccess: () => invalidate(queryKeys.suppliers),
  })

  const deleteSupplier = useMutation({
    mutationFn: master.deleteSupplier,
    onSuccess: () => invalidate(queryKeys.suppliers),
  })

  const createCustomer = useMutation({
    mutationFn: master.createCustomer,
    onSuccess: () => invalidate(queryKeys.customers),
  })

  const updateCustomer = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Customer> }) =>
      master.updateCustomer(id, data),
    onSuccess: () => invalidate(queryKeys.customers),
  })

  const deleteCustomer = useMutation({
    mutationFn: master.deleteCustomer,
    onSuccess: () => invalidate(queryKeys.customers),
  })

  const createWarehouse = useMutation({
    mutationFn: master.createWarehouse,
    onSuccess: () => invalidate(queryKeys.warehouses, queryKeys.products),
  })

  const updateWarehouse = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Warehouse> }) =>
      master.updateWarehouse(id, data),
    onSuccess: () => invalidate(queryKeys.warehouses),
  })

  const deleteWarehouse = useMutation({
    mutationFn: master.deleteWarehouse,
    onSuccess: () => invalidate(queryKeys.warehouses, queryKeys.products),
  })

  const createSale = useMutation({
    mutationFn: transactions.createSale,
    onSuccess: () =>
      invalidate(
        queryKeys.sales,
        queryKeys.products,
        queryKeys.movements,
        queryKeys.dashboard,
        queryKeys.trend(14),
        queryKeys.topProducts,
        queryKeys.recentTransactions,
        queryKeys.lowStock,
        queryKeys.monthlyRevenue,
        queryKeys.holds
      ),
  })

  const voidSale = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => transactions.voidSale(id, reason),
    onSuccess: () =>
      invalidate(queryKeys.sales, queryKeys.products, queryKeys.movements, queryKeys.dashboard),
  })

  const saveHold = useMutation({
    mutationFn: transactions.saveHold,
    onSuccess: () => invalidate(queryKeys.holds),
  })

  const deleteHold = useMutation({
    mutationFn: transactions.deleteHold,
    onSuccess: () => invalidate(queryKeys.holds),
  })

  const createPurchase = useMutation({
    mutationFn: transactions.createPurchase,
    onSuccess: () =>
      invalidate(
        queryKeys.purchases,
        queryKeys.products,
        queryKeys.movements,
        queryKeys.dashboard,
        queryKeys.recentTransactions,
        queryKeys.monthlyRevenue
      ),
  })

  const deletePurchase = useMutation({
    mutationFn: transactions.deletePurchase,
    onSuccess: () => invalidate(queryKeys.purchases, queryKeys.products, queryKeys.dashboard),
  })

  const createReturnPurchase = useMutation({
    mutationFn: transactions.createReturnPurchase,
    onSuccess: () =>
      invalidate(queryKeys.returnPurchases, queryKeys.products, queryKeys.movements, queryKeys.dashboard),
  })

  const createReturnSale = useMutation({
    mutationFn: transactions.createReturnSale,
    onSuccess: () =>
      invalidate(queryKeys.returnSales, queryKeys.products, queryKeys.movements, queryKeys.dashboard),
  })

  const createExpense = useMutation({
    mutationFn: transactions.createExpense,
    onSuccess: () => invalidate(queryKeys.expenses, queryKeys.dashboard, queryKeys.monthlyRevenue),
  })

  const updateExpense = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Expense> }) =>
      transactions.updateExpense(id, data),
    onSuccess: () => invalidate(queryKeys.expenses, queryKeys.dashboard),
  })

  const deleteExpense = useMutation({
    mutationFn: transactions.deleteExpense,
    onSuccess: () => invalidate(queryKeys.expenses, queryKeys.dashboard),
  })

  const stockInMutation = useMutation({
    mutationFn: stock.stockIn,
    onSuccess: () => invalidate(queryKeys.products, queryKeys.movements, queryKeys.dashboard, queryKeys.lowStock),
  })

  const stockOutMutation = useMutation({
    mutationFn: stock.stockOut,
    onSuccess: () => invalidate(queryKeys.products, queryKeys.movements, queryKeys.dashboard, queryKeys.lowStock),
  })

  const adjustStockMutation = useMutation({
    mutationFn: stock.adjustStock,
    onSuccess: () => invalidate(queryKeys.products, queryKeys.movements, queryKeys.dashboard),
  })

  const mutateStockMutation = useMutation({
    mutationFn: stock.mutateStock,
    onSuccess: () => invalidate(queryKeys.products, queryKeys.movements),
  })

  const createOpnameMutation = useMutation({
    mutationFn: stock.createOpname,
    onSuccess: () => invalidate(queryKeys.opnames),
  })

  const completeOpnameMutation = useMutation({
    mutationFn: ({ id, items, userId }: { id: string; items: any[]; userId?: string }) =>
      stock.completeOpname(id, items, userId),
    onSuccess: () =>
      invalidate(queryKeys.opnames, queryKeys.products, queryKeys.movements, queryKeys.dashboard),
  })

  const deleteOpnameMutation = useMutation({
    mutationFn: stock.deleteOpname,
    onSuccess: () => invalidate(queryKeys.opnames),
  })

  const saveSetting = useMutation({
    mutationFn: settings.updateSetting,
    onSuccess: () => invalidate(queryKeys.settings),
  })

  const savePaymentMethods = useMutation({
    mutationFn: settings.updatePaymentMethods,
    onSuccess: () => invalidate(queryKeys.paymentMethods),
  })

  const createUser = useMutation({
    mutationFn: settings.createUser,
    onSuccess: () => invalidate(queryKeys.users),
  })

  const updateUser = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<any> }) => settings.updateUser(id, data),
    onSuccess: () => invalidate(queryKeys.users),
  })

  const deleteUser = useMutation({
    mutationFn: settings.deleteUser,
    onSuccess: () => invalidate(queryKeys.users),
  })

  const createRole = useMutation({
    mutationFn: settings.createRole,
    onSuccess: () => invalidate(queryKeys.roles),
  })

  const updateRole = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<any> }) => settings.updateRole(id, data),
    onSuccess: () => invalidate(queryKeys.roles, queryKeys.users),
  })

  const deleteRole = useMutation({
    mutationFn: settings.deleteRole,
    onSuccess: () => invalidate(queryKeys.roles),
  })

  return {
    createProduct,
    updateProduct,
    deleteProduct,
    createCategory,
    updateCategory,
    deleteCategory,
    createUnit,
    updateUnit,
    deleteUnit,
    createSupplier,
    updateSupplier,
    deleteSupplier,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    createWarehouse,
    updateWarehouse,
    deleteWarehouse,
    createSale,
    voidSale,
    saveHold,
    deleteHold,
    createPurchase,
    deletePurchase,
    createReturnPurchase,
    createReturnSale,
    createExpense,
    updateExpense,
    deleteExpense,
    stockInMutation,
    stockOutMutation,
    adjustStockMutation,
    mutateStockMutation,
    createOpnameMutation,
    completeOpnameMutation,
    deleteOpnameMutation,
    saveSetting,
    savePaymentMethods,
    createUser,
    updateUser,
    deleteUser,
    createRole,
    updateRole,
    deleteRole,
  }
}
