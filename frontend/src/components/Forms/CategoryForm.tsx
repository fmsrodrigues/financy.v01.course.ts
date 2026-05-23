import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { categorySchema } from "@/lib/forms"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { iconMap } from "@/components/TagPill"
import { cn } from "@/lib/utils"

const iconOptions = Object.entries(iconMap).map(([key, Icon]) => ({
  key,
  Icon
})).filter(o => o.key !== 'tag')

const colorOptions = [
  { key: "green", preview: "bg-green-base" },
  { key: "blue", preview: "bg-blue-base" },
  { key: "purple", preview: "bg-purple-base" },
  { key: "pink", preview: "bg-pink-base" },
  { key: "red", preview: "bg-red-base" },
  { key: "orange", preview: "bg-orange-base" },
  { key: "yellow", preview: "bg-yellow-dark" },
]

export type CategoryFormValues = z.infer<typeof categorySchema>

interface CategoryFormProps {
  initialValues?: Partial<CategoryFormValues>
  onSubmit: (values: CategoryFormValues) => void
  isLoading?: boolean
}

export function CategoryForm({ initialValues, onSubmit, isLoading }: CategoryFormProps) {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: initialValues?.name || "",
      description: initialValues?.description || "",
      color: initialValues?.color || "green",
      icon: initialValues?.icon || "tag",
    },
  })

  return (
    <form className="space-y-6 mt-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <Label htmlFor="name" className="font-semibold text-gray-700">Título</Label>
        <Input id="name" placeholder="Ex. Alimentação" {...form.register("name")} />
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
          type="submit"
          disabled={isLoading}
          className="w-full h-12 bg-[#1f6f43] hover:bg-[#1f6f43]/90 font-bold text-white rounded-xl text-base" 
        >
          {isLoading ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  )
}
