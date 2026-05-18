interface PageProps {
  children: React.ReactNode
}

export function Page({ children }: PageProps) {
  return (
    <div className="min-h-[calc(100vh-10rem)] bg-white rounded-2xl p-10 border border-gray-200">
      {children}
    </div>
  )
}
