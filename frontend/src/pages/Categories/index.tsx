import tagIcon from "@/assets/tag.svg"
import statsIcon from "@/assets/arrow-up-down.svg"
import utensilsIcon from "@/assets/utensils.svg"
import editIcon from "@/assets/square-pen.svg"
import trashIcon from "@/assets/trash.svg"
import marketIcon from "@/assets/shopping-cart.svg"
import piggyIcon from "@/assets/piggy-bank.svg"
import ticketIcon from "@/assets/ticket.svg"
import heartIcon from "@/assets/heart-pulse.svg"
import carIcon from "@/assets/car-front.svg"
import houseIcon from "@/assets/house.svg"
import plusIcon from "@/assets/plus.svg"
import briefcaseIcon from "@/assets/briefcase-business.svg"
import bookIcon from "@/assets/book-open.svg"
import baggageIcon from "@/assets/baggage-claim.svg"
import dumbbellIcon from "@/assets/dumbbell.svg"
import giftIcon from "@/assets/gift.svg"
import mailboxIcon from "@/assets/mailbox.svg"
import pawIcon from "@/assets/paw-print.svg"
import toolIcon from "@/assets/tool-case.svg"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TagPill } from "@/components/TagPill"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMutation, useQuery } from "@apollo/client/react"
import { CREATE_CATEGORY, DELETE_CATEGORY, LIST_CATEGORIES, UPDATE_CATEGORY, LIST_TRANSACTIONS } from "@/lib/graphql/queries"
import { toast } from "sonner"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { categorySchema } from "@/lib/forms"
import { z } from "zod"
import { cn } from "@/lib/utils"

const summaryCardConfig = [
  {
    icon: tagIcon,
    label: "Total de categorias",
  },
  {
    icon: statsIcon,
    label: "Total de transações",
  },
  {
    icon: utensilsIcon,
    label: "Categoria mais utilizada",
  },
]

const iconMap: Record<string, string> = {
  utensils: utensilsIcon,
  "car-front": carIcon,
  "heart-pulse": heartIcon,
  "piggy-bank": piggyIcon,
  "shopping-cart": marketIcon,
  ticket: ticketIcon,
  house: houseIcon,
  tag: tagIcon,
  "briefcase-business": briefcaseIcon,
  "book-open": bookIcon,
  "baggage-claim": baggageIcon,
  dumbbell: dumbbellIcon,
  gift: giftIcon,
  mailbox: mailboxIcon,
  "paw-print": pawIcon,
  "tool-case": toolIcon,
}

const iconOptions = [
  { key: "utensils", icon: utensilsIcon },
  { key: "car-front", icon: carIcon },
  { key: "heart-pulse", icon: heartIcon },
  { key: "piggy-bank", icon: piggyIcon },
  { key: "shopping-cart", icon: marketIcon },
  { key: "ticket", icon: ticketIcon },
  { key: "house", icon: houseIcon },
  { key: "tag", icon: tagIcon },
  { key: "briefcase-business", icon: briefcaseIcon },
  { key: "book-open", icon: bookIcon },
  { key: "baggage-claim", icon: baggageIcon },
  { key: "dumbbell", icon: dumbbellIcon },
  { key: "gift", icon: giftIcon },
  { key: "mailbox", icon: mailboxIcon },
  { key: "paw-print", icon: pawIcon },
  { key: "tool-case", icon: toolIcon },
]

const colorOptions = [
  { key: "blue", preview: "bg-[#2563EB]" },
  { key: "purple", preview: "bg-[#9333EA]" },
  { key: "pink", preview: "bg-[#DB2777]" },
  { key: "red", preview: "bg-[#DC2626]" },
  { key: "orange", preview: "bg-[#EA580C]" },
  { key: "yellow", preview: "bg-[#EAB308]" },
  { key: "green", preview: "bg-[#16A34A]" },
  { key: "gray", preview: "bg-[#6B7280]" },
]

export function Categories() {
  const { data } = useQuery(LIST_CATEGORIES)
  const { data: transactionsData } = useQuery(LIST_TRANSACTIONS)
  const [createCategory] = useMutation(CREATE_CATEGORY, {
    refetchQueries: [{ query: LIST_CATEGORIES }],
    awaitRefetchQueries: true,
  })
  const [deleteCategory] = useMutation(DELETE_CATEGORY, {
    refetchQueries: [{ query: LIST_CATEGORIES }],
    awaitRefetchQueries: true,
  })
  const [updateCategory] = useMutation(UPDATE_CATEGORY, {
    refetchQueries: [{ query: LIST_CATEGORIES }],
    awaitRefetchQueries: true,
  })
  const form = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", color: "blue", icon: "tag" },
  })

  const [editId, setEditId] = useState<string | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const editForm = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", color: "", icon: "" },
  })

  const transactions = transactionsData?.listTransactions ?? []
  
  const categories = data?.listCategories?.length
    ? data.listCategories.map(
        (category: {
          id: string
          name: string
          description?: string
          color: string
          icon: string
        }) => {
          const count = transactions.filter((t: any) => t.category?.id === category.id).length
          return {
            id: category.id,
            title: category.name,
            description: category.description || "Sem descrição",
            tag: category.name,
            color: category.color,
            icon: iconMap[category.icon] ?? tagIcon,
            iconKey: category.icon,
            count: \`\${count} itens\`,
            countNum: count
          }
        }
      )
    : []

  const topCategory = [...categories].sort((a, b) => b.countNum - a.countNum)[0]

  const summaryCards = [
    {
      icon: summaryCardConfig[0].icon,
      label: summaryCardConfig[0].label,
      value: String(categories.length),
    },
    {
      icon: summaryCardConfig[1].icon,
      label: summaryCardConfig[1].label,
      value: String(transactions.length),
    },
    {
      icon: topCategory?.icon ?? summaryCardConfig[2].icon,
      label: summaryCardConfig[2].label,
      value: topCategory?.title ?? "-",
    },
  ]

  const handleCreateCategory = async (values: z.infer<typeof categorySchema>) => {
    try {
      await createCategory({
        variables: {
          data: {
            name: values.name,
            description: values.description || undefined,
            color: values.color,
            icon: values.icon,
          },
        },
      })
      toast.success("Categoria criada com sucesso")
      form.reset({ name: "", description: "", color: "blue", icon: "tag" })
      setIsCreateOpen(false)
    } catch (error) {
      toast.error("Falha ao criar categoria")
    }
  }

  const handleDeleteCategory = async (id: string) => {
    try {
      await deleteCategory({ variables: { id } })
      toast.success("Categoria removida")
    } catch {
      toast.error("Falha ao remover categoria")
    }
  }

  const handleUpdateCategory = async (values: z.infer<typeof categorySchema>) => {
    if (!editId) return
    try {
      await updateCategory({
        variables: {
          id: editId,
          data: {
            name: values.name,
            description: values.description,
            color: values.color,
            icon: values.icon,
          },
        },
      })
      toast.success("Categoria atualizada")
      setEditId(null)
      editForm.reset()
    } catch {
      toast.error("Falha ao atualizar categoria")
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-gray-800">Categorias</h1>
          <p className="text-sm text-gray-500">
            Organize suas transações por categorias
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-[#1f6f43] hover:bg-[#1f6f43]/90 h-11 px-6 rounded-lg">
              <img src={plusIcon} alt="" className="h-5 w-5" />
              Nova categoria
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Nova categoria</DialogTitle>
              <DialogDescription>
                Organize suas transações com categorias
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título</Label>
                <Input id="title" placeholder="Ex. Alimentação" {...form.register("name")} />
                {form.formState.errors.name && (
                  <p className="text-xs text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Input id="description" placeholder="Ex. Despesas com restaurantes e delivery" {...form.register("description")} />
                <p className="text-xs text-gray-400">Opcional</p>
              </div>
              <div className="space-y-2">
                <Label>Ícone</Label>
                <div className="grid grid-cols-8 gap-2">
                      {iconOptions.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-md border",
                        form.watch("icon") === item.key
                          ? "border-[#1f6f43] bg-green-light/20"
                          : "border-gray-200"
                      )}
                          onClick={() => form.setValue("icon", item.key, { shouldValidate: true })}
                        >
                          <img src={item.icon} alt="" className="h-5 w-5" />
                        </button>
                      ))}
                </div>
                {form.formState.errors.icon && (
                  <p className="text-xs text-red-500">{form.formState.errors.icon.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Cor</Label>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color.key}
                      type="button"
                      className={cn(
                        "h-8 w-8 rounded-md border",
                        form.watch("color") === color.key
                          ? "border-[#1f6f43] ring-2 ring-[#1f6f43]/20"
                          : "border-transparent",
                        color.preview
                      )}
                      onClick={() => form.setValue("color", color.key, { shouldValidate: true })}
                    />
                  ))}
                </div>
                {form.formState.errors.color && (
                  <p className="text-xs text-red-500">{form.formState.errors.color.message}</p>
                )}
              </div>
              <div className="flex gap-3 pt-2">
                <Button 
                  variant="outline" 
                  className="flex-1 h-11 border-gray-200 text-gray-600"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  className="flex-1 h-11 bg-[#1f6f43] hover:bg-[#1f6f43]/90" 
                  onClick={form.handleSubmit(handleCreateCategory)}
                >
                  Criar Categoria
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {summaryCards.map((card) => (
          <Card key={card.label} className="border-gray-200 rounded-[12px] overflow-clip">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <img src={card.icon} alt="" className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[28px] font-bold text-gray-800 leading-tight">
                  {card.value}
                </div>
                <div className="text-[12px] font-medium uppercase tracking-[0.6px] text-gray-500">
                  {card.label}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Card key={category.id} className="border-gray-200 rounded-[12px] overflow-clip bg-white group transition-all hover:border-[#1f6f43]/30">
            <CardContent className="p-[25px] space-y-6">
              <div className="flex items-start justify-between">
                <div className={cn("flex h-12 w-12 items-center justify-center rounded-lg", \`bg-\${category.color}-light\`)}>
                  <img src={category.icon} alt="" className="h-6 w-6" />
                </div>
                <div className="flex gap-2">
                  <Dialog open={editId === category.id} onOpenChange={(open) => !open && setEditId(null)}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 border-gray-200 hover:bg-blue-50 hover:border-blue-200"
                      onClick={() => {
                        setEditId(category.id)
                        editForm.reset({
                          name: category.title,
                          description: category.description,
                          color: category.color,
                          icon: category.iconKey,
                        })
                      }}
                    >
                      <img src={editIcon} alt="" className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                    <DialogContent className="max-w-xl">
                      <DialogHeader>
                        <DialogTitle>Editar categoria</DialogTitle>
                        <DialogDescription>Atualize os dados da categoria</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Nome</Label>
                          <Input {...editForm.register("name")} />
                          {editForm.formState.errors.name && (
                            <p className="text-xs text-red-500">{editForm.formState.errors.name.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label>Descrição</Label>
                          <Input {...editForm.register("description")} />
                          <p className="text-xs text-gray-400">Opcional</p>
                        </div>
                        <div className="space-y-2">
                          <Label>Ícone</Label>
                          <div className="grid grid-cols-8 gap-2">
                            {iconOptions.map((item) => (
                              <button
                                key={item.key}
                                type="button"
                                className={cn(
                                  "flex h-10 w-10 items-center justify-center rounded-md border",
                                  editForm.watch("icon") === item.key
                                    ? "border-[#1f6f43] bg-green-light/20"
                                    : "border-gray-200"
                                )}
                                onClick={() => editForm.setValue("icon", item.key, { shouldValidate: true })}
                              >
                                <img src={item.icon} alt="" className="h-4 w-4" />
                              </button>
                            ))}
                          </div>
                          {editForm.formState.errors.icon && (
                            <p className="text-xs text-red-500">{editForm.formState.errors.icon.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label>Cor</Label>
                          <div className="flex flex-wrap gap-2">
                            {colorOptions.map((color) => (
                              <button
                                key={color.key}
                                type="button"
                                className={cn(
                                  "h-8 w-8 rounded-md border",
                                  editForm.watch("color") === color.key
                                    ? "border-[#1f6f43] ring-2 ring-[#1f6f43]/20"
                                    : "border-transparent",
                                  color.preview
                                )}
                                onClick={() => editForm.setValue("color", color.key, { shouldValidate: true })}
                              />
                            ))}
                          </div>
                          {editForm.formState.errors.color && (
                            <p className="text-xs text-red-500">{editForm.formState.errors.color.message}</p>
                          )}
                        </div>
                        <div className="flex gap-3 pt-2">
                          <Button 
                            variant="outline" 
                            className="flex-1 h-11 border-gray-200 text-gray-600"
                            onClick={() => setEditId(null)}
                          >
                            Cancelar
                          </Button>
                          <Button 
                            className="flex-1 h-11 bg-[#1f6f43] hover:bg-[#1f6f43]/90" 
                            onClick={editForm.handleSubmit(handleUpdateCategory)}
                          >
                            Salvar Alterações
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9 border-gray-200 hover:bg-red-50 hover:border-red-200"
                    onClick={() => category.id && handleDeleteCategory(category.id)}
                  >
                    <img src={trashIcon} alt="" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="min-h-[4.5rem]">
                <div className="text-xl font-bold text-gray-800">
                  {category.title}
                </div>
                <div className="text-sm text-gray-500 mt-1 line-clamp-2">{category.description}</div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <TagPill label={category.tag} color={category.color} />
                <span className="text-sm font-medium text-gray-500">{category.count}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {categories.length === 0 && (
          <div className="col-span-full flex items-center justify-center py-20 text-sm text-gray-500">
            Nenhuma categoria cadastrada
          </div>
        )}
      </div>
    </div>
  )
}
