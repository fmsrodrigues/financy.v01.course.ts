import { useState } from "react"
import { NavLink } from "react-router-dom"
import logo from "@/assets/Logo.svg"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuthStore } from "@/stores/auth"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { useMutation, useQuery } from "@apollo/client/react"
import { CREATE_TRANSACTION, LIST_CATEGORIES, LIST_TRANSACTIONS } from "@/lib/graphql/queries"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { transactionSchema } from "@/lib/forms"
import { z } from "zod"
import { toast } from "sonner"
import { formatCurrencyInput, formatDateInput, parseCurrency, parseDateInput } from "@/lib/format"
import plusIcon from "@/assets/plus.svg"
import expenseIcon from "@/assets/circle-arrow-down.svg"
import incomeIcon from "@/assets/circle-arrow-up.svg"
import calendarIcon from "@/assets/chevron-down.svg"

export function Header() {
  const { user } = useAuthStore()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  const { data: categoriesData } = useQuery(LIST_CATEGORIES)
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
      form.reset()
      setIsCreateOpen(false)
    } catch (error) {
      toast.error("Falha ao criar transação")
    }
  }

  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-[1280px] px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <NavLink to="/">
            <img src={logo} alt="Financy" className="h-6" />
          </NavLink>
          
          <nav className="flex items-center gap-8 text-sm">
            <NavLink
              to="/"
              className={({ isActive }) =>
                isActive ? "text-[#1f6f43] font-semibold" : "text-gray-600 font-medium"
              }
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/transactions"
              className={({ isActive }) =>
                isActive ? "text-[#1f6f43] font-semibold" : "text-gray-600 font-medium"
              }
            >
              Transações
            </NavLink>
            <NavLink
              to="/categories"
              className={({ isActive }) =>
                isActive ? "text-[#1f6f43] font-semibold" : "text-gray-600 font-medium"
              }
            >
              Categorias
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-6">
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-[#1f6f43] hover:bg-[#1f6f43]/90 h-10 px-4 rounded-lg text-sm font-medium">
                <img src={plusIcon} alt="" className="h-4 w-4" />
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
                    className="flex-1 h-11 border-gray-200 text-gray-600"
                    onClick={() => setIsCreateOpen(false)}
                    type="button"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    className="flex-1 h-11 bg-[#1f6f43] hover:bg-[#1f6f43]/90" 
                    onClick={form.handleSubmit(handleCreateTransaction)}
                  >
                    Salvar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <NavLink to="/profile" className="flex items-center">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-gray-300 text-gray-800 text-sm font-medium">
                {user?.name?.slice(0, 2).toUpperCase() ?? "CT"}
              </AvatarFallback>
            </Avatar>
          </NavLink>
        </div>
      </div>
    </header>
  )
}
