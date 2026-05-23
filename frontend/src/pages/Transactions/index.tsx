import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQuery, useApolloClient } from "@apollo/client/react"
import { toast } from "sonner"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { 
  Plus, 
  Search, 
  Trash2, 
  SquarePen, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Calendar as CalendarIcon,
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Skeleton } from "@/components/ui/skeleton"

import {
  CREATE_TRANSACTION,
  DELETE_TRANSACTION,
  LIST_CATEGORIES,
  LIST_TRANSACTIONS,
  UPDATE_TRANSACTION,
} from "@/lib/graphql/queries"
import { transactionSchema } from "@/lib/forms"
import { formatCurrencyInput, formatDateInput, parseCurrency, parseDateInput } from "@/lib/format"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 10

export function Transactions() {
  const client = useApolloClient()
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [periodFilter, setPeriodFilter] = useState<string>("")
  const [page, setPage] = useState(1)
  
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isCreateDatePickerOpen, setIsCreateDatePickerOpen] = useState(false)
  const [isEditDatePickerOpen, setIsEditDatePickerOpen] = useState(false)

  const filters = useMemo(() => {
    const normalizedType = typeFilter === "income" ? "INCOME" : typeFilter === "expense" ? "EXPENSE" : undefined
    const normalizedCategory = categoryFilter === "all" ? undefined : categoryFilter
    const normalizedPeriod = periodFilter || undefined
    const normalizedSearch = search.trim() || undefined

    return {
      search: normalizedSearch,
      type: normalizedType,
      categoryId: normalizedCategory,
      period: normalizedPeriod,
    }
  }, [search, typeFilter, categoryFilter, periodFilter])

  const { data, loading } = useQuery(LIST_TRANSACTIONS, {
    variables: {
      page,
      pageSize: PAGE_SIZE,
      filters,
    },
    fetchPolicy: "cache-and-network",
  })
  
  const { data: categoriesData } = useQuery(LIST_CATEGORIES, {
    fetchPolicy: "cache-and-network",
  })
  
  const [deleteTransaction, { loading: isDeleting }] = useMutation(DELETE_TRANSACTION, {
    onCompleted: () => {
      client.refetchQueries({ include: [LIST_TRANSACTIONS, LIST_CATEGORIES] })
    },
    awaitRefetchQueries: true,
  })
  const [updateTransaction, { loading: isUpdating }] = useMutation(UPDATE_TRANSACTION, {
    onCompleted: () => {
      client.refetchQueries({ include: [LIST_TRANSACTIONS, LIST_CATEGORIES] })
    },
    awaitRefetchQueries: true,
  })

  const [editId, setEditId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const editForm = useForm<z.infer<typeof transactionSchema>>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      description: "",
      date: "",
      amount: "",
      categoryId: "",
      type: "expense",
    },
  })
  const createForm = useForm<z.infer<typeof transactionSchema>>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      description: "",
      date: "",
      amount: "",
      categoryId: "",
      type: "expense",
    },
  })

  const [createTransaction, { loading: isCreating }] = useMutation(CREATE_TRANSACTION, {
    onCompleted: () => {
      client.refetchQueries({ include: [LIST_TRANSACTIONS, LIST_CATEGORIES] })
    },
    awaitRefetchQueries: true,
  })

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id)
      await deleteTransaction({ variables: { id } })
      toast.success("Transação removida")
    } catch (error) {
      toast.error("Falha ao remover transação")
    } finally {
      setDeletingId(null)
    }
  }

  const transactionsResponse = data?.listTransactions
  const tableRows =
    transactionsResponse?.items?.map((item: any) => ({
      id: item.id,
      title: item.description || "Transação",
      date: new Date(item.date).toLocaleDateString("pt-BR"),
      category: item.category?.name || "Sem categoria",
      categoryColor: item.category?.color ?? "gray",
      type: item.type === "INCOME" ? ("Entrada" as const) : ("Saida" as const),
      amount: (item.type === "INCOME" ? "+" : "-") + " R$ " + Number(item.amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
      icon: iconMap[item.category?.icon ?? "tag"] || Tag,
      iconColor: item.category?.color ?? "green",
      categoryId: item.category?.id,
    })) ?? []

  const totalResults = transactionsResponse?.total ?? 0
  const totalPages = Math.ceil(totalResults / PAGE_SIZE)
  const startItem = totalResults > 0 ? (page - 1) * PAGE_SIZE + 1 : 0
  const endItem = Math.min(page * PAGE_SIZE, totalResults)

  const paginationButtons = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }

    const middle = []
    if (page <= 3) {
      middle.push(2, 3, 4)
    } else if (page >= totalPages - 2) {
      middle.push(totalPages - 3, totalPages - 2, totalPages - 1)
    } else {
      middle.push(page - 1, page, page + 1)
    }

    return [1, ...middle, totalPages]
  }, [page, totalPages])

  const openEdit = (row: any) => {
    setEditId(row.id)
    editForm.setValue("type", row.type === "Entrada" ? "income" : "expense")
    editForm.setValue("description", row.title)
    editForm.setValue("date", row.date)
    editForm.setValue("amount", row.amount.replace(/[^0-9,]/g, ""))
    editForm.setValue("categoryId", row.categoryId ?? "")
  }

  const handleUpdate = async (values: z.infer<typeof transactionSchema>) => {
    if (!editId) return
    const parsedDate = parseDateInput(values.date)
    if (!parsedDate) {
      toast.error("Data inválida")
      return
    }
    try {
      await updateTransaction({
        variables: {
          id: editId,
          data: {
            description: values.description,
            date: parsedDate.toISOString(),
            amount: parseCurrency(values.amount),
            type: values.type === "income" ? "INCOME" : "EXPENSE",
            categoryId: values.categoryId || undefined,
          },
        },
      })
      toast.success("Transação atualizada")
      setEditId(null)
      editForm.reset()
    } catch {
      toast.error("Falha ao atualizar transação")
    }
  }

  const handleCreateTransaction = async (values: z.infer<typeof transactionSchema>) => {
    const parsedDate = parseDateInput(values.date)
    if (!parsedDate) {
      toast.error("Data inválida")
      return
    }
    try {
      await createTransaction({
        variables: {
          data: {
            description: values.description,
            date: parsedDate.toISOString(),
            amount: parseCurrency(values.amount),
            type: values.type === "income" ? "INCOME" : "EXPENSE",
            categoryId: values.categoryId || undefined,
          },
        },
      })
      toast.success("Transação criada")
      createForm.reset()
      setIsCreateOpen(false)
      setPage(1) // Go to first page to see new transaction
    } catch {
      toast.error("Falha ao criar transação")
    }
  }

  const handleFilterChange = (setter: (v: string) => void, value: string) => {
    setter(value)
    setPage(1)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-800">Transações</h1>
          <p className="text-sm text-gray-500">
            Gerencie todas as suas transações financeiras
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-[#1f6f43] hover:bg-[#1f6f43]/90 rounded-lg h-11 px-6 text-white font-medium">
              <Plus className="h-5 w-5" />
              Nova transação
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md p-8 [&>button]:border [&>button]:border-gray-200 [&>button]:rounded-md [&>button]:p-1 [&>button]:right-6 [&>button]:top-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Nova transação</DialogTitle>
              <DialogDescription className="text-gray-500">
                Registre sua despesa ou receita
              </DialogDescription>
            </DialogHeader>
            
            <Tabs
              defaultValue="expense"
              className="mt-6"
              onValueChange={(value) => createForm.setValue("type", value as "income" | "expense")}
            >
              <TabsList className="grid w-full grid-cols-2 bg-white border border-gray-200 h-14 p-1 rounded-xl">
                <TabsTrigger 
                  value="expense" 
                  className="gap-2 h-full rounded-lg font-semibold transition-all data-[state=active]:border-red-500 data-[state=active]:border-2 data-[state=active]:text-red-500 text-gray-400 group data-[state=active]:bg-white"
                >
                  <ArrowDownCircle className="h-5 w-5 group-data-[state=active]:text-red-500 text-gray-300" />
                  Despesa
                </TabsTrigger>
                <TabsTrigger 
                  value="income" 
                  className="gap-2 h-full rounded-lg font-semibold transition-all data-[state=active]:border-green-500 data-[state=active]:border-2 data-[state=active]:text-green-500 text-gray-400 group data-[state=active]:bg-white"
                >
                  <ArrowUpCircle className="h-5 w-5 group-data-[state=active]:text-green-500 text-gray-300" />
                  Receita
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="space-y-6 mt-8">
              <div className="space-y-2">
                <Label htmlFor="create-description" className="font-semibold text-gray-700">Descrição</Label>
                <Input
                  id="create-description"
                  placeholder="Ex. Pagamento de Salário"
                  {...createForm.register("description")}
                />
                {createForm.formState.errors.description && (
                  <p className="text-xs text-red-500">{createForm.formState.errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="create-date" className="font-semibold text-gray-700">Data</Label>
                  <Popover open={isCreateDatePickerOpen} onOpenChange={setIsCreateDatePickerOpen}>
                    <PopoverTrigger asChild>
                      <div className="relative">
                        <Input
                          id="create-date"
                          value={createForm.watch("date")}
                          placeholder="DD/MM/AA"
                          onChange={(event) =>
                            createForm.setValue("date", formatDateInput(event.target.value), {
                              shouldValidate: true,
                            })
                          }
                        />
                        <CalendarIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
                      </div>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="p-0">
                      <Calendar
                        mode="single"
                        selected={
                          createForm.watch("date")
                            ? new Date(createForm.watch("date").split("/").reverse().join("-"))
                            : undefined
                        }
                        onSelect={(day) => {
                          if (day) {
                            createForm.setValue("date", format(day, "dd/MM/yy"), { shouldValidate: true })
                            setIsCreateDatePickerOpen(false)
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {createForm.formState.errors.date && (
                    <p className="text-xs text-red-500">{createForm.formState.errors.date.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="create-amount" className="font-semibold text-gray-700">Valor</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">R$</span>
                    <Input
                      id="create-amount"
                      placeholder="0,00"
                      className="pl-9"
                      value={createForm.watch("amount")}
                      onChange={(event) =>
                        createForm.setValue("amount", formatCurrencyInput(event.target.value), {
                          shouldValidate: true,
                        })
                      }
                    />
                  </div>
                  {createForm.formState.errors.amount && (
                    <p className="text-xs text-red-500">{createForm.formState.errors.amount.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="font-semibold text-gray-700">Categoria</Label>
                <Select onValueChange={(value) => createForm.setValue("categoryId", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoriesData?.listCategories?.map((category: { id: string; name: string }) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {createForm.formState.errors.categoryId && (
                  <p className="text-xs text-red-500">{createForm.formState.errors.categoryId.message}</p>
                )}
              </div>

              <div className="pt-2">
                <Button 
                  className="w-full h-12 bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white font-bold rounded-xl text-base" 
                  onClick={createForm.handleSubmit(handleCreateTransaction)}
                  loading={isCreating}
                >
                  Salvar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-gray-200 rounded-[12px] overflow-clip bg-white">
          <CardContent className="grid grid-cols-1 gap-4 p-6 md:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Buscar</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 opacity-60" />
                <Input
                  placeholder="Buscar por descrição"
                  className="pl-10 h-11 border-gray-200"
                  value={search}
                  onChange={(event) => handleFilterChange(setSearch, event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Tipo</label>
              <Select value={typeFilter} onValueChange={(v) => handleFilterChange(setTypeFilter, v)}>
                  <SelectTrigger className="h-11 border-gray-200">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="income">Entrada</SelectItem>
                  <SelectItem value="expense">Saída</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Categoria</label>
              <Select value={categoryFilter} onValueChange={(v) => handleFilterChange(setCategoryFilter, v)}>
                  <SelectTrigger className="h-11 border-gray-200">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {categoriesData?.listCategories?.map((category: { id: string; name: string }) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Período</label>
              <Select value={periodFilter || "all"} onValueChange={(value) => handleFilterChange(setPeriodFilter, value === "all" ? "" : value)}>
                  <SelectTrigger className="h-11 border-gray-200">
                    <SelectValue placeholder="Período" />
                  </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {Array.from(
                    new Set(
                      (data?.listTransactions?.items ?? []).map((item: any) =>
                        new Date(item.date).toISOString().slice(0, 7)
                      )
                    )
                  )
                    .sort()
                    .reverse()
                    .map((period) => {
                      const [year, month] = period.split("-")
                      const date = new Date(Number(year), Number(month) - 1, 1)
                      const label = format(date, "MMMM / yyyy", { locale: ptBR })
                      const capitalizedLabel = label.charAt(0).toUpperCase() + label.slice(1)
                      return (
                        <SelectItem key={period} value={period}>
                          {capitalizedLabel}
                        </SelectItem>
                      )
                    })}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
      </Card>

      <Card className="border-gray-200 rounded-[12px] overflow-clip bg-white">
        <CardHeader className="pb-4 px-6 pt-6 border-b border-gray-200">
          <div className="grid grid-cols-8 gap-4 text-[12px] font-medium uppercase tracking-[0.6px] text-gray-500">
            <span className="col-span-3 text-left">Descrição</span>
            <span className="text-center">Data</span>
            <span className="col-span-1 text-center">Categoria</span>
            <span className="text-center">Tipo</span>
            <span className="text-right">Valor</span>
            <span className="text-right">Ações</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-200 relative min-h-[400px]">
            {loading && tableRows.length === 0 ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="grid grid-cols-8 items-center gap-4 px-6 py-5 h-20 text-[14px]"
                >
                  <div className="col-span-3 flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <Skeleton className="h-4 w-48" />
                  </div>
                  <div className="flex justify-center">
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <div className="col-span-1 flex justify-center">
                    <Skeleton className="h-8 w-24 rounded-full" />
                  </div>
                  <div className="flex justify-center">
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                  <div className="flex justify-end">
                    <Skeleton className="h-4 w-16" />
                  </div>
                  <div className="flex justify-end">
                    <Skeleton className="h-9 w-9 rounded-md" />
                  </div>
                </div>
              ))
            ) : (
              <>
                {loading && (
                  <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  </div>
                )}
                {tableRows.map((row: any) => (
                <div
                  key={row.id}
                  className="grid grid-cols-8 items-center gap-4 px-6 py-5 h-20 text-[14px]"
                >
                  <div className="col-span-3 flex items-center gap-3 text-left">
                    <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", "bg-" + row.iconColor + "-light")}>
                      <row.icon className={cn("h-4 w-4", "text-" + row.iconColor + "-dark")} />
                    </div>
                  <span className="font-medium text-gray-800">{row.title}</span>
                </div>
                <span className="text-gray-500 text-center">{row.date}</span>
                <div className="col-span-1 flex justify-center">
                  <TagPill label={row.category} color={row.categoryColor} />
                </div>
                <div className="flex justify-center">
                  <TypeChip
                    type={row.type}
                    icon={true}
                  />
                </div>
                <div className="text-right">
                  <span className="font-semibold text-gray-800 whitespace-nowrap">{row.amount}</span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 border-gray-200 bg-white hover:bg-red-50 hover:border-red-200 group"
                    onClick={() => row.id && handleDelete(row.id)}
                    loading={deletingId === row.id}
                  >
                    {deletingId !== row.id && <Trash2 className="h-4 w-4 text-red-base" />}
                  </Button>
                  <Dialog open={editId === row.id} onOpenChange={(open) => !open && setEditId(null)}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 border-gray-200 bg-white hover:bg-blue-50 hover:border-blue-200 transition-colors"
                        onClick={() => openEdit(row)}
                      >
                        <SquarePen className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md p-8 [&>button]:border [&>button]:border-gray-200 [&>button]:rounded-md [&>button]:p-1 [&>button]:right-6 [&>button]:top-6">
                      <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Editar transação</DialogTitle>
                        <DialogDescription className="text-gray-500">Atualize os dados da transação</DialogDescription>
                      </DialogHeader>
                      
                      <Tabs
                        value={editForm.watch("type")}
                        className="mt-6"
                        onValueChange={(value) => editForm.setValue("type", value as "income" | "expense")}
                      >
                        <TabsList className="grid w-full grid-cols-2 bg-white border border-gray-200 h-14 p-1 rounded-xl">
                          <TabsTrigger 
                            value="expense" 
                            className="gap-2 h-full rounded-lg font-semibold transition-all data-[state=active]:border-red-500 data-[state=active]:border-2 data-[state=active]:text-red-500 text-gray-400 group data-[state=active]:bg-white"
                          >
                            <ArrowDownCircle className="h-5 w-5 group-data-[state=active]:text-red-500 text-gray-300" />
                            Despesa
                          </TabsTrigger>
                          <TabsTrigger 
                            value="income" 
                            className="gap-2 h-full rounded-lg font-semibold transition-all data-[state=active]:border-green-500 data-[state=active]:border-2 data-[state=active]:text-green-500 text-gray-400 group data-[state=active]:bg-white"
                          >
                            <ArrowUpCircle className="h-5 w-5 group-data-[state=active]:text-green-500 text-gray-300" />
                            Receita
                          </TabsTrigger>
                        </TabsList>
                      </Tabs>

                      <div className="space-y-6 mt-8">
                        <div className="space-y-2">
                          <Label htmlFor="edit-description" className="font-semibold text-gray-700">Descrição</Label>
                          <Input id="edit-description" {...editForm.register("description")} />
                          {editForm.formState.errors.description && (
                            <p className="text-xs text-red-500">{editForm.formState.errors.description.message}</p>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="edit-date" className="font-semibold text-gray-700">Data</Label>
                            <Popover open={isEditDatePickerOpen} onOpenChange={setIsEditDatePickerOpen}>
                              <PopoverTrigger asChild>
                                <div className="relative">
                                  <Input
                                    id="edit-date"
                                    value={editForm.watch("date")}
                                    onChange={(event) =>
                                      editForm.setValue("date", formatDateInput(event.target.value), {
                                        shouldValidate: true,
                                      })
                                    }
                                  />
                                  <CalendarIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
                                </div>
                              </PopoverTrigger>
                              <PopoverContent align="start" className="p-0">
                                <Calendar
                                  mode="single"
                                  selected={editForm.watch("date") ? new Date(editForm.watch("date").split("/").reverse().join("-")) : undefined}
                                  onSelect={(day) => {
                                    if (day) {
                                      editForm.setValue("date", format(day, "dd/MM/yy"), { shouldValidate: true })
                                      setIsEditDatePickerOpen(false)
                                    }
                                  }}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            {editForm.formState.errors.date && (
                              <p className="text-xs text-red-500">{editForm.formState.errors.date.message}</p>
                            )}
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="edit-amount" className="font-semibold text-gray-700">Valor</Label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">R$</span>
                              <Input
                                id="edit-amount"
                                value={editForm.watch("amount")}
                                className="pl-9"
                                onChange={(event) =>
                                  editForm.setValue("amount", formatCurrencyInput(event.target.value), {
                                    shouldValidate: true,
                                  })
                                }
                              />
                            </div>
                            {editForm.formState.errors.amount && (
                              <p className="text-xs text-red-500">{editForm.formState.errors.amount.message}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <Label className="font-semibold text-gray-700">Categoria</Label>
                          <Select 
                            value={editForm.watch("categoryId")}
                            onValueChange={(value) => editForm.setValue("categoryId", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                            <SelectContent>
                              {categoriesData?.listCategories?.map((category: { id: string; name: string }) => (
                                <SelectItem key={category.id} value={category.id}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {editForm.formState.errors.categoryId && (
                            <p className="text-xs text-red-500">{editForm.formState.errors.categoryId.message}</p>
                          )}
                        </div>
                        
                        <div className="pt-2">
                          <Button 
                            className="w-full h-12 bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white font-bold rounded-xl text-base" 
                            onClick={editForm.handleSubmit(handleUpdate)}
                            loading={isUpdating}
                          >
                            Salvar
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
              ))}
              </>
              )}
              {tableRows.length === 0 && !loading && (

              <div className="flex items-center justify-center px-6 py-12 text-sm text-gray-500">
                Nenhuma transação cadastrada
              </div>
            )}
          </div>
        </CardContent>
        <div className="flex items-center justify-between px-6 py-5 border-t border-gray-200 text-sm text-gray-500 font-medium">
          <div className="text-gray-600">
            {totalResults > 0 ? `${startItem} a ${endItem} | ${totalResults} resultados` : "0 resultados"}
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8 bg-white border-gray-200" 
              disabled={page === 1 || loading}
              onClick={() => setPage(p => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            {paginationButtons.map((p) => (
              <Button
                key={p}
                variant={page === p ? "default" : "outline"}
                className={cn(
                  "h-8 w-8 text-xs font-bold transition-all",
                  page === p 
                    ? "bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white border-transparent" 
                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                )}
                onClick={() => setPage(p)}
                disabled={loading}
              >
                {p}
              </Button>
            ))}

            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8 bg-white border-gray-200" 
              disabled={page === totalPages || totalPages === 0 || loading}
              onClick={() => setPage(p => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
