import { useMutation } from "@apollo/client/react"
import { toast } from "sonner"
import { LOGIN_MUTATION, REGISTER_MUTATION } from "@/lib/graphql/queries"
import { useAuthStore } from "@/stores/auth"
import type { loginSchema, signupSchema } from "@/lib/forms"
import type { z } from "zod"

export function useAuth() {
  const setAuth = useAuthStore((state) => state.setAuth)
  const [loginMutation, { loading: isLoggingIn }] = useMutation<any>(LOGIN_MUTATION)
  const [registerMutation, { loading: isRegistering }] = useMutation<any>(REGISTER_MUTATION)

  const login = async (values: z.infer<typeof loginSchema>) => {
    try {
      const result = await loginMutation({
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
        return true
      }
      return false
    } catch (error) {
      toast.error("Falha ao realizar o login")
      return false
    }
  }

  const register = async (values: z.infer<typeof signupSchema>) => {
    try {
      const result = await registerMutation({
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
        return true
      }
      return false
    } catch (error) {
      toast.error("Falha ao criar conta")
      return false
    }
  }

  return {
    login,
    register,
    isLoggingIn,
    isRegistering
  }
}
