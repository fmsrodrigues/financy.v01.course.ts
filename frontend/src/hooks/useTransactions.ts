import { useMutation, useQuery, useApolloClient } from "@apollo/client/react"
import { toast } from "sonner"
import { 
  CREATE_TRANSACTION, 
  DELETE_TRANSACTION, 
  LIST_CATEGORIES, 
  LIST_TRANSACTIONS, 
  UPDATE_TRANSACTION 
} from "@/lib/graphql/queries"
import { parseCurrency, parseDateInput } from "@/lib/format"
import type { TransactionFormValues } from "@/components/Forms/TransactionForm"

interface UseTransactionsOptions {
  page?: number
  pageSize?: number
  filters?: {
    search?: string
    type?: "INCOME" | "EXPENSE"
    categoryId?: string
    period?: string
  }
}

export function useTransactions(options: UseTransactionsOptions = {}) {
  const { page = 1, pageSize = 10, filters = {} } = options
  const client = useApolloClient()

  const { data, loading, error } = useQuery<any>(LIST_TRANSACTIONS, {
    variables: {
      page,
      pageSize,
      filters,
    },
    fetchPolicy: "cache-and-network",
  })

  const [createMutation, { loading: isCreating }] = useMutation<any>(CREATE_TRANSACTION, {
    onCompleted: () => {
      client.refetchQueries({ include: [LIST_TRANSACTIONS, LIST_CATEGORIES] })
    },
    awaitRefetchQueries: true,
  })

  const [deleteMutation, { loading: isDeleting }] = useMutation<any>(DELETE_TRANSACTION, {
    onCompleted: () => {
      client.refetchQueries({ include: [LIST_TRANSACTIONS, LIST_CATEGORIES] })
    },
    awaitRefetchQueries: true,
  })

  const [updateMutation, { loading: isUpdating }] = useMutation<any>(UPDATE_TRANSACTION, {
    onCompleted: () => {
      client.refetchQueries({ include: [LIST_TRANSACTIONS, LIST_CATEGORIES] })
    },
    awaitRefetchQueries: true,
  })

  const createTransaction = async (values: TransactionFormValues) => {
    try {
      await createMutation({
        variables: {
          data: {
            description: values.description,
            amount: parseCurrency(values.amount),
            date: parseDateInput(values.date),
            categoryId: values.categoryId,
            type: values.type === "income" ? "INCOME" : "EXPENSE",
          },
        },
      })
      toast.success("Transação registrada")
      return true
    } catch (error) {
      toast.error("Erro ao registrar transação")
      return false
    }
  }

  const deleteTransaction = async (id: string) => {
    try {
      await deleteMutation({ variables: { id } })
      toast.success("Transação removida")
      return true
    } catch (error) {
      toast.error("Falha ao remover transação")
      return false
    }
  }

  const updateTransaction = async (id: string, values: TransactionFormValues) => {
    try {
      await updateMutation({
        variables: {
          id,
          data: {
            description: values.description,
            amount: parseCurrency(values.amount),
            date: parseDateInput(values.date),
            categoryId: values.categoryId,
            type: values.type === "income" ? "INCOME" : "EXPENSE",
          },
        },
      })
      toast.success("Transação atualizada")
      return true
    } catch (error) {
      toast.error("Erro ao atualizar transação")
      return false
    }
  }

  return {
    transactionsResponse: data?.listTransactions,
    transactions: data?.listTransactions?.items ?? [],
    loading,
    error,
    isCreating,
    isDeleting,
    isUpdating,
    createTransaction,
    deleteTransaction,
    updateTransaction
  }
}
