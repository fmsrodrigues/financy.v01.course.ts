import { cn } from "@/lib/utils"
import { ArrowUpCircle, ArrowDownCircle } from "lucide-react"

type TypeChipProps = {
  type: "Entrada" | "Saida"
  icon?: boolean // Changed to boolean to indicate whether to show the standard arrow icon
}

export function TypeChip({ type, icon }: TypeChipProps) {
  const isIncome = type === "Entrada"
  const IconComponent = isIncome ? ArrowUpCircle : ArrowDownCircle
  
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-sm font-medium",
        isIncome ? "text-green-base" : "text-red-base"
      )}
    >
      {icon && (
        <IconComponent 
          className="h-4 w-4" 
        />
      )}
      {type}
    </span>
  )
}
