import { cn } from "@/lib/utils"

type TagPillProps = {
  label: string
  color: string
}

const colorMap: Record<string, string> = {
  blue: "bg-blue-light text-blue-dark",
  purple: "bg-purple-light text-purple-dark",
  pink: "bg-pink-light text-pink-dark",
  red: "bg-red-light text-red-dark",
  orange: "bg-orange-light text-orange-dark",
  yellow: "bg-yellow-light text-yellow-dark",
  green: "bg-green-light text-green-dark",
  gray: "bg-gray-200 text-gray-600",
}

export function TagPill({ label, color }: TagPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium",
        colorMap[color] ?? color
      )}
    >
      {label}
    </span>
  )
}
