import { cn } from "@/lib/utils"

type TypeChipProps = {
  type: "Entrada" | "Saida"
  icon?: string
}

export function TypeChip({ type, icon }: TypeChipProps) {
  const isIncome = type === "Entrada"
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-sm font-medium",
        isIncome ? "text-green-dark" : "text-red-dark"
      )}
    >
      {icon && (
        <img 
          src={icon} 
          alt="" 
          className={cn("h-4 w-4", isIncome ? "filter-green" : "filter-red")} 
        />
      )}
      {type}
    </span>
  )
}
