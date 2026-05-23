import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQuery, useApolloClient } from "@apollo/client/react"
import { toast } from "sonner"
import { format } from "date-fns"
import { Link } from "react-router-dom"
import { 
  Wallet, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon,
  Tag
} from "lucide-react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TagPill, iconMap } from "@/components/TagPill"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Skeleton } from "@/components/ui/skeleton"

import { CREATE_TRANSACTION, LIST_CATEGORIES, LIST_TRANSACTIONS } from "@/lib/graphql/queries"
import { transactionSchema } from "@/lib/forms"
import { formatCurrencyInput, formatDateInput, parseCurrency, parseDateInput } from "@/lib/format"
import { cn } from "@/lib/utils"

export function Dashboard() {
  const client = useApolloClient()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const { data: categoriesData, loading: categoriesLoading } = useQuery(LIST_CATEGORIES, {
    fetchPolicy: "cache-and-network"
  })
  const { data: transactionsData, loading: transactionsLoading } = useQuery(LIST_TRANSACTIONS, {
    variables: { page: 1, pageSize: 1000 }, // Get all for total calculation, but we'll show only 5
    fetchPolicy: "cache-and-network"
  })
  
  const [createTransaction, { loading: isCreating }] = useMutation(CREATE_TRANSACTION, {
    onCompleted: () => {
      client.refetchQueries({ include: [LIST_TRANSACTIONS, LIST_CATEGORIES] })
    },
    awaitRefetchQueries: true,
  })

  const isLoading = categoriesLoading || transactionsLoading

  const form = useForm<z.infer<typeof transactionSchema>>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      description: "",
      date: "",
      amount: "",
      categoryId: "",
      type: "expense",
    },
  })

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
            categoryId: values.categoryId,
          },
        },
      })
      toast.success("Transação criada com sucesso")
      form.reset({
        description: "",
        date: "",
        amount: "",
        categoryId: "",
        type: "expense",
      })
      setIsCreateOpen(false)
    } catch (error) {
      toast.error("Falha ao criar transação")
    }
  }

  const transactions = transactionsData?.listTransactions?.items ?? []
  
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

  const categorySummary = (categoriesData?.listCategories ?? []).map(
    (category: { id: string; name: string; color: string }) => {
      const categoryTransactions = transactions.filter((item: any) => item.category?.id === category.id)
      const total = categoryTransactions.reduce((sum: number, item: any) => {
        return item.type === "INCOME" ? sum + Number(item.amount) : sum - Number(item.amount)
      }, 0)
      return {
        label: category.name,
        color: category.color,
        count: categoryTransactions.length,
        items: categoryTransactions.length === 1 ? "1 item" : categoryTransactions.length + " itens",
        total: "R$ " + total.toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
      }
    }
  ).sort((a: any, b: any) => b.count - a.count)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {summaryCards.map((card) => (
          <Card key={card.label} className="border-gray-200 rounded-[12px] overflow-clip">
            <CardContent className="flex flex-col gap-4 p-[25px]">
              <div className="flex items-center gap-3">
                <card.icon className={cn("h-5 w-5", card.iconColor)} />
                <div className="text-[12px] font-medium uppercase tracking-[0.6px] text-gray-500">
                  {card.label}
                </div>
              </div>
              <div className="text-[28px] font-bold text-gray-800">
                {isLoading && transactions.length === 0 ? <Skeleton className="h-9 w-32" /> : card.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <Card className="border-gray-200 rounded-[12px] overflow-clip bg-white">
          <CardHeader className="flex flex-row items-center justify-between border-b border-gray-200 px-6 py-5">
            <div className="text-[12px] font-medium uppercase tracking-[0.6px] text-gray-500">Transações recentes</div>
            <Link to="/transactions" className="flex items-center gap-1 text-sm font-medium text-[#1f6f43] hover:underline">
              Ver todas
              <ChevronRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-200">
              {isLoading && recentTransactions.length === 0 ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="grid grid-cols-6 items-center gap-4 px-6 py-5 h-20">
                    <div className="col-span-3 flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-lg" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <div className="col-span-1 flex justify-start">
                      <Skeleton className="h-7 w-24 rounded-full" />
                    </div>
                    <div className="col-span-2 flex items-center justify-end gap-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-4 rounded-full" />
                    </div>
                  </div>
                ))
              ) : (
                recentTransactions.map((item: any) => (
                <div key={item.id} className="grid grid-cols-6 items-center gap-4 px-6 py-5 h-20">
                  <div className="col-span-3 flex items-center gap-4">
                    <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", "bg-" + item.iconColor + "-light")}>
                      <item.icon className={cn("h-4 w-4", "text-" + item.iconColor + "-dark")} />
                    </div>
                    <div>
                      <div className="font-medium text-gray-800">{item.title}</div>
                      <div className="text-sm text-gray-500">{item.date}</div>
                    </div>
                  </div>
                  <div className="col-span-1 flex justify-start">
                    <TagPill label={item.tag} color={item.tagColor} />
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <div className="text-sm font-semibold text-gray-800 whitespace-nowrap">
                      {item.amount}
                    </div>
                    {item.type === "INCOME" ? (
                      <ArrowUpCircle className="h-4 w-4 text-green-base" />
                    ) : (
                      <ArrowDownCircle className="h-4 w-4 text-red-base" />
                    )}
                  </div>
                </div>
              )))}
              {recentTransactions.length === 0 && (
                <div className="flex items-center justify-center px-6 py-12 text-sm text-gray-500">
                  Nenhuma transação cadastrada
                </div>
              )}
            </div>
            <div className="flex items-center justify-center border-t border-gray-200 py-5">
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" className="gap-1 text-sm font-medium text-[#1f6f43] hover:bg-green-light/50">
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
                    onValueChange={(value) => form.setValue("type", value as "income" | "expense")}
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
                      <Label htmlFor="description" className="font-semibold text-gray-700">Descrição</Label>
                      <Input
                        id="description"
                        placeholder="Ex. Almoço no restaurante"
                        {...form.register("description")}
                      />
                      {form.formState.errors.description && (
                        <p className="text-xs text-red-500">
                          {form.formState.errors.description.message}
                        </p>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="date" className="font-semibold text-gray-700">Data</Label>
                        <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                          <PopoverTrigger asChild>
                            <div className="relative">
                              <Input
                                id="date"
                                placeholder="DD/MM/AA"
                                value={form.watch("date")}
                                onChange={(event) =>
                                  form.setValue("date", formatDateInput(event.target.value), {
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
                              selected={form.watch("date") ? new Date(form.watch("date").split("/").reverse().join("-")) : undefined}
                              onSelect={(day) => {
                                if (day) {
                                  form.setValue("date", format(day, "dd/MM/yy"), { shouldValidate: true })
                                  setIsDatePickerOpen(false)
                                }
                              }}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        {form.formState.errors.date && (
                          <p className="text-xs text-red-500">
                            {form.formState.errors.date.message}
                          </p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="amount" className="font-semibold text-gray-700">Valor</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">R$</span>
                          <Input
                            id="amount"
                            placeholder="0,00"
                            className="pl-9"
                            value={form.watch("amount")}
                            onChange={(event) =>
                              form.setValue("amount", formatCurrencyInput(event.target.value), {
                                shouldValidate: true,
                              })
                            }
                          />
                        </div>
                        {form.formState.errors.amount && (
                          <p className="text-xs text-red-500">
                            {form.formState.errors.amount.message}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="font-semibold text-gray-700">Categoria</Label>
                      <Select onValueChange={(value) => form.setValue("categoryId", value)}>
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
                      {form.formState.errors.categoryId && (
                        <p className="text-xs text-red-500">
                          {form.formState.errors.categoryId.message}
                        </p>
                      )}
                    </div>
                    
                    <div className="pt-2">
                      <Button 
                        className="w-full h-12 bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white font-bold rounded-xl text-base" 
                        onClick={form.handleSubmit(handleCreateTransaction)}
                        loading={isCreating}
                      >
                        Salvar
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 rounded-[12px] overflow-clip h-fit">
          <CardHeader className="flex flex-row items-center justify-between border-b border-gray-200 px-6 py-5">
            <div className="text-[12px] font-medium uppercase tracking-[0.6px] text-gray-500">Categorias</div>
            <Link to="/categories" className="flex items-center gap-1 text-sm font-medium text-[#1f6f43] hover:underline">
              Gerenciar
              <ChevronRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            {isLoading && categorySummary.length === 0 ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-1">
                  <Skeleton className="h-7 w-24 rounded-full" />
                  <Skeleton className="h-4 w-12 ml-auto" />
                  <Skeleton className="h-4 w-20 ml-2" />
                </div>
              ))
            ) : (
              categorySummary.map((category: any) => (
                <div key={category.label} className="flex items-center gap-1">
                  <TagPill label={category.label} color={category.color} />
                  <span className="flex-1 text-right text-sm text-gray-500">{category.items}</span>
                  <span className="w-[88px] text-right text-sm font-semibold text-gray-800">
                    {category.total}
                  </span>
                </div>
              ))
            )}
            {categorySummary.length === 0 && !isLoading && (
              <div className="flex items-center justify-center py-8 text-sm text-gray-500">
                Nenhuma categoria cadastrada
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
