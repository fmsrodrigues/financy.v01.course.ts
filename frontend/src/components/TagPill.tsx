import { cn } from "@/lib/utils"
import { 
  Utensils, 
  Car, 
  Activity, 
  PiggyBank, 
  ShoppingCart, 
  Ticket, 
  House, 
  Tag, 
  Briefcase, 
  BookOpen, 
  BaggageClaim, 
  Dumbbell, 
  Gift, 
  Mail, 
  PawPrint, 
  Wrench,
  ReceiptText,
  type LucideIcon
} from "lucide-react"

export const iconMap: Record<string, LucideIcon> = {
  "briefcase-business": Briefcase,
  "car-front": Car,
  "heart-pulse": Activity,
  "piggy-bank": PiggyBank,
  "shopping-cart": ShoppingCart,
  ticket: Ticket,
  "tool-case": Wrench,
  utensils: Utensils,
  "paw-print": PawPrint,
  house: House,
  gift: Gift,
  dumbbell: Dumbbell,
  "book-open": BookOpen,
  "baggage-claim": BaggageClaim,
  mailbox: Mail,
  "receipt-text": ReceiptText,
  tag: Tag,
}

export type CategoryColor = "blue" | "purple" | "pink" | "red" | "orange" | "yellow" | "green" | "gray"

type TagPillProps = {
  label: string
  color: string
  icon?: LucideIcon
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

export function TagPill({ label, color, icon: Icon }: TagPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium",
        colorMap[color] ?? color
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5" />}
      {label}
    </span>
  )
}
