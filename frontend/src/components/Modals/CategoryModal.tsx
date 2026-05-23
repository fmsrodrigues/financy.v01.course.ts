import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { CategoryForm } from "../Forms/CategoryForm"
import type { CategoryFormValues } from "../Forms/CategoryForm"
import type { ReactNode } from "react"

interface CategoryModalProps {
  children?: ReactNode
  open?: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  onSubmit: (values: CategoryFormValues) => void
  initialValues?: Partial<CategoryFormValues>
  isLoading?: boolean
}

export function CategoryModal({ 
  children,
  open, 
  onOpenChange, 
  title, 
  description, 
  onSubmit, 
  initialValues,
  isLoading 
}: CategoryModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="max-w-md p-8 [&>button]:border [&>button]:border-gray-200 [&>button]:rounded-md [&>button]:p-1 [&>button]:right-6 [&>button]:top-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{title}</DialogTitle>
          <DialogDescription className="text-gray-500">{description}</DialogDescription>
        </DialogHeader>
        <CategoryForm 
          onSubmit={(values) => {
            onSubmit(values)
            // Note: We don't automatically close here because the caller might want to handle success first
          }}
          initialValues={initialValues}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  )
}
