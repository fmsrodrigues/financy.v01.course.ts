import { useState } from "react"
import { Link } from "react-router-dom"
import { 
  Wallet, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  ChevronRight, 
  Plus, 
  Tag
} from "lucide-react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TagPill, iconMap } from "@/components/TagPill"
import { Skeleton } from "@/components/ui/skeleton"

import { cn } from "@/lib/utils"
import { TransactionModal } from "@/components/Modals/TransactionModal"
import type { TransactionFormValues } from "@/components/Forms/TransactionForm"
import { useTransactions } from "@/hooks/useTransactions"
import { useCategories } from "@/hooks/useCategories"

export function Dashboard() {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  
  const { categories: categoriesRaw, loading: categoriesLoading } = useCategories()
  const { 
    transactions, 
    createTransaction, 
    isCreating,
    loading: transactionsLoading
  } = useTransactions({ 
    page: 1, 
    pageSize: 1000 
  })

  const isLoading = categoriesLoading || transactionsLoading

  const handleCreate = async (values: TransactionFormValues) => {
    const success = await createTransaction(values)
    if (success) setIsCreateOpen(false)
  }

  const recentTransactions = transactions.slice(0, 5).map((item: any) => ({
    id: item.id,
    title: item.description || "Transação",
    date: new Date(item.date).toLocaleDateString("pt-BR"),
    tag: item.category?.name || "Sem categoria",
    tagColor: item.category?.color ?? "gray",
    amount: (item.type === "INCOME" ? "+" : "-") + " R$ " + Number(item.amount).toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
    }),
    icon: iconMap[item.category?.icon ?? "tag"] ?? Tag,
    iconColor: item.category?.color ?? "green",
    type: item.type
  }))

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  const totals = transactions.reduce(
    (acc: { income: number; expense: number; totalIncome: number; totalExpense: number }, item: any) => {
      const amount = Number(item.amount)
      const transactionDate = new Date(item.date)
      const isCurrentMonth = 
        transactionDate.getMonth() === currentMonth && 
        transactionDate.getFullYear() === currentYear

      if (item.type === "INCOME") {
        acc.totalIncome += amount
        if (isCurrentMonth) acc.income += amount
      } else {
        acc.totalExpense += amount
        if (isCurrentMonth) acc.expense += amount
      }
      return acc
    },
    { income: 0, expense: 0, totalIncome: 0, totalExpense: 0 }
  )

  const summaryCards = [
    {
      icon: Wallet,
      label: "Saldo total",
      value: "R$ " + (totals.totalIncome - totals.totalExpense).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
      }),
      iconColor: "text-purple-600",
    },
    {
      icon: ArrowUpCircle,
      label: "Receitas do mês",
      value: "R$ " + totals.income.toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
      iconColor: "text-green-base",
    },
    {
      icon: ArrowDownCircle,
      label: "Despesas do mês",
      value: "R$ " + totals.expense.toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
      iconColor: "text-red-base",
    },
  ]

  const categories = categoriesRaw.map((c: any) => ({
    id: c.id,
    name: c.name
  }))

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-800">Resumo financeiro</h1>
          <p className="text-sm text-gray-500">
            Acompanhe suas receitas e despesas
          </p>
        </div>
        <div className="flex items-center gap-3">
          <TransactionModal
            title="Nova transação"
            description="Registre sua despesa ou receita"
            open={isCreateOpen}
            onOpenChange={setIsCreateOpen}
            onSubmit={handleCreate}
            categories={categories}
            isLoading={isCreating}
          >
            <Button className="gap-2 bg-[#1f6f43] hover:bg-[#1f6f43]/90 h-11 px-6 rounded-lg font-medium text-white">
              <Plus className="h-5 w-5" />
              Nova transação
            </Button>
          </TransactionModal>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {summaryCards.map((card) => (
          <Card key={card.label} className="border-gray-200 rounded-[12px] overflow-clip">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center">
                {isLoading ? (
                  <Skeleton className="h-6 w-6 rounded-full" />
                ) : (
                  <card.icon className={cn("h-6 w-6", card.iconColor)} />
                )}
              </div>
              <div>
                <div className="text-[28px] font-bold text-gray-800 leading-tight">
                  {isLoading ? <Skeleton className="h-8 w-32" /> : card.value}
                </div>
                <div className="text-[12px] font-medium uppercase tracking-[0.6px] text-gray-500 mt-1">
                  {card.label}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-gray-200 rounded-[12px] overflow-clip">
          <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800">Transações recentes</h2>
            <Link 
              to="/transactions" 
              className="group flex items-center gap-1 text-sm font-medium text-[#1f6f43] hover:underline"
            >
              Ver tudo
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {isLoading && recentTransactions.length === 0 ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-6">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-lg" />
                      <div>
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-20 mt-2" />
                      </div>
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-4 w-24 ml-auto" />
                      <Skeleton className="h-5 w-20 rounded-full mt-2 ml-auto" />
                    </div>
                  </div>
                ))
              ) : recentTransactions.length === 0 ? (
                <div className="p-10 text-center text-gray-500">
                  Nenhuma transação recente
                </div>
              ) : (
                recentTransactions.map((transaction: any) => (
                  <div key={transaction.id} className="flex items-center justify-between p-6 transition-colors hover:bg-gray-50/50">
                    <div className="flex items-center gap-4">
                      <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", "bg-" + transaction.tagColor + "-light")}>
                        <transaction.icon className={cn("h-5 w-5", "text-" + transaction.tagColor + "-dark")} />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-800">{transaction.title}</div>
                        <div className="text-xs text-gray-500">{transaction.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={cn(
                        "font-bold",
                        transaction.type === "INCOME" ? "text-green-base" : "text-red-base"
                      )}>
                        {transaction.amount}
                      </div>
                      <TagPill label={transaction.tag} color={transaction.tagColor} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Categoria mais utilizada ou outro widget */}
        <Card className="border-gray-200 rounded-[12px] overflow-clip bg-[#1f6f43]/5 border-dashed">
          <CardContent className="flex h-full flex-col items-center justify-center p-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
              <Plus className="h-8 w-8 text-[#1f6f43]" />
            </div>
            <h3 className="text-lg font-bold text-gray-800">Novos recursos em breve</h3>
            <p className="mt-2 text-sm text-gray-500">
              Estamos preparando gráficos e análises detalhadas para você.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
