import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { transactionSchema } from "@/lib/forms"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar as CalendarIcon, ArrowDownCircle, ArrowUpCircle } from "lucide-react"
import { format } from "date-fns"
import { useState } from "react"
import { formatCurrencyInput, formatDateInput } from "@/lib/format"

export type TransactionFormValues = z.infer<typeof transactionSchema>

interface TransactionFormProps {
  initialValues?: Partial<TransactionFormValues>
  onSubmit: (values: TransactionFormValues) => void
  categories: Array<{ id: string; name: string }>
  isLoading?: boolean
}

export function TransactionForm({ initialValues, onSubmit, categories, isLoading }: TransactionFormProps) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      description: initialValues?.description || "",
      date: initialValues?.date || format(new Date(), "dd/MM/yy"),
      amount: initialValues?.amount || "",
      categoryId: initialValues?.categoryId || "",
      type: initialValues?.type || "expense",
    },
  })

  return (
    <div className="mt-6">
      <Tabs
        defaultValue={form.getValues("type")}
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

      <form className="space-y-6 mt-8" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <Label htmlFor="description" className="font-semibold text-gray-700">Descrição</Label>
          <Input
            id="description"
            placeholder="Ex. Pagamento de Salário"
            {...form.register("description")}
          />
          {form.formState.errors.description && (
            <p className="text-xs text-red-500">{form.formState.errors.description.message}</p>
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
                    value={form.watch("date")}
                    placeholder="DD/MM/AA"
                    autoComplete="off"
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
                  selected={
                    form.watch("date")
                      ? new Date(form.watch("date").split("/").reverse().join("-"))
                      : undefined
                  }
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
              <p className="text-xs text-red-500">{form.formState.errors.date.message}</p>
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
              <p className="text-xs text-red-500">{form.formState.errors.amount.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="font-semibold text-gray-700">Categoria</Label>
          <Select 
            value={form.watch("categoryId")}
            onValueChange={(value) => form.setValue("categoryId", value, { shouldValidate: true })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.categoryId && (
            <p className="text-xs text-red-500">{form.formState.errors.categoryId.message}</p>
          )}
        </div>

        <div className="pt-2">
          <Button 
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-[#1f6f43] hover:bg-[#1f6f43]/90 text-white font-bold rounded-xl text-base" 
          >
            {isLoading ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </form>
    </div>
  )
}
