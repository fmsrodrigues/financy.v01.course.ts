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
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TagPill } from "@/components/TagPill"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMutation, useQuery } from "@apollo/client/react"
import { CREATE_CATEGORY, DELETE_CATEGORY, LIST_CATEGORIES, UPDATE_CATEGORY } from "@/lib/graphql/queries"
import { toast } from "sonner"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { categorySchema } from "@/lib/forms"
import { z } from "zod"

const summaryCardConfig = [
  {
    icon: tagIcon,
    label: "Total de categorias",
  },
  {
    icon: statsIcon,
    label: "Total de transacoes",
  },
  {
    icon: utensilsIcon,
    label: "Categoria mais utilizada",
  },
]

// Mocked category cards removed; categories render only from API.

const iconMap: Record<string, string> = {
  utensils: utensilsIcon,
  "car-front": carIcon,
  "heart-pulse": heartIcon,
  "piggy-bank": piggyIcon,
  "shopping-cart": marketIcon,
  ticket: ticketIcon,
  house: houseIcon,
  tag: tagIcon,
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
]

const colorOptions = [
  {
    key: "blue",
    value: "bg-[hsl(var(--blue-light))] text-[hsl(var(--blue-dark))]",
    preview: "bg-[hsl(var(--blue-base))]",
  },
  {
    key: "purple",
    value: "bg-[hsl(var(--purple-light))] text-[hsl(var(--purple-dark))]",
    preview: "bg-[hsl(var(--purple-base))]",
  },
  {
    key: "pink",
    value: "bg-[hsl(var(--pink-light))] text-[hsl(var(--pink-dark))]",
    preview: "bg-[hsl(var(--pink-base))]",
  },
  {
    key: "red",
    value: "bg-[hsl(var(--red-light))] text-[hsl(var(--red-dark))]",
    preview: "bg-[hsl(var(--red-base))]",
  },
  {
    key: "orange",
    value: "bg-[hsl(var(--orange-light))] text-[hsl(var(--orange-dark))]",
    preview: "bg-[hsl(var(--orange-base))]",
  },
  {
    key: "yellow",
    value: "bg-[hsl(var(--yellow-light))] text-[hsl(var(--yellow-dark))]",
    preview: "bg-[hsl(var(--yellow-base))]",
  },
  {
    key: "green",
    value: "bg-[hsl(var(--green-light))] text-[hsl(var(--green-dark))]",
    preview: "bg-[hsl(var(--green-base))]",
  },
  {
    key: "gray",
    value: "bg-[hsl(var(--gray-200))] text-[hsl(var(--gray-600))]",
    preview: "bg-[hsl(var(--gray-500))]",
  },
]

export function Categories() {
  const { data } = useQuery(LIST_CATEGORIES)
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
    defaultValues: { name: "", description: "", color: "", icon: "" },
  })

  const [editId, setEditId] = useState<string | null>(null)
  const editForm = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", color: "", icon: "" },
  })

  const categoriesData = data?.listCategories?.length
    ? data.listCategories.map(
        (category: {
          id: string
          name: string
          description?: string
          color: string
          icon: string
        }) => ({
          id: category.id,
          title: category.name,
          description: category.description || "",
          tag: category.name,
          color: category.color,
          icon: iconMap[category.icon] ?? tagIcon,
          iconKey: category.icon,
          count: "0 itens",
        })
      )
    : []

  const summaryCards = [
    {
      icon: summaryCardConfig[0].icon,
      label: summaryCardConfig[0].label,
      value: String(categoriesData.length),
    },
    {
      icon: summaryCardConfig[1].icon,
      label: summaryCardConfig[1].label,
      value: "0",
    },
    {
      icon: summaryCardConfig[2].icon,
      label: summaryCardConfig[2].label,
      value: categoriesData[0]?.title ?? "-",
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
      form.reset({ name: "", description: "", color: "", icon: "" })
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Categorias</h1>
          <p className="text-sm text-gray-500">
            Organize suas transacoes por categorias
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <img src={plusIcon} alt="" className="h-4 w-4" />
              Nova categoria
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Nova categoria</DialogTitle>
              <DialogDescription>
                Organize suas transacoes com categorias
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Titulo</Label>
                <Input id="title" placeholder="Ex. Alimentacao" {...form.register("name")} />
                {form.formState.errors.name && (
                  <p className="text-xs text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descricao</Label>
                <Input id="description" placeholder="Descricao da categoria" {...form.register("description")} />
                <p className="text-xs text-gray-400">Opcional</p>
              </div>
              <div className="space-y-2">
                <Label>Icone</Label>
                <Input type="hidden" {...form.register("icon")} />
                <div className="grid grid-cols-8 gap-2">
                      {iconOptions.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                      className={
                        form.watch("icon") === item.key
                          ? "flex h-10 w-10 items-center justify-center rounded-md border border-gray-900"
                          : "flex h-10 w-10 items-center justify-center rounded-md border border-gray-200"
                      }
                          onClick={() => form.setValue("icon", item.key, { shouldValidate: true })}
                        >
                          <img src={item.icon} alt="" className="h-4 w-4" />
                        </button>
                      ))}
                </div>
                {form.formState.errors.icon && (
                  <p className="text-xs text-red-500">{form.formState.errors.icon.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Cor</Label>
                <Input type="hidden" {...form.register("color")} />
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color.key}
                      type="button"
                      className={
                        form.watch("color") === color.value
                          ? `h-8 w-8 rounded-md border border-gray-900 ${color.preview}`
                          : `h-8 w-8 rounded-md border border-gray-200 ${color.preview}`
                      }
                      onClick={() => form.setValue("color", color.value, { shouldValidate: true })}
                    />
                  ))}
                </div>
                {form.formState.errors.color && (
                  <p className="text-xs text-red-500">{form.formState.errors.color.message}</p>
                )}
              </div>
              <Button className="w-full" onClick={form.handleSubmit(handleCreateCategory)}>
                Salvar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {summaryCards.map((card) => (
          <Card key={card.label} className="border-gray-200">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                <img src={card.icon} alt="" className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-semibold text-gray-900">
                  {card.value}
                </div>
                <div className="text-xs uppercase tracking-wide text-gray-500">
                  {card.label}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {categoriesData.map((category) => (
          <Card key={category.title} className="border-gray-200">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                  <img src={category.icon} alt="" className="h-5 w-5" />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => category.id && handleDeleteCategory(category.id)}
                  >
                    <img src={trashIcon} alt="" className="h-4 w-4" />
                  </Button>
                  <Dialog open={Boolean(editId)} onOpenChange={(open) => !open && setEditId(null)}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => {
                        setEditId(category.id ?? null)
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
                          <Label>Descricao</Label>
                          <Input {...editForm.register("description")} />
                          <p className="text-xs text-gray-400">Opcional</p>
                        </div>
                        <div className="space-y-2">
                          <Label>Icone</Label>
                          <Input type="hidden" {...editForm.register("icon")} />
                          <div className="grid grid-cols-8 gap-2">
                            {iconOptions.map((item) => (
                              <button
                                key={item.key}
                                type="button"
                                className={
                                  editForm.watch("icon") === item.key
                                    ? "flex h-10 w-10 items-center justify-center rounded-md border border-gray-900"
                                    : "flex h-10 w-10 items-center justify-center rounded-md border border-gray-200"
                                }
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
                          <Input type="hidden" {...editForm.register("color")} />
                          <div className="flex flex-wrap gap-2">
                            {colorOptions.map((color) => (
                              <button
                                key={color.key}
                                type="button"
                                className={
                                  editForm.watch("color") === color.value
                                    ? `h-8 w-8 rounded-md border border-gray-900 ${color.preview}`
                                    : `h-8 w-8 rounded-md border border-gray-200 ${color.preview}`
                                }
                                onClick={() => editForm.setValue("color", color.value, { shouldValidate: true })}
                              />
                            ))}
                          </div>
                          {editForm.formState.errors.color && (
                            <p className="text-xs text-red-500">{editForm.formState.errors.color.message}</p>
                          )}
                        </div>
                        <Button className="w-full" onClick={editForm.handleSubmit(handleUpdateCategory)}>
                          Salvar
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
              <div>
                <div className="text-lg font-semibold text-gray-900">
                  {category.title}
                </div>
                <div className="text-sm text-gray-500">{category.description}</div>
              </div>
              <div className="flex items-center justify-between">
                <TagPill label={category.tag} color={category.color} />
                <span className="text-sm text-gray-500">{category.count}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {categoriesData.length === 0 && (
          <div className="col-span-full flex items-center justify-center py-12 text-sm text-gray-500">
            Nenhuma categoria cadastrada
          </div>
        )}
      </div>
    </div>
  )
}
