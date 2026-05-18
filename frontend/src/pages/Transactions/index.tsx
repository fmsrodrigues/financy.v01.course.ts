import searchIcon from "@/assets/search.svg"
import plusIcon from "@/assets/plus.svg"
import editIcon from "@/assets/square-pen.svg"
import trashIcon from "@/assets/trash.svg"
import incomeIcon from "@/assets/circle-arrow-up.svg"
import expenseIcon from "@/assets/circle-arrow-down.svg"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TagPill } from "@/components/TagPill"
import { TypeChip } from "@/components/TypeChip"
import utensilsIcon from "@/assets/utensils.svg"
import carIcon from "@/assets/car-front.svg"
import marketIcon from "@/assets/shopping-cart.svg"
import piggyIcon from "@/assets/piggy-bank.svg"
import { useMemo, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useMutation, useQuery } from "@apollo/client/react"
import {
  CREATE_TRANSACTION,
  DELETE_TRANSACTION,
  LIST_CATEGORIES,
  LIST_TRANSACTIONS,
  UPDATE_TRANSACTION,
} from "@/lib/graphql/queries"
import { toast } from "sonner"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { transactionSchema } from "@/lib/forms"
import { z } from "zod"
import { formatCurrencyInput, formatDateInput, parseCurrency, parseDateInput } from "@/lib/format"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"

const iconMap: Record<string, string> = {
  utensils: utensilsIcon,
  "car-front": carIcon,
  "shopping-cart": marketIcon,
  "piggy-bank": piggyIcon,
  tag: marketIcon,
  "heart-pulse": expenseIcon,
  ticket: marketIcon,
  house: marketIcon,
}

export function Transactions() {
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [periodFilter, setPeriodFilter] = useState<string>("")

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
      toast.success("Transacao removida")
    } catch (error) {
      toast.error("Falha ao remover transacao")
    }
  }

  const tableRows =
    data?.listTransactions?.map((item: any) => ({
      id: item.id,
      title: item.description || "Transacao",
      date: new Date(item.date).toLocaleDateString("pt-BR"),
      category: item.category?.name || "Sem categoria",
      categoryColor: item.category?.color ?? "bg-[hsl(var(--gray-200))] text-[hsl(var(--gray-600))]",
      type: item.type === "INCOME" ? ("Entrada" as const) : ("Saida" as const),
      amount: `${item.type === "INCOME" ? "+" : "-"} R$ ${Number(item.amount).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      icon: item.category?.icon ?? "tag",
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
      toast.error("Data invalida")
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
      toast.success("Transacao atualizada")
      setEditId(null)
      editForm.reset()
    } catch {
      toast.error("Falha ao atualizar transacao")
    }
  }

  const handleCreateTransaction = async (values: z.infer<typeof transactionSchema>) => {
    const parsedDate = parseDateInput(values.date)
    if (!parsedDate) {
      toast.error("Data invalida")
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
      toast.success("Transacao criada")
      createForm.reset()
    } catch {
      console.error("[Create transaction failed]", {
        values,
      })
      toast.error("Falha ao criar transacao")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Transacoes</h1>
          <p className="text-sm text-gray-500">
            Gerencie todas as suas transacoes financeiras
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <img src={plusIcon} alt="" className="h-4 w-4" />
              Nova transacao
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova transacao</DialogTitle>
              <DialogDescription>Preencha os detalhes da transacao.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Descricao</Label>
                <Input {...createForm.register("description")} />
                {createForm.formState.errors.description && (
                  <p className="text-xs text-red-500">{createForm.formState.errors.description.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <div className="relative">
                        <Input
                          value={createForm.watch("date")}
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
                        onSelect={(day) =>
                          day &&
                          createForm.setValue("date", format(day, "dd/MM/yy"), { shouldValidate: true })
                        }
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

              <Button className="w-full" onClick={createForm.handleSubmit(handleCreateTransaction)}>
                Criar Transacao
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-gray-200">
          <CardContent className="grid grid-cols-1 gap-4 p-6 md:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Buscar</label>
              <div className="relative">
              <img
                src={searchIcon}
                alt=""
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
              />
                <Input
                  placeholder="Buscar por descricao"
                  className="pl-9"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Tipo</label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="income">Entrada</SelectItem>
                  <SelectItem value="expense">Saida</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Categoria</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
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
              <label className="text-sm font-medium text-gray-700">Periodo</label>
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Periodo" />
                  </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos</SelectItem>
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

      <Card className="border-gray-200">
        <CardHeader className="pb-2">
          <div className="grid grid-cols-6 gap-4 text-xs uppercase tracking-wide text-gray-400">
            <span className="col-span-2">Descricao</span>
            <span>Data</span>
            <span>Categoria</span>
            <span>Tipo</span>
            <span className="text-right">Valor</span>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          <div className="divide-y divide-gray-100">
            {tableRows.map((row: any) => (
                <div
                  key={row.id ?? row.title}
                  className="grid grid-cols-6 items-center gap-4 px-6 py-4 text-sm"
                >
                  <div className="col-span-2 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                      <img src={iconMap[row.icon] ?? marketIcon} alt="" className="h-5 w-5" />
                    </div>
                  <span className="font-medium text-gray-900">{row.title}</span>
                </div>
                <span className="text-gray-500">{row.date}</span>
                <TagPill label={row.category} color={row.categoryColor} />
                <TypeChip
                  type={row.type}
                  icon={row.type === "Entrada" ? incomeIcon : expenseIcon}
                />
                <div className="flex items-center justify-end gap-4">
                  <span className="font-semibold text-gray-900">{row.amount}</span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => row.id && handleDelete(row.id)}
                    >
                      <img src={trashIcon} alt="" className="h-4 w-4" />
                    </Button>
                    <Dialog open={Boolean(editId)} onOpenChange={(open) => !open && setEditId(null)}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-9 w-9"
                          onClick={() => openEdit(row)}
                        >
                          <img src={editIcon} alt="" className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-xl">
                        <DialogHeader>
                          <DialogTitle>Editar transacao</DialogTitle>
                          <DialogDescription>Atualize os dados da transacao</DialogDescription>
                        </DialogHeader>
                        <Tabs
                          value={editForm.watch("type")}
                          onValueChange={(value) => editForm.setValue("type", value as "income" | "expense")}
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
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label>Descricao</Label>
                            <Input {...editForm.register("description")} />
                            {editForm.formState.errors.description && (
                              <p className="text-xs text-red-500">{editForm.formState.errors.description.message}</p>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Data</Label>
                              <Popover>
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
                                    onSelect={(day) =>
                                      day && editForm.setValue("date", format(day, "dd/MM/yy"), { shouldValidate: true })
                                    }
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
                            <Select onValueChange={(value) => editForm.setValue("categoryId", value)}>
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
                          <Button className="w-full" onClick={editForm.handleSubmit(handleUpdate)}>
                            Salvar
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
            ))}
            {tableRows.length === 0 && (
              <div className="flex items-center justify-center px-6 py-12 text-sm text-gray-500">
                Nenhuma transacao cadastrada
              </div>
            )}
          </div>
        </CardContent>
        <div className="flex items-center justify-between px-6 py-4 text-sm text-gray-500">
          <span>{tableRows.length} resultados</span>
        </div>
      </Card>
    </div>
  )
}
