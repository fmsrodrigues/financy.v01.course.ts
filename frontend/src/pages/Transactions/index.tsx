import { useMemo, useState } from "react"
import { useQuery } from "@apollo/client/react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { 
  Plus, 
  Search, 
  Trash2, 
  SquarePen, 
  ChevronLeft,
  ChevronRight,
  Tag
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TagPill, iconMap } from "@/components/TagPill"
import { TypeChip } from "@/components/TypeChip"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"

import { LIST_TRANSACTIONS } from "@/lib/graphql/queries"
import { cn } from "@/lib/utils"
import { TransactionModal } from "@/components/Modals/TransactionModal"
import type { TransactionFormValues } from "@/components/Forms/TransactionForm"
import { useTransactions } from "@/hooks/useTransactions"
import { useCategories } from "@/hooks/useCategories"

const PAGE_SIZE = 10

export function Transactions() {
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [periodFilter, setPeriodFilter] = useState<string>("")
  const [page, setPage] = useState(1)
  
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const filters = useMemo(() => {
    const normalizedType = typeFilter === "income" ? "INCOME" : typeFilter === "expense" ? "EXPENSE" : undefined
    const normalizedCategory = categoryFilter === "all" ? undefined : categoryFilter
    const normalizedPeriod = periodFilter === "all" ? undefined : periodFilter || undefined
    const normalizedSearch = search.trim() || undefined

    return {
      search: normalizedSearch,
      type: normalizedType as "INCOME" | "EXPENSE",
      categoryId: normalizedCategory,
      period: normalizedPeriod,
    }
  }, [search, typeFilter, categoryFilter, periodFilter])

  const {
    transactionsResponse,
    transactions,
    loading,
    isCreating,
    isUpdating,
    createTransaction,
    deleteTransaction,
    updateTransaction
  } = useTransactions({
    page,
    pageSize: PAGE_SIZE,
    filters,
  })

  // We still need all transactions for periods filter - maybe this could be in a hook too
  const { data: allTransactionsData } = useQuery<any>(LIST_TRANSACTIONS, {
    variables: { page: 1, pageSize: 1000 },
    fetchPolicy: "cache-and-network",
  })

  const { categories: categoriesRaw } = useCategories()

  const tableRows =
    transactions.map((item: any) => ({
      id: item.id,
      title: item.description || "Transação",
      date: new Date(item.date).toLocaleDateString("pt-BR"),
      dateRaw: item.date,
      category: item.category?.name || "Sem categoria",
      categoryId: item.category?.id,
      categoryColor: item.category?.color ?? "gray",
      type: item.type === "INCOME" ? ("Entrada" as const) : ("Saida" as const),
      amount: (item.type === "INCOME" ? "+" : "-") + " R$ " + Number(item.amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
      amountRaw: item.amount,
      typeRaw: item.type,
      categoryIcon: item.category?.icon ? (iconMap[item.category.icon] || Tag) : Tag,
    })) || []

  const handleCreate = async (values: TransactionFormValues) => {
    const success = await createTransaction(values)
    if (success) setIsCreateOpen(false)
  }

  const handleUpdate = async (values: TransactionFormValues) => {
    if (!editId) return
    const success = await updateTransaction(editId, values)
    if (success) setEditId(null)
  }

  const allTransactions = allTransactionsData?.listTransactions?.items ?? []
  const periods = useMemo(() => {
    const p = new Set<string>()
    allTransactions.forEach((t: any) => {
      const date = new Date(t.date)
      p.add(format(date, "MMMM 'de' yyyy", { locale: ptBR }))
    })
    return Array.from(p)
  }, [allTransactions])

  const totalPages = transactionsResponse?.totalPages || 1
  const categories = categoriesRaw.map((c: any) => ({
    id: c.id,
    name: c.name
  }))

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-800">Transações</h1>
          <p className="text-sm text-gray-500">
            Gerencie todas as suas transações financeiras
          </p>
        </div>
        
        <TransactionModal
          title="Nova transação"
          description="Registre sua despesa ou receita"
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          onSubmit={handleCreate}
          categories={categories}
          isLoading={isCreating}
        >
          <Button className="gap-2 bg-[#1f6f43] hover:bg-[#1f6f43]/90 rounded-lg h-11 px-6 text-white font-medium">
            <Plus className="h-5 w-5" />
            Nova transação
          </Button>
        </TransactionModal>
      </div>

      <Card className="border-gray-200 rounded-[12px] overflow-clip bg-white">
          <CardContent className="grid grid-cols-1 gap-4 p-6 md:grid-cols-4">
            <div className="space-y-2">
              <Label className="text-gray-500 font-semibold">Busca</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Pesquisar transação..."
                  className="pl-10 h-11 border-gray-200"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-500 font-semibold">Tipo</Label>
              <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1); }}>
                <SelectTrigger className="h-11 border-gray-200">
                  <SelectValue placeholder="Todos os tipos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="income">Receitas</SelectItem>
                  <SelectItem value="expense">Despesas</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-500 font-semibold">Categoria</Label>
              <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setPage(1); }}>
                <SelectTrigger className="h-11 border-gray-200">
                  <SelectValue placeholder="Todas as categorias" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as categorias</SelectItem>
                  {categories.map((category: any) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-500 font-semibold">Período</Label>
              <Select value={periodFilter} onValueChange={(v) => { setPeriodFilter(v); setPage(1); }}>
                <SelectTrigger className="h-11 border-gray-200">
                  <SelectValue placeholder="Todos os períodos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os períodos</SelectItem>
                  {periods.map((period) => (
                    <SelectItem key={period} value={period}>
                      {period.charAt(0).toUpperCase() + period.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
      </Card>

      <Card className="border-gray-200 rounded-[12px] overflow-clip bg-white">
        <CardHeader className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800">Histórico</h2>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Descrição</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Data</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Categoria</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Tipo</th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">Valor</th>
                  <th className="px-6 py-4 text-right px-10 text-xs font-semibold uppercase tracking-wider text-gray-500">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading && tableRows.length === 0 ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-8 w-24 rounded-full" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                      <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                      <td className="px-6 py-4 text-right"><Skeleton className="h-8 w-8 ml-auto" /></td>
                    </tr>
                  ))
                ) : tableRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                      Nenhuma transação encontrada.
                    </td>
                  </tr>
                ) : (
                  tableRows.map((row: any) => (
                    <tr key={row.id} className="group hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-semibold text-gray-700">{row.title}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{row.date}</td>
                      <td className="px-6 py-4">
                        <TagPill icon={row.categoryIcon} label={row.category} color={row.categoryColor} />
                      </td>
                      <td className="px-6 py-4">
                        <TypeChip type={row.type} />
                      </td>
                      <td className={cn(
                        "px-6 py-4 font-bold",
                        row.type === "Entrada" ? "text-green-base" : "text-red-base"
                      )}>
                        {row.amount}
                      </td>
                      <td className="px-6 py-4 text-right px-10">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-9 w-9 border-gray-200 bg-white hover:bg-red-50 hover:border-red-200 transition-colors"
                            onClick={async () => {
                              setDeletingId(row.id)
                              await deleteTransaction(row.id)
                              setDeletingId(null)
                            }}
                            loading={deletingId === row.id}
                          >
                            {deletingId !== row.id && <Trash2 className="h-4 w-4 text-red-base" />}
                          </Button>
                          
                          <TransactionModal
                            title="Editar transação"
                            description="Atualize os dados da transação"
                            open={editId === row.id}
                            onOpenChange={(open) => !open && setEditId(null)}
                            onSubmit={handleUpdate}
                            categories={categories}
                            isLoading={isUpdating}
                            initialValues={{
                              description: row.title,
                              amount: Number(row.amountRaw).toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
                              date: format(new Date(row.dateRaw), "dd/MM/yy"),
                              categoryId: row.categoryId,
                              type: row.typeRaw === "INCOME" ? "income" : "expense",
                            }}
                          >
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-9 w-9 border-gray-200 bg-white hover:bg-blue-50 hover:border-blue-200 transition-colors"
                              onClick={() => setEditId(row.id)}
                            >
                              <SquarePen className="h-4 w-4 text-gray-600" />
                            </Button>
                          </TransactionModal>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
              <div className="text-sm text-gray-500">
                Página <span className="font-semibold text-gray-700">{page}</span> de{" "}
                <span className="font-semibold text-gray-700">{totalPages}</span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1 border-gray-200"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1 border-gray-200"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Próxima
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
