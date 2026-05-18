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
      <main className={hideHeader ? "px-6" : "mx-auto px-16 py-8 max-w-[1200px]"}>
        {children}
      </main>
      <Toaster />
    </div>
  )
}
