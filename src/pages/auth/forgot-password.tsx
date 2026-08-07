import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { ArrowLeft, Loader2, MailCheck, ScanLine } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { requestPasswordReset } from "@/services/auth"

const schema = z.object({
  email: z.string().email("Email tidak valid"),
})

type FormValues = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    setLoading(true)
    try {
      await requestPasswordReset(values.email)
      setSent(true)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengirim permintaan")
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
        <CardTitle className="text-xl">Lupa Password</CardTitle>
        <CardDescription>
          {sent ? "Periksa email Anda untuk instruksi reset" : "Masukkan email terdaftar untuk reset password"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sent ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <MailCheck className="h-10 w-10 text-primary" />
            <p className="text-sm text-muted-foreground">
              Tautan reset telah dikirim ke email Anda. Di mode demo, klik "Reset Password" untuk melanjutkan.
            </p>
            <Button className="w-full" onClick={() => navigate("/reset-password")}>
              Reset Password
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="nama@perusahaan.com"
                {...register("email")}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Kirim Permintaan Reset
            </Button>
          </form>
        )}
      </CardContent>
      <CardContent>
        <Link to="/login" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Login
        </Link>
      </CardContent>
    </Card>
  )
}
