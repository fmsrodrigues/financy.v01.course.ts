export const TRANSACTION_TYPES = {
  income: 'INCOME',
  expense: 'EXPENSE',
} as const

export type TransactionType = (typeof TRANSACTION_TYPES)[keyof typeof TRANSACTION_TYPES]

export const isTransactionType = (value: string): value is TransactionType => {
  return value === TRANSACTION_TYPES.income || value === TRANSACTION_TYPES.expense
}
