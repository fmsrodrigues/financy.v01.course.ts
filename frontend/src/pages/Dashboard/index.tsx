import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQuery } from "@apollo/client/react"
import { toast } from "sonner"
import { format } from "date-fns"
import { Link } from "react-router-dom"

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

import { CREATE_TRANSACTION, LIST_CATEGORIES, LIST_TRANSACTIONS } from "@/lib/graphql/queries"
import { transactionSchema } from "@/lib/forms"
import { formatCurrencyInput, formatDateInput, parseCurrency, parseDateInput } from "@/lib/format"
import { cn } from "@/lib/utils"

import walletIcon from "@/assets/wallet.svg"
import plusIcon from "@/assets/plus.svg"
import calendarIcon from "@/assets/chevron-down.svg"
import incomeIcon from "@/assets/circle-arrow-up.svg"
import expenseIcon from "@/assets/circle-arrow-down.svg"
import chevronRightIcon from "@/assets/chevron-right.svg"
import piggyIcon from "@/assets/piggy-bank.svg"

export function Dashboard() {
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const { data: categoriesData } = useQuery(LIST_CATEGORIES)
  const { data: transactionsData } = useQuery(LIST_TRANSACTIONS)
  
  const [createTransaction] = useMutation(CREATE_TRANSACTION, {
    refetchQueries: [{ query: LIST_TRANSACTIONS }],
    awaitRefetchQueries: true,
  })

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

  const transactions = transactionsData?.listTransactions ?? []
  
  const recentTransactions = transactions.slice(0, 5).map((item: any) => ({
    id: item.id,
    title: item.description || "Transação",
    date: new Date(item.date).toLocaleDateString("pt-BR"),
    tag: item.category?.name || "Sem categoria",
    tagColor: item.category?.color ?? "gray",
    amount: (item.type === "INCOME" ? "+" : "-") + " R$ " + Number(item.amount).toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
    }),
    icon: iconMap[item.category?.icon ?? "tag"] ?? piggyIcon,
    iconColor: item.category?.color ?? "green",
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
      icon: walletIcon,
      label: "Saldo total",
      value: "R$ " + (totals.totalIncome - totals.totalExpense).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
      }),
      iconBg: "bg-purple-light",
      iconFilter: "filter-purple",
    },
    {
      icon: incomeIcon,
      label: "Receitas do mês",
      value: "R$ " + totals.income.toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
      iconBg: "bg-green-light",
      iconFilter: "filter-green",
    },
    {
      icon: expenseIcon,
      label: "Despesas do mês",
      value: "R$ " + totals.expense.toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
      iconBg: "bg-red-light",
      iconFilter: "filter-red",
    },
  ]

  const categorySummary = (categoriesData?.listCategories ?? []).map(
    (category: { id: string; name: string; color: string }) => {
      const categoryTransactions = transactions.filter((item: any) => item.category?.id === category.id)
      const total = categoryTransactions.reduce((sum: number, item: any) => sum + Number(item.amount), 0)
      return {
        label: category.name,
        color: category.color,
        items: categoryTransactions.length + " itens",
        total: "R$ " + total.toLocaleString("pt-BR", { minimumFractionDigits: 2 }),
      }
    }
  ).sort((a: any, b: any) => b.items.localeCompare(a.items)).slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {summaryCards.map((card) => (
          <Card key={card.label} className="border-gray-200 rounded-[12px] overflow-clip">
            <CardContent className="flex flex-col gap-4 p-[25px]">
              <div className="flex items-center gap-3">
                <div className={cn("flex h-8 w-8 items-center justify-center rounded-full", card.iconBg)}>
                  <img src={card.icon} alt="" className={cn("h-5 w-5", card.iconFilter)} />
                </div>
                <div className="text-[12px] font-medium uppercase tracking-[0.6px] text-gray-500">
                  {card.label}
                </div>
              </div>
              <div className="text-[28px] font-bold text-gray-800">
                {card.value}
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
              <img src={chevronRightIcon} alt="" className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-200">
              {recentTransactions.map((item: any) => (
                <div key={item.id} className="grid grid-cols-6 items-center gap-4 px-6 py-5 h-20">
                  <div className="col-span-3 flex items-center gap-4">
                    <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", "bg-" + item.iconColor + "-light")}>
                      <img src={item.icon} alt="" className="h-4 w-4" />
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
                    <img 
                      src={item.amount.startsWith('+') ? incomeIcon : expenseIcon} 
                      alt="" 
                      className={cn("h-4 w-4", item.amount.startsWith('+') ? "filter-green" : "filter-red")} 
                    />
                  </div>
                </div>
              ))}
              {recentTransactions.length === 0 && (
                <div className="flex items-center justify-center px-6 py-12 text-sm text-gray-500">
                  Nenhuma transação cadastrada
                </div>
              )}
            </div>
            <div className="flex items-center justify-center border-t border-gray-200 py-5">
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white rounded-lg h-10 px-6 text-sm font-medium">
                    <img src={plusIcon} alt="" className="h-5 w-5 filter-white" />
                    Nova transação
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-xl">
                  <DialogHeader>
                    <DialogTitle>Nova transação</DialogTitle>
                    <DialogDescription>
                      Registre sua despesa ou receita
                    </DialogDescription>
                  </DialogHeader>
                  <Tabs
                    defaultValue="expense"
                    className="mt-2"
                    onValueChange={(value) => form.setValue("type", value as "income" | "expense")}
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
                      <Label htmlFor="description">Descrição</Label>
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
                        <Label htmlFor="date">Data</Label>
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
                              <img src={calendarIcon} alt="" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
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
                        <Label htmlFor="amount">Valor</Label>
                        <Input
                          id="amount"
                          placeholder="0,00"
                          value={form.watch("amount")}
                          onChange={(event) =>
                            form.setValue("amount", formatCurrencyInput(event.target.value), {
                              shouldValidate: true,
                            })
                          }
                        />
                        {form.formState.errors.amount && (
                          <p className="text-xs text-red-500">
                            {form.formState.errors.amount.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Categoria</Label>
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
                        onClick={form.handleSubmit(handleCreateTransaction)}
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
              <img src={chevronRightIcon} alt="" className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="p-6 space-y-5">
            {categorySummary.map((category: any) => (
              <div key={category.label} className="flex items-center gap-1">
                <TagPill label={category.label} color={category.color} />
                <span className="flex-1 text-right text-sm text-gray-500">{category.items}</span>
                <span className="w-[88px] text-right text-sm font-semibold text-gray-800">
                  {category.total}
                </span>
              </div>
            ))}
            {categorySummary.length === 0 && (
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
