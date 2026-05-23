import { useState } from "react"
import logo from "@/assets/Logo.svg"
import userIcon from "@/assets/user-round.svg"
import mailIcon from "@/assets/mail.svg"
import lockIcon from "@/assets/lock.svg"
import { Eye, EyeOff, LogIn } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { useMutation } from "@apollo/client/react"
import { REGISTER_MUTATION } from "@/lib/graphql/queries"
import { useAuthStore } from "@/stores/auth"
import { toast } from "sonner"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signupSchema } from "@/lib/forms"
import { z } from "zod"

export function Signup() {
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  })
  const setAuth = useAuthStore((state) => state.setAuth)
  const [register, { loading }] = useMutation(REGISTER_MUTATION)

  const handleSubmit = async (values: z.infer<typeof signupSchema>) => {
    try {
      const result = await register({
        variables: {
          data: {
            name: values.name,
            email: values.email,
            password: values.password,
          },
        },
      })
      if (result.data?.register) {
        setAuth(result.data.register)
        toast.success("Conta criada com sucesso")
      }
    } catch (error) {
      toast.error("Falha ao criar conta")
    }
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-6rem)] items-center justify-center gap-6">
      <img src={logo} alt="Financy" className="h-10" />
      <Card className="w-full max-w-md rounded-2xl border-gray-200">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-semibold">Criar conta</CardTitle>
          <p className="text-sm text-gray-500">
            Comece a controlar suas financas ainda hoje
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo</Label>
              <div className="relative">
                <img
                  src={userIcon}
                  alt=""
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                />
              <Input
                id="name"
                placeholder="Seu nome completo"
                className="pl-9"
                {...form.register("name")}
              />
              </div>
              {form.formState.errors.name && (
                <p className="text-xs text-red-500">{form.formState.errors.name.message}</p>
              )}
            </div>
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
            <p className="text-xs text-gray-400">
              A senha deve ter no minimo 8 caracteres
            </p>
            {form.formState.errors.password && (
              <p className="text-xs text-red-500">{form.formState.errors.password.message}</p>
            )}
          </div>
          <Button className="w-full" type="submit" disabled={loading}>
            Cadastrar
          </Button>
          </form>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <div className="h-px flex-1 bg-gray-200" />
            ou
            <div className="h-px flex-1 bg-gray-200" />
          </div>
          <div className="text-center text-sm text-gray-500">Ja tem uma conta?</div>
          <Button variant="outline" className="w-full gap-2 bg-white" asChild>
            <Link to="/login">
              <LogIn className="h-4 w-4" />
              Fazer login
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
