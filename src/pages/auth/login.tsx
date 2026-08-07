import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useState } from "react"
import { Eye, EyeOff, Loader2, ScanLine } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { login } from "@/services/auth"
import { useAuthStore } from "@/stores/auth-store"

const schema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
})

type FormValues = z.infer<typeof schema>

export default function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const loginUser = useAuthStore((s) => s.login)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "kasir@kasir.app", password: "admin123" },
  })

  async function onSubmit(values: FormValues) {
    setLoading(true)
    try {
      const { user, roles } = await login(values.email, values.password)
      loginUser(user, roles)
      toast.success(`Selamat datang, ${user.name}!`)
      navigate(params.get("redirect") ?? "/", { replace: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login gagal")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <ScanLine className="h-6 w-6" />
        </div>
        <CardTitle className="text-xl">Kasir Toko Professional</CardTitle>
        <CardDescription>Masuk untuk mengelola toko Anda</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="nama@perusahaan.com"
              autoComplete="email"
              {...register("email")}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="current-password"
                className="pr-9"
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Masuk
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex-col gap-3">
        <Link to="/forgot-password" className="text-sm text-primary hover:underline">
          Lupa password?
        </Link>
        <div className="rounded-md bg-muted p-3 text-center text-xs text-muted-foreground">
          <p className="font-semibold text-foreground">Akun demo:</p>
          <p>owner@kasir.app / kasir@kasir.app / admin@kasir.app</p>
          <p>Password: <span className="font-mono">admin123</span></p>
        </div>
      </CardFooter>
    </Card>
  )
}
