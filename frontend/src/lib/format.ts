export const formatDateInput = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 6)
  const parts = []
  if (digits.length >= 2) parts.push(digits.slice(0, 2))
  if (digits.length >= 4) parts.push(digits.slice(2, 4))
  if (digits.length > 4) parts.push(digits.slice(4, 6))
  return parts.join("/")
}

export const formatCurrencyInput = (value: string) => {
  const digits = value.replace(/\D/g, "")
  const number = Number(digits || "0") / 100
  return number.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export const parseCurrency = (value: string) => {
  const digits = value.replace(/\D/g, "")
  return Number(digits || "0") / 100
}

export const parseDateInput = (value: string) => {
  const [day, month, year] = value.split("/")
  if (!day || !month || !year) return undefined
  const fullYear = Number(year) + 2000
  const date = new Date(fullYear, Number(month) - 1, Number(day))
  if (Number.isNaN(date.getTime())) return undefined
  return date
}
