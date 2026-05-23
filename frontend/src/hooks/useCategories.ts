import { useMutation, useQuery, useApolloClient } from "@apollo/client/react"
import { toast } from "sonner"
import { CREATE_CATEGORY, DELETE_CATEGORY, LIST_CATEGORIES, UPDATE_CATEGORY, LIST_TRANSACTIONS } from "@/lib/graphql/queries"
import type { CategoryFormValues } from "@/components/Forms/CategoryForm"

export function useCategories() {
  const client = useApolloClient()
  
  const { data, loading, error } = useQuery<any>(LIST_CATEGORIES, {
    fetchPolicy: "cache-and-network"
  })

  const [createMutation, { loading: isCreating }] = useMutation<any>(CREATE_CATEGORY, {
    refetchQueries: [{ query: LIST_CATEGORIES }, { query: LIST_TRANSACTIONS, variables: { page: 1, pageSize: 1000 } }],
    awaitRefetchQueries: true,
  })

  const [deleteMutation, { loading: isDeleting }] = useMutation<any>(DELETE_CATEGORY, {
    onCompleted: () => {
      client.refetchQueries({ include: [LIST_TRANSACTIONS] })
    },
    refetchQueries: [{ query: LIST_CATEGORIES }],
    awaitRefetchQueries: true,
  })

  const [updateMutation, { loading: isUpdating }] = useMutation<any>(UPDATE_CATEGORY, {
    refetchQueries: [{ query: LIST_CATEGORIES }, { query: LIST_TRANSACTIONS, variables: { page: 1, pageSize: 1000 } }],
    awaitRefetchQueries: true,
  })

  const createCategory = async (values: CategoryFormValues) => {
    try {
      await createMutation({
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
      return true
    } catch (error) {
      toast.error("Falha ao criar categoria")
      return false
    }
  }

  const deleteCategory = async (id: string) => {
    try {
      await deleteMutation({ variables: { id } })
      toast.success("Categoria removida")
      return true
    } catch {
      toast.error("Falha ao remover categoria")
      return false
    }
  }

  const updateCategory = async (id: string, values: CategoryFormValues) => {
    try {
      await updateMutation({
        variables: {
          id,
          data: {
            name: values.name,
            description: values.description,
            color: values.color,
            icon: values.icon,
          },
        },
      })
      toast.success("Categoria atualizada")
      return true
    } catch {
      toast.error("Falha ao atualizar categoria")
      return false
    }
  }

  return {
    categories: data?.listCategories ?? [],
    loading,
    error,
    isCreating,
    isDeleting,
    isUpdating,
    createCategory,
    deleteCategory,
    updateCategory
  }
}
