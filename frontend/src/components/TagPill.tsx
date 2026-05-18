import { cn } from "@/lib/utils"

import tagIcon from "@/assets/tag.svg"
import utensilsIcon from "@/assets/utensils.svg"
import marketIcon from "@/assets/shopping-cart.svg"
import piggyIcon from "@/assets/piggy-bank.svg"
import ticketIcon from "@/assets/ticket.svg"
import heartIcon from "@/assets/heart-pulse.svg"
import carIcon from "@/assets/car-front.svg"
import houseIcon from "@/assets/house.svg"
import briefcaseIcon from "@/assets/briefcase-business.svg"
import bookIcon from "@/assets/book-open.svg"
import baggageIcon from "@/assets/baggage-claim.svg"
import dumbbellIcon from "@/assets/dumbbell.svg"
import giftIcon from "@/assets/gift.svg"
import mailboxIcon from "@/assets/mailbox.svg"
import pawIcon from "@/assets/paw-print.svg"
import toolIcon from "@/assets/tool-case.svg"

export const iconMap: Record<string, string> = {
  utensils: utensilsIcon,
  "car-front": carIcon,
  "heart-pulse": heartIcon,
  "piggy-bank": piggyIcon,
  "shopping-cart": marketIcon,
  ticket: ticketIcon,
  house: houseIcon,
  tag: tagIcon,
  "briefcase-business": briefcaseIcon,
  "book-open": bookIcon,
  "baggage-claim": baggageIcon,
  dumbbell: dumbbellIcon,
  gift: giftIcon,
  mailbox: mailboxIcon,
  "paw-print": pawIcon,
  "tool-case": toolIcon,
}

export type CategoryColor = "blue" | "purple" | "pink" | "red" | "orange" | "yellow" | "green" | "gray"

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
