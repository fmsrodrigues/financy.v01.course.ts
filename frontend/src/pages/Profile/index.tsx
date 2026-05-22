import { useState } from "react"
import logOutIcon from "@/assets/log-out.svg"
import mailIcon from "@/assets/mail.svg"
import userIcon from "@/assets/user-round.svg"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/stores/auth"
import { apolloClient } from "@/lib/graphql/apollo"
import { LogOut, User, Mail } from "lucide-react"
import { toast } from "sonner"

export function Profile() {
  const { user, logout } = useAuthStore()
  const [name, setName] = useState(user?.name ?? "")
  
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

  const handleSave = () => {
    // Note: Backend implementation for updating user details is pending.
    // This simulation provides feedback as requested by the UI review.
    toast.success("Alterações salvas (Simulação)")
  }

  return (
    <div className="flex items-center justify-center">
      <Card className="w-full max-w-md border-gray-200">
        <CardContent className="space-y-6 p-8">
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-200 text-lg font-semibold text-gray-700">
              {initials}
            </div>
            <div className="text-lg font-semibold text-gray-900">{user?.name ?? "Conta"}</div>
            <div className="text-sm text-gray-500">{user?.email ?? ""}</div>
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
            onClick={handleSave}
          >
            Salva alterações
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
