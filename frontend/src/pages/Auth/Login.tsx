import { useState } from "react"
import logo from "@/assets/Logo.svg"
import mailIcon from "@/assets/mail.svg"
import lockIcon from "@/assets/lock.svg"
import { Eye, EyeOff, UserPlus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Link } from "react-router-dom"
import { useMutation } from "@apollo/client/react"
import { LOGIN_MUTATION } from "@/lib/graphql/queries"
import { useAuthStore } from "@/stores/auth"
import { toast } from "sonner"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema } from "@/lib/forms"
import { z } from "zod"

export function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })
  const setAuth = useAuthStore((state) => state.setAuth)
  const [login, { loading }] = useMutation(LOGIN_MUTATION)

  const handleSubmit = async (values: z.infer<typeof loginSchema>) => {
    try {
      const result = await login({
        variables: {
          data: {
            email: values.email,
            password: values.password,
          },
        },
      })
      if (result.data?.login) {
        setAuth(result.data.login)
        toast.success("Login realizado com sucesso")
      }
    } catch (error) {
      toast.error("Falha ao realizar o login")
    }
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-6rem)] items-center justify-center gap-6">
      <img src={logo} alt="Financy" className="h-10" />
      <Card className="w-full max-w-md rounded-2xl border-gray-200">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-semibold">Fazer login</CardTitle>
          <p className="text-sm text-gray-500">
            Entre na sua conta para continuar
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <img
                  src={mailIcon}
                  alt=""
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                />
                <Input
                  id="email"
                  type="email"
                  placeholder="mail@exemplo.com"
                  className="pl-9"
                  {...form.register("email")}
                />
              </div>
              {form.formState.errors.email && (
                <p className="text-xs text-red-500">{form.formState.errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <img
                  src={lockIcon}
                  alt=""
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Digite sua senha"
                  className="pl-9 pr-9"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 focus:outline-none"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <Eye className="h-4 w-4 text-gray-500" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-gray-500" />
                  )}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="text-xs text-red-500">{form.formState.errors.password.message}</p>
              )}
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <Checkbox />
                Lembrar-me
              </label>
              <Link to="#" className="text-sm text-primary font-semibold">
                Recuperar senha
              </Link>
            </div>
            <Button className="w-full" type="submit" disabled={loading}>
              Entrar
            </Button>
          </form>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <div className="h-px flex-1 bg-gray-200" />
            ou
            <div className="h-px flex-1 bg-gray-200" />
          </div>
          <div className="text-center text-sm text-gray-500">Ainda nao tem uma conta?</div>
          <Button variant="outline" className="w-full gap-2 bg-white" asChild>
            <Link to="/signup">
              <UserPlus className="h-4 w-4" />
              Criar conta
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
