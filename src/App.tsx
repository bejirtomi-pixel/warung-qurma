import { lazy, Suspense } from "react"
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom"

import { AppLayout } from "@/components/layout/app-layout"
import { AuthLayout } from "@/components/layout/auth-layout"
import { PageLoader } from "@/components/shared/page-loader"

const LoginPage = lazy(() => import("@/pages/auth/login"))
const ForgotPasswordPage = lazy(() => import("@/pages/auth/forgot-password"))
const ResetPasswordPage = lazy(() => import("@/pages/auth/reset-password"))

const DashboardPage = lazy(() => import("@/pages/dashboard"))
const POSPage = lazy(() => import("@/pages/pos"))

const ProductsPage = lazy(() => import("@/pages/products"))
const CategoriesPage = lazy(() => import("@/pages/categories"))
const UnitsPage = lazy(() => import("@/pages/units"))
const SuppliersPage = lazy(() => import("@/pages/suppliers"))
const CustomersPage = lazy(() => import("@/pages/customers"))

const PurchasesPage = lazy(() => import("@/pages/purchases"))
const SalesPage = lazy(() => import("@/pages/sales"))
const ReturnPurchasesPage = lazy(() => import("@/pages/returns/purchase-returns"))
const ReturnSalesPage = lazy(() => import("@/pages/returns/sale-returns"))
const ExpensesPage = lazy(() => import("@/pages/expenses"))

const StockInPage = lazy(() => import("@/pages/stock/stock-in"))
const StockOutPage = lazy(() => import("@/pages/stock/stock-out"))
const MutationsPage = lazy(() => import("@/pages/stock/mutations"))
const MovementsPage = lazy(() => import("@/pages/stock/movements"))
const OpnamePage = lazy(() => import("@/pages/stock/opname"))
const WarehousesPage = lazy(() => import("@/pages/warehouses"))

const SalesReportPage = lazy(() => import("@/pages/reports/sales"))
const PurchaseReportPage = lazy(() => import("@/pages/reports/purchases"))
const ProfitLossPage = lazy(() => import("@/pages/reports/profit-loss"))
const StockReportPage = lazy(() => import("@/pages/reports/stock"))

const UsersPage = lazy(() => import("@/pages/users"))
const RolesPage = lazy(() => import("@/pages/roles"))
const SettingsPage = lazy(() => import("@/pages/settings"))
const ProfilePage = lazy(() => import("@/pages/profile"))

function lazyElement(node: React.ReactNode) {
  return <Suspense fallback={<PageLoader />}>{node}</Suspense>
}

const router = createBrowserRouter([
  {
    path: "/login",
    element: <AuthLayout />,
    children: [
      { path: "/login", element: lazyElement(<LoginPage />) },
      { path: "/forgot-password", element: lazyElement(<ForgotPasswordPage />) },
      { path: "/reset-password", element: lazyElement(<ResetPasswordPage />) },
    ],
  },
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: lazyElement(<DashboardPage />) },
      { path: "/pos", element: lazyElement(<POSPage />) },
      { path: "/products", element: lazyElement(<ProductsPage />) },
      { path: "/categories", element: lazyElement(<CategoriesPage />) },
      { path: "/units", element: lazyElement(<UnitsPage />) },
      { path: "/suppliers", element: lazyElement(<SuppliersPage />) },
      { path: "/customers", element: lazyElement(<CustomersPage />) },
      { path: "/purchases", element: lazyElement(<PurchasesPage />) },
      { path: "/sales", element: lazyElement(<SalesPage />) },
      { path: "/returns/purchases", element: lazyElement(<ReturnPurchasesPage />) },
      { path: "/returns/sales", element: lazyElement(<ReturnSalesPage />) },
      { path: "/expenses", element: lazyElement(<ExpensesPage />) },
      { path: "/stock/in", element: lazyElement(<StockInPage />) },
      { path: "/stock/out", element: lazyElement(<StockOutPage />) },
      { path: "/stock/mutations", element: lazyElement(<MutationsPage />) },
      { path: "/stock/movements", element: lazyElement(<MovementsPage />) },
      { path: "/stock/opname", element: lazyElement(<OpnamePage />) },
      { path: "/warehouses", element: lazyElement(<WarehousesPage />) },
      { path: "/reports/sales", element: lazyElement(<SalesReportPage />) },
      { path: "/reports/purchases", element: lazyElement(<PurchaseReportPage />) },
      { path: "/reports/profit-loss", element: lazyElement(<ProfitLossPage />) },
      { path: "/reports/stock", element: lazyElement(<StockReportPage />) },
      { path: "/users", element: lazyElement(<UsersPage />) },
      { path: "/roles", element: lazyElement(<RolesPage />) },
      { path: "/settings", element: lazyElement(<SettingsPage />) },
      { path: "/profile", element: lazyElement(<ProfilePage />) },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
