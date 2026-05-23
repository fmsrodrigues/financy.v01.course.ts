import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation, useQuery, useApolloClient } from "@apollo/client/react"
import { toast } from "sonner"
import { 
  Plus, 
  Trash2, 
  SquarePen, 
  Tag as TagIcon,
  Activity,
  User,
  Mail,
  LogOut
} from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TagPill, iconMap } from "@/components/TagPill"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { CREATE_CATEGORY, DELETE_CATEGORY, LIST_CATEGORIES, UPDATE_CATEGORY, LIST_TRANSACTIONS } from "@/lib/graphql/queries"
import { categorySchema } from "@/lib/forms"
import { cn } from "@/lib/utils"

import statsIcon from "@/assets/arrow-up-down.svg"

const iconOptions = Object.entries(iconMap).map(([key, Icon]) => ({
  key,
  Icon
})).filter(o => o.key !== 'tag') // Exclude 'tag' as it was just a fallback

const colorOptions = [
  { key: "green", preview: "bg-green-base" },
  { key: "blue", preview: "bg-blue-base" },
  { key: "purple", preview: "bg-purple-base" },
  { key: "pink", preview: "bg-pink-base" },
  { key: "red", preview: "bg-red-base" },
  { key: "orange", preview: "bg-orange-base" },
  { key: "yellow", preview: "bg-yellow-dark" },
]

export function Categories() {
  const client = useApolloClient()
  const { data, loading: categoriesLoading } = useQuery(LIST_CATEGORIES, {
    fetchPolicy: "cache-and-network"
  })
  const { data: transactionsData, loading: transactionsLoading } = useQuery(LIST_TRANSACTIONS, {
    variables: { page: 1, pageSize: 1000 },
    fetchPolicy: "cache-and-network"
  })
  
  const [createCategory, { loading: isCreating }] = useMutation(CREATE_CATEGORY, {
    refetchQueries: [{ query: LIST_CATEGORIES }, { query: LIST_TRANSACTIONS, variables: { page: 1, pageSize: 1000 } }],
    awaitRefetchQueries: true,
  })

  const [deleteCategory, { loading: isDeleting }] = useMutation(DELETE_CATEGORY, {
    onCompleted: () => {
      // Refetch all transaction queries (including paginated ones on other pages)
      client.refetchQueries({ include: [LIST_TRANSACTIONS] })
    },
    refetchQueries: [{ query: LIST_CATEGORIES }],
    awaitRefetchQueries: true,
  })

  const [updateCategory, { loading: isUpdating }] = useMutation(UPDATE_CATEGORY, {
    refetchQueries: [{ query: LIST_CATEGORIES }, { query: LIST_TRANSACTIONS, variables: { page: 1, pageSize: 1000 } }],
    awaitRefetchQueries: true,
  })

  const [deletingId, setDeletingId] = useState<string | null>(null)
  const isLoading = categoriesLoading || transactionsLoading

  const form = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", color: "green", icon: "briefcase-business" },
  })

  const [editId, setEditId] = useState<string | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  
  const editForm = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", color: "", icon: "" },
  })

  const transactions = transactionsData?.listTransactions?.items ?? []
  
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
            Icon: iconMap[category.icon] || TagIcon,
            iconKey: category.icon,
            count: count === 1 ? "1 item" : count + " itens",
            countNum: count
          }
        }
      )
    : []

  const topCategory = [...categories].sort((a, b) => b.countNum - a.countNum)[0]

  const summaryCards = [
    {
      icon: TagIcon,
      label: "Total de categorias",
      value: String(categories.length),
      iconColor: "text-green-base"
    },
    {
      icon: Activity,
      label: "Total de transações",
      value: String(transactions.length),
      iconColor: "text-purple-600"
    },
    {
      icon: topCategory?.Icon ?? TagIcon,
      label: "Categoria mais utilizada",
      value: topCategory?.title ?? "-",
      iconColor: topCategory ? "text-" + topCategory.color + "-base" : "text-gray-400"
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
      form.reset({ name: "", description: "", color: "green", icon: "briefcase-business" })
      setIsCreateOpen(false)
    } catch (error) {
      toast.error("Falha ao criar categoria")
    }
  }

  const handleDeleteCategory = async (id: string) => {
    try {
      setDeletingId(id)
      await deleteCategory({ variables: { id } })
      toast.success("Categoria removida")
    } catch {
      toast.error("Falha ao remover categoria")
    } finally {
      setDeletingId(null)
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
            <Button className="gap-2 bg-[#1f6f43] hover:bg-[#1f6f43]/90 h-11 px-6 rounded-lg font-medium text-white">
              <Plus className="h-5 w-5" />
              Nova categoria
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md p-8 [&>button]:border [&>button]:border-gray-200 [&>button]:rounded-md [&>button]:p-1 [&>button]:right-6 [&>button]:top-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Nova categoria</DialogTitle>
              <DialogDescription className="text-gray-500">
                Organize suas transações com categorias
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 mt-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="font-semibold text-gray-700">Título</Label>
                <Input id="title" placeholder="Ex. Alimentação" {...form.register("name")} />
                {form.formState.errors.name && (
                  <p className="text-xs text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="description" className="font-semibold text-gray-700">Descrição</Label>
                <Input id="description" placeholder="Descrição da categoria" {...form.register("description")} />
              </div>
              <div className="space-y-2">
                <Label className="font-semibold text-gray-700">Ícone</Label>
                <div className="grid grid-cols-8 gap-2">
                      {iconOptions.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-md border transition-all",
                        form.watch("icon") === item.key
                          ? "border-[#1f6f43] bg-green-light/20 ring-1 ring-[#1f6f43]"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                          onClick={() => form.setValue("icon", item.key, { shouldValidate: true })}
                        >
                          <item.Icon className="h-5 w-5" />
                        </button>
                      ))}
                </div>
                {form.formState.errors.icon && (
                  <p className="text-xs text-red-500">{form.formState.errors.icon.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="font-semibold text-gray-700">Cor</Label>
                <div className="flex gap-2 w-full">
                  {colorOptions.map((color) => (
                    <button
                      key={color.key}
                      type="button"
                      className={cn(
                        "h-10 flex-1 rounded-md border transition-all flex items-center justify-center bg-white p-1",
                        form.watch("color") === color.key
                          ? "border-green-500 border-2"
                          : "border-gray-200"
                      )}
                      onClick={() => form.setValue("color", color.key, { shouldValidate: true })}
                    >
                      <div className={cn("w-full h-full rounded-sm", color.preview)} />
                    </button>
                  ))}
                </div>
                {form.formState.errors.color && (
                  <p className="text-xs text-red-500">{form.formState.errors.color.message}</p>
                )}
              </div>
              <div className="pt-2">
                <Button 
                  className="w-full h-12 bg-[#1f6f43] hover:bg-[#1f6f43]/90 font-bold text-white rounded-xl text-base" 
                  onClick={form.handleSubmit(handleCreateCategory)}
                  loading={isCreating}
                >
                  Salvar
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
              <div className="flex h-12 w-12 items-center justify-center">
                {isLoading && categories.length === 0 ? <Skeleton className="h-6 w-6 rounded-full" /> : <card.icon className={cn("h-6 w-6", card.iconColor)} />}
              </div>
              <div>
                <div className="text-[28px] font-bold text-gray-800 leading-tight">
                  {isLoading && categories.length === 0 ? <Skeleton className="h-9 w-12" /> : card.value}
                </div>
                <div className="text-[12px] font-medium uppercase tracking-[0.6px] text-gray-500 mt-1">
                  {card.label}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {isLoading && categories.length === 0 ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border-gray-200 rounded-[12px] overflow-clip bg-white">
              <CardContent className="p-[25px] space-y-6">
                <div className="items-start flex justify-between">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="flex gap-2">
                    <Skeleton className="h-9 w-9 rounded-md" />
                    <Skeleton className="h-9 w-9 rounded-md" />
                  </div>
                </div>
                <div>
                  <Skeleton className="h-7 w-3/4" />
                  <Skeleton className="h-4 w-full mt-2" />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <Skeleton className="h-7 w-20 rounded-full" />
                  <Skeleton className="h-4 w-12" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          categories.map((category) => (
            <Card key={category.id} className="border-gray-200 rounded-[12px] overflow-clip bg-white group transition-all hover:border-[#1f6f43]/30">
              <CardContent className="p-[25px] space-y-6">
                <div className="items-start flex justify-between">
                  <div className={cn("flex h-12 w-12 items-center justify-center rounded-lg", "bg-" + category.color + "-light")}>
                    <category.Icon className={cn("h-6 w-6", "text-" + category.color + "-dark")} />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 border-gray-200 bg-white hover:bg-red-50 hover:border-red-200 transition-colors group"
                      onClick={() => category.id && handleDeleteCategory(category.id)}
                      loading={deletingId === category.id}
                    >
                      {deletingId !== category.id && <Trash2 className="h-4 w-4 text-red-base" />}
                    </Button>
                    <Dialog open={editId === category.id} onOpenChange={(open) => !open && setEditId(null)}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-9 w-9 border-gray-200 bg-white hover:bg-blue-50 hover:border-blue-200 transition-colors"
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
                          <SquarePen className="h-4 w-4 text-gray-600" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md p-8 [&>button]:border [&>button]:border-gray-200 [&>button]:rounded-md [&>button]:p-1 [&>button]:right-6 [&>button]:top-6">
                        <DialogHeader>
                          <DialogTitle className="text-xl font-bold">Editar categoria</DialogTitle>
                          <DialogDescription className="text-gray-500">Atualize os dados da categoria</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-6 mt-4">
                          <div className="space-y-2">
                            <Label className="font-semibold text-gray-700">Nome</Label>
                            <Input {...editForm.register("name")} />
                            {editForm.formState.errors.name && (
                              <p className="text-xs text-red-500">{editForm.formState.errors.name.message}</p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="font-semibold text-gray-700">Descrição</Label>
                            <Input placeholder="Descrição da categoria" {...editForm.register("description")} />
                          </div>
                          <div className="space-y-2">
                            <Label className="font-semibold text-gray-700">Ícone</Label>
                            <div className="grid grid-cols-8 gap-2">
                              {iconOptions.map((item) => (
                                <button
                                  key={item.key}
                                  type="button"
                                  className={cn(
                                    "flex h-10 w-10 items-center justify-center rounded-md border transition-all",
                                    editForm.watch("icon") === item.key
                                      ? "border-[#1f6f43] bg-green-light/20 ring-1 ring-[#1f6f43]"
                                      : "border-gray-200 hover:border-gray-300"
                                  )}
                                  onClick={() => editForm.setValue("icon", item.key, { shouldValidate: true })}
                                >
                                  <item.Icon className="h-4 w-4" />
                                </button>
                              ))}
                            </div>
                            {editForm.formState.errors.icon && (
                              <p className="text-xs text-red-500">{editForm.formState.errors.icon.message}</p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="font-semibold text-gray-700">Cor</Label>
                            <div className="flex gap-2 w-full">
                              {colorOptions.map((color) => (
                                <button
                                  key={color.key}
                                  type="button"
                                  className={cn(
                                    "h-10 flex-1 rounded-md border transition-all flex items-center justify-center bg-white p-1",
                                    editForm.watch("color") === color.key
                                      ? "border-green-500 border-2"
                                      : "border-gray-200"
                                  )}
                                  onClick={() => editForm.setValue("color", color.key, { shouldValidate: true })}
                                >
                                  <div className={cn("w-full h-full rounded-sm", color.preview)} />
                                </button>
                              ))}
                            </div>
                            {editForm.formState.errors.color && (
                              <p className="text-xs text-red-500">{editForm.formState.errors.color.message}</p>
                            )}
                          </div>
                          <div className="pt-2">
                            <Button 
                              className="w-full h-12 bg-[#1f6f43] hover:bg-[#1f6f43]/90 font-bold text-white rounded-xl text-base" 
                              onClick={editForm.handleSubmit(handleUpdateCategory)}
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
          ))
        )}
        {categories.length === 0 && (
          <div className="col-span-full flex items-center justify-center py-20 text-sm text-gray-500">
            Nenhuma categoria cadastrada
          </div>
        )}
      </div>
    </div>
  )
}
