import { NavLink } from "react-router-dom"
import logo from "@/assets/Logo.svg"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuthStore } from "@/stores/auth"

export function Header() {
  const { user } = useAuthStore()

  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-[1280px] px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <NavLink to="/">
            <img src={logo} alt="Financy" className="h-6" />
          </NavLink>
          
          <nav className="flex items-center gap-8 text-sm">
            <NavLink
              to="/"
              className={({ isActive }) =>
                isActive ? "text-[#1f6f43] font-semibold" : "text-gray-600 font-medium"
              }
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/transactions"
              className={({ isActive }) =>
                isActive ? "text-[#1f6f43] font-semibold" : "text-gray-600 font-medium"
              }
            >
              Transações
            </NavLink>
            <NavLink
              to="/categories"
              className={({ isActive }) =>
                isActive ? "text-[#1f6f43] font-semibold" : "text-gray-600 font-medium"
              }
            >
              Categorias
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-6">
          <NavLink to="/profile" className="flex items-center">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-gray-300 text-gray-800 text-sm font-medium">
                {user?.name?.slice(0, 2).toUpperCase() ?? "CT"}
              </AvatarFallback>
            </Avatar>
          </NavLink>
        </div>
      </div>
    </header>
  )
}
