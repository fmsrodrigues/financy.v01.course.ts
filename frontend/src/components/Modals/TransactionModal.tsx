import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { TransactionForm } from "../Forms/TransactionForm"
import type { TransactionFormValues } from "../Forms/TransactionForm"
import type { ReactNode } from "react"

interface TransactionModalProps {
  children?: ReactNode
  open?: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  onSubmit: (values: TransactionFormValues) => void
  initialValues?: Partial<TransactionFormValues>
  categories: Array<{ id: string; name: string }>
  isLoading?: boolean
}

export function TransactionModal({ 
  children,
  open, 
  onOpenChange, 
  title, 
  description, 
  onSubmit, 
  initialValues,
  categories,
  isLoading 
}: TransactionModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="max-w-md p-8 [&>button]:border [&>button]:border-gray-200 [&>button]:rounded-md [&>button]:p-1 [&>button]:right-6 [&>button]:top-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{title}</DialogTitle>
          <DialogDescription className="text-gray-500">{description}</DialogDescription>
        </DialogHeader>
        <TransactionForm 
          onSubmit={(values) => {
            onSubmit(values)
            // Note: We don't automatically close here because the caller might want to handle success first
          }}
          initialValues={initialValues}
          categories={categories}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  )
}
