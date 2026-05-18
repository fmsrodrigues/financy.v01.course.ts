import { Toaster } from "@/components/ui/sonner"
import { Header } from "@/components/Header"
import { useLocation } from "react-router-dom"

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const hideHeader = location.pathname === "/login" || location.pathname === "/signup"

  return (
    <div className="min-h-screen bg-gray-100">
      {!hideHeader && <Header />}
      <main className={hideHeader ? "" : "mx-auto px-12 py-12 max-w-[1280px]"}>
        {children}
      </main>
      <Toaster />
    </div>
  )
}
