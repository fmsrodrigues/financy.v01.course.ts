import { useState } from "react"
import logo from "@/assets/Logo.svg"
import { Eye, EyeOff, UserPlus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema } from "@/lib/forms"
import { z } from "zod"
import { useAuth } from "@/hooks/useAuth"

export function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })
  
  const { login, isLoggingIn } = useAuth()

  const handleSubmit = async (values: z.infer<typeof loginSchema>) => {
    await login(values)
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-6rem)] items-center justify-center gap-6">
      <img src={logo} alt="Financy Logo" className="h-10 mb-2" />
      <Card className="w-full max-w-md border-gray-200 shadow-sm">
        <CardHeader className="space-y-1 pb-4">
          <CardTitle className="text-2xl font-bold text-center text-gray-800">Boas-vindas!</CardTitle>
          <p className="text-center text-sm text-gray-500">Acesse sua conta para gerenciar suas finanças</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="font-semibold text-gray-700">E-mail</Label>
              <Input 
                id="email" 
                placeholder="nome@exemplo.com" 
                {...form.register("email")}
                className={form.formState.errors.email ? "border-red-500" : "border-gray-200"}
              />
              {form.formState.errors.email && (
                <p className="text-xs text-red-500">{form.formState.errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="font-semibold text-gray-700">Senha</Label>
              </div>
              <div className="relative">
                <Input 
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  {...form.register("password")}
                  className={form.formState.errors.password ? "border-red-500" : "border-gray-200"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="text-xs text-red-500">{form.formState.errors.password.message}</p>
              )}
            </div>
            <Button type="submit" className="w-full h-11 bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white font-bold" disabled={isLoggingIn}>
              {isLoggingIn ? "Entrando..." : "Entrar"}
            </Button>
          </form>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-200"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">Ou continue com</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link to="/signup">
              <Button variant="outline" className="w-full h-11 gap-2 border-gray-200 text-gray-600 font-medium">
                <UserPlus className="h-4 w-4" />
                Criar nova conta
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
      <p className="text-xs text-center text-gray-400 max-w-xs">
        Ao continuar, você concorda com nossos Termos de Serviço e Política de Privacidade.
      </p>
    </div>
  )
}
