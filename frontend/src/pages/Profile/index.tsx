import logOutIcon from "@/assets/log-out.svg"
import mailIcon from "@/assets/mail.svg"
import userIcon from "@/assets/user-round.svg"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/stores/auth"
import { apolloClient } from "@/lib/graphql/apollo"

export function Profile() {
  const { user, logout } = useAuthStore()
  const initials = user?.name
    ? user.name
        .split(" ")
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "CT"

  const handleLogout = async () => {
    await apolloClient.clearStore()
    logout()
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
              <Label htmlFor="name">Nome completo</Label>
              <div className="relative">
                <img
                  src={userIcon}
                  alt=""
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                />
                <Input id="name" value={user?.name ?? ""} className="pl-9" disabled />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <img
                  src={mailIcon}
                  alt=""
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                />
                <Input id="email" value={user?.email ?? ""} className="pl-9" disabled />
              </div>
              <p className="text-xs text-gray-400">O e-mail nao pode ser alterado</p>
            </div>
          </div>

          <Button className="w-full" disabled>
            Salvar alteracoes
          </Button>
          <Button variant="outline" className="w-full gap-2 text-red-600" onClick={handleLogout}>
            <img src={logOutIcon} alt="" className="h-4 w-4" />
            Sair da conta
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
