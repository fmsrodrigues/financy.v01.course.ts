import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQuery } from "@apollo/client/react"
import { toast } from "sonner"
import { format } from "date-fns"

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

import searchIcon from "@/assets/search.svg"
import plusIcon from "@/assets/plus.svg"
import editIcon from "@/assets/square-pen.svg"
import trashIcon from "@/assets/trash.svg"
import incomeIcon from "@/assets/circle-arrow-up.svg"
import expenseIcon from "@/assets/circle-arrow-down.svg"
import marketIcon from "@/assets/shopping-cart.svg"

export function Transactions() {
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [periodFilter, setPeriodFilter] = useState<string>("")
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

  const { data } = useQuery(LIST_TRANSACTIONS, {
    variables: {
      filters,
    },
  })
  const { data: allTransactionsData } = useQuery(LIST_TRANSACTIONS)
  const { data: categoriesData } = useQuery(LIST_CATEGORIES)
  
  const [deleteTransaction] = useMutation(DELETE_TRANSACTION, {
    refetchQueries: [{ query: LIST_TRANSACTIONS }, { query: LIST_TRANSACTIONS, variables: { filters } }],
    awaitRefetchQueries: true,
  })
  const [updateTransaction] = useMutation(UPDATE_TRANSACTION, {
    refetchQueries: [{ query: LIST_TRANSACTIONS }, { query: LIST_TRANSACTIONS, variables: { filters } }],
    awaitRefetchQueries: true,
  })

  const [editId, setEditId] = useState<string | null>(null)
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

  const [createTransaction] = useMutation(CREATE_TRANSACTION, {
    refetchQueries: [{ query: LIST_TRANSACTIONS }, { query: LIST_TRANSACTIONS, variables: { filters } }],
    awaitRefetchQueries: true,
  })

  const handleDelete = async (id: string) => {
    try {
      await deleteTransaction({ variables: { id } })
      toast.success("Transação removida")
    } catch (error) {
      toast.error("Falha ao remover transação")
    }
  }

  const tableRows =
    data?.listTransactions?.map((item: any) => ({
      id: item.id,
      title: item.description || "Transação",
      date: new Date(item.date).toLocaleDateString("pt-BR"),
      category: item.category?.name || "Sem categoria",
      categoryColor: item.category?.color ?? "gray",
      type: item.type === "INCOME" ? ("Entrada" as const) : ("Saida" as const),
      amount: (item.type === "INCOME" ? "+" : "-") + " R$ " + Number(item.amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
      icon: item.category?.icon ?? "tag",
      iconColor: item.category?.color ?? "green",
      categoryId: item.category?.id,
    })) ?? []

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
    } catch {
      toast.error("Falha ao criar transação")
    }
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
            <Button className="gap-2 bg-[#1f6f43] hover:bg-[#1f6f43]/90 rounded-lg h-11 px-6 text-white">
              <img src={plusIcon} alt="" className="h-5 w-5" />
              Nova transação
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Nova transação</DialogTitle>
              <DialogDescription>Preencha os detalhes da transação.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Input {...createForm.register("description")} placeholder="Ex. Pagamento de Salário" />
                {createForm.formState.errors.description && (
                  <p className="text-xs text-red-500">{createForm.formState.errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data</Label>
                  <Popover open={isCreateDatePickerOpen} onOpenChange={setIsCreateDatePickerOpen}>
                    <PopoverTrigger asChild>
                      <div className="relative">
                        <Input
                          value={createForm.watch("date")}
                          placeholder="DD/MM/AA"
                          onChange={(event) =>
                            createForm.setValue("date", formatDateInput(event.target.value), {
                              shouldValidate: true,
                            })
                          }
                        />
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
                  <Label>Valor</Label>
                  <Input
                    placeholder="0,00"
                    value={createForm.watch("amount")}
                    onChange={(event) =>
                      createForm.setValue("amount", formatCurrencyInput(event.target.value), {
                        shouldValidate: true,
                      })
                    }
                  />
                  {createForm.formState.errors.amount && (
                    <p className="text-xs text-red-500">{createForm.formState.errors.amount.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Categoria</Label>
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

              <Tabs
                value={createForm.watch("type")}
                onValueChange={(value) => createForm.setValue("type", value as "income" | "expense")}
                className="mt-2"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="expense" className="gap-2">
                    <img src={expenseIcon} alt="" className="h-4 w-4" />
                    Despesa
                  </TabsTrigger>
                  <TabsTrigger value="income" className="gap-2">
                    <img src={incomeIcon} alt="" className="h-4 w-4" />
                    Receita
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="flex gap-3 pt-2">
                <Button 
                  variant="outline" 
                  className="flex-1 h-11 border-gray-200 text-gray-600 font-medium"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  className="flex-1 h-11 bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white font-medium gap-2" 
                  onClick={createForm.handleSubmit(handleCreateTransaction)}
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
              <img
                src={searchIcon}
                alt=""
                className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 opacity-60"
              />
                <Input
                  placeholder="Buscar por descrição"
                  className="pl-10 h-11 border-gray-200"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">Tipo</label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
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
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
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
              <Select value={periodFilter || "all"} onValueChange={(value) => setPeriodFilter(value === "all" ? "" : value)}>
                  <SelectTrigger className="h-11 border-gray-200">
                    <SelectValue placeholder="Período" />
                  </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {Array.from(
                    new Set(
                      (allTransactionsData?.listTransactions ?? []).map((item: any) =>
                        new Date(item.date).toISOString().slice(0, 7)
                      )
                    )
                  )
                    .sort()
                    .reverse()
                    .map((period) => {
                      const [year, month] = period.split("-")
                      const label = new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("pt-BR", {
                        month: "long",
                        year: "numeric",
                      })
                      return (
                        <SelectItem key={period} value={period}>
                          {label}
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
            <span className="col-span-3">Descrição</span>
            <span>Data</span>
            <span className="col-span-1">Categoria</span>
            <span>Tipo</span>
            <span className="col-span-2 text-right">Valor</span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-200">
            {tableRows.map((row: any) => (
                <div
                  key={row.id}
                  className="grid grid-cols-8 items-center gap-4 px-6 py-5 h-20 text-[14px]"
                >
                  <div className="col-span-3 flex items-center gap-3">
                    <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", "bg-" + row.iconColor + "-light")}>
                      <img src={iconMap[row.icon] ?? marketIcon} alt="" className="h-4 w-4" />
                    </div>
                  <span className="font-medium text-gray-800">{row.title}</span>
                </div>
                <span className="text-gray-500">{row.date}</span>
                <div className="col-span-1 flex justify-start">
                  <TagPill label={row.category} color={row.categoryColor} />
                </div>
                <TypeChip
                  type={row.type}
                  icon={row.type === "Entrada" ? incomeIcon : expenseIcon}
                />
                <div className="col-span-2 flex items-center justify-end gap-6">
                  <span className="font-semibold text-gray-800 whitespace-nowrap">{row.amount}</span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 border-gray-200 hover:bg-red-50 hover:border-red-200 group"
                      onClick={() => row.id && handleDelete(row.id)}
                    >
                      <img src={trashIcon} alt="" className="h-4 w-4 transition-colors group-hover:filter group-hover:invert-[25%] group-hover:sepia-[95%] group-hover:saturate-[5000%] group-hover:hue-rotate-[345deg] filter-[invert(27%)_sepia(91%)_saturate(5801%)_hue-rotate(346deg)_brightness(104%)_contrast(97%)]" />
                    </Button>
                    <Dialog open={editId === row.id} onOpenChange={(open) => !open && setEditId(null)}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-9 w-9 border-gray-200 hover:bg-blue-50 hover:border-blue-200"
                          onClick={() => openEdit(row)}
                        >
                          <img src={editIcon} alt="" className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-xl">
                        <DialogHeader>
                          <DialogTitle>Editar transação</DialogTitle>
                          <DialogDescription>Atualize os dados da transação</DialogDescription>
                        </DialogHeader>
                        <Tabs
                          value={editForm.watch("type")}
                          onValueChange={(value) => editForm.setValue("type", value as "income" | "expense")}
                          className="mt-2"
                        >
                          <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="expense" className="gap-2 font-medium">
                              <img src={expenseIcon} alt="" className="h-4 w-4" />
                              Despesa
                            </TabsTrigger>
                            <TabsTrigger value="income" className="gap-2 font-medium">
                              <img src={incomeIcon} alt="" className="h-4 w-4" />
                              Receita
                            </TabsTrigger>
                          </TabsList>
                        </Tabs>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>Descrição</Label>
                            <Input {...editForm.register("description")} />
                            {editForm.formState.errors.description && (
                              <p className="text-xs text-red-500">{editForm.formState.errors.description.message}</p>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Data</Label>
                              <Popover open={isEditDatePickerOpen} onOpenChange={setIsEditDatePickerOpen}>
                                <PopoverTrigger asChild>
                                  <div className="relative">
                                    <Input
                                      value={editForm.watch("date")}
                                      onChange={(event) =>
                                        editForm.setValue("date", formatDateInput(event.target.value), {
                                          shouldValidate: true,
                                        })
                                      }
                                    />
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
                              <Label>Valor</Label>
                              <Input
                                value={editForm.watch("amount")}
                                onChange={(event) =>
                                  editForm.setValue("amount", formatCurrencyInput(event.target.value), {
                                    shouldValidate: true,
                                  })
                                }
                              />
                              {editForm.formState.errors.amount && (
                                <p className="text-xs text-red-500">{editForm.formState.errors.amount.message}</p>
                              )}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Categoria</Label>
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
                          <div className="flex gap-3 pt-2">
                            <Button 
                              variant="outline" 
                              className="flex-1 h-11 border-gray-200 text-gray-600 font-medium"
                              onClick={() => setEditId(null)}
                            >
                              Cancelar
                            </Button>
                            <Button 
                              className="flex-1 h-11 bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white font-medium gap-2" 
                              onClick={editForm.handleSubmit(handleUpdate)}
                            >
                              Salvar
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
            ))}
            {tableRows.length === 0 && (
              <div className="flex items-center justify-center px-6 py-12 text-sm text-gray-500">
                Nenhuma transação cadastrada
              </div>
            )}
          </div>
        </CardContent>
        <div className="flex items-center justify-between px-6 py-5 border-t border-gray-200 text-sm text-gray-500">
          <span>{tableRows.length} resultados</span>
        </div>
      </Card>
    </div>
  )
}
