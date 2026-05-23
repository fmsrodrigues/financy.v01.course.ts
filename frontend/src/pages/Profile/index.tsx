import { useState } from "react"
import logOutIcon from "@/assets/log-out.svg"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuthStore } from "@/stores/auth"
import { apolloClient } from "@/lib/graphql/apollo"
import { LogOut, User, Mail } from "lucide-react"
import { toast } from "sonner"
import { useMutation } from "@apollo/client/react"
import { UPDATE_PROFILE } from "@/lib/graphql/queries"

export function Profile() {
  const { user, logout, setAuth } = useAuthStore()
  const [name, setName] = useState(user?.name ?? "")
  
  const [updateProfile, { loading }] = useMutation(UPDATE_PROFILE)
  
  const hasChanges = name !== (user?.name ?? "") && name.trim().length > 0

  const getInitials = (email?: string) => {
    if (!email) return "CT"
    const [id, domain] = email.split("@")
    if (!id || !domain) return "CT"
    return (id[0] + domain[0]).toUpperCase()
  }

  const initials = getInitials(user?.email)

  const handleLogout = async () => {
    await apolloClient.clearStore()
    logout()
  }

  const handleSave = async () => {
    try {
      const result = await updateProfile({
        variables: {
          data: { name }
        }
      })
      
      if (result.data?.updateProfile) {
        // We only have user data here, but setAuth expects { user, token, refreshToken }
        // We can use a more specific store update if needed, but for now we update the user object
        const updatedUser = result.data.updateProfile
        const raw = localStorage.getItem("financy:auth")
        if (raw) {
          const auth = JSON.parse(raw)
          setAuth({ ...auth, user: updatedUser })
        }
        toast.success("Perfil atualizado com sucesso")
      }
    } catch (error) {
      toast.error("Falha ao atualizar perfil")
    }
  }

  return (
    <div className="flex items-center justify-center">
      <Card className="w-full max-w-md border-gray-200">
        <CardContent className="space-y-6 p-8">
          <div className="flex flex-col items-center gap-2">
            {!user ? (
              <>
                <Skeleton className="h-16 w-16 rounded-full" />
                <Skeleton className="h-6 w-32 mt-2" />
                <Skeleton className="h-4 w-48 mt-1" />
              </>
            ) : (
              <>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-200 text-lg font-semibold text-gray-700">
                  {initials}
                </div>
                <div className="text-lg font-semibold text-gray-900">{user?.name ?? "Conta"}</div>
                <div className="text-sm text-gray-500">{user?.email ?? ""}</div>
              </>
            )}
          </div>

          <div className="h-px bg-gray-200" />

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="font-semibold text-gray-700">Nome completo</Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
                <Input 
                  id="name" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="pl-9" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="font-semibold text-gray-700">E-mail</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
                <Input id="email" value={user?.email ?? ""} className="pl-9" disabled />
              </div>
              <p className="text-xs text-gray-400">O e-mail nao pode ser alterado</p>
            </div>
          </div>

          <Button 
            className="w-full h-11 bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white font-bold disabled:opacity-50" 
            disabled={!hasChanges}
            loading={loading}
            onClick={handleSave}
          >
            Salvar alterações
          </Button>
          <Button variant="outline" className="w-full h-11 gap-2 bg-white text-black border-gray-200 hover:bg-gray-50 font-medium" onClick={handleLogout}>
            <LogOut className="h-4 w-4 text-red-base" />
            Sair da conta
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
