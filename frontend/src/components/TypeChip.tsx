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
        isIncome ? "text-[hsl(var(--green-dark))]" : "text-[hsl(var(--red-dark))]"
      )}
    >
      {icon && <img src={icon} alt="" className="h-4 w-4" />}
      {type}
    </span>
  )
}
