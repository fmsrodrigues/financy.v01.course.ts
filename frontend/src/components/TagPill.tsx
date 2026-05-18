import { cn } from "@/lib/utils"

type TagPillProps = {
  label: string
  color: string
}

const colorMap = {
  blue: "bg-[hsl(var(--blue-light))] text-[hsl(var(--blue-dark))]",
  purple: "bg-[hsl(var(--purple-light))] text-[hsl(var(--purple-dark))]",
  pink: "bg-[hsl(var(--pink-light))] text-[hsl(var(--pink-dark))]",
  red: "bg-[hsl(var(--red-light))] text-[hsl(var(--red-dark))]",
  orange: "bg-[hsl(var(--orange-light))] text-[hsl(var(--orange-dark))]",
  yellow: "bg-[hsl(var(--yellow-light))] text-[hsl(var(--yellow-dark))]",
  green: "bg-[hsl(var(--green-light))] text-[hsl(var(--green-dark))]",
  gray: "bg-[hsl(var(--gray-200))] text-[hsl(var(--gray-600))]",
}

export function TagPill({ label, color }: TagPillProps) {
  const tailwindColors: Record<string, string> = {
    blue: colorMap.blue,
    purple: colorMap.purple,
    pink: colorMap.pink,
    red: colorMap.red,
    orange: colorMap.orange,
    yellow: colorMap.yellow,
    green: colorMap.green,
    gray: colorMap.gray,
  }
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        tailwindColors[color] ?? color
      )}
    >
      {label}
    </span>
  )
}
