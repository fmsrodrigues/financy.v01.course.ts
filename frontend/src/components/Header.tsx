import { NavLink } from "react-router-dom"
import logo from "@/assets/Logo.svg"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuthStore } from "@/stores/auth"

export function Header() {
  const { user } = useAuthStore()
  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-[1200px] px-16 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={logo} alt="Financy" className="h-8" />
        </div>
        <nav className="flex items-center gap-6 text-sm">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "text-primary font-medium" : "text-gray-600"
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/transactions"
            className={({ isActive }) =>
              isActive ? "text-primary font-medium" : "text-gray-600"
            }
          >
            Transacoes
          </NavLink>
          <NavLink
            to="/categories"
            className={({ isActive }) =>
              isActive ? "text-primary font-medium" : "text-gray-600"
            }
          >
            Categorias
          </NavLink>
        </nav>
        <NavLink to="/profile" className="flex items-center">
          <Avatar>
            <AvatarFallback className="bg-gray-200 text-gray-700">
              {user?.name?.slice(0, 2).toUpperCase() ?? "CT"}
            </AvatarFallback>
          </Avatar>
        </NavLink>
      </div>
    </header>
  )
}
