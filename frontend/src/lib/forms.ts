import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email("Informe um e-mail valido"),
  password: z.string().min(1, "Informe sua senha"),
})

export const signupSchema = z.object({
  name: z.string().min(2, "Informe seu nome"),
  email: z.string().email("Informe um e-mail valido"),
  password: z.string().min(8, "A senha deve ter no minimo 8 caracteres"),
})

export const transactionSchema = z.object({
  description: z.string().min(2, "Informe a descricao"),
  date: z
    .string()
    .regex(/^\d{2}\/\d{2}\/\d{2}$/, "Use DD/MM/AA"),
  amount: z
    .string()
    .regex(/^\d{1,3}(\.\d{3})*,\d{2}$/, "Use 0,00"),
  categoryId: z.string().min(1, "Selecione a categoria"),
  type: z.enum(["income", "expense"]),
})

export const categorySchema = z.object({
  name: z.string().min(2, "Informe o titulo"),
  description: z.string().optional(),
  color: z.string().min(1, "Selecione a cor"),
  icon: z.string().min(1, "Selecione o icone"),
})
