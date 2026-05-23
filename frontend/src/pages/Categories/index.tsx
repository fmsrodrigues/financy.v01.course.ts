import { useState } from "react"
import { useQuery } from "@apollo/client/react"
import { 
  Plus, 
  Trash2, 
  SquarePen, 
  Tag as TagIcon,
  Activity,
} from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { iconMap } from "@/components/TagPill"
import { Skeleton } from "@/components/ui/skeleton"

import { LIST_TRANSACTIONS } from "@/lib/graphql/queries"
import { cn } from "@/lib/utils"
import { CategoryModal } from "@/components/Modals/CategoryModal"
import type { CategoryFormValues } from "@/components/Forms/CategoryForm"
import { useCategories } from "@/hooks/useCategories"

export function Categories() {
  const { 
    categories: categoriesRaw, 
    loading: categoriesLoading,
    isCreating,
    isUpdating,
    createCategory,
    deleteCategory,
    updateCategory
  } = useCategories()

  const { data: transactionsData, loading: transactionsLoading } = useQuery<any>(LIST_TRANSACTIONS, {
    variables: { page: 1, pageSize: 1000 },
    fetchPolicy: "cache-and-network"
  })
  
  const isLoading = categoriesLoading || transactionsLoading
  
  const [editId, setEditId] = useState<string | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  
  const transactions = transactionsData?.listTransactions?.items ?? []
  
  const categories = categoriesRaw.map(
    (category: any) => {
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

  const handleCreate = async (values: CategoryFormValues) => {
    const success = await createCategory(values)
    if (success) setIsCreateOpen(false)
  }

  const handleUpdate = async (values: CategoryFormValues) => {
    if (!editId) return
    const success = await updateCategory(editId, values)
    if (success) setEditId(null)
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
        
        <CategoryModal
          title="Nova categoria"
          description="Organize suas transações with categorias"
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          onSubmit={handleCreate}
          isLoading={isCreating}
        >
          <Button className="gap-2 bg-[#1f6f43] hover:bg-[#1f6f43]/90 h-11 px-6 rounded-lg font-medium text-white">
            <Plus className="h-5 w-5" />
            Nova categoria
          </Button>
        </CategoryModal>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {summaryCards.map((card) => (
          <Card key={card.label} className="border-gray-200 rounded-[12px] overflow-clip">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-12 w-12 items-center justify-center">
                {isLoading ? (
                  <Skeleton className="h-6 w-6 rounded-full" />
                ) : (
                  <card.icon className={cn("h-6 w-6", card.iconColor)} />
                )}
              </div>
              <div>
                <div className="text-[28px] font-bold text-gray-800 leading-tight">
                  {isLoading ? <Skeleton className="h-8 w-16" /> : card.value}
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
        {isLoading && categoriesRaw.length === 0 ? (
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
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full mt-2" />
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <Skeleton className="h-4 w-20" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : categories.map((category: any) => (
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
                    onClick={async () => {
                      if (category.id) {
                        setDeletingId(category.id)
                        await deleteCategory(category.id)
                        setDeletingId(null)
                      }
                    }}
                    loading={deletingId === category.id}
                  >
                    {deletingId !== category.id && <Trash2 className="h-4 w-4 text-red-base" />}
                  </Button>
                  
                  <CategoryModal
                    title="Editar categoria"
                    description="Atualize os dados da categoria"
                    open={editId === category.id}
                    onOpenChange={(open) => !open && setEditId(null)}
                    onSubmit={handleUpdate}
                    isLoading={isUpdating}
                    initialValues={{
                      name: category.title,
                      description: category.description === "Sem descrição" ? "" : category.description,
                      color: category.color,
                      icon: category.iconKey,
                    }}
                  >
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 border-gray-200 bg-white hover:bg-blue-50 hover:border-blue-200 transition-colors"
                      onClick={() => setEditId(category.id)}
                    >
                      <SquarePen className="h-4 w-4 text-gray-600" />
                    </Button>
                  </CategoryModal>
                </div>
              </div>
              <div className="min-h-[4.5rem]">
                <div className="text-xl font-bold text-gray-800">
                  {category.title}
                </div>
                <div className="text-sm text-gray-500 mt-1 line-clamp-2">{category.description}</div>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="text-sm font-medium text-gray-400 uppercase tracking-wider">{category.count}</div>
                <div className="flex -space-x-2">
                  {/* Empty space for potential future avatars or more info */}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
